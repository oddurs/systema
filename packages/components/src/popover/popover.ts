import { html, nothing } from 'lit'
import { customElement, property, state, query } from 'lit/decorators.js'
import {
  SysBaseElement,
  setDefaultAnimation,
  getAnimation,
  easings,
} from '@systema/core'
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

/** Virtual anchor: an object with a getBoundingClientRect method. */
export interface VirtualAnchor {
  getBoundingClientRect(): DOMRect
}

// ── Register default animations ─────────────────────
setDefaultAnimation('sys-popover', 'popover.show', {
  keyframes: [
    { opacity: 0, transform: 'scale(0.95)' },
    { opacity: 1, transform: 'scale(1)' },
  ],
  options: { duration: 150, easing: easings.spring, fill: 'both' },
})

setDefaultAnimation('sys-popover', 'popover.hide', {
  keyframes: [
    { opacity: 1 },
    { opacity: 0 },
  ],
  options: { duration: 100, easing: easings.exit, fill: 'both' },
})

// ── Opposite side map for collision flipping ─────────
const oppositeSide: Record<string, string> = {
  top: 'bottom',
  bottom: 'top',
  left: 'right',
  right: 'left',
}

// ── Transform origin from placement ─────────────────
const transformOriginMap: Record<string, string> = {
  top: 'bottom center',
  'top-start': 'bottom left',
  'top-end': 'bottom right',
  bottom: 'top center',
  'bottom-start': 'top left',
  'bottom-end': 'top right',
  left: 'center right',
  'left-start': 'top right',
  'left-end': 'bottom right',
  right: 'center left',
  'right-start': 'top left',
  'right-end': 'bottom left',
}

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

  @property({ type: Boolean, attribute: 'auto-size' })
  accessor autoSize: boolean = false

  // ── Internal State (@state) ─────────────────────────
  @state()
  private accessor _popoverId = `sys-popover-${Math.random().toString(36).slice(2, 9)}`

  @state()
  private accessor _supportsAnchor = false

  /** The actual placement after collision detection (may differ from `placement`). */
  get effectivePlacement(): SysPopoverPlacement {
    return this._effectivePlacement ?? this.placement
  }

  @state()
  private accessor _effectivePlacement: SysPopoverPlacement | undefined

  // ── Queries (@query) ────────────────────────────────
  @query('[part="base"]')
  private accessor _popoverEl!: HTMLElement

  @query('[part="arrow"]')
  private accessor _arrowEl!: HTMLElement

  // ── Private fields ─────────────────────────────────
  #virtualAnchor: VirtualAnchor | null = null
  #triggerEl: Element | null = null
  #boundClickHandler: (() => void) | null = null
  #boundMouseEnter: (() => void) | null = null
  #boundMouseLeave: (() => void) | null = null
  #hoverTimeout: ReturnType<typeof setTimeout> | null = null
  #hoverBridgeEl: HTMLElement | null = null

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
    this.#removeHoverBridge()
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

    // Set transform-origin from placement direction
    this._popoverEl.style.transformOrigin =
      transformOriginMap[this.effectivePlacement] || 'center'

    try {
      this._popoverEl.showPopover()
    } catch {
      // jsdom or unsupported — fall back to class toggle
      this._popoverEl.classList.add('open')
    }

    // Auto-size: constrain to viewport
    if (this.autoSize) {
      this.#constrainToViewport()
    }

    // Create hover bridge for hover-triggered popovers
    if (this.trigger === 'hover') {
      this.#createHoverBridge()
    }

    this.emit('sys-open', { placement: this.effectivePlacement })
  }

  hide(): void {
    if (!this._popoverEl) return

    // Set state before calling hidePopover, which may fire a toggle event
    this.open = false
    this.#updateAriaExpanded(false)
    this.#removeHoverBridge()

    try {
      this._popoverEl.hidePopover()
    } catch {
      this._popoverEl.classList.remove('open')
    }

    this.emit('sys-close', { placement: this.effectivePlacement })
  }

  toggle(): void {
    if (this.open) {
      this.hide()
    } else {
      this.show()
    }
  }

  /**
   * Set a virtual anchor for the popover. The popover will position
   * itself relative to the virtual anchor's bounding rect.
   */
  setVirtualAnchor(anchor: VirtualAnchor | null): void {
    this.#virtualAnchor = anchor
    if (this.open) {
      this.#updatePosition()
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

  /**
   * Returns the bounding rect of the anchor. Uses virtual anchor if set,
   * otherwise falls back to the trigger element.
   */
  #getAnchorRect(): DOMRect | null {
    if (this.#virtualAnchor) {
      return this.#virtualAnchor.getBoundingClientRect()
    }
    const trigger = this.#getTriggerElement()
    return trigger?.getBoundingClientRect() ?? null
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
      this.emit('sys-open', { placement: this.effectivePlacement })
    } else if (!isOpen && this.open) {
      this.open = false
      this.#updateAriaExpanded(false)
      this.#removeHoverBridge()
      this.emit('sys-close', { placement: this.effectivePlacement })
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
    if (this._supportsAnchor && !this.#virtualAnchor) {
      // CSS anchor positioning handles it — set anchor-name on trigger
      const trigger = this.#getTriggerElement()
      if (trigger instanceof HTMLElement) {
        ;(trigger.style as unknown as Record<string, string>).anchorName = `--sys-popover-anchor`
      }
      return
    }

    // JS fallback positioning (also used for virtual anchors)
    this.#positionWithJS()
  }

  #positionWithJS(): void {
    const anchorRect = this.#getAnchorRect()
    if (!anchorRect || !this._popoverEl) return

    const popoverRect = this._popoverEl.getBoundingClientRect()
    const gap = this.offset

    let top = 0
    let left = 0

    // Primary axis
    const placement = this.placement
    const [side, align] = placement.split('-') as [string, string | undefined]

    switch (side) {
      case 'top':
        top = anchorRect.top - popoverRect.height - gap
        left = anchorRect.left + anchorRect.width / 2 - popoverRect.width / 2
        break
      case 'bottom':
        top = anchorRect.bottom + gap
        left = anchorRect.left + anchorRect.width / 2 - popoverRect.width / 2
        break
      case 'left':
        top = anchorRect.top + anchorRect.height / 2 - popoverRect.height / 2
        left = anchorRect.left - popoverRect.width - gap
        break
      case 'right':
        top = anchorRect.top + anchorRect.height / 2 - popoverRect.height / 2
        left = anchorRect.right + gap
        break
    }

    // Alignment adjustment
    if (side === 'top' || side === 'bottom') {
      if (align === 'start') {
        left = anchorRect.left
      } else if (align === 'end') {
        left = anchorRect.right - popoverRect.width
      }
    } else if (side === 'left' || side === 'right') {
      if (align === 'start') {
        top = anchorRect.top
      } else if (align === 'end') {
        top = anchorRect.bottom - popoverRect.height
      }
    }

    // Collision detection: auto-flip if out of viewport
    const vw = window.innerWidth
    const vh = window.innerHeight
    let effectiveSide = side

    // Only apply collision detection when viewport dimensions are available
    if (vw > 0 && vh > 0) {
      if (side === 'top' && top < 0) {
        top = anchorRect.bottom + gap
        effectiveSide = 'bottom'
      } else if (side === 'bottom' && top + popoverRect.height > vh) {
        top = anchorRect.top - popoverRect.height - gap
        effectiveSide = 'top'
      } else if (side === 'left' && left < 0) {
        left = anchorRect.right + gap
        effectiveSide = 'right'
      } else if (side === 'right' && left + popoverRect.width > vw) {
        left = anchorRect.left - popoverRect.width - gap
        effectiveSide = 'left'
      }

      // Clamp to viewport edges
      left = Math.max(4, Math.min(left, vw - popoverRect.width - 4))
      top = Math.max(4, Math.min(top, vh - popoverRect.height - 4))
    }

    // Update effective placement if flipped
    if (effectiveSide !== side) {
      this._effectivePlacement = (align ? `${effectiveSide}-${align}` : effectiveSide) as SysPopoverPlacement
    } else {
      this._effectivePlacement = this.placement
    }

    this._popoverEl.style.top = `${top}px`
    this._popoverEl.style.left = `${left}px`
  }

  /**
   * Constrain popover dimensions to fit within the viewport.
   */
  #constrainToViewport(): void {
    if (!this._popoverEl) return
    const vw = window.innerWidth
    const vh = window.innerHeight
    const margin = 8

    this._popoverEl.style.maxWidth = `${vw - margin * 2}px`
    this._popoverEl.style.maxHeight = `${vh - margin * 2}px`
    this._popoverEl.style.overflow = 'auto'
  }

  /**
   * Create an invisible hover bridge element that fills the gap between
   * the trigger and the popover, preventing pointer-leave when the mouse
   * crosses the gap.
   */
  #createHoverBridge(): void {
    this.#removeHoverBridge()

    const anchorRect = this.#getAnchorRect()
    if (!anchorRect || !this._popoverEl) return

    const popoverRect = this._popoverEl.getBoundingClientRect()
    const bridge = document.createElement('div')
    bridge.setAttribute('data-popover-bridge', '')
    bridge.style.position = 'fixed'
    bridge.style.pointerEvents = 'auto'
    bridge.style.zIndex = '9999'
    bridge.style.background = 'transparent'

    const [side] = this.effectivePlacement.split('-')

    // Position the bridge to cover the gap between trigger and popover
    switch (side) {
      case 'top':
        bridge.style.left = `${Math.min(anchorRect.left, popoverRect.left)}px`
        bridge.style.top = `${popoverRect.bottom}px`
        bridge.style.width = `${Math.max(anchorRect.right, popoverRect.right) - Math.min(anchorRect.left, popoverRect.left)}px`
        bridge.style.height = `${anchorRect.top - popoverRect.bottom}px`
        break
      case 'bottom':
        bridge.style.left = `${Math.min(anchorRect.left, popoverRect.left)}px`
        bridge.style.top = `${anchorRect.bottom}px`
        bridge.style.width = `${Math.max(anchorRect.right, popoverRect.right) - Math.min(anchorRect.left, popoverRect.left)}px`
        bridge.style.height = `${popoverRect.top - anchorRect.bottom}px`
        break
      case 'left':
        bridge.style.left = `${popoverRect.right}px`
        bridge.style.top = `${Math.min(anchorRect.top, popoverRect.top)}px`
        bridge.style.width = `${anchorRect.left - popoverRect.right}px`
        bridge.style.height = `${Math.max(anchorRect.bottom, popoverRect.bottom) - Math.min(anchorRect.top, popoverRect.top)}px`
        break
      case 'right':
        bridge.style.left = `${anchorRect.right}px`
        bridge.style.top = `${Math.min(anchorRect.top, popoverRect.top)}px`
        bridge.style.width = `${popoverRect.left - anchorRect.right}px`
        bridge.style.height = `${Math.max(anchorRect.bottom, popoverRect.bottom) - Math.min(anchorRect.top, popoverRect.top)}px`
        break
    }

    // Keep popover open when hovering over the bridge
    bridge.addEventListener('mouseenter', () => {
      if (this.#hoverTimeout) {
        clearTimeout(this.#hoverTimeout)
        this.#hoverTimeout = null
      }
    })
    bridge.addEventListener('mouseleave', () => {
      this.#hoverTimeout = setTimeout(() => {
        this.hide()
      }, 100)
    })

    document.body.appendChild(bridge)
    this.#hoverBridgeEl = bridge
  }

  #removeHoverBridge(): void {
    if (this.#hoverBridgeEl) {
      this.#hoverBridgeEl.remove()
      this.#hoverBridgeEl = null
    }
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
        part="base"
        id=${this._popoverId}
        data-placement=${this.effectivePlacement}
        style="--sys-popover-offset: ${this.offset}px"
      >
        <div part="body">
          <slot></slot>
        </div>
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
