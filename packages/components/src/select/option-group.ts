import { html } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import { SysBaseElement } from '@systema/core'
import { optionGroupStyles } from './option-group.styles.js'

@customElement('sys-option-group')
export class SysOptionGroup extends SysBaseElement {
  static override styles = optionGroupStyles

  @property()
  accessor label: string = ''

  override connectedCallback(): void {
    super.connectedCallback()
    this.setAttribute('role', 'group')
    if (this.label) {
      this.setAttribute('aria-label', this.label)
    }
  }

  override updated(changed: Map<string, unknown>): void {
    super.updated(changed)
    if (changed.has('label')) {
      this.setAttribute('aria-label', this.label)
    }
  }

  override render() {
    return html`
      <div part="base" class="option-group">
        ${this.label
          ? html`<div part="label" class="option-group__label">${this.label}</div>`
          : ''}
        <slot></slot>
      </div>
    `
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sys-option-group': SysOptionGroup
  }
}
