import { html, nothing } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import { SysBaseElement } from '@systema/core'
import { tabStyles } from './tab.styles.js'

@customElement('sys-tab')
export class SysTab extends SysBaseElement {
  static override styles = tabStyles

  @property({ type: Boolean, reflect: true })
  accessor selected = false

  @property({ type: Boolean, reflect: true })
  accessor disabled = false

  @property({ type: Boolean, reflect: true })
  accessor closable = false

  @property({ reflect: true })
  accessor panel = ''

  @property({ reflect: true })
  accessor orientation: 'horizontal' | 'vertical' = 'horizontal'

  get tabElement(): HTMLElement | null {
    return this.shadowRoot?.querySelector('[part="base"]') ?? null
  }

  #handleClose(e: Event): void {
    e.stopPropagation()
    if (this.disabled) return
    this.emit('sys-close', { tab: this })
  }

  override render() {
    return html`
      <div
        part="base"
        role="tab"
        aria-selected=${String(this.selected)}
        aria-disabled=${this.disabled ? 'true' : nothing}
        tabindex=${this.tabIndex}
      >
        <slot></slot>
        ${this.closable
          ? html`
              <button
                part="close-button"
                aria-label="Close tab"
                tabindex="-1"
                @click=${this.#handleClose}
              >
                &times;
              </button>
            `
          : nothing}
      </div>
    `
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sys-tab': SysTab
  }
}
