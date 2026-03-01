import type { ReactiveController, ReactiveControllerHost } from 'lit'

/**
 * Navigation orientation mode for the roving tabindex controller.
 *
 * - `horizontal`: Left/Right arrows navigate, Up/Down ignored.
 * - `vertical`: Up/Down arrows navigate, Left/Right ignored.
 * - `both`: All four arrows navigate (useful for toolbars).
 * - `grid`: Arrow keys navigate in a 2D grid layout.
 *   Requires `columns` to be set.
 */
export type NavigationMode = 'horizontal' | 'vertical' | 'both' | 'grid'

export interface RovingTabindexOptions {
  /**
   * Returns the ordered list of elements participating in the roving tabindex.
   * Called on each keydown to support dynamic element lists.
   */
  elements: () => HTMLElement[]

  /** Navigation mode. Defaults to `'horizontal'`. */
  mode?: NavigationMode

  /** Whether arrow navigation wraps from last to first and vice versa. Defaults to `false`. */
  wrap?: boolean

  /**
   * Returns the index of the element that should receive `tabindex="0"` on
   * initial focus-in. Defaults to `0` (the first focusable element).
   */
  focusInIndex?: () => number

  /**
   * Predicate that determines whether an element should be skipped during navigation.
   * By default, skips elements with `disabled` attribute or `aria-disabled="true"`.
   */
  isFocusableElement?: (el: HTMLElement) => boolean

  /**
   * Number of columns for grid mode. Required when `mode` is `'grid'`.
   */
  columns?: number

  /**
   * Timeout in milliseconds for clearing the type-ahead character buffer.
   * Defaults to `500`.
   */
  typeAheadTimeout?: number
}

/**
 * Implements the W3C ARIA roving tabindex pattern as a Lit ReactiveController.
 *
 * Manages `tabindex` across a set of elements so that only one element at a time
 * has `tabindex="0"` (and is therefore reachable via Tab), while the rest have
 * `tabindex="-1"`. Arrow keys move focus between elements.
 *
 * @see https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/#keyboardnavigationinsidecomponents
 */
export class RovingTabindexController implements ReactiveController {
  private readonly host: ReactiveControllerHost & HTMLElement
  private readonly getElements: () => HTMLElement[]
  private readonly mode: NavigationMode
  private readonly wrap: boolean
  private readonly getFocusInIndex: () => number
  private readonly isFocusableElement: (el: HTMLElement) => boolean
  private readonly columns: number
  private readonly typeAheadTimeout: number

  private currentIndex = -1
  private typeAheadBuffer = ''
  private typeAheadTimer: ReturnType<typeof setTimeout> | undefined

  constructor(
    host: ReactiveControllerHost & HTMLElement,
    options: RovingTabindexOptions,
  ) {
    this.host = host
    this.getElements = options.elements
    this.mode = options.mode ?? 'horizontal'
    this.wrap = options.wrap ?? false
    this.getFocusInIndex = options.focusInIndex ?? (() => 0)
    this.isFocusableElement = options.isFocusableElement ?? defaultIsFocusable
    this.columns = options.columns ?? 1
    this.typeAheadTimeout = options.typeAheadTimeout ?? 500

    this.host.addController(this)
  }

  hostConnected(): void {
    this.host.addEventListener('keydown', this.handleKeydown)
    this.host.addEventListener('focusin', this.handleFocusin)
  }

  hostDisconnected(): void {
    this.host.removeEventListener('keydown', this.handleKeydown)
    this.host.removeEventListener('focusin', this.handleFocusin)
    this.clearTypeAhead()
  }

  /** Updates tabindex attributes across all elements, setting the current element to 0 and the rest to -1. */
  updateTabindices(): void {
    const elements = this.getElements()
    if (elements.length === 0) return

    // Clamp currentIndex
    if (this.currentIndex < 0 || this.currentIndex >= elements.length) {
      this.currentIndex = this.findFirstFocusable(elements)
    }

    for (let i = 0; i < elements.length; i++) {
      elements[i].setAttribute('tabindex', i === this.currentIndex ? '0' : '-1')
    }
  }

  /** Returns the index of the currently active element. */
  get activeIndex(): number {
    return this.currentIndex
  }

  /** Sets the active element by index and updates tabindex attributes. */
  setActiveIndex(index: number): void {
    const elements = this.getElements()
    if (index < 0 || index >= elements.length) return
    if (!this.isFocusableElement(elements[index])) return

    this.currentIndex = index
    this.updateTabindices()
  }

  /** Focuses the element at the given index. */
  focusElement(index: number): void {
    const elements = this.getElements()
    if (index < 0 || index >= elements.length) return

    this.currentIndex = index
    this.updateTabindices()
    elements[index].focus()
  }

  private readonly handleFocusin = (event: Event): void => {
    const target = event.target as HTMLElement
    const elements = this.getElements()
    const index = elements.indexOf(target)

    if (index !== -1) {
      this.currentIndex = index
      this.updateTabindices()
    } else if (this.currentIndex === -1) {
      // First focus into the group — set initial focus
      const initialIndex = this.getFocusInIndex()
      const focusable = this.findNextFocusable(elements, initialIndex, 1)
      if (focusable !== -1) {
        this.focusElement(focusable)
      }
    }
  }

