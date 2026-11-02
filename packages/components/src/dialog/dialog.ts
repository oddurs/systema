// ─── Imports ───────────────────────────────────────────
import { html, nothing } from 'lit'
import { customElement, property, query, state } from 'lit/decorators.js'
import { classMap } from 'lit/directives/class-map.js'
import {
  SysBaseElement,
  setDefaultAnimation,
  getAnimation,
  easings,
} from '@systema/core'
import type { CloseSource } from '@systema/core'
import { styles } from './dialog.styles.js'
import { iconX } from '../_internal/icons.js'

// ─── Size presets (inline-size) ─────────────────────────
export type DialogSize = 'sm' | 'md' | 'lg' | 'xl' | 'full'

const sizeMap: Record<DialogSize, string> = {
  sm: '28rem',
  md: '32rem',
  lg: '40rem',
  xl: '48rem',
  full: '100vw',
}

// ─── Register default animations ────────────────────────
setDefaultAnimation('sys-dialog', 'dialog.show', {
  keyframes: [
    { opacity: 0, transform: 'scale(0.95)' },
    { opacity: 1, transform: 'scale(1)' },
  ],
  options: { duration: 150, easing: easings.spring, fill: 'both' },
})

setDefaultAnimation('sys-dialog', 'dialog.hide', {
  keyframes: [
    { opacity: 1, transform: 'scale(1)' },
    { opacity: 0, transform: 'scale(0.95)' },
  ],
  options: { duration: 100, easing: easings.exit, fill: 'both' },
})

setDefaultAnimation('sys-dialog', 'dialog.backdrop-show', {
  keyframes: [{ opacity: 0 }, { opacity: 1 }],
  options: { duration: 200, easing: easings.entrance, fill: 'both' },
})

setDefaultAnimation('sys-dialog', 'dialog.backdrop-hide', {
  keyframes: [{ opacity: 1 }, { opacity: 0 }],
  options: { duration: 200, easing: easings.exit, fill: 'both' },
})

setDefaultAnimation('sys-dialog', 'dialog.deny-close', {
  keyframes: [
    { transform: 'scale(1)' },
    { transform: 'scale(1.01)' },
    { transform: 'scale(1)' },
    { transform: 'scale(1.01)' },
    { transform: 'scale(1)' },
  ],
  options: { duration: 300, easing: easings.standard, fill: 'both' },
})

// ─── Component ─────────────────────────────────────────
@customElement('sys-dialog')
export class SysDialog extends SysBaseElement {
  // ── Static ──────────────────────────────────────────
  static override styles = styles

  // ── Reactive Properties (@property) ─────────────────
  @property({ type: Boolean, reflect: true })
  accessor open = false

  @property({ type: Boolean, reflect: true })
  accessor modal = true

  @property({ type: Boolean, attribute: 'close-on-escape' })
  accessor closeOnEscape = true

  @property({ type: Boolean, attribute: 'close-on-backdrop' })
  accessor closeOnBackdrop = true

  @property({ type: Boolean, attribute: 'deny-close' })
  accessor denyClose = false

  @property()
  accessor label: string | undefined

  @property({ attribute: 'return-value' })
  accessor returnValue = ''

  @property({ reflect: true })
  accessor size: DialogSize | undefined

  // ── Internal State (@state) ─────────────────────────
  @state()
  private accessor _hasHeader = false

  @state()
  private accessor _hasFooter = false

  @state()
  private accessor _scrolledTop = false

  @state()
  private accessor _scrolledBottom = false

  // ── Queries (@query) ────────────────────────────────
  @query('[part="base"]')
  private accessor _dialogEl!: HTMLDialogElement

  @query('[part="panel"]')
  private accessor _panelEl!: HTMLDivElement

  @query('[part="body"]')
  private accessor _bodyEl!: HTMLDivElement

  // ── Private fields ─────────────────────────────────
  #triggerElement: HTMLElement | null = null
  #previousOverflow = ''

  // ── Lifecycle ───────────────────────────────────────
  override connectedCallback(): void {
    super.connectedCallback()
  }

  override disconnectedCallback(): void {
    this.#restoreBodyScroll()
    super.disconnectedCallback()
  }

  override updated(changed: Map<string, unknown>): void {
    if (changed.has('open')) {
      if (this.open) {
        this.#openDialog()
      } else if (changed.get('open') === true) {
        this.#closeDialog()
      }
    }
  }

  // ── Public Methods ──────────────────────────────────
  show(): void {
    this.modal = false
    this.open = true
  }

  showModal(): void {
    this.modal = true
    this.open = true
  }

  close(returnValue?: string): void {
    if (returnValue !== undefined) {
      this.returnValue = returnValue
    }
    this.open = false
  }

  /**
   * Request to close the dialog from a specific source.
   * If `deny-close` is set or `sys-request-close` is cancelled,
   * plays the deny-close animation instead of closing.
   */
  async requestClose(source: CloseSource): Promise<void> {
    const allowed = this.emit('sys-request-close', { source }, { cancelable: true })
    if (!allowed) {
      await this.#playDenyClose()
      return
    }
    this.close()
  }

