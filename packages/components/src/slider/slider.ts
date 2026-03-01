import { html, nothing } from 'lit'
import { customElement, property, state } from 'lit/decorators.js'
import { SysBaseElement, FormMixin, SizeMixin, DisabledMixin } from '@systema/core'
import { styles } from './slider.styles.js'

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

function snapToStep(value: number, min: number, step: number): number {
  const steps = Math.round((value - min) / step)
  return min + steps * step
}

@customElement('sys-slider')
export class SysSlider extends DisabledMixin(SizeMixin(FormMixin(SysBaseElement))) {
  static override styles = styles

  static override shadowRootOptions = {
    ...SysBaseElement.shadowRootOptions,
    delegatesFocus: true,
  }

  @property({ type: Number })
  accessor value = 50

  @property({ type: Number })
  accessor min = 0

  @property({ type: Number })
  accessor max = 100

  @property({ type: Number })
  accessor step = 1

  @property()
  accessor name: string | undefined

  @property({ type: Boolean, attribute: 'show-value' })
  accessor showValue = false

  @property({ attribute: false })
  accessor formatValue: ((value: number) => string) | undefined = undefined

  @state()
  private accessor _dragging = false

  #defaultValue = 50

  override connectedCallback(): void {
    super.connectedCallback()
    this.#defaultValue = this.value
  }

  override updated(changed: Map<string, unknown>): void {
    super.updated(changed)

    if (changed.has('value') || changed.has('name')) {
      this.setFormValue(String(this.value))
    }

    if (changed.has('_dragging')) {
      if (this._dragging) {
        this.setAttribute('dragging', '')
      } else {
        this.removeAttribute('dragging')
      }
    }
  }

  override formResetCallback(): void {
    this.value = this.#defaultValue
  }

  override formStateRestoreCallback(state: string): void {
    this.value = Number(state)
  }

  #getPercent(): number {
    if (this.max === this.min) return 0
    return ((this.value - this.min) / (this.max - this.min)) * 100
  }

  #setValue(newValue: number, fireInput = true): void {
    const clamped = clamp(newValue, this.min, this.max)
    const snapped = snapToStep(clamped, this.min, this.step)
    const final = clamp(snapped, this.min, this.max)

    if (final !== this.value) {
      this.value = final
      if (fireInput) {
        this.emit('sys-input', { value: this.value })
      }
    }
  }

  #onKeydown = (e: KeyboardEvent): void => {
    if (this.disabled) return

    let handled = true
    switch (e.key) {
      case 'ArrowRight':
      case 'ArrowUp':
        this.#setValue(this.value + this.step)
        break
      case 'ArrowLeft':
      case 'ArrowDown':
        this.#setValue(this.value - this.step)
        break
      case 'PageUp':
        this.#setValue(this.value + this.step * 10)
        break
      case 'PageDown':
        this.#setValue(this.value - this.step * 10)
        break
      case 'Home':
        this.#setValue(this.min)
        break
      case 'End':
        this.#setValue(this.max)
        break
      default:
        handled = false
    }

    if (handled) {
      e.preventDefault()
      this.emit('sys-change', { value: this.value })
    }
  }

  #onPointerDown = (e: PointerEvent): void => {
    if (this.disabled) return

    const slider = this.shadowRoot?.querySelector('[part="slider"]') as HTMLElement | undefined
    if (!slider) return

    slider.setPointerCapture(e.pointerId)
    this._dragging = true

    this.#updateValueFromPointer(e)

    const onPointerMove = (ev: PointerEvent): void => {
      this.#updateValueFromPointer(ev)
    }

    const onPointerUp = (ev: PointerEvent): void => {
      slider.releasePointerCapture(ev.pointerId)
      this._dragging = false
      this.emit('sys-change', { value: this.value })
      slider.removeEventListener('pointermove', onPointerMove)
      slider.removeEventListener('pointerup', onPointerUp)
    }

    slider.addEventListener('pointermove', onPointerMove)
    slider.addEventListener('pointerup', onPointerUp)
  }

  #updateValueFromPointer(e: PointerEvent): void {
    const track = this.shadowRoot?.querySelector('[part="track"]') as HTMLElement | undefined
    if (!track) return

    const rect = track.getBoundingClientRect()
    const x = e.clientX - rect.left
    const ratio = clamp(x / rect.width, 0, 1)
    const rawValue = this.min + ratio * (this.max - this.min)
    this.#setValue(rawValue)
  }

  override render() {
    const percent = this.#getPercent()
    const valueText = this.formatValue?.(this.value) ?? String(this.value)

    return html`
      <div
        part="slider"
        role="slider"
        tabindex="0"
        aria-valuemin=${this.min}
        aria-valuemax=${this.max}
        aria-valuenow=${this.value}
        aria-valuetext=${valueText}
        aria-disabled=${this.disabled}
        @keydown=${this.#onKeydown}
        @pointerdown=${this.#onPointerDown}
      >
        <div part="track">
          <div part="fill" style="width: ${percent}%"></div>
        </div>
        <div part="thumb" style="left: ${percent}%"></div>
      </div>
      ${this.showValue ? html`<span part="value-display">${this.formatValue?.(this.value) ?? this.value}</span>` : nothing}
    `
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sys-slider': SysSlider
  }
}
