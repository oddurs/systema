import { html, nothing } from 'lit'
import { customElement, property, state, query } from 'lit/decorators.js'
import { SysBaseElement } from '@systema/core'
import { styles } from './popover.styles.js'

// ── Types ─────────────────────────────────────────────
export type SysPopoverPlacement =
  | 'top'
  | 'top-start'
  | 'top-end'
  | 'bottom'
  | 'bottom-start'
  | 'bottom-end'
  | 'left'
  | 'left-start'
  | 'left-end'
  | 'right'
  | 'right-start'
  | 'right-end'

export type SysPopoverTrigger = 'click' | 'hover' | 'manual'

// ── Component ─────────────────────────────────────────
@customElement('sys-popover')
export class SysPopover extends SysBaseElement {
  // ── Static ──────────────────────────────────────────
  static override styles = styles

  // ── Reactive Properties (@property) ─────────────────
  @property({ reflect: true })
  accessor placement: SysPopoverPlacement = 'top'

  @property({ reflect: true })
  accessor trigger: SysPopoverTrigger = 'click'

  @property({ type: Number, reflect: true })
  accessor offset: number = 8

  @property({ type: Boolean, reflect: true })
  accessor open: boolean = false

  @property({ attribute: 'anchor-id' })
  accessor anchorId: string | undefined

  // ── Internal State (@state) ─────────────────────────
  @state()
  private accessor _popoverId = `sys-popover-${Math.random().toString(36).slice(2, 9)}`

  @state()
  private accessor _supportsAnchor = false

  // ── Queries (@query) ────────────────────────────────
  @query('[part="popover"]')
  private accessor _popoverEl!: HTMLElement

  @query('[part="arrow"]')
  private accessor _arrowEl!: HTMLElement

