import { injectLayoutStyles } from './layout-styles.js'

export class SysGrid extends HTMLElement {
  static get observedAttributes() {
    return ['min', 'gap']
  }

  get min(): string {
    return this.getAttribute('min') ?? ''
  }
  set min(value: string) {
    this.setAttribute('min', value)
  }

  get gap(): string {
    return this.getAttribute('gap') ?? ''
  }
  set gap(value: string) {
    this.setAttribute('gap', value)
  }

  connectedCallback(): void {
    injectLayoutStyles()
    this.#applyStyles()
  }

  attributeChangedCallback(): void {
    this.#applyStyles()
  }

  #applyStyles(): void {
    const min = this.getAttribute('min')
    if (min) this.style.setProperty('--sys-grid-min', min)
    else this.style.removeProperty('--sys-grid-min')

    const gap = this.getAttribute('gap')
    if (gap) this.style.setProperty('--sys-grid-gap', gap)
    else this.style.removeProperty('--sys-grid-gap')
  }
}

customElements.define('sys-grid', SysGrid)

declare global {
  interface HTMLElementTagNameMap {
    'sys-grid': SysGrid
  }
}
