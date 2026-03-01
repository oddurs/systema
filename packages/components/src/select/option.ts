import { html } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import { SysBaseElement } from '@systema/core'
import { optionStyles } from './option.styles.js'

let optionIdCounter = 0

@customElement('sys-option')
export class SysOption extends SysBaseElement {
  static override styles = optionStyles

  @property({ reflect: true })
  accessor value: string = ''

  @property()
  accessor label: string = ''

  @property({ type: Boolean, reflect: true })
  accessor disabled = false

  @property({ type: Boolean, reflect: true })
  accessor selected = false

  override connectedCallback(): void {
    super.connectedCallback()
    if (!this.id) {
      this.id = `sys-option-${++optionIdCounter}`
    }
    this.setAttribute('role', 'option')
    this.addEventListener('click', this.#handleClick)
  }

  override disconnectedCallback(): void {
    this.removeEventListener('click', this.#handleClick)
    super.disconnectedCallback()
  }

  override updated(changed: Map<string, unknown>): void {
    super.updated(changed)
    if (changed.has('selected')) {
      this.setAttribute('aria-selected', String(this.selected))
    }
    if (changed.has('disabled')) {
      this.setAttribute('aria-disabled', String(this.disabled))
    }
  }

  get displayLabel(): string {
    return this.label || this.textContent?.trim() || this.value
  }

  #handleClick = (): void => {
    if (this.disabled) return
    this.emit('sys-option-select', { value: this.value, option: this })
  }

  override render() {
    const checkIcon = this.selected
      ? html`<span class="check-icon" aria-hidden="true">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="3,8 7,12 13,4" />
          </svg>
        </span>`
      : html`<span class="check-icon"></span>`

    return html`
      <div
        part="option"
        class=${this.selected ? 'selected' : ''}
        aria-selected=${this.selected}
        aria-disabled=${this.disabled}
      >
        ${checkIcon}
        <span part="label"><slot>${this.label}</slot></span>
      </div>
    `
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sys-option': SysOption
  }
}
