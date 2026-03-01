import { html } from 'lit'
import { customElement, property, state } from 'lit/decorators.js'
import { SysBaseElement } from '@systema/core'
import { styles } from './toast-provider.styles.js'
import type { SysToast, ToastVariant } from './toast.js'
import './toast.js'

export type ToastPosition =
  | 'top-right'
  | 'top-left'
  | 'top-center'
  | 'bottom-right'
  | 'bottom-left'
  | 'bottom-center'

export interface ToastOptions {
  message: string
  variant?: ToastVariant
  duration?: number
  action?: { text: string; callback: () => void }
  dismissible?: boolean
}

let _singletonInstance: SysToastProvider | null = null
let _toastCounter = 0

@customElement('sys-toast-provider')
export class SysToastProvider extends SysBaseElement {
  static override styles = styles

  @property({ reflect: true })
  accessor position: ToastPosition = 'top-right'

  @property({ type: Number, attribute: 'max-toasts' })
  accessor maxToasts: number = 5

  @state()
  private accessor _toastIds: string[] = []

  override connectedCallback(): void {
    super.connectedCallback()
    if (_singletonInstance && _singletonInstance !== this) {
      // Reuse existing singleton
      return
    }
    _singletonInstance = this
  }

  override disconnectedCallback(): void {
    if (_singletonInstance === this) {
      _singletonInstance = null
    }
    super.disconnectedCallback()
  }

  static show(options: ToastOptions): string {
    let provider = _singletonInstance
    if (!provider) {
      provider = document.createElement('sys-toast-provider') as SysToastProvider
      document.body.appendChild(provider)
    }
    return provider.addToast(options)
  }

  addToast(options: ToastOptions): string {
    const id = `sys-toast-${++_toastCounter}`

    // Enforce max toasts by removing oldest
    while (this._toastIds.length >= this.maxToasts) {
      const oldestId = this._toastIds[0]
      const oldestToast = this.shadowRoot?.querySelector(
        `sys-toast[data-toast-id="${oldestId}"]`,
      ) as SysToast | null
      if (oldestToast) {
        oldestToast.dismiss()
      }
      this._toastIds = this._toastIds.slice(1)
    }

    this._toastIds = [...this._toastIds, id]

    // Create the toast element after render
    this.updateComplete.then(() => {
      const container = this.shadowRoot?.querySelector('[part="container"]')
      if (!container) return

      const toast = document.createElement('sys-toast') as SysToast
      toast.toastId = id
      toast.message = options.message
      toast.variant = options.variant ?? 'info'
      toast.duration = options.duration ?? 5000
      toast.dismissible = options.dismissible ?? true
      toast.setAttribute('data-toast-id', id)

      if (options.action) {
        toast.actionText = options.action.text
        toast.actionCallback = options.action.callback
      }

      toast.addEventListener('sys-toast-dismiss', () => {
        this._toastIds = this._toastIds.filter((tid) => tid !== id)
      })

      container.appendChild(toast)

      this.emit('sys-toast-show', { id })
    })

    return id
  }

  override render() {
    return html`<div part="container"></div>`
  }
}

/** Reset the singleton for testing purposes. */
export function _resetSingleton(): void {
  _singletonInstance = null
  _toastCounter = 0
}

declare global {
  interface HTMLElementTagNameMap {
    'sys-toast-provider': SysToastProvider
  }
}
