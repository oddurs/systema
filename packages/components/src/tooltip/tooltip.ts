import { html } from 'lit'
import { customElement, property, state, query } from 'lit/decorators.js'
import { SysBaseElement, setDefaultAnimation, getAnimation } from '@systema/core'
import { styles } from './tooltip.styles.js'

// ── Types ─────────────────────────────────────────────
export type SysTooltipPlacement = 'top' | 'bottom' | 'left' | 'right'

// ── Module-level warmup/cooldown state ────────────────
// Shared across ALL tooltip instances on the page.
// When any tooltip opens, we enter "warmed up" state.
// Subsequent tooltips skip the show delay while warmed up.
// After all tooltips close, a cooldown timer starts.
// Once cooldown expires, the next tooltip uses full delay again.
let _openCount = 0
let _warmedUp = false
let _cooldownTimer: ReturnType<typeof setTimeout> | null = null

function _notifyOpen(warmupMs: number): void {
  _openCount++
  if (_cooldownTimer) {
    clearTimeout(_cooldownTimer)
    _cooldownTimer = null
  }
  // After the first tooltip opens, mark as warmed up
  // (the first tooltip uses full delay; subsequent ones are instant)
  if (!_warmedUp) {
    _warmedUp = true
  }
}

function _notifyClose(cooldownMs: number): void {
  _openCount = Math.max(0, _openCount - 1)
  if (_openCount === 0) {
    _cooldownTimer = setTimeout(() => {
      _warmedUp = false
      _cooldownTimer = null
    }, cooldownMs)
  }
}

function _isWarmedUp(): boolean {
  // Warmed up only if at least one tooltip has opened AND
  // either another is still open or cooldown hasn't expired
  return _warmedUp && _openCount > 0 || (_warmedUp && _cooldownTimer !== null)
}

// Exported for testing
export function _resetWarmupState(): void {
  _openCount = 0
  _warmedUp = false
  if (_cooldownTimer) {
    clearTimeout(_cooldownTimer)
    _cooldownTimer = null
  }
}

// ── Register default animations ───────────────────────
setDefaultAnimation('sys-tooltip', 'tooltip.show', {
  keyframes: [
    { opacity: 0, transform: 'scale(0.9)' },
    { opacity: 1, transform: 'scale(1)' },
  ],
  options: { duration: 100, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'both' },
})

setDefaultAnimation('sys-tooltip', 'tooltip.hide', {
  keyframes: [
    { opacity: 1 },
    { opacity: 0 },
  ],
  options: { duration: 75, easing: 'ease-in', fill: 'both' },
})

// ── Placement → transform-origin mapping ──────────────
const ORIGIN_MAP: Record<SysTooltipPlacement, string> = {
  top: 'center bottom',
  bottom: 'center top',
  left: 'right center',
  right: 'left center',
}

