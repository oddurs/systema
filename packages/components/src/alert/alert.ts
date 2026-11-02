import { html, nothing } from 'lit'
import { customElement, property, state } from 'lit/decorators.js'
import { SysBaseElement, prefersReducedMotion } from '@systema/core'
import { styles } from './alert.styles.js'
import {
  iconInfo,
  iconCircleCheck,
  iconTriangleAlert,
  iconCircleX,
  iconX,
} from '../_internal/icons.js'

export type AlertVariant = 'info' | 'success' | 'warning' | 'error'

const icons = {
  info: iconInfo(),
  success: iconCircleCheck(),
  warning: iconTriangleAlert(),
  error: iconCircleX(),
} as const

const closeIcon = iconX()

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

  #onTitleSlotChange(e: Event): void {
    const slot = e.target as HTMLSlotElement
    this.toggleAttribute('has-title', slot.assignedNodes({ flatten: true }).length > 0)
  }

  #onActionSlotChange(e: Event): void {
    const slot = e.target as HTMLSlotElement
    this.toggleAttribute('has-action', slot.assignedNodes({ flatten: true }).length > 0)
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
            <slot name="title" @slotchange=${this.#onTitleSlotChange}></slot>
          </span>
          <span part="description">
            <slot></slot>
          </span>
          <span part="action">
            <slot name="action" @slotchange=${this.#onActionSlotChange}></slot>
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
