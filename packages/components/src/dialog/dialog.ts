// ─── Imports ───────────────────────────────────────────
import { html, nothing } from 'lit'
import { customElement, property, query, state } from 'lit/decorators.js'
import { SysBaseElement } from '@systema/core'
import { styles } from './dialog.styles.js'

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

  @property()
  accessor label: string | undefined

  @property({ attribute: 'return-value' })
  accessor returnValue = ''

  // ── Internal State (@state) ─────────────────────────
  @state()
  private accessor _hasHeader = false

  @state()
  private accessor _hasFooter = false

  // ── Queries (@query) ────────────────────────────────
  @query('[part="dialog"]')
  private accessor _dialogEl!: HTMLDialogElement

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

    if (!this.closeOnEscape) {
      return
    }

    this.emit('sys-cancel')
    this.open = false
  }

  #handleBackdropClick = (e: MouseEvent): void => {
    if (!this.closeOnBackdrop || !this.modal) return

    // The backdrop click triggers on the dialog element itself,
    // not on any child. Check if click target is the dialog element.
    const rect = this._dialogEl.getBoundingClientRect()
    const clickedInside =
      e.clientX >= rect.left &&
      e.clientX <= rect.right &&
      e.clientY >= rect.top &&
      e.clientY <= rect.bottom

    if (!clickedInside) {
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

  // ── Render ──────────────────────────────────────────
  override render() {
    return html`
      <dialog
        part="dialog"
        aria-label=${this.label || nothing}
        @cancel=${this.#handleCancel}
        @click=${this.#handleBackdropClick}
        @keydown=${this.#handleKeydown}
      >
        <div part="header">
          <div class="header-content">
            <slot
              name="header"
              @slotchange=${this.#handleHeaderSlotChange}
            ></slot>
          </div>
          <slot name="close-button">
            <button
              part="close-button"
              aria-label="Close"
              @click=${() => this.close()}
            >
              &#x2715;
            </button>
          </slot>
        </div>

        <div part="body">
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
