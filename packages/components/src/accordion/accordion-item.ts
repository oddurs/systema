import { html, nothing } from 'lit'
import { html as staticHtml, unsafeStatic } from 'lit/static-html.js'
import { customElement, property, query, state } from 'lit/decorators.js'
import { SysBaseElement, prefersReducedMotion, setDefaultAnimation, getAnimation, easings } from '@systema/core'
import type { PropertyValues } from 'lit'
import { accordionItemStyles } from './accordion-item.styles.js'
import { iconChevronDown } from '../_internal/icons.js'

// ── Register default animations ──────────────────────────────
setDefaultAnimation('sys-accordion-item', 'accordion.expand', {
  keyframes: [
    { opacity: 0, overflow: 'clip' },
    { opacity: 1, overflow: 'clip' },
  ],
  options: { duration: 250, easing: easings.entrance, fill: 'both' },
})

setDefaultAnimation('sys-accordion-item', 'accordion.collapse', {
  keyframes: [
    { opacity: 1, overflow: 'clip' },
    { opacity: 0, overflow: 'clip' },
  ],
  options: { duration: 200, easing: easings.exit, fill: 'both' },
})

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

  @property({ reflect: true })
  accessor value: string = ''

  @state()
  private accessor _hasCustomIndicator = false

  @query('[part="panel"]')
  private accessor _panel!: HTMLElement

  @query('[part="content"]')
  private accessor _content!: HTMLElement

  #headerId = `sys-accordion-header-${++idCounter}`
  #panelId = `sys-accordion-panel-${idCounter}`
  #currentAnimation: Animation | null = null
  #reverting = false

  override updated(changed: PropertyValues): void {
    super.updated(changed)

    if (changed.has('open') && changed.get('open') !== undefined) {
      // Skip event firing when reverting a cancelled sys-toggle
      if (this.#reverting) {
        this.#reverting = false
        return
      }

      if (this.open) {
        // Fire cancelable sys-toggle before state change animation
        const allowed = this.emit('sys-toggle', { open: true, value: this.value }, { cancelable: true })
        if (!allowed) {
          this.#reverting = true
          this.open = false
          return
        }
        this.#animateExpand()
        this.emit('sys-open')
      } else {
        const allowed = this.emit('sys-toggle', { open: false, value: this.value }, { cancelable: true })
        if (!allowed) {
          this.#reverting = true
          this.open = true
          return
        }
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

  #handleIndicatorSlotChange = (): void => {
    const hasExpand = this.querySelector('[slot="expand-icon"]') !== null
    const hasCollapse = this.querySelector('[slot="collapse-icon"]') !== null
    this._hasCustomIndicator = hasExpand || hasCollapse
  }

  // ── Height Animation ──────────────────────────────

  #animateExpand(): void {
    const panel = this._panel
    if (!panel || typeof panel.animate !== 'function' || prefersReducedMotion()) {
      if (panel) {
        panel.style.height = 'auto'
        panel.style.overflow = ''
      }
      return
    }

    // Cancel any running animation
    if (this.#currentAnimation) {
      this.#currentAnimation.cancel()
      this.#currentAnimation = null
    }

    // Measure the target height
    const contentEl = this._content
    if (!contentEl) return
    const targetHeight = contentEl.scrollHeight

    // Get animation config from registry
    const config = getAnimation(this, 'accordion.expand')
    const duration = config?.options?.duration ?? 250
    const easing = (config?.options?.easing as string) ?? easings.entrance

    this.#currentAnimation = panel.animate(
      [
        { height: '0px', opacity: 0, overflow: 'clip' },
        { height: `${targetHeight}px`, opacity: 1, overflow: 'clip' },
      ],
      {
        duration,
        easing,
        fill: 'forwards',
      },
    )

    this.#currentAnimation.onfinish = () => {
      panel.style.height = 'auto'
      panel.style.overflow = ''
      this.#currentAnimation = null
    }
  }

  #animateCollapse(): void {
    const panel = this._panel
    if (!panel || typeof panel.animate !== 'function' || prefersReducedMotion()) {
      if (panel) {
        panel.style.height = ''
        panel.style.overflow = ''
      }
      return
    }

    // Cancel any running animation
    if (this.#currentAnimation) {
      this.#currentAnimation.cancel()
      this.#currentAnimation = null
    }

    // Capture current height before collapsing
    const currentHeight = panel.scrollHeight

    // Get animation config from registry
    const config = getAnimation(this, 'accordion.collapse')
    const duration = config?.options?.duration ?? 200
    const easing = (config?.options?.easing as string) ?? easings.exit

    this.#currentAnimation = panel.animate(
      [
        { height: `${currentHeight}px`, opacity: 1, overflow: 'clip' },
        { height: '0px', opacity: 0, overflow: 'clip' },
      ],
      {
        duration,
        easing,
        fill: 'forwards',
      },
    )

    this.#currentAnimation.onfinish = () => {
      panel.style.height = ''
      panel.style.overflow = ''
      this.#currentAnimation = null
    }
  }

  // ── Render ────────────────────────────────────────

  override render() {
    const level = Math.min(6, Math.max(1, this.headingLevel))
    const tag = unsafeStatic(`h${level}`)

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
          ${this._hasCustomIndicator
            ? html`
                <slot name="expand-icon" ?hidden=${this.open} @slotchange=${this.#handleIndicatorSlotChange}></slot>
                <slot name="collapse-icon" ?hidden=${!this.open} @slotchange=${this.#handleIndicatorSlotChange}></slot>
              `
            : html`
                <slot name="expand-icon" @slotchange=${this.#handleIndicatorSlotChange} hidden></slot>
                <slot name="collapse-icon" @slotchange=${this.#handleIndicatorSlotChange} hidden></slot>
                ${iconChevronDown()}
              `}
        </span>
      </button>
    `

    return staticHtml`
      <${tag} class="heading">${headingContent}</${tag}>
      ${html`
        <div
          part="panel"
          id=${this.#panelId}
          role="region"
          aria-labelledby=${this.#headerId}
        >
          <div part="content" class="body-inner">
            <slot></slot>
          </div>
        </div>
      `}
    `
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sys-accordion-item': SysAccordionItem
  }
}
