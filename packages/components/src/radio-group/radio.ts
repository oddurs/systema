import { html } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import { SysBaseElement } from '@systema/core'
import { radioStyles } from './radio.styles.js'

@customElement('sys-radio')
export class SysRadio extends SysBaseElement {
  static override styles = radioStyles

  @property({ reflect: true })
  accessor value = ''

  @property({ type: Boolean, reflect: true })
  accessor disabled = false

  @property({ type: Boolean, reflect: true })
  accessor checked = false

  get radioElement(): HTMLElement | null {
    return this.shadowRoot?.querySelector('[part="control"]') ?? null
  }

  #select(): void {
    if (this.disabled) return
    this.emit('sys-radio-select', { value: this.value })
  }

  #onKeydown(e: KeyboardEvent): void {
    if (this.disabled) return
    if (e.key === ' ') {
      e.preventDefault()
      this.#select()
    }
  }

  override render() {
    return html`
      <label part="base">
        <span
          part="control"
          role="radio"
          aria-checked=${String(this.checked)}
          tabindex=${this.tabIndex}
          @click=${this.#select}
          @keydown=${this.#onKeydown}
        >
          <span part="indicator"
            >${this.checked ? html`<span class="dot"></span>` : ''}</span
          >
        </span>
        <slot></slot>
      </label>
    `
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sys-radio': SysRadio
  }
}
