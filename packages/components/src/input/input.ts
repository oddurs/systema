import { html, nothing } from 'lit'
import { customElement, property, state, query } from 'lit/decorators.js'
import { ifDefined } from 'lit/directives/if-defined.js'
import { live } from 'lit/directives/live.js'
import {
  SysBaseElement,
  FormMixin,
  SizeMixin,
  DisabledMixin,
} from '@systema/core'
import { styles } from './input.styles.js'

export type SysInputType =
  | 'text'
  | 'email'
  | 'password'
  | 'number'
  | 'search'
  | 'tel'
  | 'url'

@customElement('sys-input')
export class SysInput extends DisabledMixin(
  SizeMixin(FormMixin(SysBaseElement)),
) {
  static override styles = styles

  static override shadowRootOptions = {
    ...SysBaseElement.shadowRootOptions,
    delegatesFocus: true,
  }

  @property()
  accessor value = ''

  @property({ reflect: true })
  accessor type: SysInputType = 'text'

  @property()
  accessor placeholder: string | undefined

  @property({ type: Boolean, reflect: true })
  accessor required = false

  @property({ type: Number, attribute: 'minlength' })
  accessor minlength: number | undefined

  @property({ type: Number, attribute: 'maxlength' })
  accessor maxlength: number | undefined

  @property()
  accessor pattern: string | undefined

  @property({ type: Boolean, reflect: true })
  accessor readonly = false

  @property()
  accessor name: string | undefined

  @property()
  accessor autocomplete: string | undefined

  @property({ type: Boolean, reflect: true })
  accessor error = false

  @state()
  private accessor _passwordVisible = false

  @query('[part="input"]')
  private accessor _input!: HTMLInputElement

  #defaultValue = ''

  override connectedCallback(): void {
    super.connectedCallback()
    this.#defaultValue = this.value
  }

  override updated(changed: Map<string, unknown>): void {
    super.updated(changed)

    if (changed.has('value')) {
      this.setFormValue(this.value)
      this.#syncValidity()
    }
  }

  get showClearButton(): boolean {
    return this.value.length > 0 || this.type === 'search'
  }

  get showPasswordToggle(): boolean {
    return this.type === 'password'
  }

  override formResetCallback(): void {
    this.value = this.#defaultValue
    this._passwordVisible = false
  }

  override formStateRestoreCallback(
    state: string | FormData,
    _mode: string,
  ): void {
    if (typeof state === 'string') {
      this.value = state
    }
  }

  focus(options?: FocusOptions): void {
    this._input?.focus(options)
  }

  #handleInput = (e: Event): void => {
    const input = e.target as HTMLInputElement
    this.value = input.value
    this.#syncValidity()
    this.emit('sys-input', { value: this.value })
  }

  #handleChange = (): void => {
    this.emit('sys-change', { value: this.value })
  }

  #clearValue = (): void => {
    this.value = ''
    this.setFormValue(this.value)
    this.#syncValidity()
    this.emit('sys-input', { value: this.value })
    this.emit('sys-change', { value: this.value })
    this._input?.focus()
  }

  #togglePassword = (): void => {
    this._passwordVisible = !this._passwordVisible
  }

  #syncValidity(): void {
    if (!this._input) return
    const v = this._input.validity
    if (v.valid) {
      this.setValidity()
    } else {
      this.setValidity(
        {
          valueMissing: v.valueMissing,
          typeMismatch: v.typeMismatch,
          patternMismatch: v.patternMismatch,
          tooShort: v.tooShort,
          tooLong: v.tooLong,
          badInput: v.badInput,
        },
        this._input.validationMessage,
        this._input,
      )
    }
  }

  get #effectiveType(): string {
    if (this.type === 'password' && this._passwordVisible) {
      return 'text'
    }
    return this.type
  }

  override render() {
    const hasError = this.error
    const describedBy = undefined

    return html`
      <div part="wrapper">
        <slot name="prefix"><span part="prefix"></span></slot>
        <input
          part="input"
          .type=${this.#effectiveType}
          .value=${live(this.value)}
          placeholder=${ifDefined(this.placeholder)}
          ?required=${this.required}
          minlength=${ifDefined(this.minlength)}
          maxlength=${ifDefined(this.maxlength)}
          pattern=${ifDefined(this.pattern)}
          ?readonly=${this.readonly}
          name=${ifDefined(this.name)}
          autocomplete=${ifDefined(this.autocomplete)}
          aria-invalid=${hasError || nothing}
          aria-describedby=${ifDefined(describedBy)}
          @input=${this.#handleInput}
          @change=${this.#handleChange}
        />
        ${this.showClearButton && this.value.length > 0
          ? html`<button
              part="clear-button"
              type="button"
              @click=${this.#clearValue}
              aria-label="Clear"
            >
              \u00d7
            </button>`
          : nothing}
        ${this.showPasswordToggle
          ? html`<button
              part="password-toggle"
              type="button"
              @click=${this.#togglePassword}
              aria-label=${this._passwordVisible
                ? 'Hide password'
                : 'Show password'}
            >
              ${this._passwordVisible ? '\u25C9' : '\u25CE'}
            </button>`
          : nothing}
        <slot name="suffix"><span part="suffix"></span></slot>
      </div>
    `
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sys-input': SysInput
  }
}
