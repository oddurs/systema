import { html } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import { SysBaseElement } from '@systema/core'
import { tagGroupStyles } from './tag-group.styles.js'

@customElement('sys-tag-group')
export class SysTagGroup extends SysBaseElement {
  static override styles = tagGroupStyles

  @property({ reflect: true })
  accessor label: string = ''

  override render() {
    return html`
      <div part="tag-group" role="group" aria-label=${this.label || 'Tags'}>
        <slot></slot>
      </div>
    `
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sys-tag-group': SysTagGroup
  }
}
