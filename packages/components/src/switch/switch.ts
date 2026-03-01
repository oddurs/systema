import { html } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import { SysBaseElement, FormMixin, SizeMixin, DisabledMixin } from '@systema/core'
import type { PropertyValues } from 'lit'
import { styles } from './switch.styles.js'

@customElement('sys-switch')
export class SysSwitch extends DisabledMixin(SizeMixin(FormMixin(SysBaseElement))) {
  static override styles = styles

  @property({ type: Boolean, reflect: true })
  accessor checked = false

  @property()
  accessor value: string = 'on'

  @property()
  accessor name: string | undefined

  @property({ type: Boolean })
  accessor required = false

  #defaultChecked = false

  override connectedCallback(): void {
    super.connectedCallback()
    this.#defaultChecked = this.checked
  }

  override updated(changed: PropertyValues): void {
    super.updated(changed)

    if (changed.has('checked') || changed.has('value') || changed.has('name')) {
      this.setFormValue(this.checked ? this.value : null)
    }

    if (changed.has('required') || changed.has('checked')) {
      if (this.required && !this.checked) {
        this.setValidity({ valueMissing: true }, 'Please toggle this switch.')
      } else {
        this.setValidity()
      }
    }
  }

  override formResetCallback(): void {
    this.checked = this.#defaultChecked
  }

  override formStateRestoreCallback(state: string | FormData, _mode: string): void {
    if (typeof state === 'string') {
      this.checked = state === this.value
    }
  }

  #toggle(): void {
    if (this.disabled) return
    this.checked = !this.checked
    this.emit('sys-change', { checked: this.checked })
  }

  #handleClick = (): void => {
    this.#toggle()
  }

  #handleKeydown = (e: KeyboardEvent): void => {
    if (e.key === ' ') {
      e.preventDefault()
      this.#toggle()
    }
    // Enter should NOT toggle — per switch pattern
  }

  override render() {
    return html`
      <label part="label">
        <span
          part="switch"
          role="switch"
          tabindex=${this.disabled ? -1 : 0}
          aria-checked=${String(this.checked)}
          aria-disabled=${String(this.disabled)}
          @click=${this.#handleClick}
          @keydown=${this.#handleKeydown}
        >
          <span part="track"></span>
          <span part="thumb"></span>
        </span>
        <slot></slot>
      </label>
    `
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sys-switch': SysSwitch
  }
}
