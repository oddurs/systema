import { html, nothing } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import { ifDefined } from 'lit/directives/if-defined.js'
import { classMap } from 'lit/directives/class-map.js'
import { SysBaseElement } from '@systema/core'
import { styles } from './card.styles.js'
import { iconCheck } from '../_internal/icons.js'

export type CardVariant = 'elevated' | 'outlined' | 'filled' | 'quiet'

@customElement('sys-card')
export class SysCard extends SysBaseElement {
  static override styles = styles

  @property({ reflect: true })
  accessor variant: CardVariant = 'elevated'

  @property()
  accessor href: string | undefined

  @property()
  accessor target: string | undefined

  @property()
  accessor rel: string | undefined

  @property({ type: Boolean, reflect: true })
  accessor horizontal = false

  @property({ type: Boolean, reflect: true })
  accessor selectable = false

  @property({ type: Boolean, reflect: true })
  accessor selected = false

  #onSlotChange(name: string) {
    return (e: Event) => {
      const slot = e.target as HTMLSlotElement
      const hasContent = slot.assignedNodes({ flatten: true }).length > 0
      this.toggleAttribute(`has-${name}`, hasContent)
    }
  }

  override render() {
    const isLinked = !!this.href
    const isInteractive = isLinked || this.selectable

    return html`
      <div
        part="base"
        class=${classMap({
          'card--interactive': isInteractive,
          'card--horizontal': this.horizontal,
          'card--selected': this.selected,
        })}
        role=${this.selectable ? 'option' : nothing}
        aria-selected=${this.selectable ? String(this.selected) : nothing}
        @click=${this.selectable ? this.#handleSelect : nothing}
        @keydown=${this.selectable ? this.#handleKeydown : nothing}
        tabindex=${this.selectable && !isLinked ? '0' : nothing}
      >
        ${this.selectable
          ? html`<div part="selection-indicator" class="selection-indicator">
              ${this.selected ? iconCheck() : nothing}
            </div>`
          : nothing}
        <slot name="media" part="media" @slotchange=${this.#onSlotChange('media')}></slot>
        <div class="card-content">
          <div part="header">
            <slot name="header" @slotchange=${this.#onSlotChange('header')}></slot>
          </div>
          <div part="body">
            <slot @slotchange=${this.#onSlotChange('body')}></slot>
          </div>
          <div part="footer">
            <slot name="footer" @slotchange=${this.#onSlotChange('footer')}></slot>
          </div>
        </div>
        ${isLinked
          ? html`<a
              class="card-link"
              href=${ifDefined(this.href)}
              target=${ifDefined(this.target)}
              rel=${ifDefined(this.rel)}
              aria-label=${this.#getAccessibleName() || nothing}
            ></a>`
          : nothing}
      </div>
    `
  }

  #handleSelect(): void {
    this.selected = !this.selected
    this.emit('sys-select', { selected: this.selected })
  }

  #handleKeydown(e: KeyboardEvent): void {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      this.#handleSelect()
    }
  }

  #getAccessibleName(): string {
    const headerSlot = this.querySelector('[slot="header"]')
    return headerSlot?.textContent?.trim() ?? ''
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sys-card': SysCard
  }
}
