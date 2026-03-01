import { html } from 'lit'
import { customElement, property, state } from 'lit/decorators.js'
import { SysBaseElement } from '@systema/core'
import type { PropertyValues } from 'lit'
import { tabsStyles } from './tabs.styles.js'
import type { SysTab } from './tab.js'
import type { SysTabPanel } from './tab-panel.js'

export type TabActivation = 'auto' | 'manual'
export type TabOrientation = 'horizontal' | 'vertical'

@customElement('sys-tabs')
export class SysTabs extends SysBaseElement {
  static override styles = tabsStyles

  @property({ reflect: true })
  accessor activation: TabActivation = 'auto'

  @property({ reflect: true })
  accessor orientation: TabOrientation = 'horizontal'

  @property({ type: Number, attribute: 'selected-index' })
  accessor selectedIndex = 0

  @state()
  private accessor _focusedIndex = -1

  #idCounter = 0

  override connectedCallback(): void {
    super.connectedCallback()
    this.addEventListener('keydown', this.#onKeydown)
    this.addEventListener('click', this.#onClick)
    this.addEventListener('sys-close', this.#onTabClose as EventListener, true)
  }

  override disconnectedCallback(): void {
    this.removeEventListener('keydown', this.#onKeydown)
    this.removeEventListener('click', this.#onClick)
    this.removeEventListener('sys-close', this.#onTabClose as EventListener, true)
    super.disconnectedCallback()
  }

  override firstUpdated(): void {
    this.#syncTabs()
  }

  override updated(changed: PropertyValues): void {
    super.updated(changed)
    if (changed.has('selectedIndex')) {
      this.#syncTabs()
    }
    if (changed.has('orientation')) {
      this.#syncOrientation()
    }
  }

  #generateId(): string {
    return `sys-tabs-${this.#idCounter++}-${Math.random().toString(36).slice(2, 8)}`
  }

  #getTabs(): SysTab[] {
    return Array.from(this.querySelectorAll('sys-tab')) as SysTab[]
  }

  #getEnabledTabs(): SysTab[] {
    return this.#getTabs().filter((t) => !t.disabled)
  }

  #getPanels(): SysTabPanel[] {
    return Array.from(this.querySelectorAll('sys-tab-panel')) as SysTabPanel[]
  }

  #syncOrientation(): void {
    const tabs = this.#getTabs()
    for (const tab of tabs) {
      tab.orientation = this.orientation
    }
  }

  #syncTabs(): void {
    const tabs = this.#getTabs()
    const panels = this.#getPanels()

    // Ensure IDs exist for ARIA linkage
    for (let i = 0; i < tabs.length; i++) {
      const tab = tabs[i]
      const panel = panels[i]

      if (!tab.id) tab.id = this.#generateId()
      if (panel && !panel.id) panel.id = this.#generateId()

      const isSelected = i === this.selectedIndex
      tab.selected = isSelected
      tab.orientation = this.orientation

      // ARIA linkage
      if (panel) {
        tab.setAttribute('aria-controls', panel.id)
        const panelDiv = panel.shadowRoot?.querySelector('[part="panel"]')
        if (panelDiv) {
          panelDiv.setAttribute('aria-labelledby', tab.id)
        }
      }

      // Roving tabindex
      if (isSelected) {
        tab.tabIndex = 0
      } else {
        tab.tabIndex = -1
      }

      // Panel visibility
      if (panel) {
        if (isSelected) {
          panel.removeAttribute('hidden')
        } else {
          panel.setAttribute('hidden', '')
        }
      }
    }
  }

  #selectTab(index: number): void {
    const tabs = this.#getTabs()
    if (index < 0 || index >= tabs.length) return
    if (tabs[index].disabled) return

    const oldIndex = this.selectedIndex
    if (oldIndex === index) return

    this.selectedIndex = index
    this.#syncTabs()

