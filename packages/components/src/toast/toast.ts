import { html, nothing } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import { SysBaseElement } from '@systema/core'
import { styles } from './toast.styles.js'

export type ToastVariant = 'info' | 'success' | 'warning' | 'error'

const VARIANT_ICONS: Record<ToastVariant, string> = {
  info: '\u2139\uFE0F',
  success: '\u2705',
  warning: '\u26A0\uFE0F',
  error: '\u274C',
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

  #timerId: ReturnType<typeof setTimeout> | undefined
  #remaining: number = 0
  #startTime: number = 0

  override connectedCallback(): void {
    super.connectedCallback()
    this.addEventListener('mouseenter', this.#handleMouseEnter)
    this.addEventListener('mouseleave', this.#handleMouseLeave)
  }

  protected override firstUpdated(): void {
    this.#startAutoDismiss()
  }

  override disconnectedCallback(): void {
    this.removeEventListener('mouseenter', this.#handleMouseEnter)
    this.removeEventListener('mouseleave', this.#handleMouseLeave)
    this.#clearTimer()
    super.disconnectedCallback()
  }

  #startAutoDismiss(): void {
    if (this.duration <= 0) return
    this.#remaining = this.duration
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
  }

  #clearTimer(): void {
    if (this.#timerId !== undefined) {
      clearTimeout(this.#timerId)
      this.#timerId = undefined
    }
  }

  #handleMouseEnter = (): void => {
    this.#pauseTimer()
  }

  #handleMouseLeave = (): void => {
    this.#resumeTimer()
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

    return html`
      <div
        part="toast"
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
      </div>
    `
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sys-toast': SysToast
  }
}
