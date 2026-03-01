import { html } from 'lit'
import { customElement, property, state, query } from 'lit/decorators.js'
import { SysBaseElement } from '@systema/core'
import { styles } from './tooltip.styles.js'

// ── Types ─────────────────────────────────────────────
export type SysTooltipPlacement = 'top' | 'bottom' | 'left' | 'right'

// ── Component ─────────────────────────────────────────
@customElement('sys-tooltip')
export class SysTooltip extends SysBaseElement {
  // ── Static ──────────────────────────────────────────
  static override styles = styles

  // ── Reactive Properties (@property) ─────────────────
  @property({ reflect: true })
  accessor placement: SysTooltipPlacement = 'top'

  @property({ type: Number, attribute: 'show-delay' })
  accessor showDelay: number = 200

  @property({ type: Number, attribute: 'hide-delay' })
  accessor hideDelay: number = 0

  @property({ type: Boolean, reflect: true })
  accessor open: boolean = false

  @property()
  accessor content: string | undefined

  @property({ attribute: 'for' })
  accessor htmlFor: string | undefined

  // ── Internal State (@state) ─────────────────────────
  @state()
  private accessor _tooltipId = `sys-tooltip-${Math.random().toString(36).slice(2, 9)}`

  // ── Queries (@query) ────────────────────────────────
  @query('[part="tooltip"]')
  private accessor _tooltipEl!: HTMLElement

  // ── Private Fields ──────────────────────────────────
  #showTimeout: ReturnType<typeof setTimeout> | null = null
  #hideTimeout: ReturnType<typeof setTimeout> | null = null
  #triggerEl: Element | null = null
  #longPressTimeout: ReturnType<typeof setTimeout> | null = null
  #touchShown = false

  // ── Lifecycle ───────────────────────────────────────
  override connectedCallback(): void {
    super.connectedCallback()
    this.addEventListener('keydown', this.#handleKeydown)
  }

  override disconnectedCallback(): void {
    this.#cleanupTriggerListeners()
    this.#clearTimers()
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

    if (changed.has('placement')) {
      if (this.open) {
        this.#positionWithJS()
      }
    }
  }

  // ── Public Methods ──────────────────────────────────
  show(): void {
    if (!this._tooltipEl) return

    this.open = true
    this.#updateAriaDescribedBy(true)
    this.#positionWithJS()

    try {
      this._tooltipEl.showPopover()
    } catch {
      this._tooltipEl.classList.add('open')
    }

    this.emit('sys-open', { placement: this.placement })
  }

  hide(): void {
    if (!this._tooltipEl) return

    this.open = false
    this.#updateAriaDescribedBy(false)

    try {
      this._tooltipEl.hidePopover()
    } catch {
      this._tooltipEl.classList.remove('open')
    }

    this.emit('sys-close', { placement: this.placement })
  }

  // ── Private Methods ─────────────────────────────────
  #setupPopoverElement(): void {
    if (!this._tooltipEl) return
    this._tooltipEl.setAttribute('popover', 'manual')
  }

