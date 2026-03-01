import { html, nothing } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import { ifDefined } from 'lit/directives/if-defined.js'
import { classMap } from 'lit/directives/class-map.js'
import { SysBaseElement } from '@systema/core'
import { styles } from './card.styles.js'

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
              <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <rect
                  x="0.5"
                  y="0.5"
                  width="15"
                  height="15"
                  rx="3"
                  stroke="currentColor"
                  stroke-width="1"
                  fill=${this.selected ? 'currentColor' : 'none'}
                />
                ${this.selected
                  ? html`<path
                      d="M4.5 8L7 10.5L11.5 5.5"
                      stroke="white"
                      stroke-width="1.5"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />`
                  : nothing}
              </svg>
            </div>`
          : nothing}
        <slot name="media" part="media"></slot>
        <div part="header">
          <slot name="header"></slot>
        </div>
        <div part="body">
          <slot></slot>
        </div>
        <div part="footer">
          <slot name="footer"></slot>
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