  // ── Lifecycle ───────────────────────────────────────
  override connectedCallback(): void {
    super.connectedCallback()
    this._supportsAnchor =
      typeof CSS !== 'undefined' &&
      typeof CSS.supports === 'function' &&
      CSS.supports('anchor-name', '--x')
    this.addEventListener('keydown', this.#handleKeydown)
  }

  override disconnectedCallback(): void {
    this.#cleanupHoverListeners()
    this.#cleanupTriggerListeners()
    this.removeEventListener('keydown', this.#handleKeydown)
    super.disconnectedCallback()
  }

  override firstUpdated(): void {
    this.#setupPopoverElement()
    this.#setupTriggerListeners()

    if (this.open) {
      this.show()
    }
  }

  override updated(changed: Map<string, unknown>): void {
    super.updated(changed)

    if (changed.has('open')) {
      if (this.open) {
        this.show()
      } else if (changed.get('open') === true) {
        this.hide()
      }
    }

    if (changed.has('trigger')) {
      this.#cleanupTriggerListeners()
      this.#setupTriggerListeners()
    }

    if (changed.has('placement') || changed.has('offset')) {
      if (this.open && !this._supportsAnchor) {
        this.#positionWithJS()
      }
    }
  }

  // ── Public Methods ──────────────────────────────────
  show(): void {
    if (!this._popoverEl) return

    // Set state before calling showPopover, which may fire a toggle event
    this.open = true
    this.#updateAriaExpanded(true)
    this.#updatePosition()

    try {
      this._popoverEl.showPopover()
    } catch {
      // jsdom or unsupported — fall back to class toggle
      this._popoverEl.classList.add('open')
    }

    this.emit('sys-open', { placement: this.placement })
  }

  hide(): void {
    if (!this._popoverEl) return

    // Set state before calling hidePopover, which may fire a toggle event
    this.open = false
    this.#updateAriaExpanded(false)

    try {
      this._popoverEl.hidePopover()
    } catch {
      this._popoverEl.classList.remove('open')
    }

    this.emit('sys-close', { placement: this.placement })
  }

  toggle(): void {
    if (this.open) {
      this.hide()
    } else {
      this.show()
    }
  }

  // ── Private Methods ─────────────────────────────────
  #setupPopoverElement(): void {
    if (!this._popoverEl) return

    // Set native popover attribute
    const popoverType = this.trigger === 'manual' ? 'manual' : 'auto'
    this._popoverEl.setAttribute('popover', popoverType)

    // Listen for native toggle events (light dismiss, etc.)
    this._popoverEl.addEventListener('toggle', this.#handleNativeToggle as EventListener)
  }

  #triggerEl: Element | null = null
  #boundClickHandler: (() => void) | null = null
  #boundMouseEnter: (() => void) | null = null
  #boundMouseLeave: (() => void) | null = null
  #hoverTimeout: ReturnType<typeof setTimeout> | null = null

  #getTriggerElement(): Element | null {
    // Check for an external anchor element
    if (this.anchorId) {
      return document.getElementById(this.anchorId)
    }
    // Default: use slotted trigger element
    const slot = this.shadowRoot?.querySelector('slot[name="trigger"]') as HTMLSlotElement | null
    const assigned = slot?.assignedElements() ?? []
    return assigned[0] ?? null
  }

  #setupTriggerListeners(): void {
    this.#triggerEl = this.#getTriggerElement()
    if (!this.#triggerEl) return

    if (this.trigger === 'click') {
      this.#boundClickHandler = () => this.toggle()
      this.#triggerEl.addEventListener('click', this.#boundClickHandler)
    } else if (this.trigger === 'hover') {
      this.#setupHoverListeners()
    }
    // 'manual' — no automatic listeners
  }

  #setupHoverListeners(): void {
    if (!this.#triggerEl) return

    this.#boundMouseEnter = () => {
      if (this.#hoverTimeout) {
        clearTimeout(this.#hoverTimeout)
        this.#hoverTimeout = null
      }
      this.show()
    }

    this.#boundMouseLeave = () => {
      this.#hoverTimeout = setTimeout(() => {
        this.hide()
      }, 100)
    }

    this.#triggerEl.addEventListener('mouseenter', this.#boundMouseEnter)
    this.#triggerEl.addEventListener('mouseleave', this.#boundMouseLeave)

    // Also keep popover open when hovering over it
    this._popoverEl?.addEventListener('mouseenter', this.#boundMouseEnter)
    this._popoverEl?.addEventListener('mouseleave', this.#boundMouseLeave)
  }

  #cleanupHoverListeners(): void {
    if (this.#hoverTimeout) {
      clearTimeout(this.#hoverTimeout)
      this.#hoverTimeout = null
    }
    if (this.#boundMouseEnter && this._popoverEl) {
      this._popoverEl.removeEventListener('mouseenter', this.#boundMouseEnter)
      this._popoverEl.removeEventListener('mouseleave', this.#boundMouseLeave!)
    }
  }

  #cleanupTriggerListeners(): void {
    if (!this.#triggerEl) return

    if (this.#boundClickHandler) {
      this.#triggerEl.removeEventListener('click', this.#boundClickHandler)
      this.#boundClickHandler = null
    }

    if (this.#boundMouseEnter) {
      this.#triggerEl.removeEventListener('mouseenter', this.#boundMouseEnter)
      this.#boundMouseEnter = null
    }

    if (this.#boundMouseLeave) {
      this.#triggerEl.removeEventListener('mouseleave', this.#boundMouseLeave)
      this.#boundMouseLeave = null
    }

    this.#cleanupHoverListeners()
    this.#triggerEl = null
  }

  #handleNativeToggle = (e: ToggleEvent): void => {
    const isOpen = e.newState === 'open'
    if (isOpen && !this.open) {
      this.open = true
      this.#updateAriaExpanded(true)
      this.emit('sys-open', { placement: this.placement })
    } else if (!isOpen && this.open) {
      this.open = false
      this.#updateAriaExpanded(false)
      this.emit('sys-close', { placement: this.placement })
    }
  }

  #handleKeydown = (e: KeyboardEvent): void => {
    if (e.key === 'Escape' && this.open && this.trigger === 'manual') {
      this.hide()
    }
  }

  #updateAriaExpanded(expanded: boolean): void {
    const trigger = this.#getTriggerElement()
    if (trigger) {
      trigger.setAttribute('aria-expanded', String(expanded))
    }
  }

  #updatePosition(): void {
    if (this._supportsAnchor) {
      // CSS anchor positioning handles it — set anchor-name on trigger
      const trigger = this.#getTriggerElement()
      if (trigger instanceof HTMLElement) {
        ;(trigger.style as unknown as Record<string, string>).anchorName = `--sys-popover-anchor`
      }
      return
    }

    // JS fallback positioning
    this.#positionWithJS()
  }

  #positionWithJS(): void {
    const trigger = this.#getTriggerElement()
    if (!trigger || !this._popoverEl) return

    const triggerRect = trigger.getBoundingClientRect()
    const popoverRect = this._popoverEl.getBoundingClientRect()
    const gap = this.offset

    let top = 0
    let left = 0

    // Primary axis
    const placement = this.placement
    const [side, align] = placement.split('-') as [string, string | undefined]

    switch (side) {
      case 'top':
        top = triggerRect.top - popoverRect.height - gap
        left = triggerRect.left + triggerRect.width / 2 - popoverRect.width / 2
        break
      case 'bottom':
        top = triggerRect.bottom + gap
        left = triggerRect.left + triggerRect.width / 2 - popoverRect.width / 2
        break
      case 'left':
        top = triggerRect.top + triggerRect.height / 2 - popoverRect.height / 2
        left = triggerRect.left - popoverRect.width - gap
        break
      case 'right':
        top = triggerRect.top + triggerRect.height / 2 - popoverRect.height / 2
        left = triggerRect.right + gap
        break
    }

    // Alignment adjustment
    if (side === 'top' || side === 'bottom') {
      if (align === 'start') {
        left = triggerRect.left
      } else if (align === 'end') {
        left = triggerRect.right - popoverRect.width
      }
    } else if (side === 'left' || side === 'right') {
      if (align === 'start') {
        top = triggerRect.top
      } else if (align === 'end') {
        top = triggerRect.bottom - popoverRect.height
      }
    }

    // Auto-flip if out of viewport
    const vw = window.innerWidth
    const vh = window.innerHeight

    if (side === 'top' && top < 0) {
      top = triggerRect.bottom + gap
    } else if (side === 'bottom' && top + popoverRect.height > vh) {
      top = triggerRect.top - popoverRect.height - gap
    } else if (side === 'left' && left < 0) {
      left = triggerRect.right + gap
    } else if (side === 'right' && left + popoverRect.width > vw) {
      left = triggerRect.left - popoverRect.width - gap
    }

    this._popoverEl.style.top = `${top}px`
    this._popoverEl.style.left = `${left}px`
  }

  #handleSlotChange = (): void => {
    // Re-setup trigger listeners when slot content changes
    this.#cleanupTriggerListeners()
    this.#setupTriggerListeners()
  }

  // ── Render ──────────────────────────────────────────
  override render() {
    return html`
      <slot name="trigger" @slotchange=${this.#handleSlotChange}></slot>
      <div
        part="popover"
        id=${this._popoverId}
        data-placement=${this.placement}
        style="--sys-popover-offset: ${this.offset}px"
      >
        <slot></slot>
      </div>
      ${this.open ? html`<div part="arrow"></div>` : nothing}
    `
  }
}

// ── Declaration ──────────────────────────────────────
declare global {
  interface HTMLElementTagNameMap {
    'sys-popover': SysPopover
  }
}
