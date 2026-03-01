import { injectLayoutStyles } from './layout-styles.js'

export type ClusterJustify = 'start' | 'center' | 'end' | 'space-between'
export type ClusterAlign = 'start' | 'center' | 'end' | 'stretch'

export class SysCluster extends HTMLElement {
  static get observedAttributes() {
    return ['gap', 'justify', 'align', 'wrap']
  }

  get gap(): string {
    return this.getAttribute('gap') ?? ''
  }
  set gap(value: string) {
    this.setAttribute('gap', value)
  }

  get justify(): ClusterJustify | undefined {
    return (this.getAttribute('justify') as ClusterJustify) ?? undefined
  }
  set justify(value: ClusterJustify | undefined) {
    if (value) this.setAttribute('justify', value)
    else this.removeAttribute('justify')
  }

  get align(): ClusterAlign | undefined {
    return (this.getAttribute('align') as ClusterAlign) ?? undefined
  }
  set align(value: ClusterAlign | undefined) {
    if (value) this.setAttribute('align', value)
    else this.removeAttribute('align')
  }

  get wrap(): string | undefined {
    return this.getAttribute('wrap') ?? undefined
  }
  set wrap(value: string | undefined) {
    if (value) this.setAttribute('wrap', value)
    else this.removeAttribute('wrap')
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
    if (gap) this.style.setProperty('--sys-cluster-gap', gap)
    else this.style.removeProperty('--sys-cluster-gap')
  }
}

customElements.define('sys-cluster', SysCluster)

declare global {
  interface HTMLElementTagNameMap {
    'sys-cluster': SysCluster
  }
}
