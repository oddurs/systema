import { injectLayoutStyles } from './layout-styles.js'

export class SysCenter extends HTMLElement {
  static get observedAttributes() {
    return ['max-width', 'gutters']
  }

  get maxWidth(): string {
    return this.getAttribute('max-width') ?? ''
  }
  set maxWidth(value: string) {
    this.setAttribute('max-width', value)
  }

  get gutters(): string {
    return this.getAttribute('gutters') ?? ''
  }
  set gutters(value: string) {
    this.setAttribute('gutters', value)
  }

  connectedCallback(): void {
    injectLayoutStyles()
    this.#applyStyles()
  }

  attributeChangedCallback(): void {
    this.#applyStyles()
  }

  #applyStyles(): void {
    const maxWidth = this.getAttribute('max-width')
    if (maxWidth) this.style.setProperty('--sys-center-max-width', maxWidth)
    else this.style.removeProperty('--sys-center-max-width')

    const gutters = this.getAttribute('gutters')
    if (gutters) this.style.setProperty('--sys-center-gutters', gutters)
    else this.style.removeProperty('--sys-center-gutters')
  }
}

customElements.define('sys-center', SysCenter)

declare global {
  interface HTMLElementTagNameMap {
    'sys-center': SysCenter
  }
}
