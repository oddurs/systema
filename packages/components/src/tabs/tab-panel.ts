import { html } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import { SysBaseElement } from '@systema/core'
import { tabPanelStyles } from './tab-panel.styles.js'

@customElement('sys-tab-panel')
export class SysTabPanel extends SysBaseElement {
  static override styles = tabPanelStyles

  @property({ reflect: true })
  accessor tab = ''

  override render() {
    return html`
      <div part="panel" role="tabpanel">
        <slot></slot>
      </div>
    `
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sys-tab-panel': SysTabPanel
  }
}
