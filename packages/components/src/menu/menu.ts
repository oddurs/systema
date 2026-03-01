import { html } from 'lit'
import { customElement } from 'lit/decorators.js'
import { SysBaseElement } from '@systema/core'
import { menuStyles } from './menu.styles.js'
import type { SysMenuItem } from './menu-item.js'

// ── Component ─────────────────────────────────────
@customElement('sys-menu')
export class SysMenu extends SysBaseElement {
  // ── Static ──────────────────────────────────────
  static override styles = menuStyles

  // ── Internal State ─────────────────────────────
  #activeIndex = -1
  #submenuOpenTimer: ReturnType<typeof setTimeout> | undefined
  #submenuCloseTimer: ReturnType<typeof setTimeout> | undefined

  /** Delay (ms) before opening a submenu on hover. */
  static submenuOpenDelay = 200
  /** Delay (ms) before closing a submenu when hovering away. */
  static submenuCloseDelay = 150

  // ── Lifecycle ───────────────────────────────────
  override connectedCallback(): void {
    super.connectedCallback()
    this.addEventListener('keydown', this.#handleKeydown)
    this.addEventListener('sys-select', this.#handleItemSelect as EventListener)
    this.addEventListener('mouseover', this.#handleMouseover)
    this.addEventListener('mouseout', this.#handleMouseout)
  }

  override disconnectedCallback(): void {
    this.removeEventListener('keydown', this.#handleKeydown)
    this.removeEventListener('sys-select', this.#handleItemSelect as EventListener)
    this.removeEventListener('mouseover', this.#handleMouseover)
    this.removeEventListener('mouseout', this.#handleMouseout)
    this.#clearSubmenuTimers()
    super.disconnectedCallback()
  }

  override firstUpdated(): void {
    this.#syncTabindex()
  }

  // ── Public Methods ──────────────────────────────
  /** Get all menu items (including those inside groups) */
  getItems(): SysMenuItem[] {
    return Array.from(this.querySelectorAll(':scope > sys-menu-item, :scope > sys-menu-group > sys-menu-item')) as SysMenuItem[]
  }

  /** Get all enabled (non-disabled) menu items */
  getEnabledItems(): SysMenuItem[] {
    return this.getItems().filter((item) => !item.disabled)
  }

  /** Focus the first enabled item */
  focusFirst(): void {
    const items = this.getEnabledItems()
    if (items.length > 0) {
      this.#setActiveItem(0, items)
    }
  }

  /** Focus the last enabled item */
  focusLast(): void {
    const items = this.getEnabledItems()
    if (items.length > 0) {
      this.#setActiveItem(items.length - 1, items)
    }
  }

  // ── Private Methods ─────────────────────────────
  #getItemElement(item: SysMenuItem): HTMLElement | null {
    return item.shadowRoot?.querySelector('[part="base"]') ?? null
  }

  #syncTabindex(): void {
    const items = this.getItems()
    const enabledItems = this.getEnabledItems()

    for (const item of items) {
      const el = this.#getItemElement(item)
      if (el) {
        el.setAttribute('tabindex', '-1')
      }
    }

    // Set first enabled item to tabindex 0
    if (enabledItems.length > 0 && this.#activeIndex === -1) {
      const el = this.#getItemElement(enabledItems[0])
      if (el) {
        el.setAttribute('tabindex', '0')
        this.#activeIndex = 0
      }
    }
  }

  #setActiveItem(index: number, items?: SysMenuItem[]): void {
    const enabledItems = items ?? this.getEnabledItems()
    if (enabledItems.length === 0) return

    // Remove tabindex from previous
    if (this.#activeIndex >= 0 && this.#activeIndex < enabledItems.length) {
      const prevEl = this.#getItemElement(enabledItems[this.#activeIndex])
      if (prevEl) {
        prevEl.setAttribute('tabindex', '-1')
      }
    }

    this.#activeIndex = index
    const el = this.#getItemElement(enabledItems[index])
    if (el) {
      el.setAttribute('tabindex', '0')
      el.focus()
    }
  }

  #clearSubmenuTimers(): void {
    if (this.#submenuOpenTimer != null) {
      clearTimeout(this.#submenuOpenTimer)
      this.#submenuOpenTimer = undefined
    }
    if (this.#submenuCloseTimer != null) {
      clearTimeout(this.#submenuCloseTimer)
      this.#submenuCloseTimer = undefined
    }
  }

  #handleKeydown = (e: KeyboardEvent): void => {
    // Only handle keys for this menu, not for nested submenus.
    const target = e.target as HTMLElement
    if (target !== this) {
      const closestItem = target.closest('sys-menu-item')
      if (closestItem) {
        const itemParentMenu = closestItem.closest('sys-menu')
        if (itemParentMenu && itemParentMenu !== this) return
      }
    }

    const enabledItems = this.getEnabledItems()
    if (enabledItems.length === 0) return

    switch (e.key) {
      case 'ArrowDown': {
        e.preventDefault()
        e.stopPropagation()
        const nextIndex = this.#activeIndex === -1
          ? 0
          : (this.#activeIndex + 1) % enabledItems.length
        this.#setActiveItem(nextIndex, enabledItems)
        break
      }

      case 'ArrowUp': {
        e.preventDefault()
        e.stopPropagation()
        const prevIndex = this.#activeIndex === -1
          ? enabledItems.length - 1
          : (this.#activeIndex - 1 + enabledItems.length) % enabledItems.length
        this.#setActiveItem(prevIndex, enabledItems)
        break
      }

      case 'Home': {
        e.preventDefault()
        e.stopPropagation()
        this.#setActiveItem(0, enabledItems)
        break
      }

      case 'End': {
        e.preventDefault()
        e.stopPropagation()
        this.#setActiveItem(enabledItems.length - 1, enabledItems)
        break
      }

      case 'Enter':
      case ' ': {
        e.preventDefault()
        e.stopPropagation()
        if (this.#activeIndex >= 0 && this.#activeIndex < enabledItems.length) {
          const item = enabledItems[this.#activeIndex]
          if (item.hasSubmenu) {
            this.#openSubmenu(item)
          } else {
            item.activate()
          }
        }
        break
      }

      case 'Escape': {
        e.preventDefault()
        e.stopPropagation()
        this.emit('sys-close')
        break
      }

      case 'ArrowRight': {
        // Open submenu if current item has one
        if (this.#activeIndex >= 0 && this.#activeIndex < enabledItems.length) {
          const item = enabledItems[this.#activeIndex]
          if (item.hasSubmenu) {
            e.preventDefault()
            e.stopPropagation()
            this.#openSubmenu(item)
          }
        }
        break
      }

      case 'ArrowLeft': {
        // Close this menu if it's a submenu (parent will handle)
        const parentItem = this.closest('sys-menu-item')
        if (parentItem) {
          e.preventDefault()
          e.stopPropagation()
          this.#closeAsSubmenu()
        }
        break
      }
    }
  }

  #handleItemSelect = (e: CustomEvent): void => {
    const item = e.detail.item as SysMenuItem

    // Handle radio items: uncheck siblings in the same group
    if (item.type === 'radio') {
      const group = item.closest('sys-menu-group') ?? this
      const radioItems = Array.from(
        group.querySelectorAll('sys-menu-item[type="radio"]'),
      ) as SysMenuItem[]
      for (const radio of radioItems) {
        if (radio !== item) {
          radio.checked = false
        }
      }
      item.checked = true
    }
  }

  #handleMouseover = (e: Event): void => {
    const target = e.target as HTMLElement
    const item = target.closest('sys-menu-item') as SysMenuItem | null
    if (!item || item.disabled) return

    // Only handle items that are direct children of this menu (or inside a group in this menu)
    const parentMenu = item.closest('sys-menu')
    if (parentMenu !== this) return

    const enabledItems = this.getEnabledItems()
    const index = enabledItems.indexOf(item)
    if (index >= 0) {
      this.#setActiveItem(index, enabledItems)
    }

    // Cancel any pending close timer for this item's submenu
    if (this.#submenuCloseTimer != null) {
      clearTimeout(this.#submenuCloseTimer)
      this.#submenuCloseTimer = undefined
    }

    // Close submenus from other items
    for (const other of this.getItems()) {
      if (other !== item && other.hasAttribute('data-submenu-open')) {
        other.removeAttribute('data-submenu-open')
      }
    }

    // Open submenu on hover with delay
    if (item.hasSubmenu) {
      this.#clearSubmenuTimers()
      this.#submenuOpenTimer = setTimeout(() => {
        this.#openSubmenu(item)
        this.#submenuOpenTimer = undefined
      }, SysMenu.submenuOpenDelay)
    }
  }

  #handleMouseout = (e: Event): void => {
    const target = e.target as HTMLElement
    const item = target.closest('sys-menu-item') as SysMenuItem | null
    if (!item) return

    const parentMenu = item.closest('sys-menu')
    if (parentMenu !== this) return

    // If hovering away from an item with submenu, schedule close
    if (item.hasSubmenu && item.hasAttribute('data-submenu-open')) {
      // Cancel any pending open
      if (this.#submenuOpenTimer != null) {
        clearTimeout(this.#submenuOpenTimer)
        this.#submenuOpenTimer = undefined
      }

      // Check if we're moving into the submenu (hover bridge)
      const relatedTarget = (e as MouseEvent).relatedTarget as HTMLElement | null
      if (relatedTarget) {
        const submenu = item.querySelector('sys-menu')
        if (submenu && (submenu === relatedTarget || submenu.contains(relatedTarget))) {
          return // Moving into the submenu, don't close
        }
      }

      this.#submenuCloseTimer = setTimeout(() => {
        item.removeAttribute('data-submenu-open')
        this.#submenuCloseTimer = undefined
      }, SysMenu.submenuCloseDelay)
    } else if (!item.hasSubmenu) {
      // Cancel pending open for non-submenu items
      if (this.#submenuOpenTimer != null) {
        clearTimeout(this.#submenuOpenTimer)
        this.#submenuOpenTimer = undefined
      }
    }
  }

  #openSubmenu(item: SysMenuItem): void {
    item.setAttribute('data-submenu-open', '')
    const submenu = item.querySelector('sys-menu') as SysMenu | null
    if (submenu) {
      submenu.updateComplete.then(() => {
        submenu.focusFirst()
      })
    }
  }

  #closeAsSubmenu(): void {
    const parentItem = this.closest('sys-menu-item') as SysMenuItem | null
    if (parentItem) {
      parentItem.removeAttribute('data-submenu-open')
      const parentMenu = parentItem.closest('sys-menu') as SysMenu | null
      if (parentMenu) {
        const enabledItems = parentMenu.getEnabledItems()
        const idx = enabledItems.indexOf(parentItem)
        if (idx >= 0) {
          parentMenu.#setActiveItem(idx, enabledItems)
        }
      }
    }
  }

  #handleSlotChange = (): void => {
    this.#syncTabindex()
  }

  // ── Render ──────────────────────────────────────
  override render() {
    return html`
      <div part="base" role="menu">
        <slot @slotchange=${this.#handleSlotChange}></slot>
      </div>
    `
  }
}

// ── Declaration ──────────────────────────────────
declare global {
  interface HTMLElementTagNameMap {
    'sys-menu': SysMenu
  }
}
