import { html } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import { SysBaseElement, RovingTabindexController } from '@systema/core'
import { tagGroupStyles } from './tag-group.styles.js'
import type { SysTag } from './tag.js'

@customElement('sys-tag-group')
export class SysTagGroup extends SysBaseElement {
  static override styles = tagGroupStyles

  @property({ reflect: true })
  accessor label: string = ''

  private _rovingController: RovingTabindexController

  constructor() {
    super()
    this._rovingController = new RovingTabindexController(this, {
      elements: () => this.#getTagElements(),
      mode: 'horizontal',
      wrap: true,
    })
  }

  #getTagElements(): HTMLElement[] {
    return Array.from(this.querySelectorAll('sys-tag')) as HTMLElement[]
  }

  override connectedCallback(): void {
    super.connectedCallback()
    this.addEventListener('keydown', this.#handleKeydown)
    // Set initial tabindex values after tags are in the DOM
    this.updateComplete.then(() => {
      this._rovingController.updateTabindices()
    })
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback()
    this.removeEventListener('keydown', this.#handleKeydown)
  }

  #handleKeydown = (e: KeyboardEvent): void => {
    if (e.key === 'Backspace' || e.key === 'Delete') {
      const target = e.target as HTMLElement
      if (target.matches('sys-tag')) {
        const tag = target as SysTag
        if (tag.removable) {
          e.preventDefault()
          const tags = this.#getTagElements()
          const index = tags.indexOf(tag)
          // Emit dismiss on the tag
          tag.dispatchEvent(new CustomEvent('sys-dismiss', {
            bubbles: true,
            composed: true,
          }))
          // Focus the next or previous tag after removal
          requestAnimationFrame(() => {
            const remaining = this.#getTagElements()
            if (remaining.length > 0) {
              const nextIndex = Math.min(index, remaining.length - 1)
              this._rovingController.updateTabindices()
              this._rovingController.focusElement(nextIndex)
            }
          })
        }
      }
    }
  }

  override render() {
    return html`
      <div part="base" role="group" aria-label=${this.label || 'Tags'}>
        <slot @slotchange=${this.#handleSlotChange}></slot>
      </div>
    `
  }

  #handleSlotChange = (): void => {
    this._rovingController.updateTabindices()
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sys-tag-group': SysTagGroup
  }
}
