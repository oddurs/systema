import { injectLayoutStyles } from './layout-styles.js'

export class SysSwitcher extends HTMLElement {
  static get observedAttributes() {
    return ['threshold', 'gap']
  }

  get threshold(): string {
    return this.getAttribute('threshold') ?? ''
  }
  set threshold(value: string) {
    this.setAttribute('threshold', value)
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
    const threshold = this.getAttribute('threshold')
    if (threshold) this.style.setProperty('--sys-switcher-threshold', threshold)
    else this.style.removeProperty('--sys-switcher-threshold')

    const gap = this.getAttribute('gap')
    if (gap) this.style.setProperty('--sys-switcher-gap', gap)
    else this.style.removeProperty('--sys-switcher-gap')
  }
}

customElements.define('sys-switcher', SysSwitcher)

declare global {
  interface HTMLElementTagNameMap {
    'sys-switcher': SysSwitcher
  }
}
