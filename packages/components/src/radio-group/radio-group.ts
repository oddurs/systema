import { html } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import { SysBaseElement, FormMixin, DisabledMixin, RovingTabindexController } from '@systema/core'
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

  #rovingController = new RovingTabindexController(this, {
    elements: () => this.#getEnabledRadios(),
    mode: 'both',
    wrap: true,
    focusInIndex: () => {
      const enabledRadios = this.#getEnabledRadios()
      const checkedIndex = enabledRadios.findIndex((r) => r.value === this.value)
      return checkedIndex !== -1 ? checkedIndex : 0
    },
  })

  override connectedCallback(): void {
    super.connectedCallback()
    this.addEventListener('sys-radio-select', this.#onRadioSelect as EventListener)
    this.addEventListener('focusin', this.#onFocusin)
    this.#initialValue = this.value
  }

  override disconnectedCallback(): void {
    this.removeEventListener('sys-radio-select', this.#onRadioSelect as EventListener)
    this.removeEventListener('focusin', this.#onFocusin)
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

    // Keep roving controller in sync with the checked radio
    if (!this.disabled) {
      const checkedIdx = enabledRadios.findIndex((r) => r.value === this.value)
      if (checkedIdx !== -1) {
        this.#rovingController.setActiveIndex(checkedIdx)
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

  #onFocusin = (e: FocusEvent): void => {
    if (this.disabled) return
    const target = e.target as HTMLElement
    // When a radio receives focus via the roving controller, select it
    const enabledRadios = this.#getEnabledRadios()
    const focusedRadio = enabledRadios.find(
      (r) => r === target || r.contains(target),
    )
    if (focusedRadio && focusedRadio.value !== this.value) {
      this.value = focusedRadio.value
      this.emit('sys-change', { value: this.value })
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
        part="base"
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
