import { html, nothing } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import { SysBaseElement, SizeMixin } from '@systema/core'
import type { ColorVariant } from '@systema/core'
import { styles } from './badge.styles.js'

export type BadgeVariant = ColorVariant | 'outline'

@customElement('sys-badge')
export class SysBadge extends SizeMixin(SysBaseElement) {
  static override styles = styles

  @property({ reflect: true })
  accessor variant: BadgeVariant = 'primary'

  @property({ type: Boolean, reflect: true })
  accessor pill: boolean = false

  @property({ type: Boolean, reflect: true })
  accessor dot: boolean = false

  @property({ type: Number })
  accessor max: number | undefined

  @property({ type: Boolean, reflect: true })
  accessor removable: boolean = false

  get #displayText(): string {
    const text = this.textContent?.trim() ?? ''
    if (this.dot) return ''
    if (this.max !== undefined && text !== '') {
      const num = Number(text)
      if (!Number.isNaN(num) && num > this.max) {
        return `${this.max}+`
      }
    }
    return text
  }

  get #isCounter(): boolean {
    const text = this.textContent?.trim() ?? ''
    return text !== '' && !Number.isNaN(Number(text))
  }

  get #needsAriaLabel(): boolean {
    return this.dot || this.#isCounter
  }

  #handleRemove = (): void => {
    this.emit('sys-dismiss')
  }

  override render() {
    const showContent = !this.dot
    const displayText = this.#displayText
    const useCounter = this.max !== undefined && this.#isCounter

    return html`
      <span
        part="badge"
        role=${this.#needsAriaLabel ? 'status' : nothing}
        aria-label=${this.getAttribute('aria-label') || nothing}
      >
        ${showContent
          ? html`<span part="content">${useCounter ? displayText : html`<slot></slot>`}</span>`
          : nothing}
        ${this.removable && !this.dot
          ? html`<button
              part="remove-button"
              aria-label="Remove"
              @click=${this.#handleRemove}
            >&times;</button>`
          : nothing}
      </span>
    `
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sys-badge': SysBadge
  }
}
