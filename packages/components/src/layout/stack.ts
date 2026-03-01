import { injectLayoutStyles } from './layout-styles.js'

export type StackAlign = 'start' | 'center' | 'end' | 'stretch'

export class SysStack extends HTMLElement {
  static get observedAttributes() {
    return ['gap', 'align', 'separator']
  }

  get gap(): string {
    return this.getAttribute('gap') ?? ''
  }
  set gap(value: string) {
    this.setAttribute('gap', value)
  }

  get align(): StackAlign | undefined {
    return (this.getAttribute('align') as StackAlign) ?? undefined
  }
  set align(value: StackAlign | undefined) {
    if (value) this.setAttribute('align', value)
    else this.removeAttribute('align')
  }

  get separator(): boolean {
    return this.hasAttribute('separator')
  }
  set separator(value: boolean) {
    if (value) this.setAttribute('separator', '')
    else this.removeAttribute('separator')
  }

  connectedCallback(): void {
    injectLayoutStyles()
    this.#applyStyles()
  }

  attributeChangedCallback(): void {
    this.#applyStyles()
  }

  #applyStyles(): void {
    const gap = this.getAttribute('gap')
    if (gap) this.style.setProperty('--sys-stack-gap', gap)
    else this.style.removeProperty('--sys-stack-gap')
  }
}

customElements.define('sys-stack', SysStack)

declare global {
  interface HTMLElementTagNameMap {
    'sys-stack': SysStack
  }
}
