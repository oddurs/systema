import { html, nothing } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import { SysBaseElement } from '@systema/core'
import { toggleItemStyles } from './toggle-item.styles.js'

@customElement('sys-toggle-item')
export class SysToggleItem extends SysBaseElement {
  static override styles = toggleItemStyles

  @property({ reflect: true })
  accessor value = ''

  @property({ type: Boolean, reflect: true })
  accessor disabled = false

  @property({ type: Boolean, reflect: true })
  accessor selected = false

  /**
   * Whether the parent group is in multiple-select mode.
   * Set by SysToggleGroup — not intended for direct use.
   */
  @property({ type: Boolean, attribute: false })
  accessor multiple = false

  get buttonElement(): HTMLElement | null {
    return this.shadowRoot?.querySelector('[part="base"]') ?? null
  }

  #onClick(): void {
    if (this.disabled) return
    this.emit('sys-toggle-item-click', { value: this.value })
  }

  #onKeydown(e: KeyboardEvent): void {
    if (this.disabled) return
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      this.#onClick()
    }
  }

  override render() {
    const ariaAttr = this.multiple
      ? { 'aria-pressed': String(this.selected) }
      : { 'aria-checked': String(this.selected), role: 'radio' }

    return html`
      <button
        part="base"
        role=${ariaAttr.role ?? nothing}
        aria-pressed=${ariaAttr['aria-pressed'] ?? nothing}
        aria-checked=${ariaAttr['aria-checked'] ?? nothing}
        ?disabled=${this.disabled}
        tabindex=${this.tabIndex}
        @click=${this.#onClick}
        @keydown=${this.#onKeydown}
      >
        <slot></slot>
      </button>
    `
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sys-toggle-item': SysToggleItem
  }
}
