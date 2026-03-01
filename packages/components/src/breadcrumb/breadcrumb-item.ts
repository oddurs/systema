import { html } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import { SysBaseElement } from '@systema/core'
import { breadcrumbItemStyles } from './breadcrumb-item.styles.js'

@customElement('sys-breadcrumb-item')
export class SysBreadcrumbItem extends SysBaseElement {
  static override styles = breadcrumbItemStyles

  @property()
  accessor href: string | undefined

  @property({ type: Boolean, reflect: true })
  accessor current = false

  @property()
  accessor separator = '/'

  override render() {
    const isLink = !!this.href && !this.current

    return html`
      <span part="item">
        ${isLink
          ? html`<a href=${this.href!}><slot></slot></a>`
          : html`<span
              aria-current=${this.current ? 'page' : ''}
            ><slot></slot></span>`}
      </span>
      <span part="separator" aria-hidden="true">
        <slot name="separator">${this.separator}</slot>
      </span>
    `
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sys-breadcrumb-item': SysBreadcrumbItem
  }
}
