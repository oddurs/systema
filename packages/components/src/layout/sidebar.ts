import { injectLayoutStyles } from './layout-styles.js'

export type SidebarSide = 'start' | 'end'

export class SysSidebar extends HTMLElement {
  static get observedAttributes() {
    return ['side', 'side-width', 'content-min', 'gap']
  }

  get side(): SidebarSide {
    return (this.getAttribute('side') as SidebarSide) ?? 'start'
  }
  set side(value: SidebarSide) {
    this.setAttribute('side', value)
  }

  get sideWidth(): string {
    return this.getAttribute('side-width') ?? ''
  }
  set sideWidth(value: string) {
    this.setAttribute('side-width', value)
  }

  get contentMin(): string {
    return this.getAttribute('content-min') ?? ''
  }
  set contentMin(value: string) {
    this.setAttribute('content-min', value)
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
    const sideWidth = this.getAttribute('side-width')
    if (sideWidth) this.style.setProperty('--sys-sidebar-side-width', sideWidth)
    else this.style.removeProperty('--sys-sidebar-side-width')

    const contentMin = this.getAttribute('content-min')
    if (contentMin) this.style.setProperty('--sys-sidebar-content-min', contentMin)
    else this.style.removeProperty('--sys-sidebar-content-min')

    const gap = this.getAttribute('gap')
    if (gap) this.style.setProperty('--sys-sidebar-gap', gap)
    else this.style.removeProperty('--sys-sidebar-gap')
  }
}

customElements.define('sys-sidebar', SysSidebar)

declare global {
  interface HTMLElementTagNameMap {
    'sys-sidebar': SysSidebar
  }
}
