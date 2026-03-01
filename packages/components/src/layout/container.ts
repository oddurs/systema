import { injectLayoutStyles } from './layout-styles.js'

export type ContainerMaxWidth = 'sm' | 'md' | 'lg' | 'xl' | 'full'

const PRESETS = new Set(['sm', 'md', 'lg', 'xl', 'full'])

export class SysContainer extends HTMLElement {
  static get observedAttributes() {
    return ['max-width', 'padding']
  }

  get maxWidth(): string | undefined {
    return this.getAttribute('max-width') ?? undefined
  }
  set maxWidth(value: string | undefined) {
    if (value) this.setAttribute('max-width', value)
    else this.removeAttribute('max-width')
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
    const maxWidth = this.getAttribute('max-width')
    if (maxWidth && !PRESETS.has(maxWidth)) {
      this.style.setProperty('--sys-container-max-width', maxWidth)
    } else {
      this.style.removeProperty('--sys-container-max-width')
    }

    const padding = this.getAttribute('padding')
    if (padding) this.style.setProperty('--sys-container-padding', padding)
    else this.style.removeProperty('--sys-container-padding')
  }
}

customElements.define('sys-container', SysContainer)

declare global {
  interface HTMLElementTagNameMap {
    'sys-container': SysContainer
  }
}
