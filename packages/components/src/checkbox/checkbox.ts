import { html, nothing } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import type { PropertyValues } from 'lit'
import { SysBaseElement, FormMixin, SizeMixin, DisabledMixin } from '@systema/core'
import { styles } from './checkbox.styles.js'

@customElement('sys-checkbox')
export class SysCheckbox extends DisabledMixin(SizeMixin(FormMixin(SysBaseElement))) {
  static override styles = styles

  @property({ type: Boolean, reflect: true })
  accessor checked = false

  @property({ type: Boolean, reflect: true })
  accessor indeterminate = false

  @property()
  accessor value: string = 'on'

  @property({ type: Boolean, reflect: true })
  accessor required = false

  @property()
  accessor name: string | undefined

  #defaultChecked = false

  override connectedCallback(): void {
    super.connectedCallback()
    this.#defaultChecked = this.checked
  }

  override updated(changed: PropertyValues): void {
    super.updated(changed)

    if (changed.has('checked') || changed.has('value')) {
      this.setFormValue(this.checked ? this.value : null)
    }

    if (changed.has('checked') || changed.has('required')) {
      if (this.required && !this.checked) {
        this.setValidity(
          { valueMissing: true },
          'Please check this box if you want to proceed.',
        )
      } else {
        this.setValidity()
      }
    }
  }

  override formResetCallback(): void {
    this.checked = this.#defaultChecked
    this.indeterminate = false
  }

  override formStateRestoreCallback(state: string | FormData): void {
    if (typeof state === 'string') {
      this.checked = state === this.value
    }
  }

  #toggle(): void {
    if (this.disabled) return
    this.checked = !this.checked
    this.indeterminate = false
    this.emit('sys-change', { checked: this.checked, indeterminate: false })
  }

  #handleClick = (e: Event): void => {
    e.preventDefault()
    this.#toggle()
  }

  #handleKeydown = (e: KeyboardEvent): void => {
    if (e.key === ' ') {
      e.preventDefault()
      this.#toggle()
    }
  }

  override render() {
    const ariaChecked = this.indeterminate
      ? 'mixed'
      : String(this.checked)

    return html`
      <label part="label">
        <span
          part="checkbox"
          role="checkbox"
          tabindex=${this.disabled ? nothing : '0'}
          aria-checked=${ariaChecked}
          aria-required=${this.required || nothing}
          aria-disabled=${this.disabled || nothing}
          @click=${this.#handleClick}
          @keydown=${this.#handleKeydown}
        >
          <svg part="indicator" viewBox="0 0 16 16" aria-hidden="true">
            ${this.checked
              ? html`<polyline points="3.5 8 6.5 11 12.5 5"></polyline>`
              : this.indeterminate
                ? html`<line x1="4" y1="8" x2="12" y2="8"></line>`
                : nothing}
          </svg>
        </span>
        <slot></slot>
      </label>
    `
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sys-checkbox': SysCheckbox
  }
}
