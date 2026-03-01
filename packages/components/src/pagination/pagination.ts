import { html, nothing } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import { SysBaseElement } from '@systema/core'
import { styles } from './pagination.styles.js'

type PageItem =
  | { type: 'page'; page: number }
  | { type: 'ellipsis' }

@customElement('sys-pagination')
export class SysPagination extends SysBaseElement {
  static override styles = styles

  @property({ type: Number, attribute: 'total-pages' })
  accessor totalPages: number = 1

  @property({ type: Number, attribute: 'current-page' })
  accessor currentPage: number = 1

  @property({ type: Number })
  accessor siblings: number = 1

  @property({ type: Boolean, attribute: 'show-first-last' })
  accessor showFirstLast: boolean = false

  @property({ type: Boolean, reflect: true })
  accessor compact: boolean = false

  get #pageItems(): PageItem[] {
    const total = Math.max(1, this.totalPages)
    const current = Math.max(1, Math.min(this.currentPage, total))
    const sibs = Math.max(0, this.siblings)

    const items: PageItem[] = []
    const rangeStart = Math.max(2, current - sibs)
    const rangeEnd = Math.min(total - 1, current + sibs)

    // Always include page 1
    items.push({ type: 'page', page: 1 })

    // Ellipsis after page 1 if there's a gap
    if (rangeStart > 2) {
      items.push({ type: 'ellipsis' })
    }

    // Pages in the sibling range (excluding 1 and total)
    for (let i = rangeStart; i <= rangeEnd; i++) {
      items.push({ type: 'page', page: i })
    }

    // Ellipsis before last page if there's a gap
    if (rangeEnd < total - 1) {
      items.push({ type: 'ellipsis' })
    }

    // Always include last page (if more than 1 page)
    if (total > 1) {
      items.push({ type: 'page', page: total })
    }

    return items
  }

  #handlePageClick(page: number) {
    if (page === this.currentPage) return
    if (page < 1 || page > this.totalPages) return
    this.emit('sys-change', { page })
  }

  override render() {
    const total = Math.max(1, this.totalPages)
    const current = Math.max(1, Math.min(this.currentPage, total))
    const isFirst = current === 1
    const isLast = current === total

    return html`
      <nav part="base" aria-label="Pagination">
        ${this.showFirstLast
          ? html`<button
              part="first-button"
              aria-label="First page"
              ?disabled=${isFirst}
              @click=${() => this.#handlePageClick(1)}
            >&laquo;</button>`
          : nothing}
        <button
          part="prev-button"
          aria-label="Previous page"
          ?disabled=${isFirst}
          @click=${() => this.#handlePageClick(current - 1)}
        >&lsaquo;</button>
        ${this.compact
          ? html`<span part="page-info" aria-live="polite">Page ${current} of ${total}</span>`
          : this.#pageItems.map((item) =>
              item.type === 'ellipsis'
                ? html`<span part="ellipsis" aria-hidden="true">&hellip;</span>`
                : html`<button
                    part="page-button"
                    aria-label="Page ${item.page}"
                    aria-current=${item.page === current ? 'page' : nothing}
                    @click=${() => this.#handlePageClick(item.page)}
                  >${item.page}</button>`,
            )}
        <button
          part="next-button"
          aria-label="Next page"
          ?disabled=${isLast}
          @click=${() => this.#handlePageClick(current + 1)}
        >&rsaquo;</button>
        ${this.showFirstLast
          ? html`<button
              part="last-button"
              aria-label="Last page"
              ?disabled=${isLast}
              @click=${() => this.#handlePageClick(total)}
            >&raquo;</button>`
          : nothing}
      </nav>
    `
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sys-pagination': SysPagination
  }
}
