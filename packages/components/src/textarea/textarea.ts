import { html, nothing, type PropertyValues } from 'lit'
import { customElement, property, query } from 'lit/decorators.js'
import { classMap } from 'lit/directives/class-map.js'
import { ifDefined } from 'lit/directives/if-defined.js'
import {
  SysBaseElement,
  FormMixin,
  SizeMixin,
  DisabledMixin,
} from '@systema/core'
import { styles } from './textarea.styles.js'

export type TextareaResize = 'none' | 'vertical' | 'both' | 'auto'

@customElement('sys-textarea')
export class SysTextarea extends DisabledMixin(
  SizeMixin(FormMixin(SysBaseElement)),
) {
  static override styles = styles

  static override shadowRootOptions = {
    ...SysBaseElement.shadowRootOptions,
    delegatesFocus: true,
  }

  @property()
  accessor value: string = ''

  @property()
  accessor placeholder: string | undefined

  @property({ type: Number })
  accessor rows: number = 3

  @property({ type: Number, attribute: 'minlength' })
  accessor minlength: number | undefined

  @property({ type: Number, attribute: 'maxlength' })
  accessor maxlength: number | undefined

  @property({ type: Boolean })
  accessor required: boolean = false

  @property({ type: Boolean })
  accessor readonly: boolean = false

  @property()
  accessor name: string | undefined

  @property({ reflect: true })
  accessor resize: TextareaResize = 'vertical'

  @property({ type: Boolean, attribute: 'show-count' })
  accessor showCount: boolean = false

  @query('[part="textarea"]')
  accessor _textarea!: HTMLTextAreaElement

  #defaultValue: string = ''

  override connectedCallback(): void {
    super.connectedCallback()
    this.#defaultValue = this.value
  }

  override updated(changed: PropertyValues): void {
    super.updated(changed)

    if (changed.has('value')) {
      this.setFormValue(this.value || null)
      this.#syncValidity()
    }

    if (changed.has('required') || changed.has('minlength') || changed.has('maxlength')) {
      this.#syncValidity()
    }

    if (changed.has('value') && this.resize === 'auto') {
      this.#autoResize()
    }
  }

  override formResetCallback(): void {
    this.value = this.#defaultValue
    if (this._textarea) {
      this._textarea.value = this.#defaultValue
    }
  }

  override formStateRestoreCallback(state: string | FormData, _mode: string): void {
    if (typeof state === 'string') {
      this.value = state
    }
  }

  #syncValidity(): void {
    if (!this._textarea) return
    const textarea = this._textarea

    if (!textarea.checkValidity()) {
      this.setValidity(
        {
          valueMissing: textarea.validity.valueMissing,
          tooShort: textarea.validity.tooShort,
          tooLong: textarea.validity.tooLong,
        },
        textarea.validationMessage,
        textarea,
      )
    } else {
      this.setValidity()
    }
  }

  #onInput = (e: Event): void => {
    const textarea = e.target as HTMLTextAreaElement
    this.value = textarea.value

    if (this.resize === 'auto') {
      this.#autoResize()
    }

    this.emit('sys-input', { value: this.value })
  }

  #onChange = (): void => {
    this.emit('sys-change', { value: this.value })
  }

  #autoResize(): void {
    const textarea = this._textarea
    if (!textarea) return

    // Check for CSS field-sizing support
    if (typeof CSS !== 'undefined' && CSS.supports?.('field-sizing', 'content')) return

    // JS fallback
    textarea.style.height = 'auto'
    textarea.style.height = `${textarea.scrollHeight}px`
  }

  #getCounterThreshold(): 'normal' | 'warning' | 'error' {
    if (!this.maxlength) return 'normal'
    const ratio = this.value.length / this.maxlength
    if (ratio >= 1) return 'error'
    if (ratio >= 0.9) return 'warning'
    return 'normal'
  }

  override render() {
    const resizeStyle =
      this.resize === 'auto'
        ? 'field-sizing: content;'
        : `resize: ${this.resize};`

    const showCounter = this.showCount || this.maxlength !== undefined
    const counterThreshold = this.#getCounterThreshold()

    return html`
      <div part="base">
        <textarea
          part="textarea"
          .value=${this.value}
          placeholder=${ifDefined(this.placeholder)}
          rows=${this.rows}
          minlength=${ifDefined(this.minlength)}
          maxlength=${ifDefined(this.maxlength)}
          ?required=${this.required}
          ?readonly=${this.readonly}
          ?disabled=${this.disabled}
          aria-disabled=${this.disabled || 'false'}
          style=${resizeStyle}
          @input=${this.#onInput}
          @change=${this.#onChange}
        ></textarea>
        ${showCounter
          ? html`<span
              part="character-count"
              class=${classMap({
                'counter-warning': counterThreshold === 'warning',
                'counter-error': counterThreshold === 'error',
              })}
              >${this.value.length}${this.maxlength
                ? `/${this.maxlength}`
                : ''}</span
            >`
          : nothing}
      </div>
    `
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sys-textarea': SysTextarea
  }
}