  // ── Private Methods ─────────────────────────────────
  #openDialog(): void {
    if (!this._dialogEl) return

    // Store trigger element for focus restoration
    this.#triggerElement = document.activeElement as HTMLElement | null

    if (this.modal) {
      this._dialogEl.showModal()
      this.#lockBodyScroll()
    } else {
      this._dialogEl.show()
    }

    // Check scroll state after open
    this.updateComplete.then(() => this.#updateScrollShadows())

    this.emit('sys-open', { modal: this.modal })
  }

  #closeDialog(): void {
    if (!this._dialogEl) return

    this._dialogEl.close(this.returnValue)

    if (this.modal) {
      this.#restoreBodyScroll()
    }

    this.emit('sys-close', { returnValue: this.returnValue })

    // Restore focus to trigger element
    if (this.#triggerElement) {
      this.#triggerElement.focus()
      this.#triggerElement = null
    }
  }

  #handleCancel = (e: Event): void => {
    e.preventDefault()

    if (this.denyClose) {
      this.requestClose('keyboard')
      return
    }

    if (!this.closeOnEscape) {
      return
    }

    this.emit('sys-cancel')
    this.open = false
  }

  #handleBackdropClick = (e: MouseEvent): void => {
    if (!this.modal) return

    // The backdrop click triggers on the dialog element itself,
    // not on any child. Check if click target is the dialog element.
    const rect = this._dialogEl.getBoundingClientRect()
    const clickedInside =
      e.clientX >= rect.left &&
      e.clientX <= rect.right &&
      e.clientY >= rect.top &&
      e.clientY <= rect.bottom

    if (!clickedInside) {
      if (this.denyClose) {
        this.requestClose('backdrop')
        return
      }

      if (!this.closeOnBackdrop) return

      this.emit('sys-cancel')
      this.open = false
    }
  }

  #handleKeydown = (e: KeyboardEvent): void => {
    if (e.key === 'Escape') {
      // Let the native cancel event handler manage this.
      // The native dialog fires a 'cancel' event on Escape.
      return
    }
  }

  #handleCloseButtonClick = (): void => {
    if (this.denyClose) {
      this.requestClose('close-button')
      return
    }
    this.close()
  }

  async #playDenyClose(): Promise<void> {
    const panel = this._panelEl
    if (!panel) return

    const config = getAnimation(this, 'dialog.deny-close')
    if (!config) return

    if (typeof Element.prototype.animate !== 'function') return

    const animation = panel.animate(config.keyframes, config.options)
    await animation.finished
  }

  #lockBodyScroll(): void {
    this.#previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
  }

  #restoreBodyScroll(): void {
    document.body.style.overflow = this.#previousOverflow
    this.#previousOverflow = ''
  }

  #handleHeaderSlotChange = (e: Event): void => {
    const slot = e.target as HTMLSlotElement
    this._hasHeader = slot.assignedNodes({ flatten: true }).length > 0
  }

  #handleFooterSlotChange = (e: Event): void => {
    const slot = e.target as HTMLSlotElement
    this._hasFooter = slot.assignedNodes({ flatten: true }).length > 0
  }

  #handleBodyScroll = (): void => {
    this.#updateScrollShadows()
  }

  #updateScrollShadows(): void {
    const body = this._bodyEl
    if (!body) return

    const { scrollTop, scrollHeight, clientHeight } = body
    this._scrolledTop = scrollTop > 0
    this._scrolledBottom = scrollTop + clientHeight < scrollHeight - 1
  }

  // ── Render ──────────────────────────────────────────
  override render() {
    const sizeValue = this.size ? sizeMap[this.size] : undefined

    return html`
      <dialog
        part="base"
        aria-label=${this.label || nothing}
        @cancel=${this.#handleCancel}
        @click=${this.#handleBackdropClick}
        @keydown=${this.#handleKeydown}
        style=${sizeValue ? `--_dialog-size: ${sizeValue}` : nothing}
      >
        <div
          part="panel"
          class=${classMap({
            'panel': true,
            'panel--full': this.size === 'full',
          })}
        >
          <div part="header">
            <div part="title" class="header-content">
              <slot
                name="header"
                @slotchange=${this.#handleHeaderSlotChange}
              ></slot>
            </div>
            <div part="header-actions">
              <slot name="header-actions"></slot>
              <slot name="close-button">
                <button
                  part="close-button"
                  aria-label="Close"
                  @click=${this.#handleCloseButtonClick}
                >
                  ${iconX()}
                </button>
              </slot>
            </div>
          </div>

          <div
            part="body"
            class=${classMap({
              'body': true,
              'body--scroll-top': this._scrolledTop,
              'body--scroll-bottom': this._scrolledBottom,
            })}
            @scroll=${this.#handleBodyScroll}
          >
            <slot></slot>
          </div>

          <div
            part="footer"
            style=${this._hasFooter ? nothing : 'display:none'}
          >
            <slot
              name="footer"
              @slotchange=${this.#handleFooterSlotChange}
            ></slot>
          </div>
        </div>
      </dialog>
    `
  }
}

// ── Declaration ──────────────────────────────────────
declare global {
  interface HTMLElementTagNameMap {
    'sys-dialog': SysDialog
  }
}
