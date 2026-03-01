import { html, nothing } from 'lit'
import { customElement, property, query } from 'lit/decorators.js'
import { SysBaseElement, prefersReducedMotion } from '@systema/core'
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

  @query('[part="body"]')
  private accessor _body!: HTMLElement

  @query('[part="content"]')
  private accessor _content!: HTMLElement

  #headerId = `sys-accordion-header-${++idCounter}`
  #panelId = `sys-accordion-panel-${idCounter}`
  #currentAnimation: Animation | null = null

  override updated(changed: PropertyValues): void {
    super.updated(changed)

    if (changed.has('open') && changed.get('open') !== undefined) {
      if (this.open) {
        this.#animateExpand()
        this.emit('sys-open')
      } else {
        this.#animateCollapse()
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

  // ── Height Animation ──────────────────────────────

  #animateExpand(): void {
    const body = this._body
    if (!body || !body.animate || typeof body.animate !== 'function' || prefersReducedMotion()) return

    // Cancel any running animation
    if (this.#currentAnimation) {
      this.#currentAnimation.cancel()
      this.#currentAnimation = null
    }

    // Measure the target height
    const contentEl = this._content
    if (!contentEl) return
    const targetHeight = contentEl.scrollHeight

    this.#currentAnimation = body.animate(
      [
        { height: '0px', opacity: 0, overflow: 'hidden' },
        { height: `${targetHeight}px`, opacity: 1, overflow: 'hidden' },
      ],
      {
        duration: 250,
        easing: 'ease-out',
        fill: 'forwards',
      },
    )

    this.#currentAnimation.onfinish = () => {
      // Set height to auto so content can grow/shrink naturally
      body.style.height = 'auto'
      body.style.overflow = ''
      this.#currentAnimation = null
    }
  }

  #animateCollapse(): void {
    const body = this._body
    if (!body || !body.animate || typeof body.animate !== 'function' || prefersReducedMotion()) return

    // Cancel any running animation
    if (this.#currentAnimation) {
      this.#currentAnimation.cancel()
      this.#currentAnimation = null
    }

    // Capture current height before collapsing
    const currentHeight = body.scrollHeight

    this.#currentAnimation = body.animate(
      [
        { height: `${currentHeight}px`, opacity: 1, overflow: 'hidden' },
        { height: '0px', opacity: 0, overflow: 'hidden' },
      ],
      {
        duration: 250,
        easing: 'ease-in',
        fill: 'forwards',
      },
    )

    this.#currentAnimation.onfinish = () => {
      body.style.height = ''
      body.style.overflow = ''
      this.#currentAnimation = null
    }
  }

  // ── Render ────────────────────────────────────────

  override render() {
    const HeadingTag = `h${this.headingLevel}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'

    const hasCustomIcon = this.querySelector('[slot="expand-icon"], [slot="collapse-icon"]') !== null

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
        <span part="icon" aria-hidden="true">
          ${hasCustomIcon
            ? html`
                <slot name="expand-icon" ?hidden=${this.open}></slot>
                <slot name="collapse-icon" ?hidden=${!this.open}></slot>
              `
            : html`
                <svg class="chevron" viewBox="0 0 24 24">
                  <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
              `}
        </span>
      </button>
    `

    // Dynamically render the heading element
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
        <div part="content" class="body-inner">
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
