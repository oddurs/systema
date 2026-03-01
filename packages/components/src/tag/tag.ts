import { html, nothing } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import { SysBaseElement, SizeMixin } from '@systema/core'
import type { ColorVariant } from '@systema/core'
import { styles } from './tag.styles.js'

export type TagVariant = ColorVariant | 'outline'

@customElement('sys-tag')
export class SysTag extends SizeMixin(SysBaseElement) {
  static override styles = styles

  @property({ reflect: true })
  accessor variant: TagVariant = 'primary'

  @property({ type: Boolean, reflect: true })
  accessor removable: boolean = false

  @property({ type: Boolean, reflect: true })
  accessor selectable: boolean = false

  @property({ type: Boolean, reflect: true })
  accessor selected: boolean = false

  #handleRemove = (e: Event): void => {
    e.stopPropagation()
    this.emit('sys-dismiss')
  }

  #handleClick = (): void => {
    if (!this.selectable) return
    this.selected = !this.selected
    this.emit('sys-change', { selected: this.selected })
  }

  override render() {
    return html`
      <span
        part="base"
        role=${this.selectable ? 'button' : nothing}
        aria-pressed=${this.selectable ? String(this.selected) : nothing}
        tabindex=${this.selectable ? '0' : nothing}
        @click=${this.#handleClick}
        @keydown=${this.selectable ? this.#handleKeydown : nothing}
      >
        <slot name="icon" part="icon"></slot>
        <span part="content"><slot></slot></span>
        ${this.removable
          ? html`<button
              part="remove-button"
              aria-label="Remove"
              @click=${this.#handleRemove}
            >&times;</button>`
          : nothing}
      </span>
    `
  }

  #handleKeydown = (e: KeyboardEvent): void => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      this.#handleClick()
    }
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sys-tag': SysTag
  }
}
