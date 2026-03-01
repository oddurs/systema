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

  @property({ type: Boolean, attribute: 'show-ticks' })
  accessor showTicks = false

  @property({ type: Number, attribute: 'default-value' })
  accessor defaultValueAttr: number | undefined

  @property()
  accessor locale: string | undefined

  @property({ attribute: false })
  accessor formatValue: ((value: number) => string) | undefined = undefined

  @property({ attribute: false })
  accessor numberFormatOptions: Intl.NumberFormatOptions | undefined = undefined

  @state()
  private accessor _dragging = false

  @state()
  private accessor _hovering = false

  #defaultValue = 50

  override connectedCallback(): void {
    super.connectedCallback()
    this.#defaultValue = this.defaultValueAttr ?? this.value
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

  #formatDisplayValue(val: number): string {
    if (this.formatValue) return this.formatValue(val)
    if (this.numberFormatOptions) {
      return new Intl.NumberFormat(this.locale, this.numberFormatOptions).format(val)
    }
    if (this.locale) {
      return new Intl.NumberFormat(this.locale).format(val)
    }
    return String(val)
  }

  #getTickPositions(): number[] {
    if (this.max <= this.min || this.step <= 0) return []
    const ticks: number[] = []
    for (let v = this.min; v <= this.max; v += this.step) {
      ticks.push(((v - this.min) / (this.max - this.min)) * 100)
    }
    // Ensure max is included
    const lastPercent = 100
    if (ticks.length === 0 || Math.abs(ticks[ticks.length - 1] - lastPercent) > 0.001) {
      ticks.push(lastPercent)
    }
    return ticks
  }

  #setValue(newValue: number, fireInput = true): void {
    const clamped = clamp(newValue, this.min, this.max)
    const snapped = snapToStep(clamped, this.min, this.step)
    const final = clamp(snapped, this.min, this.max)

    if (final !== this.value) {
      const oldValue = this.value
      this.value = final

      // Pulse thumb on step snap
      if (this.step > 1 || this.showTicks) {
        const oldSnap = snapToStep(oldValue, this.min, this.step)
        const newSnap = snapToStep(final, this.min, this.step)
        if (oldSnap !== newSnap) {
          this.#pulseThumb()
        }
      }

      if (fireInput) {
        this.emit('sys-input', { value: this.value })
      }
    }
  }

  #pulseThumb(): void {
    const thumb = this.shadowRoot?.querySelector('[part="thumb"]') as HTMLElement | undefined
    if (!thumb || typeof thumb.animate !== 'function') return

    thumb.animate(
      [
        { transform: 'translate(-50%, -50%) scale(1.3)', offset: 0.5 },
        { transform: 'translate(-50%, -50%) scale(1)' },
      ],
      { duration: 150, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
    )
  }

  #resetToDefault(): void {
    const defaultVal = this.defaultValueAttr ?? this.#defaultValue
    if (this.value !== defaultVal) {
      this.value = defaultVal
      this.emit('sys-input', { value: this.value })
      this.emit('sys-change', { value: this.value })
    }
  }

  #onKeydown = (e: KeyboardEvent): void => {
    if (this.disabled) return

    if (e.key === 'Escape') {
      e.preventDefault()
      this.#resetToDefault()
      return
    }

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

  #onDblClick = (e: MouseEvent): void => {
    if (this.disabled) return
    e.preventDefault()
    this.#resetToDefault()
  }

  #onPointerEnter = (): void => {
    this._hovering = true
  }

  #onPointerLeave = (): void => {
    this._hovering = false
  }

  #onPointerDown = (e: PointerEvent): void => {
    if (this.disabled) return

    const base = this.shadowRoot?.querySelector('[part="base"]') as HTMLElement | undefined
    if (!base) return

    base.setPointerCapture(e.pointerId)
    this._dragging = true

    this.#updateValueFromPointer(e)

    const onPointerMove = (ev: PointerEvent): void => {
      this.#updateValueFromPointer(ev)
    }

    const onPointerUp = (ev: PointerEvent): void => {
      base.releasePointerCapture(ev.pointerId)
      this._dragging = false
      this.emit('sys-change', { value: this.value })
      base.removeEventListener('pointermove', onPointerMove)
      base.removeEventListener('pointerup', onPointerUp)
    }

    base.addEventListener('pointermove', onPointerMove)
    base.addEventListener('pointerup', onPointerUp)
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
    const valueText = this.#formatDisplayValue(this.value)
    const showTooltip = this._hovering || this._dragging
    const ticks = this.showTicks ? this.#getTickPositions() : []

    return html`
      <div
        part="base"
        role="slider"
        tabindex="0"
        aria-valuemin=${this.min}
        aria-valuemax=${this.max}
        aria-valuenow=${this.value}
        aria-valuetext=${valueText}
        aria-disabled=${this.disabled}
        @keydown=${this.#onKeydown}
        @dblclick=${this.#onDblClick}
        @pointerdown=${this.#onPointerDown}
        @pointerenter=${this.#onPointerEnter}
        @pointerleave=${this.#onPointerLeave}
      >
        <div part="track">
          <div part="fill" style="width: ${percent}%"></div>
          ${ticks.map(
            (pos) =>
              html`<span
                part="tick"
                style="left: ${pos}%"
              ></span>`,
          )}
        </div>
        <div part="thumb" style="left: ${percent}%">
          ${showTooltip
            ? html`<span part="value-tooltip" class="value-tooltip">${valueText}</span>`
            : nothing}
        </div>
      </div>
      ${this.showValue ? html`<span part="value-display">${valueText}</span>` : nothing}
    `
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sys-slider': SysSlider
  }
}
