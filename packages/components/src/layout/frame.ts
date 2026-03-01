import { injectLayoutStyles } from './layout-styles.js'

export class SysFrame extends HTMLElement {
  static get observedAttributes() {
    return ['ratio']
  }

  get ratio(): string {
    return this.getAttribute('ratio') ?? ''
  }
  set ratio(value: string) {
    this.setAttribute('ratio', value)
  }

  connectedCallback(): void {
    injectLayoutStyles()
    this.#applyStyles()
  }

  attributeChangedCallback(): void {
    this.#applyStyles()
  }

  #applyStyles(): void {
    const ratio = this.getAttribute('ratio')
    if (ratio) {
      const cssRatio = ratio.includes(':') ? ratio.replace(':', ' / ') : ratio
      this.style.setProperty('--sys-frame-ratio', cssRatio)
    } else {
      this.style.removeProperty('--sys-frame-ratio')
    }
  }
}

customElements.define('sys-frame', SysFrame)

declare global {
  interface HTMLElementTagNameMap {
    'sys-frame': SysFrame
  }
}