  private readonly handleKeydown = (event: KeyboardEvent): void => {
    const elements = this.getElements()
    if (elements.length === 0) return

    const { key } = event

    // Home / End
    if (key === 'Home') {
      event.preventDefault()
      const first = this.findFirstFocusable(elements)
      if (first !== -1) this.focusElement(first)
      return
    }

    if (key === 'End') {
      event.preventDefault()
      const last = this.findLastFocusable(elements)
      if (last !== -1) this.focusElement(last)
      return
    }

    // Arrow keys
    const delta = this.getDelta(key)
    if (delta !== 0) {
      event.preventDefault()
      const startIndex = this.currentIndex === -1
        ? this.findFirstFocusable(elements)
        : this.currentIndex
      if (startIndex === -1) return

      const next = this.findNextFocusable(elements, startIndex, delta)
      if (next !== -1) {
        this.focusElement(next)
      }
      return
    }

    // Type-ahead: single printable character
    if (key.length === 1 && !event.ctrlKey && !event.altKey && !event.metaKey) {
      this.handleTypeAhead(key, elements)
    }
  }

  private getDelta(key: string): number {
    switch (this.mode) {
      case 'horizontal':
        if (key === 'ArrowRight') return 1
        if (key === 'ArrowLeft') return -1
        return 0

      case 'vertical':
        if (key === 'ArrowDown') return 1
        if (key === 'ArrowUp') return -1
        return 0

      case 'both':
        if (key === 'ArrowRight' || key === 'ArrowDown') return 1
        if (key === 'ArrowLeft' || key === 'ArrowUp') return -1
        return 0

      case 'grid':
        if (key === 'ArrowRight') return 1
        if (key === 'ArrowLeft') return -1
        if (key === 'ArrowDown') return this.columns
        if (key === 'ArrowUp') return -this.columns
        return 0
    }
  }

  private findNextFocusable(
    elements: HTMLElement[],
    startIndex: number,
    delta: number,
  ): number {
    const len = elements.length
    let index = startIndex + delta

    // In grid mode with multi-row deltas, only wrap at boundaries
    if (this.mode === 'grid' && Math.abs(delta) > 1) {
      if (index < 0 || index >= len) {
        return this.wrap ? this.wrapGridIndex(startIndex, delta, len) : -1
      }
      // Skip disabled in grid row/column jumps
      if (!this.isFocusableElement(elements[index])) {
        // Try the next element in the same direction (single step)
        return this.findNextFocusable(elements, index, delta > 0 ? 1 : -1)
      }
      return index
    }

    for (let steps = 0; steps < len; steps++) {
      if (this.wrap) {
        index = ((index % len) + len) % len
      } else if (index < 0 || index >= len) {
        return -1
      }

      if (this.isFocusableElement(elements[index])) {
        return index
      }

      index += delta > 0 ? 1 : -1
    }

    return -1
  }

  private wrapGridIndex(startIndex: number, delta: number, length: number): number {
    let index = ((startIndex + delta) % length + length) % length
    const elements = this.getElements()
    for (let steps = 0; steps < length; steps++) {
      if (this.isFocusableElement(elements[index])) {
        return index
      }
      index = ((index + (delta > 0 ? 1 : -1)) % length + length) % length
    }
    return -1
  }

  private findFirstFocusable(elements: HTMLElement[]): number {
    for (let i = 0; i < elements.length; i++) {
      if (this.isFocusableElement(elements[i])) return i
    }
    return -1
  }

  private findLastFocusable(elements: HTMLElement[]): number {
    for (let i = elements.length - 1; i >= 0; i--) {
      if (this.isFocusableElement(elements[i])) return i
    }
    return -1
  }

  private handleTypeAhead(char: string, elements: HTMLElement[]): void {
    this.typeAheadBuffer += char.toLowerCase()

    if (this.typeAheadTimer != null) {
      clearTimeout(this.typeAheadTimer)
    }
    this.typeAheadTimer = setTimeout(() => {
      this.typeAheadBuffer = ''
      this.typeAheadTimer = undefined
    }, this.typeAheadTimeout)

    // Search from current index forward, wrapping around
    const startIndex = this.currentIndex === -1 ? 0 : this.currentIndex
    const len = elements.length

    for (let i = 0; i < len; i++) {
      // If buffer is a single character, skip the currently focused element
      // so pressing the same letter cycles through matches
      const offset = this.typeAheadBuffer.length === 1 ? 1 : 0
      const idx = (startIndex + offset + i) % len
      const el = elements[idx]

      if (!this.isFocusableElement(el)) continue

      const text = getElementLabel(el).toLowerCase()
      if (text.startsWith(this.typeAheadBuffer)) {
        this.focusElement(idx)
        return
      }
    }
  }

  private clearTypeAhead(): void {
    if (this.typeAheadTimer != null) {
      clearTimeout(this.typeAheadTimer)
      this.typeAheadTimer = undefined
    }
    this.typeAheadBuffer = ''
  }
}

function defaultIsFocusable(el: HTMLElement): boolean {
  if ((el as HTMLButtonElement).disabled) return false
  if (el.getAttribute('aria-disabled') === 'true') return false
  return true
}

function getElementLabel(el: HTMLElement): string {
  return (
    el.getAttribute('aria-label') ??
    el.textContent?.trim() ??
    ''
  )
}
