import { html, nothing } from 'lit'
import { customElement, property, state } from 'lit/decorators.js'
import { SysBaseElement, SizeMixin } from '@systema/core'
import type { ColorVariant } from '@systema/core'
import { styles } from './badge.styles.js'

export type BadgeVariant = ColorVariant | 'outline'
export type BadgePosition = 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left'

@customElement('sys-badge')
export class SysBadge extends SizeMixin(SysBaseElement) {
  static override styles = styles

  @property({ reflect: true })
  accessor variant: BadgeVariant = 'primary'

  @property({ type: Boolean, reflect: true })
  accessor pill: boolean = false

  @property({ type: Boolean, reflect: true })
  accessor dot: boolean = false

  @property({ type: Number })
  accessor max: number | undefined

  @property({ type: Boolean, reflect: true })
  accessor removable: boolean = false

  @property({ type: Boolean, reflect: true })
  accessor pulse: boolean = false

  @property({ reflect: true })
  accessor position: BadgePosition | undefined

  /** Whether a count change animation is playing */
  @state()
  private accessor _animating: boolean = false

  /** Previous display text for count animation detection */
  #prevDisplayText: string = ''

  /** Observer for text content changes */
  #textObserver: MutationObserver | null = null

  get #displayText(): string {
    const text = this.textContent?.trim() ?? ''
    if (this.dot) return ''
    if (this.max !== undefined && text !== '') {
      const num = Number(text)
      if (!Number.isNaN(num) && num > this.max) {
        return `${this.max}+`
      }
    }
    return text
  }

  get #isCounter(): boolean {
    const text = this.textContent?.trim() ?? ''
    return text !== '' && !Number.isNaN(Number(text))
  }

  get #needsAriaLabel(): boolean {
    return this.dot || this.#isCounter
  }

  #handleRemove = (): void => {
    this.emit('sys-dismiss')
  }

  override connectedCallback(): void {
    super.connectedCallback()
    // Initialize prev text
    this.#prevDisplayText = this.#displayText

    // Watch for text content changes to trigger count animation
    this.#textObserver = new MutationObserver(() => {
      this.#checkCountChange()
    })
    this.#textObserver.observe(this, {
      childList: true,
      characterData: true,
      subtree: true,
    })
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback()
    this.#textObserver?.disconnect()
    this.#textObserver = null
  }

  #checkCountChange(): void {
    const currentText = this.#displayText
    if (this.#prevDisplayText !== '' && currentText !== this.#prevDisplayText && this.#isCounter) {
      this._animating = true
      setTimeout(() => {
        this._animating = false
      }, 200)
    }
    this.#prevDisplayText = currentText
    this.requestUpdate()
  }

  override render() {
    const showContent = !this.dot
    const displayText = this.#displayText
    const useCounter = this.max !== undefined && this.#isCounter

    return html`
      <span
        part="base"
        role=${this.#needsAriaLabel ? 'status' : nothing}
        aria-label=${this.getAttribute('aria-label') || nothing}
      >
        ${showContent
          ? html`<span part="content" class=${this._animating ? 'count-animate' : ''}>${useCounter ? displayText : html`<slot></slot>`}</span>`
          : nothing}
        ${this.removable && !this.dot
          ? html`<button
              part="remove-button"
              aria-label="Remove"
              @click=${this.#handleRemove}
            >&times;</button>`
          : nothing}
      </span>
    `
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sys-badge': SysBadge
  }
}