    const panels = this.#getPanels()
    this.emit('sys-change', {
      tab: tabs[index],
      panel: panels[index] ?? null,
      index,
    })
  }

  #focusTab(index: number): void {
    const tabs = this.#getTabs()
    if (index < 0 || index >= tabs.length) return

    this._focusedIndex = index

    // Update roving tabindex for focus
    for (let i = 0; i < tabs.length; i++) {
      tabs[i].tabIndex = i === index ? 0 : -1
    }

    tabs[index].tabElement?.focus()
  }

  #findNextEnabledIndex(current: number, direction: 1 | -1): number {
    const tabs = this.#getTabs()
    if (tabs.length === 0) return -1

    let index = current
    const len = tabs.length
    for (let i = 0; i < len; i++) {
      index = (index + direction + len) % len
      if (!tabs[index].disabled) return index
    }
    return -1
  }

  #onClick = (e: Event): void => {
    const target = e.target as HTMLElement
    const tab = target.closest('sys-tab') as SysTab | null
    if (!tab || tab.disabled) return

    const tabs = this.#getTabs()
    const index = tabs.indexOf(tab)
    if (index === -1) return

    this.#selectTab(index)
  }

  #onTabClose = (e: CustomEvent<{ tab: SysTab }>): void => {
    // Only intercept events from child tabs, not our own re-emitted events
    const target = e.target as HTMLElement
    if (!target.closest('sys-tab')) return

    e.stopPropagation()
    const tab = e.detail.tab
    const tabs = this.#getTabs()
    const panels = this.#getPanels()
    const index = tabs.indexOf(tab)

    // Remove the tab and matching panel
    tab.remove()
    if (panels[index]) panels[index].remove()

    // Adjust selection if needed
    const remainingTabs = this.#getTabs()
    if (remainingTabs.length === 0) {
      this.selectedIndex = 0
    } else if (index <= this.selectedIndex) {
      this.selectedIndex = Math.max(0, this.selectedIndex - 1)
    }
    this.#syncTabs()

    // Emit sys-close from sys-tabs
    this.emit('sys-close', { tab })
  }

  #onKeydown = (e: KeyboardEvent): void => {
    const target = e.target as HTMLElement
    const tab = target.closest('sys-tab') as SysTab | null
    if (!tab) return

    const tabs = this.#getTabs()
    const currentIndex = tabs.indexOf(tab)
    if (currentIndex === -1) return

    const isHorizontal = this.orientation === 'horizontal'
    const nextKeys = isHorizontal ? ['ArrowRight'] : ['ArrowDown']
    const prevKeys = isHorizontal ? ['ArrowLeft'] : ['ArrowUp']

    if ([...nextKeys, ...prevKeys, 'Home', 'End'].includes(e.key)) {
      e.preventDefault()

      let targetIndex: number

      if (nextKeys.includes(e.key)) {
        targetIndex = this.#findNextEnabledIndex(currentIndex, 1)
      } else if (prevKeys.includes(e.key)) {
        targetIndex = this.#findNextEnabledIndex(currentIndex, -1)
      } else if (e.key === 'Home') {
        targetIndex = this.#findNextEnabledIndex(tabs.length - 1, 1)
      } else {
        // End
        targetIndex = this.#findNextEnabledIndex(0, -1)
      }

      if (targetIndex === -1) return

      if (this.activation === 'auto') {
        this.#selectTab(targetIndex)
        this.#focusTab(targetIndex)
      } else {
        this.#focusTab(targetIndex)
      }
    }

    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      this.#selectTab(currentIndex)
    }
  }

  #onSlotChange(): void {
    this.#syncTabs()
  }

  override render() {
    return html`
      <div
        part="tablist"
        role="tablist"
        aria-orientation=${this.orientation}
      >
        <slot name="tab" @slotchange=${this.#onSlotChange}></slot>
      </div>
      <slot @slotchange=${this.#onSlotChange}></slot>
    `
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sys-tabs': SysTabs
  }
}
