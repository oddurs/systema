import { html, nothing } from 'lit'
import { customElement, property, state } from 'lit/decorators.js'
import { SysBaseElement, prefersReducedMotion } from '@systema/core'
import { styles } from './alert.styles.js'

export type AlertVariant = 'info' | 'success' | 'warning' | 'error'

const icons = {
  info: html`<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm.75 4.75a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM10 9a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0v-3.5A.75.75 0 0 1 10 9Z"/></svg>`,
  success: html`<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm3.03 6.28a.75.75 0 0 0-1.06-1.06L9 10.19 7.78 8.97a.75.75 0 0 0-1.06 1.06l1.75 1.75a.75.75 0 0 0 1.06 0l3.5-3.5Z"/></svg>`,
  warning: html`<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M9.13 3.5a1 1 0 0 1 1.74 0l6.5 11.25A1 1 0 0 1 16.5 16.5h-13a1 1 0 0 1-.87-1.75L9.13 3.5ZM10 7.5a.75.75 0 0 0-.75.75v2.5a.75.75 0 0 0 1.5 0v-2.5A.75.75 0 0 0 10 7.5Zm.75 5.75a.75.75 0 1 0-1.5 0 .75.75 0 0 0 1.5 0Z"/></svg>`,
  error: html`<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm-1.72 5.22a.75.75 0 0 1 1.06 0L10 7.94l.66-.72a.75.75 0 1 1 1.06 1.06L11.06 9l.66.72a.75.75 0 0 1-1.06 1.06L10 10.06l-.66.72a.75.75 0 0 1-1.06-1.06L8.94 9l-.66-.72a.75.75 0 0 1 0-1.06Z"/></svg>`,
} as const

const closeIcon = html`<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z"/></svg>`

@customElement('sys-alert')
export class SysAlert extends SysBaseElement {
  static override styles = styles

  @property({ reflect: true })
  accessor variant: AlertVariant = 'info'

  @property({ type: Boolean, reflect: true })
  accessor dismissible: boolean = false

  /** Auto-dismiss duration in milliseconds. 0 means no auto-dismiss. */
  @property({ type: Number, attribute: 'auto-dismiss' })
  accessor autoDismiss: number = 0

  @state()
  private accessor _dismissed = false

  @state()
  private accessor _countdownActive = false

  #dismissTimer: ReturnType<typeof setTimeout> | undefined
  #countdownAnimation: Animation | null = null

  get #ariaRole(): 'alert' | 'status' {
    return this.variant === 'error' || this.variant === 'warning'
      ? 'alert'
      : 'status'
  }

  override connectedCallback(): void {
    super.connectedCallback()
    this.#startAutoDismiss()
  }

  override disconnectedCallback(): void {
    this.#clearAutoDismiss()
    super.disconnectedCallback()
  }

  override firstUpdated(): void {
    // Enter animation
    if (!prefersReducedMotion()) {
      const base = this.shadowRoot?.querySelector('[part="base"]') as HTMLElement
      if (base && typeof base.animate === 'function') {
        base.animate(
          [
            { opacity: 0, transform: 'translateY(-8px)' },
            { opacity: 1, transform: 'translateY(0)' },
          ],
          { duration: 200, easing: 'ease-out', fill: 'forwards' },
        )
      }
    }
  }

  override updated(changed: Map<string, unknown>): void {
    super.updated(changed)
    if (changed.has('autoDismiss')) {
      this.#clearAutoDismiss()
      this.#startAutoDismiss()
    }
  }

  #startAutoDismiss(): void {
    if (this.autoDismiss <= 0) return

    this._countdownActive = true

    this.#dismissTimer = setTimeout(() => {
      this.#handleDismiss()
    }, this.autoDismiss)

    // Start the countdown bar animation after render
    this.updateComplete.then(() => {
      const bar = this.shadowRoot?.querySelector('[part="countdown"]') as HTMLElement
      if (bar && typeof bar.animate === 'function' && !prefersReducedMotion()) {
        this.#countdownAnimation = bar.animate(
          [
            { width: '100%' },
            { width: '0%' },
          ],
          { duration: this.autoDismiss, easing: 'linear', fill: 'forwards' },
        )
      }
    })
  }

  #clearAutoDismiss(): void {
    if (this.#dismissTimer != null) {
      clearTimeout(this.#dismissTimer)
      this.#dismissTimer = undefined
    }
    this.#countdownAnimation?.cancel()
    this.#countdownAnimation = null
    this._countdownActive = false
  }

  #handleDismiss = (): void => {
    this.#clearAutoDismiss()

    // Dismiss animation
    if (!prefersReducedMotion()) {
      const base = this.shadowRoot?.querySelector('[part="base"]') as HTMLElement
      if (base && typeof base.animate === 'function') {
        const anim = base.animate(
          [
            { opacity: 1, maxHeight: `${base.offsetHeight}px` },
            { opacity: 0, maxHeight: '0px', paddingBlock: '0', marginBlock: '0' },
          ],
          { duration: 200, easing: 'ease-in', fill: 'forwards' },
        )
        anim.onfinish = () => {
          this._dismissed = true
          this.emit('sys-dismiss')
        }
        return
      }
    }

    this._dismissed = true
    this.emit('sys-dismiss')
  }

  override render() {
    if (this._dismissed) return nothing

    const defaultIcon = icons[this.variant]

    return html`
      <div part="base" role=${this.#ariaRole}>
        <span part="icon">
          <slot name="icon">${defaultIcon}</slot>
        </span>
        <div class="alert-body">
          <span part="title">
            <slot name="title"></slot>
          </span>
          <span part="description">
            <slot></slot>
          </span>
          <span part="action">
            <slot name="action"></slot>
          </span>
        </div>
        ${this.dismissible
          ? html`<button
              part="close-button"
              aria-label="Dismiss"
              @click=${this.#handleDismiss}
            >${closeIcon}</button>`
          : nothing}
        ${this._countdownActive
          ? html`<div part="countdown-track"><div part="countdown"></div></div>`
          : nothing}
      </div>
    `
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sys-alert': SysAlert
  }
}
