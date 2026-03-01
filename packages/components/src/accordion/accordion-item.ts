import { html } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import { SysBaseElement } from '@systema/core'
import type { PropertyValues } from 'lit'
import { accordionItemStyles } from './accordion-item.styles.js'

let idCounter = 0

@customElement('sys-accordion-item')
export class SysAccordionItem extends SysBaseElement {
  static override styles = accordionItemStyles

  @property({ type: Boolean, reflect: true })
  accessor open = false

  @property({ type: Boolean, reflect: true })
  accessor disabled = false

  @property({ type: Number, attribute: 'heading-level' })
  accessor headingLevel = 3

  #headerId = `sys-accordion-header-${++idCounter}`
  #panelId = `sys-accordion-panel-${idCounter}`

  override updated(changed: PropertyValues): void {
    super.updated(changed)

    if (changed.has('open') && changed.get('open') !== undefined) {
      if (this.open) {
        this.emit('sys-open')
      } else {
        this.emit('sys-close')
      }
    }
  }

  get headerElement(): HTMLElement | null {
    return this.shadowRoot?.querySelector('[part="header"]') ?? null
  }

  toggle(): void {
    if (this.disabled) return
    this.open = !this.open
  }

  #onHeaderClick(): void {
    if (this.disabled) return
    this.toggle()
  }

  #onHeaderKeydown(e: KeyboardEvent): void {
    if (this.disabled) return
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      this.toggle()
    }
  }

  override render() {
    const HeadingTag = `h${this.headingLevel}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
    const headingContent = html`
      <button
        part="header"
        id=${this.#headerId}
        aria-expanded=${String(this.open)}
        aria-controls=${this.#panelId}
        ?disabled=${this.disabled}
        @click=${this.#onHeaderClick}
        @keydown=${this.#onHeaderKeydown}
      >
        <span part="header-content">
          <slot name="header"></slot>
        </span>
        <span part="indicator" aria-hidden="true">
          <svg class="chevron" viewBox="0 0 24 24">
            <polyline points="6 9 12 15 18 9"></polyline>
          </svg>
        </span>
      </button>
    `

    // Dynamically render the heading element
    // We use a switch since lit html tagged templates require static tag names
    const heading =
      HeadingTag === 'h1'
        ? html`<h1 class="heading">${headingContent}</h1>`
        : HeadingTag === 'h2'
          ? html`<h2 class="heading">${headingContent}</h2>`
          : HeadingTag === 'h3'
            ? html`<h3 class="heading">${headingContent}</h3>`
            : HeadingTag === 'h4'
              ? html`<h4 class="heading">${headingContent}</h4>`
              : HeadingTag === 'h5'
                ? html`<h5 class="heading">${headingContent}</h5>`
                : html`<h6 class="heading">${headingContent}</h6>`

    return html`
      ${heading}
      <div
        part="body"
        id=${this.#panelId}
        role="region"
        aria-labelledby=${this.#headerId}
      >
        <div class="body-inner">
          <slot></slot>
        </div>
      </div>
    `
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sys-accordion-item': SysAccordionItem
  }
}
