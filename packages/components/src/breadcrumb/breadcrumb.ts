import { html, nothing } from 'lit'
import { customElement, property, state } from 'lit/decorators.js'
import { SysBaseElement, prefersReducedMotion } from '@systema/core'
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

  @state()
  private accessor _dropdownOpen = false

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

  #getCollapsedItems(): SysBreadcrumbItem[] {
    if (!this.#shouldCollapse()) return []

    const items = this.#getItems()
    const lastCount = Math.max(1, (this.maxItems ?? 2) - 1)
    const startOfLast = items.length - lastCount

    return items.slice(1, startOfLast)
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
    this._dropdownOpen = false
    // Show all items again, reset order
    const items = this.#getItems()
    for (const item of items) {
      item.style.display = ''
      item.style.order = ''
    }

    // Animate revealed items
    if (!prefersReducedMotion()) {
      const collapsedItems = this.#getItems().slice(1, -1)
      for (let i = 0; i < collapsedItems.length; i++) {
        const item = collapsedItems[i]
        if (typeof item.animate === 'function') {
          item.animate(
            [
              { opacity: 0, maxWidth: '0px' },
              { opacity: 1, maxWidth: '200px' },
            ],
            {
              duration: 200,
              delay: i * 40,
              easing: 'ease-out',
              fill: 'forwards',
            },
          )
        }
      }
    }
  }

  #toggleDropdown(): void {
    this._dropdownOpen = !this._dropdownOpen
  }

  #handleDropdownItemClick(item: SysBreadcrumbItem): void {
    this._dropdownOpen = false
    if (item.href) {
      // Navigate to the item's href
      const link = document.createElement('a')
      link.href = item.href
      link.click()
    }
  }

  #handleOutsideClick = (e: MouseEvent): void => {
    const path = e.composedPath()
    if (!path.includes(this)) {
      this._dropdownOpen = false
    }
  }

  override connectedCallback(): void {
    super.connectedCallback()
    document.addEventListener('click', this.#handleOutsideClick)
  }

  override disconnectedCallback(): void {
    document.removeEventListener('click', this.#handleOutsideClick)
    super.disconnectedCallback()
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
    const collapsedItems = shouldCollapse ? this.#getCollapsedItems() : []

    return html`
      <nav part="base" aria-label="Breadcrumb">
        <ol part="list">
          <slot @slotchange=${this.#onSlotChange}></slot>
          ${shouldCollapse
            ? html`
                <li part="overflow-trigger" style="order: 1">
                  <div class="overflow-wrapper">
                    <button
                      part="overflow-button"
                      aria-label="Show collapsed breadcrumb items"
                      aria-expanded=${this._dropdownOpen ? 'true' : 'false'}
                      aria-haspopup="true"
                      @click=${this.#toggleDropdown}
                    >
                      &hellip;
                    </button>
                    ${this._dropdownOpen
                      ? html`
                          <ul part="overflow-menu" role="menu">
                            ${collapsedItems.map(
                              (item) => html`
                                <li part="overflow-item" role="menuitem">
                                  ${item.href
                                    ? html`<a href=${item.href}>${item.textContent}</a>`
                                    : html`<span
                                        @click=${() => this.#handleDropdownItemClick(item)}
                                      >${item.textContent}</span>`}
                                </li>
                              `,
                            )}
                            <li part="overflow-expand" role="menuitem">
                              <button @click=${this.#handleExpand}>
                                Show all
                              </button>
                            </li>
                          </ul>
                        `
                      : nothing}
                  </div>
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