  #getTriggerElement(): Element | null {
    if (this.htmlFor) {
      return document.getElementById(this.htmlFor)
    }
    // Default: first child element of the host
    return this.firstElementChild
  }

  #setupTriggerListeners(): void {
    this.#triggerEl = this.#getTriggerElement()
    if (!this.#triggerEl) return

    this.#triggerEl.addEventListener('mouseenter', this.#handleMouseEnter)
    this.#triggerEl.addEventListener('mouseleave', this.#handleMouseLeave)
    this.#triggerEl.addEventListener('focusin', this.#handleFocusIn)
    this.#triggerEl.addEventListener('focusout', this.#handleFocusOut)
    this.#triggerEl.addEventListener('touchstart', this.#handleTouchStart, { passive: true })
    this.#triggerEl.addEventListener('touchend', this.#handleTouchEnd)

    // Listen for scroll to hide the tooltip
    window.addEventListener('scroll', this.#handleScroll, { capture: true, passive: true })
  }

  #cleanupTriggerListeners(): void {
    if (this.#triggerEl) {
      this.#triggerEl.removeEventListener('mouseenter', this.#handleMouseEnter)
      this.#triggerEl.removeEventListener('mouseleave', this.#handleMouseLeave)
      this.#triggerEl.removeEventListener('focusin', this.#handleFocusIn)
      this.#triggerEl.removeEventListener('focusout', this.#handleFocusOut)
      this.#triggerEl.removeEventListener('touchstart', this.#handleTouchStart)
      this.#triggerEl.removeEventListener('touchend', this.#handleTouchEnd)
      this.#triggerEl = null
    }

    window.removeEventListener('scroll', this.#handleScroll, { capture: true })
  }

  #clearTimers(): void {
    if (this.#showTimeout) {
      clearTimeout(this.#showTimeout)
      this.#showTimeout = null
    }
    if (this.#hideTimeout) {
      clearTimeout(this.#hideTimeout)
      this.#hideTimeout = null
    }
    if (this.#longPressTimeout) {
      clearTimeout(this.#longPressTimeout)
      this.#longPressTimeout = null
    }
  }

  #scheduleShow(): void {
    this.#clearTimers()
    if (this.showDelay > 0) {
      this.#showTimeout = setTimeout(() => {
        this.show()
      }, this.showDelay)
    } else {
      this.show()
    }
  }

  #scheduleHide(): void {
    this.#clearTimers()
    if (this.hideDelay > 0) {
      this.#hideTimeout = setTimeout(() => {
        this.hide()
      }, this.hideDelay)
    } else {
      this.hide()
    }
  }

  // ── Event Handlers ──────────────────────────────────
  #handleMouseEnter = (): void => {
    this.#scheduleShow()
  }

  #handleMouseLeave = (): void => {
    this.#scheduleHide()
  }

  #handleFocusIn = (): void => {
    this.#scheduleShow()
  }

  #handleFocusOut = (): void => {
    this.#scheduleHide()
  }

  #handleKeydown = (e: KeyboardEvent): void => {
    if (e.key === 'Escape' && this.open) {
      this.#clearTimers()
      this.hide()
    }
  }

  #handleScroll = (): void => {
    if (this.open) {
      this.#clearTimers()
      this.hide()
    }
  }

  #handleTouchStart = (): void => {
    if (this.open) {
      // Second tap: hide
      this.#clearTimers()
      this.hide()
      this.#touchShown = false
      return
    }

    // Long-press: show after delay
    this.#longPressTimeout = setTimeout(() => {
      this.show()
      this.#touchShown = true
    }, 500)
  }

  #handleTouchEnd = (): void => {
    if (this.#longPressTimeout) {
      clearTimeout(this.#longPressTimeout)
      this.#longPressTimeout = null
    }
  }

  #updateAriaDescribedBy(show: boolean): void {
    const trigger = this.#getTriggerElement()
    if (!trigger) return

    if (show) {
      trigger.setAttribute('aria-describedby', this._tooltipId)
    } else {
      trigger.removeAttribute('aria-describedby')
    }
  }

  #positionWithJS(): void {
    const trigger = this.#getTriggerElement()
    if (!trigger || !this._tooltipEl) return

    const triggerRect = trigger.getBoundingClientRect()
    const tooltipRect = this._tooltipEl.getBoundingClientRect()
    const gap = 6

    let top = 0
    let left = 0

    switch (this.placement) {
      case 'top':
        top = triggerRect.top - tooltipRect.height - gap
        left = triggerRect.left + triggerRect.width / 2 - tooltipRect.width / 2
        break
      case 'bottom':
        top = triggerRect.bottom + gap
        left = triggerRect.left + triggerRect.width / 2 - tooltipRect.width / 2
        break
      case 'left':
        top = triggerRect.top + triggerRect.height / 2 - tooltipRect.height / 2
        left = triggerRect.left - tooltipRect.width - gap
        break
      case 'right':
        top = triggerRect.top + triggerRect.height / 2 - tooltipRect.height / 2
        left = triggerRect.right + gap
        break
    }

    this._tooltipEl.style.top = `${top}px`
    this._tooltipEl.style.left = `${left}px`
  }

  // ── Render ──────────────────────────────────────────
  override render() {
    return html`
      <slot @slotchange=${this.#handleSlotChange}></slot>
      <div
        part="tooltip"
        id=${this._tooltipId}
        role="tooltip"
        data-placement=${this.placement}
      >
        ${this.content ?? html`<slot name="content"></slot>`}
        <div part="arrow"></div>
      </div>
    `
  }

  #handleSlotChange = (): void => {
    this.#cleanupTriggerListeners()
    this.#setupTriggerListeners()
  }
}

// ── Declaration ──────────────────────────────────────
declare global {
  interface HTMLElementTagNameMap {
    'sys-tooltip': SysTooltip
  }
}
