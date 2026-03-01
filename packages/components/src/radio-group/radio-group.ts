import { html } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import { SysBaseElement, FormMixin, DisabledMixin } from '@systema/core'
import type { PropertyValues } from 'lit'
import { radioGroupStyles } from './radio-group.styles.js'
import type { SysRadio } from './radio.js'

export type RadioOrientation = 'horizontal' | 'vertical'

@customElement('sys-radio-group')
export class SysRadioGroup extends DisabledMixin(FormMixin(SysBaseElement)) {
  static override styles = radioGroupStyles

  @property()
  accessor value = ''

  @property()
  accessor name: string | undefined

  @property({ type: Boolean, reflect: true })
  accessor required = false

  @property({ reflect: true })
  accessor orientation: RadioOrientation = 'horizontal'

  #initialValue = ''

  override connectedCallback(): void {
    super.connectedCallback()
    this.addEventListener('sys-radio-select', this.#onRadioSelect as EventListener)
    this.addEventListener('keydown', this.#onKeydown)
    this.#initialValue = this.value
  }

  override disconnectedCallback(): void {
    this.removeEventListener('sys-radio-select', this.#onRadioSelect as EventListener)
    this.removeEventListener('keydown', this.#onKeydown)
    super.disconnectedCallback()
  }

  override updated(changed: PropertyValues): void {
    super.updated(changed)

    if (changed.has('value')) {
      this.#syncRadios()
      this.setFormValue(this.value || null)
      this.#validate()
    }

    if (changed.has('disabled')) {
      this.#syncRadios()
    }
  }

  override formResetCallback(): void {
    this.value = this.#initialValue
  }

  override formStateRestoreCallback(state: string | FormData): void {
    if (typeof state === 'string') {
      this.value = state
    }
  }

  #getRadios(): SysRadio[] {
    return Array.from(this.querySelectorAll('sys-radio')) as SysRadio[]
  }

  #getEnabledRadios(): SysRadio[] {
    return this.#getRadios().filter((r) => !r.disabled)
  }

  #syncRadios(): void {
    const radios = this.#getRadios()
    const enabledRadios = this.#getEnabledRadios()
    const checkedRadio = enabledRadios.find((r) => r.value === this.value)

    for (const radio of radios) {
      const isChecked = radio.value === this.value && !radio.disabled
      radio.checked = isChecked

      if (this.disabled) {
        radio.tabIndex = -1
      } else if (radio.disabled) {
        radio.tabIndex = -1
      } else if (isChecked) {
        radio.tabIndex = 0
      } else if (!checkedRadio && radio === enabledRadios[0]) {
        radio.tabIndex = 0
      } else {
        radio.tabIndex = -1
      }
    }
  }

  #onSlotChange(): void {
    this.#syncRadios()
  }

  #onRadioSelect = (e: CustomEvent<{ value: string }>): void => {
    e.stopPropagation()
    if (this.disabled) return
    const newValue = e.detail.value
    if (newValue !== this.value) {
      this.value = newValue
      this.emit('sys-change', { value: this.value })
    }
  }

  #onKeydown = (e: KeyboardEvent): void => {
    if (this.disabled) return

    const isHorizontal = this.orientation === 'horizontal'
    const nextKeys = isHorizontal
      ? ['ArrowRight', 'ArrowDown']
      : ['ArrowDown', 'ArrowRight']
    const prevKeys = isHorizontal
      ? ['ArrowLeft', 'ArrowUp']
      : ['ArrowUp', 'ArrowLeft']

    if ([...nextKeys, ...prevKeys].includes(e.key)) {
      e.preventDefault()
      const enabledRadios = this.#getEnabledRadios()
      if (enabledRadios.length === 0) return

      let currentIndex = enabledRadios.findIndex(
        (r) => r === document.activeElement || r.shadowRoot?.activeElement != null,
      )
      // Fall back to checked radio if no focus is found
      if (currentIndex === -1) {
        currentIndex = enabledRadios.findIndex((r) => r.checked)
      }

      let nextIndex: number
      if (nextKeys.includes(e.key)) {
        nextIndex =
          currentIndex === -1 ? 0 : (currentIndex + 1) % enabledRadios.length
      } else {
        nextIndex =
          currentIndex === -1
            ? enabledRadios.length - 1
            : (currentIndex - 1 + enabledRadios.length) % enabledRadios.length
      }

      const nextRadio = enabledRadios[nextIndex]
      this.value = nextRadio.value
      this.emit('sys-change', { value: this.value })

      // Focus the radio's inner span after update
      nextRadio.updateComplete.then(() => {
        nextRadio.radioElement?.focus()
      })
    }
  }

  #validate(): void {
    if (this.required && !this.value) {
      this.setValidity(
        { valueMissing: true },
        'Please select an option.',
      )
    } else {
      this.setValidity()
    }
  }

  override render() {
    return html`
      <div
        part="group"
        role="radiogroup"
        aria-orientation=${this.orientation}
      >
        <slot @slotchange=${this.#onSlotChange}></slot>
      </div>
    `
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sys-radio-group': SysRadioGroup
  }
}
