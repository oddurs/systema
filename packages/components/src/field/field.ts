import { html, nothing } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import { SysBaseElement } from '@systema/core'
import { styles } from './field.styles.js'

export type LabelPosition = 'top' | 'start'

let fieldIdCounter = 0

function uniqueId(prefix: string): string {
  return `${prefix}-${++fieldIdCounter}`
}

@customElement('sys-field')
export class SysField extends SysBaseElement {
  static override styles = styles

  @property({ attribute: 'label-position', reflect: true })
  accessor labelPosition: LabelPosition = 'top'

  @property({ type: Boolean, reflect: true })
  accessor required = false

  @property({ reflect: true })
  accessor error: string | undefined

  @property()
  accessor description: string | undefined

  #labelId = uniqueId('sys-field-label')
  #descriptionId = uniqueId('sys-field-desc')
  #errorId = uniqueId('sys-field-error')

  #onSlotChange = (e: Event): void => {
    const slot = e.target as HTMLSlotElement
    const children = slot.assignedElements({ flatten: true })
    const child = children[0] as HTMLElement | undefined
    if (!child) return

    child.setAttribute('aria-labelledby', this.#labelId)
    this.#updateDescribedBy(child)
  }

  #updateDescribedBy(child: HTMLElement): void {
    const ids: string[] = []
    if (this.description) {
      ids.push(this.#descriptionId)
    }
    if (this.error) {
      ids.push(this.#errorId)
    }
    if (ids.length > 0) {
      child.setAttribute('aria-describedby', ids.join(' '))
    } else {
      child.removeAttribute('aria-describedby')
    }
  }

  override updated(changed: Map<string, unknown>): void {
    super.updated(changed)

    if (changed.has('error') || changed.has('description')) {
      const slot = this.shadowRoot?.querySelector(
        'slot:not([name])',
      ) as HTMLSlotElement | null
      if (slot) {
        const children = slot.assignedElements({ flatten: true })
        const child = children[0] as HTMLElement | undefined
        if (child) {
          this.#updateDescribedBy(child)
        }
      }
    }
  }

  override render() {
    return html`
      <div part="base" class=${this.labelPosition}>
        <label part="label" id=${this.#labelId}>
          <slot name="label">${nothing}</slot>
          ${this.required
            ? html`<span part="required-indicator" aria-hidden="true"
                >*</span
              >`
            : nothing}
        </label>
        <div part="content">
          <slot @slotchange=${this.#onSlotChange}></slot>
          ${this.description
            ? html`<div part="description" id=${this.#descriptionId}>
                ${this.description}
              </div>`
            : nothing}
          ${this.error
            ? html`<div part="error" id=${this.#errorId} role="alert">
                ${this.error}
              </div>`
            : nothing}
        </div>
      </div>
    `
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sys-field': SysField
  }
}
