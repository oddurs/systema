import { html, nothing, svg } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import { classMap } from 'lit/directives/class-map.js'
import { SysBaseElement, SizeMixin } from '@systema/core'
import { styles } from './progress.styles.js'

export type ProgressVariant = 'linear' | 'circular'
export type LabelPosition = 'bottom' | 'side'

@customElement('sys-progress')
export class SysProgress extends SizeMixin(SysBaseElement) {
  static override styles = styles

  @property({ type: Number })
  accessor value: number | undefined

  @property({ type: Number })
  accessor min: number = 0

  @property({ type: Number })
  accessor max: number = 100

  @property({ reflect: true })
  accessor variant: ProgressVariant = 'linear'

  @property()
  accessor label: string | undefined

  @property({ type: Boolean, attribute: 'show-label', reflect: true })
  accessor showLabel: boolean = false

  @property({ attribute: 'label-position', reflect: true })
  accessor labelPosition: LabelPosition = 'bottom'

  get #isDeterminate(): boolean {
    return this.value !== undefined
  }

  get #percentage(): number {
    if (!this.#isDeterminate) return 0
    const clamped = Math.max(this.min, Math.min(this.value!, this.max))
    const range = this.max - this.min
    if (range <= 0) return 0
    return ((clamped - this.min) / range) * 100
  }

  get #labelText(): string {
    if (this.label) return this.label
    if (this.#isDeterminate) return `${Math.round(this.#percentage)}%`
    return ''
  }

  override render() {
    if (this.variant === 'circular') {
      return this.#renderCircular()
    }
    return this.#renderLinear()
  }

  #renderLinear() {
    const isDeterminate = this.#isDeterminate
    const percentage = this.#percentage

    return html`
      <div
        part="base"
        role="progressbar"
        aria-valuenow=${isDeterminate ? this.value! : nothing}
        aria-valuemin=${isDeterminate ? this.min : nothing}
        aria-valuemax=${isDeterminate ? this.max : nothing}
        aria-valuetext=${isDeterminate ? this.#labelText : nothing}
        class=${classMap({
          'indeterminate': !isDeterminate,
          'label-side': this.labelPosition === 'side',
        })}
      >
        <div part="track">
          <div
            part="fill"
            style=${isDeterminate ? `inline-size: ${percentage}%` : nothing}
          ></div>
          ${!isDeterminate
            ? html`<div part="fill" class="fill-secondary"></div>`
            : nothing}
        </div>
        ${this.showLabel && this.#labelText
          ? html`<span part="label">${this.#labelText}</span>`
          : nothing}
      </div>
    `
  }

  #renderCircular() {
    const isDeterminate = this.#isDeterminate
    const percentage = this.#percentage
    const radius = 18
    const circumference = 2 * Math.PI * radius
    const offset = isDeterminate
      ? circumference - (percentage / 100) * circumference
      : 0

    return html`
      <div
        part="base"
        role="progressbar"
        aria-valuenow=${isDeterminate ? this.value! : nothing}
        aria-valuemin=${isDeterminate ? this.min : nothing}
        aria-valuemax=${isDeterminate ? this.max : nothing}
        aria-valuetext=${isDeterminate ? this.#labelText : nothing}
        class=${isDeterminate ? 'circular' : 'circular indeterminate'}
      >
        <svg viewBox="0 0 40 40" part="track">
          <circle
            class="track-circle"
            cx="20"
            cy="20"
            r=${radius}
            fill="none"
          />
          ${svg`<circle
            class="fill-circle"
            part="fill"
            cx="20"
            cy="20"
            r=${radius}
            fill="none"
            stroke-dasharray=${circumference}
            stroke-dashoffset=${isDeterminate ? offset : circumference * 0.75}
            transform="rotate(-90 20 20)"
          />`}
        </svg>
        ${this.showLabel && this.#labelText
          ? html`<span part="label">${this.#labelText}</span>`
          : nothing}
      </div>
    `
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sys-progress': SysProgress
  }
}
