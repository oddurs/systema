import { html, nothing } from 'lit'
import { customElement, property, state } from 'lit/decorators.js'
import { SysBaseElement } from '@systema/core'
import { styles } from './avatar-group.styles.js'

@customElement('sys-avatar-group')
export class SysAvatarGroup extends SysBaseElement {
  static override styles = styles

  /** Maximum number of avatars to display before showing overflow count. */
  @property({ type: Number })
  accessor max: number = Infinity

  @state()
  private accessor _overflowCount: number = 0

  #onSlotChange = (e: Event) => {
    const slot = e.target as HTMLSlotElement
    const children = slot.assignedElements({ flatten: true })
    if (this.max < children.length) {
      this._overflowCount = children.length - this.max
      children.forEach((child, i) => {
        ;(child as HTMLElement).style.display = i < this.max ? '' : 'none'
      })
    } else {
      this._overflowCount = 0
      children.forEach((child) => {
        ;(child as HTMLElement).style.display = ''
      })
    }
  }

  override render() {
    return html`
      <div part="group" role="group" aria-label="Avatar group">
        ${this._overflowCount > 0
          ? html`<span part="overflow-indicator" aria-label="${this._overflowCount} more">+${this._overflowCount}</span>`
          : nothing}
        <slot @slotchange=${this.#onSlotChange}></slot>
      </div>
    `
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sys-avatar-group': SysAvatarGroup
  }
}
