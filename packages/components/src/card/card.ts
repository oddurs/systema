import { html, nothing } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import { ifDefined } from 'lit/directives/if-defined.js'
import { SysBaseElement } from '@systema/core'
import { styles } from './card.styles.js'

export type CardVariant = 'elevated' | 'outlined' | 'filled'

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

  override render() {
    const isLinked = !!this.href

    return html`
      <div part="base">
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
