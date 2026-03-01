import { html, nothing } from 'lit'
import { customElement, property, state } from 'lit/decorators.js'
import { SysBaseElement } from '@systema/core'
import { styles } from './toast.styles.js'

export type ToastVariant = 'info' | 'success' | 'warning' | 'error'

const VARIANT_ICONS: Record<ToastVariant, string> = {
  info: '\u2139\uFE0F',
  success: '\u2705',
  warning: '\u26A0\uFE0F',
  error: '\u274C',
}

/**
 * Calculates reading time based on word count.
 * Formula: max(6000, baseDuration + wordCount * 80) ms
 */
export function calculateReadingTime(message: string, baseDuration: number): number {
  const wordCount = message.trim().split(/\s+/).filter(Boolean).length
  return Math.max(6000, baseDuration + wordCount * 80)
}

@customElement('sys-toast')
export class SysToast extends SysBaseElement {
  static override styles = styles

  @property({ reflect: true })
  accessor variant: ToastVariant = 'info'

  @property()
  accessor message: string = ''

  @property({ type: Number })
  accessor duration: number = 5000

  @property({ type: Boolean, reflect: true })
  accessor dismissible: boolean = true

  @property()
  accessor actionText: string | undefined

  @property({ attribute: false })
  accessor actionCallback: (() => void) | undefined

  @property({ attribute: false })
  accessor toastId: string = ''

  /** When true, duration is auto-calculated from message word count. */
  @property({ type: Boolean, attribute: 'auto-duration' })
  accessor autoDuration: boolean = false

  /** Show countdown progress bar (defaults to true when duration > 0). */
  @property({ type: Boolean, attribute: 'show-progress' })
  accessor showProgress: boolean = true

  @state()
  private accessor _paused: boolean = false

  #timerId: ReturnType<typeof setTimeout> | undefined
  #remaining: number = 0
  #startTime: number = 0
  #progressEl: HTMLElement | null = null
  #progressAnimation: Animation | null = null

  override connectedCallback(): void {
    super.connectedCallback()
    this.addEventListener('mouseenter', this.#handleMouseEnter)
    this.addEventListener('mouseleave', this.#handleMouseLeave)
  }

  protected override firstUpdated(): void {
    this.#progressEl = this.shadowRoot?.querySelector('[part="progress-bar"]') ?? null
    this.#startAutoDismiss()
  }

  override disconnectedCallback(): void {
    this.removeEventListener('mouseenter', this.#handleMouseEnter)
    this.removeEventListener('mouseleave', this.#handleMouseLeave)
    this.#clearTimer()
    this.#cancelProgressAnimation()
    super.disconnectedCallback()
  }

  /** Returns the effective duration, accounting for auto-duration mode. */
  get effectiveDuration(): number {
    if (this.autoDuration && this.message) {
      return calculateReadingTime(this.message, this.duration)
    }
    return this.duration
  }

  #startAutoDismiss(): void {
    const dur = this.effectiveDuration
    if (dur <= 0) return
    this.#remaining = dur
    this.#startProgressAnimation(dur)
    this.#resumeTimer()
  }

  #resumeTimer(): void {
    if (this.#remaining <= 0) return
    this.#startTime = Date.now()
    this.#timerId = setTimeout(() => {
      this.dismiss()
    }, this.#remaining)
  }

  #pauseTimer(): void {
    if (this.#timerId !== undefined) {
      clearTimeout(this.#timerId)
      this.#timerId = undefined
      const elapsed = Date.now() - this.#startTime
      this.#remaining = Math.max(0, this.#remaining - elapsed)
    }
    this.#pauseProgressAnimation()
    this._paused = true
  }

  #resumeAfterPause(): void {
    this._paused = false
    this.#resumeProgressAnimation()
    this.#resumeTimer()
  }

  #clearTimer(): void {
    if (this.#timerId !== undefined) {
      clearTimeout(this.#timerId)
      this.#timerId = undefined
    }
  }

  // ── Progress bar animation ────────────────────────
  #startProgressAnimation(totalDuration: number): void {
    if (!this.showProgress) return
    // Defer until after render so the element exists
    this.updateComplete.then(() => {
      this.#progressEl = this.shadowRoot?.querySelector('[part="progress-bar"]') ?? null
      if (!this.#progressEl || typeof this.#progressEl.animate !== 'function') return

      this.#progressAnimation = this.#progressEl.animate(
        [{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }],
        { duration: totalDuration, easing: 'linear', fill: 'forwards' },
      )
    })
  }

  #pauseProgressAnimation(): void {
    if (this.#progressAnimation) {
      this.#progressAnimation.pause()
    }
  }

  #resumeProgressAnimation(): void {
    if (this.#progressAnimation) {
      this.#progressAnimation.play()
    }
  }

  #cancelProgressAnimation(): void {
    if (this.#progressAnimation) {
      this.#progressAnimation.cancel()
      this.#progressAnimation = null
    }
  }

  // ── Event Handlers ────────────────────────────────
  #handleMouseEnter = (): void => {
    this.#pauseTimer()
  }

  #handleMouseLeave = (): void => {
    this.#resumeAfterPause()
  }

  #handleAction = (): void => {
    this.actionCallback?.()
    this.emit('sys-toast-action', { id: this.toastId })
  }

  #handleClose = (): void => {
    this.dismiss()
  }

  dismiss(): void {
    this.#clearTimer()
    this.#cancelProgressAnimation()
    this.setAttribute('removing', '')
    this.emit('sys-toast-dismiss', { id: this.toastId })

    const onAnimationEnd = () => {
      this.removeEventListener('animationend', onAnimationEnd)
      this.remove()
    }
    this.addEventListener('animationend', onAnimationEnd)

    // Fallback removal if animationend doesn't fire (jsdom)
    setTimeout(() => {
      if (this.parentNode) {
        this.remove()
      }
    }, 300)
  }

  override render() {
    const isAssertive = this.variant === 'warning' || this.variant === 'error'
    const role = isAssertive ? 'alert' : 'status'
    const ariaLive = isAssertive ? 'assertive' : 'polite'
    const dur = this.effectiveDuration

    return html`
      <div
        part="base"
        role=${role}
        aria-live=${ariaLive}
      >
        <span part="icon" aria-hidden="true">${VARIANT_ICONS[this.variant]}</span>
        <span part="message">${this.message}</span>
        ${this.actionText
          ? html`<button part="action" @click=${this.#handleAction}>${this.actionText}</button>`
          : nothing}
        ${this.dismissible
          ? html`<button part="close-button" aria-label="Dismiss" @click=${this.#handleClose}>\u2715</button>`
          : nothing}
        ${this.showProgress && dur > 0
          ? html`<div part="progress-bar" aria-hidden="true"></div>`
          : nothing}
      </div>
    `
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sys-toast': SysToast
  }
}
