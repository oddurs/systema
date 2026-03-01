import { html } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import { SysBaseElement } from '@systema/core'
import { accordionStyles } from './accordion.styles.js'
import type { SysAccordionItem } from './accordion-item.js'

export type AccordionDensity = 'default' | 'compact' | 'spacious'

@customElement('sys-accordion')
export class SysAccordion extends SysBaseElement {
  static override styles = accordionStyles

  @property({ type: Boolean, reflect: true })
  accessor multiple = false

  @property({ reflect: true })
  accessor density: AccordionDensity = 'default'

  override connectedCallback(): void {
    super.connectedCallback()
    this.addEventListener('sys-open', this.#onItemOpen as EventListener)
    this.addEventListener('keydown', this.#onKeydown)
  }

  override disconnectedCallback(): void {
    this.removeEventListener('sys-open', this.#onItemOpen as EventListener)
    this.removeEventListener('keydown', this.#onKeydown)
    super.disconnectedCallback()
  }

  #getItems(): SysAccordionItem[] {
    return Array.from(
      this.querySelectorAll('sys-accordion-item'),
    ) as SysAccordionItem[]
  }

  #getEnabledItems(): SysAccordionItem[] {
    return this.#getItems().filter((item) => !item.disabled)
  }

  #onItemOpen = (e: CustomEvent): void => {
    if (this.multiple) return

    const openedItem = e.target as SysAccordionItem
    const items = this.#getItems()

    for (const item of items) {
      if (item !== openedItem && item.open) {
        item.open = false
      }
    }
  }

  #onKeydown = (e: KeyboardEvent): void => {
    const target = e.composedPath()[0] as HTMLElement
    // Only handle keys when focus is on a header button
    if (!target || target.getAttribute('part') !== 'header') return

    const enabledItems = this.#getEnabledItems()
    if (enabledItems.length === 0) return

    const currentItem = (target.getRootNode() as ShadowRoot)
      .host as SysAccordionItem
    const currentIndex = enabledItems.indexOf(currentItem)
    if (currentIndex === -1) return

    let nextIndex: number | undefined

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        nextIndex = (currentIndex + 1) % enabledItems.length
        break
      case 'ArrowUp':
        e.preventDefault()
        nextIndex =
          (currentIndex - 1 + enabledItems.length) % enabledItems.length
        break
      case 'Home':
        e.preventDefault()
        nextIndex = 0
        break
      case 'End':
        e.preventDefault()
        nextIndex = enabledItems.length - 1
        break
    }

    if (nextIndex !== undefined) {
      enabledItems[nextIndex].headerElement?.focus()
    }
  }

  override render() {
    return html`<slot></slot>`
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sys-accordion': SysAccordion
  }
}