// ── Opposite placement for collision flip ─────────────
const FLIP_MAP: Record<SysTooltipPlacement, SysTooltipPlacement> = {
  top: 'bottom',
  bottom: 'top',
  left: 'right',
  right: 'left',
}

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

  /** When true, the tooltip allows pointer interaction (links, buttons). */
  @property({ type: Boolean, reflect: true })
  accessor interactive: boolean = false

  @property({ type: Number, attribute: 'warmup' })
  accessor warmup: number = 1000

  @property({ type: Number, attribute: 'cooldown' })
  accessor cooldown: number = 1000

  // ── Internal State (@state) ─────────────────────────
  @state()
  private accessor _tooltipId = `sys-tooltip-${Math.random().toString(36).slice(2, 9)}`

  /** The resolved placement after collision detection. */
  @state()
  accessor effectivePlacement: SysTooltipPlacement = 'top'

  // ── Queries (@query) ────────────────────────────────
  @query('[part="base"]')
  private accessor _tooltipEl!: HTMLElement

  // ── Private Fields ──────────────────────────────────
  #showTimeout: ReturnType<typeof setTimeout> | null = null
  #hideTimeout: ReturnType<typeof setTimeout> | null = null
  #triggerEl: Element | null = null
  #longPressTimeout: ReturnType<typeof setTimeout> | null = null
  #touchShown = false
  #currentAnimation: Animation | null = null

  // ── Lifecycle ───────────────────────────────────────
  override connectedCallback(): void {
    super.connectedCallback()
    this.addEventListener('keydown', this.#handleKeydown)
  }

  override disconnectedCallback(): void {
    this.#cleanupTriggerListeners()
    this.#clearTimers()
    this.removeEventListener('keydown', this.#handleKeydown)
    if (this.open) {
      _notifyClose(this.cooldown)
    }
    super.disconnectedCallback()
  }

  override willUpdate(changed: Map<string, unknown>): void {
    // Sync effectivePlacement before render so data-placement reflects it immediately
    if (changed.has('placement')) {
      this.effectivePlacement = this.placement
    }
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

    if (changed.has('placement') && this.open) {
      this.#positionWithJS()
    }
  }

  // ── Public Methods ──────────────────────────────────
  show(): void {
    if (!this._tooltipEl) return

    this.open = true
    this.#updateAriaDescribedBy(true)
    this.effectivePlacement = this.placement
    this.#positionWithJS()

    try {
      this._tooltipEl.showPopover()
    } catch {
      this._tooltipEl.classList.add('open')
    }

    _notifyOpen(this.warmup)
    this.#runShowAnimation()
    this.emit('sys-open', { placement: this.effectivePlacement })
  }

  hide(): void {
    if (!this._tooltipEl) return

    this.open = false
    this.#updateAriaDescribedBy(false)

    _notifyClose(this.cooldown)
    this.#runHideAnimation().then(() => {
      if (!this.open) {
        try {
          this._tooltipEl?.hidePopover()
        } catch {
          this._tooltipEl?.classList.remove('open')
        }
      }
    })

    this.emit('sys-close', { placement: this.effectivePlacement })
  }

  // ── Animation Methods ─────────────────────────────
  #runShowAnimation(): void {
    if (this.#currentAnimation) {
      this.#currentAnimation.cancel()
      this.#currentAnimation = null
    }
    const config = getAnimation(this, 'tooltip.show')
    if (!config || !this._tooltipEl || typeof this._tooltipEl.animate !== 'function') return

    this._tooltipEl.style.transformOrigin = ORIGIN_MAP[this.effectivePlacement]
    this.#currentAnimation = this._tooltipEl.animate(config.keyframes, config.options)
  }

  async #runHideAnimation(): Promise<void> {
    if (this.#currentAnimation) {
      this.#currentAnimation.cancel()
      this.#currentAnimation = null
    }
    const config = getAnimation(this, 'tooltip.hide')
    if (!config || !this._tooltipEl || typeof this._tooltipEl.animate !== 'function') return

    try {
      this.#currentAnimation = this._tooltipEl.animate(config.keyframes, config.options)
      await this.#currentAnimation.finished
    } catch {
      // Animation cancelled or not supported
    }
    this.#currentAnimation = null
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

  #getEffectiveShowDelay(): number {
    // If warmed up, skip the delay entirely
    if (_isWarmedUp()) {
      return 0
    }
    return this.showDelay
  }

  #scheduleShow(): void {
    this.#clearTimers()
    const delay = this.#getEffectiveShowDelay()
    if (delay > 0) {
      this.#showTimeout = setTimeout(() => {
        this.show()
      }, delay)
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

  // ── Collision Detection ───────────────────────────
  #detectCollision(placement: SysTooltipPlacement, triggerRect: DOMRect, tooltipRect: DOMRect, gap: number): SysTooltipPlacement {
    const vw = window.innerWidth
    const vh = window.innerHeight

    switch (placement) {
      case 'top':
        if (triggerRect.top - tooltipRect.height - gap < 0) return 'bottom'
        break
      case 'bottom':
        if (triggerRect.bottom + tooltipRect.height + gap > vh) return 'top'
        break
      case 'left':
        if (triggerRect.left - tooltipRect.width - gap < 0) return 'right'
        break
      case 'right':
        if (triggerRect.right + tooltipRect.width + gap > vw) return 'left'
        break
    }
    return placement
  }

  // ── Event Handlers ──────────────────────────────────
  #handleMouseEnter = (): void => {
    this.#scheduleShow()
  }

  #handleMouseLeave = (): void => {
    // For interactive tooltips, add a small delay so user can move into tooltip
    if (this.interactive && this.open) {
      this.#clearTimers()
      this.#hideTimeout = setTimeout(() => {
        this.hide()
      }, Math.max(this.hideDelay, 100))
    } else {
      this.#scheduleHide()
    }
  }

  #handleTooltipMouseEnter = (): void => {
    if (this.interactive) {
      this.#clearTimers()
    }
  }

  #handleTooltipMouseLeave = (): void => {
    if (this.interactive) {
      this.#scheduleHide()
    }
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

    // Collision detection: auto-flip if near viewport edge
    const effectivePlacement = this.#detectCollision(this.placement, triggerRect, tooltipRect, gap)
    this.effectivePlacement = effectivePlacement

    let top = 0
    let left = 0

    switch (effectivePlacement) {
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

    // Update transform origin for animation
    this._tooltipEl.style.transformOrigin = ORIGIN_MAP[effectivePlacement]
  }

  // ── Render ──────────────────────────────────────────
  override render() {
    return html`
      <slot @slotchange=${this.#handleSlotChange}></slot>
      <div
        part="base"
        id=${this._tooltipId}
        role="tooltip"
        data-placement=${this.effectivePlacement}
        @mouseenter=${this.#handleTooltipMouseEnter}
        @mouseleave=${this.#handleTooltipMouseLeave}
      >
        <div part="body">
          ${this.content ?? html`<slot name="content"></slot>`}
        </div>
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
