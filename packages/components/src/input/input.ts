import { html, nothing } from 'lit'
import { customElement, property, state, query } from 'lit/decorators.js'
import { ifDefined } from 'lit/directives/if-defined.js'
import { live } from 'lit/directives/live.js'
import {
  SysBaseElement,
  FormMixin,
  SizeMixin,
  DisabledMixin,
  AnimatableMixin,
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
export class SysInput extends AnimatableMixin(
  DisabledMixin(SizeMixin(FormMixin(SysBaseElement))),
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

  @property({ type: Boolean, attribute: 'show-count' })
  accessor showCount = false

  @property({ type: Number })
  accessor min: number | undefined

  @property({ type: Number })
  accessor max: number | undefined

  @property({ type: Number })
  accessor step: number | undefined

  @state()
  private accessor _passwordVisible = false

  @state()
  private accessor _prevError = false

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

    // Animate shake on error transition (false -> true)
    if (changed.has('error') && this.error && !this._prevError) {
      const base = this.shadowRoot?.querySelector('[part="base"]') as HTMLElement | null
      if (base && typeof base.animate === 'function') {
        base.animate(
          [
            { transform: 'translateX(0)' },
            { transform: 'translateX(-4px)' },
            { transform: 'translateX(4px)' },
            { transform: 'translateX(-4px)' },
            { transform: 'translateX(4px)' },
            { transform: 'translateX(0)' },
          ],
          {
            duration: 300,
            easing: 'ease',
            fill: 'both' as FillMode,
          },
        )
      }
    }
    this._prevError = this.error
  }

  get showClearButton(): boolean {
    return this.value.length > 0 || this.type === 'search'
  }

  get showPasswordToggle(): boolean {
    return this.type === 'password'
  }

  get showSearchIcon(): boolean {
    return this.type === 'search'
  }

  get showNumberButtons(): boolean {
    return this.type === 'number'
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

  #incrementNumber = (): void => {
    if (!this._input) return
    this._input.stepUp()
    this.value = this._input.value
    this.#syncValidity()
    this.emit('sys-input', { value: this.value })
    this.emit('sys-change', { value: this.value })
  }

  #decrementNumber = (): void => {
    if (!this._input) return
    this._input.stepDown()
    this.value = this._input.value
    this.#syncValidity()
    this.emit('sys-input', { value: this.value })
    this.emit('sys-change', { value: this.value })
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

  get #characterCountText(): string {
    if (this.maxlength != null) {
      return `${this.value.length}/${this.maxlength}`
    }
    return `${this.value.length}`
  }

  override render() {
    const hasError = this.error
    const describedBy = undefined

    return html`
      <div part="base">
        ${this.showSearchIcon
          ? html`<span part="prefix" class="search-icon" aria-hidden="true">\u{1F50D}</span>`
          : html`<slot name="prefix"><span part="prefix"></span></slot>`}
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
          min=${ifDefined(this.min)}
          max=${ifDefined(this.max)}
          step=${ifDefined(this.step)}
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
        ${this.showNumberButtons
          ? html`
              <span part="number-buttons" class="number-buttons">
                <button
                  type="button"
                  class="number-btn number-btn-up"
                  @click=${this.#incrementNumber}
                  aria-label="Increment"
                  tabindex="-1"
                >\u25B2</button>
                <button
                  type="button"
                  class="number-btn number-btn-down"
                  @click=${this.#decrementNumber}
                  aria-label="Decrement"
                  tabindex="-1"
                >\u25BC</button>
              </span>`
          : nothing}
        ${this.showCount
          ? html`<span part="character-count" aria-live="polite">${this.#characterCountText}</span>`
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
