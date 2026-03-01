import { html, nothing } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import { SysBaseElement } from '@systema/core'
import { styles } from './separator.styles.js'

export type SysSeparatorOrientation = 'horizontal' | 'vertical'
export type SysSeparatorSize = 'sm' | 'md' | 'lg'

@customElement('sys-separator')
export class SysSeparator extends SysBaseElement {
  static override styles = styles

  @property({ reflect: true })
  accessor orientation: SysSeparatorOrientation = 'horizontal'

  @property({ type: Boolean, reflect: true })
  accessor decorative: boolean = false

  @property({ reflect: true })
  accessor size: SysSeparatorSize = 'sm'

  @property()
  accessor label: string | undefined

  override render() {
    const role = this.decorative ? 'none' : 'separator'
    const hasLabel = !!this.label
    const hasContentSlot = true // Always render the slot, CSS hides if empty

    return html`
      <div
        part="base"
        role=${role}
        aria-orientation=${this.decorative ? nothing : this.orientation}
      >
        ${hasLabel
          ? html`<span part="label">${this.label}</span>`
          : html`<span part="content"><slot name="content"></slot></span>`}
      </div>
    `
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sys-separator': SysSeparator
  }
}
