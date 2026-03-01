import { html, nothing } from 'lit'
import { customElement, property, state, query } from 'lit/decorators.js'
import { SysBaseElement, RovingTabindexController, prefersReducedMotion } from '@systema/core'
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
  private accessor _indicatorLeft = 0

  @state()
  private accessor _indicatorWidth = 0

  @state()
  private accessor _indicatorVisible = false

  @state()
  private accessor _canScrollStart = false

  @state()
  private accessor _canScrollEnd = false

  @query('[part="tab-list"]')
  private accessor _tabList!: HTMLElement

  @query('[part="active-indicator"]')
  private accessor _indicator!: HTMLElement

  #idCounter = 0
  #resizeObserver: ResizeObserver | null = null
  #scrollObserver: ResizeObserver | null = null
  #previousIndicatorLeft = -1
  #previousIndicatorWidth = -1
  #initialized = false

  #rovingController = new RovingTabindexController(this, {
    elements: () => this.#getTabElements(),
    mode: 'horizontal',
    wrap: true,
    focusInIndex: () => this.selectedIndex,
    isFocusableElement: (el: HTMLElement) => {
      const tab = (el as HTMLElement).closest?.('sys-tab') as SysTab | null
      return tab ? !tab.disabled : !((el as HTMLButtonElement).disabled)
    },
  })

  override connectedCallback(): void {
    super.connectedCallback()
    this.addEventListener('click', this.#onClick)
    this.addEventListener('keydown', this.#onKeydown)
    this.addEventListener('sys-close', this.#onTabClose as EventListener, true)

    if (typeof ResizeObserver !== 'undefined') {
      this.#resizeObserver = new ResizeObserver(() => {
        this.#updateIndicator(false)
        this.#updateScrollButtons()
      })
    }
  }

  override disconnectedCallback(): void {
    this.removeEventListener('click', this.#onClick)
    this.removeEventListener('keydown', this.#onKeydown)
    this.removeEventListener('sys-close', this.#onTabClose as EventListener, true)
    this.#resizeObserver?.disconnect()
    this.#resizeObserver = null
    this.#scrollObserver?.disconnect()
    this.#scrollObserver = null
    super.disconnectedCallback()
  }

  override firstUpdated(): void {
    this.#syncTabs()

    // Observe the tab list for scroll changes
    if (this._tabList) {
      this.#resizeObserver?.observe(this._tabList)
      this._tabList.addEventListener('scroll', this.#onScroll, { passive: true })
    }

    // Set up scroll observer for individual tabs
    if (typeof ResizeObserver !== 'undefined') {
      this.#scrollObserver = new ResizeObserver(() => {
        this.#updateIndicator(false)
        this.#updateScrollButtons()
      })
    }

    // Initial indicator position after a frame to allow layout
    requestAnimationFrame(() => {
      this.#updateIndicator(false)
      this.#updateScrollButtons()
      // Make indicator visible after initial positioning
      requestAnimationFrame(() => {
        this._indicatorVisible = true
        this.#initialized = true
      })
    })
  }

  override updated(changed: PropertyValues): void {
    super.updated(changed)
    if (changed.has('selectedIndex')) {
      this.#syncTabs()
      this.#updateIndicator(this.#initialized)
      this.#scrollActiveTabIntoView()
    }
    if (changed.has('orientation')) {
      this.#syncOrientation()
      this.#updateRovingMode()
      this.#updateIndicator(false)
    }
  }

  #updateRovingMode(): void {
    // Recreate the controller with the correct mode when orientation changes.
    // The RovingTabindexController doesn't support dynamic mode changes,
    // so we update tabindex manually after orientation switches.
  }

  #generateId(): string {
    return `sys-tabs-${this.#idCounter++}-${Math.random().toString(36).slice(2, 8)}`
  }

  #getTabs(): SysTab[] {
    return Array.from(this.querySelectorAll('sys-tab')) as SysTab[]
  }

  #getTabElements(): HTMLElement[] {
    // Return the inner focusable elements from each tab for the roving controller
    return this.#getTabs().map((tab) => tab.tabElement ?? tab) as HTMLElement[]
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
        const panelDiv = panel.shadowRoot?.querySelector('[part="base"]')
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

  // ── Indicator ──────────────────────────────────────

  #updateIndicator(animate: boolean): void {
    const tabs = this.#getTabs()
    const activeTab = tabs[this.selectedIndex]
    if (!activeTab || !this._tabList) return

    const tabListRect = this._tabList.getBoundingClientRect()
    const tabRect = activeTab.getBoundingClientRect()

    const isHorizontal = this.orientation === 'horizontal'
    const newLeft = isHorizontal
      ? tabRect.left - tabListRect.left + this._tabList.scrollLeft
      : tabRect.top - tabListRect.top + this._tabList.scrollTop
    const newWidth = isHorizontal ? tabRect.width : tabRect.height

    if (animate && this._indicator && !prefersReducedMotion() && typeof this._indicator.animate === 'function') {
      // Animate from previous to new position
      const fromLeft = this.#previousIndicatorLeft >= 0 ? this.#previousIndicatorLeft : newLeft
      const fromWidth = this.#previousIndicatorWidth >= 0 ? this.#previousIndicatorWidth : newWidth

      if (isHorizontal) {
        this._indicator.animate(
          [
            { left: `${fromLeft}px`, width: `${fromWidth}px` },
            { left: `${newLeft}px`, width: `${newWidth}px` },
          ],
          {
            duration: 200,
            easing: 'ease-out',
            fill: 'forwards',
          },
        ).onfinish = () => {
          // Apply final values after animation
          this._indicatorLeft = newLeft
          this._indicatorWidth = newWidth
        }
      } else {
        this._indicator.animate(
          [
            { top: `${fromLeft}px`, height: `${fromWidth}px` },
            { top: `${newLeft}px`, height: `${newWidth}px` },
          ],
          {
            duration: 200,
            easing: 'ease-out',
            fill: 'forwards',
          },
        ).onfinish = () => {
          this._indicatorLeft = newLeft
          this._indicatorWidth = newWidth
        }
      }
    } else {
      this._indicatorLeft = newLeft
      this._indicatorWidth = newWidth
    }

    this.#previousIndicatorLeft = newLeft
    this.#previousIndicatorWidth = newWidth
  }

  // ── Scroll management ──────────────────────────────

  #updateScrollButtons(): void {
    if (!this._tabList) return

    const isHorizontal = this.orientation === 'horizontal'
    if (isHorizontal) {
      const { scrollLeft, scrollWidth, clientWidth } = this._tabList
      this._canScrollStart = scrollLeft > 1
      this._canScrollEnd = scrollLeft + clientWidth < scrollWidth - 1
    } else {
      const { scrollTop, scrollHeight, clientHeight } = this._tabList
      this._canScrollStart = scrollTop > 1
      this._canScrollEnd = scrollTop + clientHeight < scrollHeight - 1
    }
  }

  #scrollActiveTabIntoView(): void {
    const tabs = this.#getTabs()
    const activeTab = tabs[this.selectedIndex]
    if (!activeTab || !this._tabList) return

    const isHorizontal = this.orientation === 'horizontal'
    if (isHorizontal) {
      const tabRect = activeTab.getBoundingClientRect()
      const listRect = this._tabList.getBoundingClientRect()

      if (tabRect.left < listRect.left) {
        this._tabList.scrollBy({ left: tabRect.left - listRect.left - 8, behavior: 'smooth' })
      } else if (tabRect.right > listRect.right) {
        this._tabList.scrollBy({ left: tabRect.right - listRect.right + 8, behavior: 'smooth' })
      }
    } else {
      const tabRect = activeTab.getBoundingClientRect()
      const listRect = this._tabList.getBoundingClientRect()

      if (tabRect.top < listRect.top) {
        this._tabList.scrollBy({ top: tabRect.top - listRect.top - 8, behavior: 'smooth' })
      } else if (tabRect.bottom > listRect.bottom) {
        this._tabList.scrollBy({ top: tabRect.bottom - listRect.bottom + 8, behavior: 'smooth' })
      }
    }
  }

  #scrollBy(direction: -1 | 1): void {
    if (!this._tabList) return
    const scrollAmount = this._tabList.clientWidth * 0.5 * direction

    if (this.orientation === 'horizontal') {
      this._tabList.scrollBy({ left: scrollAmount, behavior: 'smooth' })
    } else {
      this._tabList.scrollBy({ top: scrollAmount, behavior: 'smooth' })
    }
  }

  #onScroll = (): void => {
    this.#updateScrollButtons()
  }

  // ── Event handlers ─────────────────────────────────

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

    // Animate tab close
    const tabEl = tab as HTMLElement
    if (!prefersReducedMotion() && typeof tabEl.animate === 'function') {
      tabEl.animate(
        [
          { width: `${tabEl.offsetWidth}px`, opacity: 1 },
          { width: '0px', opacity: 0, padding: '0', margin: '0' },
        ],
        { duration: 150, easing: 'ease-in', fill: 'forwards' },
      ).onfinish = () => {
        this.#removeTabAndPanel(tab, tabs, panels, index)
      }
    } else {
      this.#removeTabAndPanel(tab, tabs, panels, index)
    }
  }

  #removeTabAndPanel(tab: SysTab, tabs: SysTab[], panels: SysTabPanel[], index: number): void {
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
    this.#updateIndicator(false)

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
    // Re-measure indicator when tabs change
    requestAnimationFrame(() => {
      this.#updateIndicator(false)
      this.#updateScrollButtons()
    })
  }

  override render() {
    const isHorizontal = this.orientation === 'horizontal'

    const indicatorStyle = isHorizontal
      ? `left: ${this._indicatorLeft}px; width: ${this._indicatorWidth}px;`
      : `top: ${this._indicatorLeft}px; height: ${this._indicatorWidth}px;`

    return html`
      <div part="base" class=${this.orientation}>
        ${this._canScrollStart
          ? html`
              <button
                part="scroll-button scroll-button--start"
                aria-label=${isHorizontal ? 'Scroll tabs left' : 'Scroll tabs up'}
                tabindex="-1"
                @click=${() => this.#scrollBy(-1)}
              >
                <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                  <path d=${isHorizontal
                    ? 'M10.354 3.354a.5.5 0 0 0-.708-.708l-5 5a.5.5 0 0 0 0 .708l5 5a.5.5 0 0 0 .708-.708L5.707 8l4.647-4.646z'
                    : 'M3.354 10.354a.5.5 0 0 1-.708-.708l5-5a.5.5 0 0 1 .708 0l5 5a.5.5 0 0 1-.708.708L8 5.707l-4.646 4.647z'} />
                </svg>
              </button>
            `
          : nothing}
        <div
          part="nav"
          class="nav"
        >
          <div
            part="tab-list"
            role="tablist"
            aria-orientation=${this.orientation}
            @scroll=${this.#onScroll}
          >
            <slot name="tab" @slotchange=${this.#onSlotChange}></slot>
            <div
              part="active-indicator"
              class="indicator ${this._indicatorVisible ? 'visible' : ''}"
              style=${indicatorStyle}
            ></div>
          </div>
          ${this._canScrollStart
            ? html`<div part="scroll-fade scroll-fade--start" class="scroll-fade start"></div>`
            : nothing}
          ${this._canScrollEnd
            ? html`<div part="scroll-fade scroll-fade--end" class="scroll-fade end"></div>`
            : nothing}
        </div>
        ${this._canScrollEnd
          ? html`
              <button
                part="scroll-button scroll-button--end"
                aria-label=${isHorizontal ? 'Scroll tabs right' : 'Scroll tabs down'}
                tabindex="-1"
                @click=${() => this.#scrollBy(1)}
              >
                <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                  <path d=${isHorizontal
                    ? 'M5.646 3.354a.5.5 0 0 1 .708-.708l5 5a.5.5 0 0 1 0 .708l-5 5a.5.5 0 0 1-.708-.708L10.293 8 5.646 3.354z'
                    : 'M3.354 5.646a.5.5 0 0 1 .708-.708L8 9.293l4.646-4.647a.5.5 0 0 1 .708.708l-5 5a.5.5 0 0 1-.708 0l-5-5z'} />
                </svg>
              </button>
            `
          : nothing}
      </div>
      <div part="body">
        <slot @slotchange=${this.#onSlotChange}></slot>
      </div>
    `
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sys-tabs': SysTabs
  }
}
