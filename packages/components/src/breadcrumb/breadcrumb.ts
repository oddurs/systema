import { html, nothing } from 'lit'
import { customElement, property, state } from 'lit/decorators.js'
import { SysBaseElement } from '@systema/core'
import { breadcrumbStyles } from './breadcrumb.styles.js'
import type { SysBreadcrumbItem } from './breadcrumb-item.js'

@customElement('sys-breadcrumb')
export class SysBreadcrumb extends SysBaseElement {
  static override styles = breadcrumbStyles

  @property({ type: Number, attribute: 'max-items' })
  accessor maxItems: number | undefined

  @property()
  accessor separator = '/'

  @state()
  private accessor _expanded = false

  #getItems(): SysBreadcrumbItem[] {
    return Array.from(
      this.querySelectorAll('sys-breadcrumb-item'),
    ) as SysBreadcrumbItem[]
  }

  #syncItems(): void {
    const items = this.#getItems()
    if (items.length === 0) return

    // Mark last item as current, propagate separator
    for (let i = 0; i < items.length; i++) {
      items[i].current = i === items.length - 1
      items[i].separator = this.separator
    }

    // Handle collapse visibility
    this.#updateCollapseVisibility()
  }

  #updateCollapseVisibility(): void {
    const items = this.#getItems()

    if (!this.#shouldCollapse()) {
      for (const item of items) {
        item.style.display = ''
        item.style.order = ''
      }
      return
    }

    // Collapse: show first item (order 0), ellipsis (order 1),
    // show last items (order 2), hide middle items
    const lastCount = Math.max(1, (this.maxItems ?? 2) - 1)
    const startOfLast = items.length - lastCount

    for (let i = 0; i < items.length; i++) {
      if (i === 0) {
        items[i].style.display = ''
        items[i].style.order = '0'
      } else if (i >= startOfLast) {
        items[i].style.display = ''
        items[i].style.order = '2'
      } else {
        items[i].style.display = 'none'
        items[i].style.order = ''
      }
    }
  }

  #handleExpand(): void {
    this._expanded = true
    // Show all items again, reset order
    const items = this.#getItems()
    for (const item of items) {
      item.style.display = ''
      item.style.order = ''
    }
  }

  #onSlotChange(): void {
    this.#syncItems()
  }

  override firstUpdated(): void {
    this.#syncItems()
  }

  override updated(changed: Map<string, unknown>): void {
    super.updated(changed)
    if (changed.has('separator') || changed.has('maxItems') || changed.has('_expanded')) {
      this.#syncItems()
    }
  }

  #shouldCollapse(): boolean {
    if (this._expanded) return false
    if (this.maxItems == null) return false
    const items = this.#getItems()
    return items.length > this.maxItems && this.maxItems >= 2
  }

  override render() {
    const shouldCollapse = this.#shouldCollapse()

    return html`
      <nav part="base" aria-label="Breadcrumb">
        <ol part="list">
          <slot @slotchange=${this.#onSlotChange}></slot>
          ${shouldCollapse
            ? html`
                <li part="collapse-menu" style="order: 1">
                  <button
                    aria-label="Show collapsed breadcrumb items"
                    @click=${this.#handleExpand}
                  >
                    &hellip;
                  </button>
                  <span part="separator" aria-hidden="true"
                    >${this.separator}</span
                  >
                </li>
              `
            : nothing}
        </ol>
      </nav>
    `
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sys-breadcrumb': SysBreadcrumb
  }
}
