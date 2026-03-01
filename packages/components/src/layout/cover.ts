import { injectLayoutStyles } from './layout-styles.js'

export class SysCover extends HTMLElement {
  static get observedAttributes() {
    return ['min-height', 'padding']
  }

  get minHeight(): string {
    return this.getAttribute('min-height') ?? ''
  }
  set minHeight(value: string) {
    this.setAttribute('min-height', value)
  }

  get padding(): string {
    return this.getAttribute('padding') ?? ''
  }
  set padding(value: string) {
    this.setAttribute('padding', value)
  }

  connectedCallback(): void {
    injectLayoutStyles()
    this.#applyStyles()
  }

  attributeChangedCallback(): void {
    this.#applyStyles()
  }

  #applyStyles(): void {
    const minHeight = this.getAttribute('min-height')
    if (minHeight) this.style.setProperty('--sys-cover-min-height', minHeight)
    else this.style.removeProperty('--sys-cover-min-height')

    const padding = this.getAttribute('padding')
    if (padding) this.style.setProperty('--sys-cover-padding', padding)
    else this.style.removeProperty('--sys-cover-padding')
  }
}

customElements.define('sys-cover', SysCover)

declare global {
  interface HTMLElementTagNameMap {
    'sys-cover': SysCover
  }
}
