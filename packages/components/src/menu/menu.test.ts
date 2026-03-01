import { describe, it, expect, vi, afterEach } from 'vitest'
import { checkAccessibility } from '../test-utils/axe-helper.js'
import { SysMenu } from './menu.js'
import { SysMenuItem } from './menu-item.js'
import { SysMenuGroup } from './menu-group.js'
import { SysMenuSeparator } from './menu-separator.js'

// Ensure custom elements are registered
void SysMenu
void SysMenuItem
void SysMenuGroup
void SysMenuSeparator

// ── Helpers ──────────────────────────────────────

interface MenuItemDef {
  label: string
  value?: string
  disabled?: boolean
  type?: 'default' | 'checkbox' | 'radio'
  checked?: boolean
}

function createMenu(items?: MenuItemDef[]): SysMenu {
  const menu = document.createElement('sys-menu') as SysMenu
  const defs = items ?? [
    { label: 'Cut', value: 'cut' },
    { label: 'Copy', value: 'copy' },
    { label: 'Paste', value: 'paste' },
  ]

  for (const def of defs) {
    const item = document.createElement('sys-menu-item') as SysMenuItem
    item.textContent = def.label
    if (def.value) item.value = def.value
    if (def.disabled) item.disabled = true
    if (def.type) item.type = def.type
    if (def.checked) item.checked = true
    menu.appendChild(item)
  }

  document.body.appendChild(menu)
  return menu
}

function createMenuWithGroups(): SysMenu {
  const menu = document.createElement('sys-menu') as SysMenu

  // First group
  const group1 = document.createElement('sys-menu-group') as SysMenuGroup
  group1.label = 'Edit'
  const cut = document.createElement('sys-menu-item') as SysMenuItem
  cut.textContent = 'Cut'
  cut.value = 'cut'
  const copy = document.createElement('sys-menu-item') as SysMenuItem
  copy.textContent = 'Copy'
  copy.value = 'copy'
  group1.appendChild(cut)
  group1.appendChild(copy)

  // Separator
  const sep = document.createElement('sys-menu-separator') as SysMenuSeparator

  // Second group
  const group2 = document.createElement('sys-menu-group') as SysMenuGroup
  group2.label = 'View'
  const zoom = document.createElement('sys-menu-item') as SysMenuItem
  zoom.textContent = 'Zoom In'
  zoom.value = 'zoom-in'
  group2.appendChild(zoom)

  menu.appendChild(group1)
  menu.appendChild(sep)
  menu.appendChild(group2)

  document.body.appendChild(menu)
  return menu
}

function createMenuWithSubmenu(): SysMenu {
  const menu = document.createElement('sys-menu') as SysMenu

  const item1 = document.createElement('sys-menu-item') as SysMenuItem
  item1.textContent = 'Open'
  item1.value = 'open'

  const parentItem = document.createElement('sys-menu-item') as SysMenuItem
  parentItem.textContent = 'Share'
  parentItem.value = 'share'

  const submenu = document.createElement('sys-menu') as SysMenu
  const subItem1 = document.createElement('sys-menu-item') as SysMenuItem
  subItem1.textContent = 'Email'
  subItem1.value = 'email'
  const subItem2 = document.createElement('sys-menu-item') as SysMenuItem
  subItem2.textContent = 'Link'
  subItem2.value = 'link'
  submenu.appendChild(subItem1)
  submenu.appendChild(subItem2)
  parentItem.appendChild(submenu)

  const item3 = document.createElement('sys-menu-item') as SysMenuItem
  item3.textContent = 'Delete'
  item3.value = 'delete'

  menu.appendChild(item1)
  menu.appendChild(parentItem)
  menu.appendChild(item3)

  document.body.appendChild(menu)
  return menu
}

function getItems(menu: SysMenu): SysMenuItem[] {
  return menu.getItems()
}

function getItemElement(item: SysMenuItem): HTMLElement | null {
  return item.shadowRoot?.querySelector('[part="base"]') ?? null
}

async function waitForUpdates(menu: SysMenu): Promise<void> {
  await menu.updateComplete
  const items = getItems(menu)
  await Promise.all(items.map((i) => i.updateComplete))
}

function pressKey(el: HTMLElement, key: string): void {
  el.dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, composed: true, cancelable: true }),
  )
}

describe('sys-menu', () => {
  let el: SysMenu

  afterEach(() => {
    el?.remove()
  })

  // ── Rendering ─────────────────────────────────
  describe('rendering', () => {
    it('renders a menu with items', async () => {
      el = createMenu()
      await waitForUpdates(el)
      const items = getItems(el)
      expect(items.length).toBe(3)
    })

    it('renders with role=menu', async () => {
      el = createMenu()
      await waitForUpdates(el)
      const menuDiv = el.shadowRoot!.querySelector('[part="base"]')
      expect(menuDiv!.getAttribute('role')).toBe('menu')
    })

    it('renders items with role=menuitem by default', async () => {
      el = createMenu()
      await waitForUpdates(el)
      const items = getItems(el)
      for (const item of items) {
        const itemEl = getItemElement(item)
        expect(itemEl!.getAttribute('role')).toBe('menuitem')
      }
    })

    it('renders checkbox items with role=menuitemcheckbox', async () => {
      el = createMenu([
        { label: 'Bold', value: 'bold', type: 'checkbox' },
      ])
      await waitForUpdates(el)
      const items = getItems(el)
      const itemEl = getItemElement(items[0])
      expect(itemEl!.getAttribute('role')).toBe('menuitemcheckbox')
    })

    it('renders radio items with role=menuitemradio', async () => {
      el = createMenu([
        { label: 'Small', value: 'small', type: 'radio' },
      ])
      await waitForUpdates(el)
      const items = getItems(el)
      const itemEl = getItemElement(items[0])
      expect(itemEl!.getAttribute('role')).toBe('menuitemradio')
    })
  })

  // ── Roving Tabindex ───────────────────────────
  describe('roving tabindex', () => {
    it('first enabled item has tabindex=0', async () => {
      el = createMenu()
      await waitForUpdates(el)
      const items = getItems(el)
      const firstItemEl = getItemElement(items[0])
      expect(firstItemEl!.getAttribute('tabindex')).toBe('0')
    })

    it('non-first items have tabindex=-1', async () => {
      el = createMenu()
      await waitForUpdates(el)
      const items = getItems(el)
      const secondItemEl = getItemElement(items[1])
      const thirdItemEl = getItemElement(items[2])
      expect(secondItemEl!.getAttribute('tabindex')).toBe('-1')
      expect(thirdItemEl!.getAttribute('tabindex')).toBe('-1')
    })

    it('arrow down updates active item tabindex', async () => {
      el = createMenu()
      await waitForUpdates(el)
      pressKey(el, 'ArrowDown')
      await waitForUpdates(el)
      const items = getItems(el)
      const firstEl = getItemElement(items[0])
      const secondEl = getItemElement(items[1])
      expect(firstEl!.getAttribute('tabindex')).toBe('-1')
      expect(secondEl!.getAttribute('tabindex')).toBe('0')
    })
  })

  // ── Arrow Key Navigation ──────────────────────
  describe('keyboard navigation - arrow keys', () => {
    it('ArrowDown moves to next item', async () => {
      el = createMenu()
      await waitForUpdates(el)
      pressKey(el, 'ArrowDown')
      await waitForUpdates(el)
      const items = getItems(el)
      const secondEl = getItemElement(items[1])
      expect(secondEl!.getAttribute('tabindex')).toBe('0')
    })

    it('ArrowDown wraps from last to first', async () => {
      el = createMenu()
      await waitForUpdates(el)
      pressKey(el, 'ArrowDown') // -> Copy
      pressKey(el, 'ArrowDown') // -> Paste
      pressKey(el, 'ArrowDown') // -> Cut (wrap)
      await waitForUpdates(el)
      const items = getItems(el)
      const firstEl = getItemElement(items[0])
      expect(firstEl!.getAttribute('tabindex')).toBe('0')
    })

    it('ArrowUp moves to previous item', async () => {
      el = createMenu()
      await waitForUpdates(el)
      // Move to second item first
      pressKey(el, 'ArrowDown')
      pressKey(el, 'ArrowUp')
      await waitForUpdates(el)
      const items = getItems(el)
      const firstEl = getItemElement(items[0])
      expect(firstEl!.getAttribute('tabindex')).toBe('0')
    })

    it('ArrowUp wraps from first to last', async () => {
      el = createMenu()
      await waitForUpdates(el)
      pressKey(el, 'ArrowUp')
      await waitForUpdates(el)
      const items = getItems(el)
      const lastEl = getItemElement(items[2])
      expect(lastEl!.getAttribute('tabindex')).toBe('0')
    })
  })

  // ── Home/End Navigation ───────────────────────
  describe('keyboard navigation - Home/End', () => {
    it('Home moves to first item', async () => {
      el = createMenu()
      await waitForUpdates(el)
      pressKey(el, 'ArrowDown')
      pressKey(el, 'ArrowDown')
      pressKey(el, 'Home')
      await waitForUpdates(el)
      const items = getItems(el)
      const firstEl = getItemElement(items[0])
      expect(firstEl!.getAttribute('tabindex')).toBe('0')
    })

    it('End moves to last item', async () => {
      el = createMenu()
      await waitForUpdates(el)
      pressKey(el, 'End')
      await waitForUpdates(el)
      const items = getItems(el)
      const lastEl = getItemElement(items[2])
      expect(lastEl!.getAttribute('tabindex')).toBe('0')
    })
  })

  // ── Item Activation ───────────────────────────
  describe('item activation', () => {
    it('Enter activates focused item', async () => {
      el = createMenu()
      await waitForUpdates(el)
      const handler = vi.fn()
      el.addEventListener('sys-select', handler)
      pressKey(el, 'Enter')
      expect(handler).toHaveBeenCalledTimes(1)
      expect(handler.mock.calls[0][0].detail.value).toBe('cut')
    })

    it('Space activates focused item', async () => {
      el = createMenu()
      await waitForUpdates(el)
      const handler = vi.fn()
      el.addEventListener('sys-select', handler)
      pressKey(el, ' ')
      expect(handler).toHaveBeenCalledTimes(1)
      expect(handler.mock.calls[0][0].detail.value).toBe('cut')
    })

    it('clicking an item fires sys-select', async () => {
      el = createMenu()
      await waitForUpdates(el)
      const handler = vi.fn()
      el.addEventListener('sys-select', handler)
      const items = getItems(el)
      items[1].click()
      expect(handler).toHaveBeenCalledTimes(1)
      expect(handler.mock.calls[0][0].detail.value).toBe('copy')
    })
  })

  // ── Escape ────────────────────────────────────
  describe('escape', () => {
    it('Escape fires sys-close event', async () => {
      el = createMenu()
      await waitForUpdates(el)
      const handler = vi.fn()
      el.addEventListener('sys-close', handler)
      pressKey(el, 'Escape')
      expect(handler).toHaveBeenCalledTimes(1)
    })
  })

  // ── Disabled Items ────────────────────────────
  describe('disabled items', () => {
    it('disabled items are skipped by ArrowDown', async () => {
      el = createMenu([
        { label: 'Cut', value: 'cut' },
        { label: 'Copy', value: 'copy', disabled: true },
        { label: 'Paste', value: 'paste' },
      ])
      await waitForUpdates(el)
      pressKey(el, 'ArrowDown')
      await waitForUpdates(el)
      const items = el.getEnabledItems()
      const pasteEl = getItemElement(items[1])
      expect(pasteEl!.getAttribute('tabindex')).toBe('0')
      expect(items[1].value).toBe('paste')
    })

    it('disabled items are skipped by ArrowUp', async () => {
      el = createMenu([
        { label: 'Cut', value: 'cut' },
        { label: 'Copy', value: 'copy', disabled: true },
        { label: 'Paste', value: 'paste' },
      ])
      await waitForUpdates(el)
      pressKey(el, 'ArrowUp')
      await waitForUpdates(el)
      const items = el.getEnabledItems()
      const pasteEl = getItemElement(items[1])
      expect(pasteEl!.getAttribute('tabindex')).toBe('0')
      expect(items[1].value).toBe('paste')
    })

    it('disabled items cannot be activated by click', async () => {
      el = createMenu([
        { label: 'Cut', value: 'cut', disabled: true },
      ])
      await waitForUpdates(el)
      const handler = vi.fn()
      el.addEventListener('sys-select', handler)
      const items = getItems(el)
      items[0].click()
      expect(handler).not.toHaveBeenCalled()
    })

    it('disabled items have aria-disabled=true', async () => {
      el = createMenu([
        { label: 'Cut', value: 'cut', disabled: true },
      ])
      await waitForUpdates(el)
      const items = getItems(el)
      expect(items[0].getAttribute('aria-disabled')).toBe('true')
    })

    it('enabled items have aria-disabled=false', async () => {
      el = createMenu([
        { label: 'Cut', value: 'cut' },
      ])
      await waitForUpdates(el)
      const items = getItems(el)
      expect(items[0].getAttribute('aria-disabled')).toBe('false')
    })
  })

  // ── Checkbox Items ────────────────────────────
  describe('checkbox items', () => {
    it('checkbox item toggles checked on click', async () => {
      el = createMenu([
        { label: 'Bold', value: 'bold', type: 'checkbox' },
      ])
      await waitForUpdates(el)
      const items = getItems(el)
      expect(items[0].checked).toBe(false)
      items[0].click()
      await waitForUpdates(el)
      expect(items[0].checked).toBe(true)
    })

    it('checkbox item toggles off on second click', async () => {
      el = createMenu([
        { label: 'Bold', value: 'bold', type: 'checkbox', checked: true },
      ])
      await waitForUpdates(el)
      const items = getItems(el)
      expect(items[0].checked).toBe(true)
      items[0].click()
      await waitForUpdates(el)
      expect(items[0].checked).toBe(false)
    })

    it('checkbox item fires sys-select with checked state', async () => {
      el = createMenu([
        { label: 'Bold', value: 'bold', type: 'checkbox' },
      ])
      await waitForUpdates(el)
      const handler = vi.fn()
      el.addEventListener('sys-select', handler)
      const items = getItems(el)
      items[0].click()
      expect(handler).toHaveBeenCalledTimes(1)
      expect(handler.mock.calls[0][0].detail.checked).toBe(true)
      expect(handler.mock.calls[0][0].detail.value).toBe('bold')
    })

    it('checkbox has aria-checked reflecting state', async () => {
      el = createMenu([
        { label: 'Bold', value: 'bold', type: 'checkbox' },
      ])
      await waitForUpdates(el)
      const items = getItems(el)
      expect(items[0].getAttribute('aria-checked')).toBe('false')
      items[0].click()
      await waitForUpdates(el)
      expect(items[0].getAttribute('aria-checked')).toBe('true')
    })
  })

  // ── Radio Items ───────────────────────────────
  describe('radio items', () => {
    it('radio items have mutual exclusion within menu', async () => {
      el = createMenu([
        { label: 'Small', value: 'sm', type: 'radio', checked: true },
        { label: 'Medium', value: 'md', type: 'radio' },
        { label: 'Large', value: 'lg', type: 'radio' },
      ])
      await waitForUpdates(el)
      const items = getItems(el)
      expect(items[0].checked).toBe(true)
      expect(items[1].checked).toBe(false)

      items[1].click()
      await waitForUpdates(el)
      expect(items[0].checked).toBe(false)
      expect(items[1].checked).toBe(true)
      expect(items[2].checked).toBe(false)
    })

    it('radio items have mutual exclusion within group', async () => {
      el = document.createElement('sys-menu') as SysMenu
      const group = document.createElement('sys-menu-group') as SysMenuGroup
      group.label = 'Size'

      const items: SysMenuItem[] = []
      for (const [label, value] of [['Small', 'sm'], ['Medium', 'md'], ['Large', 'lg']]) {
        const item = document.createElement('sys-menu-item') as SysMenuItem
        item.textContent = label
        item.value = value
        item.type = 'radio'
        group.appendChild(item)
        items.push(item)
      }
      items[0].checked = true

      el.appendChild(group)
      document.body.appendChild(el)
      await waitForUpdates(el)

      items[2].click()
      await waitForUpdates(el)
      expect(items[0].checked).toBe(false)
      expect(items[1].checked).toBe(false)
      expect(items[2].checked).toBe(true)
    })

    it('radio item fires sys-select with correct detail', async () => {
      el = createMenu([
        { label: 'Small', value: 'sm', type: 'radio' },
        { label: 'Medium', value: 'md', type: 'radio' },
      ])
      await waitForUpdates(el)
      const handler = vi.fn()
      el.addEventListener('sys-select', handler)
      const items = getItems(el)
      items[0].click()
      expect(handler).toHaveBeenCalledTimes(1)
      expect(handler.mock.calls[0][0].detail.value).toBe('sm')
      expect(handler.mock.calls[0][0].detail.checked).toBe(true)
    })

    it('radio items have aria-checked reflecting state', async () => {
      el = createMenu([
        { label: 'Small', value: 'sm', type: 'radio', checked: true },
        { label: 'Medium', value: 'md', type: 'radio' },
      ])
      await waitForUpdates(el)
      const items = getItems(el)
      expect(items[0].getAttribute('aria-checked')).toBe('true')
      expect(items[1].getAttribute('aria-checked')).toBe('false')
    })
  })

  // ── Menu Group ────────────────────────────────
  describe('menu group', () => {
    it('group renders with role=group', async () => {
      el = createMenuWithGroups()
      await waitForUpdates(el)
      const groups = el.querySelectorAll('sys-menu-group') as NodeListOf<SysMenuGroup>
      for (const group of groups) {
        await group.updateComplete
        const groupDiv = group.shadowRoot!.querySelector('[part="base"]')
        expect(groupDiv!.getAttribute('role')).toBe('group')
      }
    })

    it('group with label renders the label', async () => {
      el = createMenuWithGroups()
      await waitForUpdates(el)
      const groups = el.querySelectorAll('sys-menu-group') as NodeListOf<SysMenuGroup>
      await groups[0].updateComplete
      const label = groups[0].shadowRoot!.querySelector('[part="group-label"]')
      expect(label!.textContent).toBe('Edit')
    })

    it('group has aria-labelledby pointing to label', async () => {
      el = createMenuWithGroups()
      await waitForUpdates(el)
      const groups = el.querySelectorAll('sys-menu-group') as NodeListOf<SysMenuGroup>
      await groups[0].updateComplete
      const groupDiv = groups[0].shadowRoot!.querySelector('[part="base"]')
      const labelId = groupDiv!.getAttribute('aria-labelledby')
      expect(labelId).toBeTruthy()
      const label = groups[0].shadowRoot!.getElementById(labelId!)
      expect(label).toBeTruthy()
      expect(label!.textContent).toBe('Edit')
    })

    it('keyboard navigates across groups', async () => {
      el = createMenuWithGroups()
      await waitForUpdates(el)
      const items = el.getEnabledItems()
      expect(items.length).toBe(3) // Cut, Copy, Zoom In

      // Navigate through all items
      pressKey(el, 'ArrowDown')
      pressKey(el, 'ArrowDown')
      await waitForUpdates(el)
      const zoomEl = getItemElement(items[2])
      expect(zoomEl!.getAttribute('tabindex')).toBe('0')
    })
  })

  // ── Menu Separator ────────────────────────────
  describe('menu separator', () => {
    it('separator renders with role=separator', async () => {
      el = createMenuWithGroups()
      await waitForUpdates(el)
      const sep = el.querySelector('sys-menu-separator') as SysMenuSeparator
      await sep.updateComplete
      const hr = sep.shadowRoot!.querySelector('[part="base"]')
      expect(hr!.getAttribute('role')).toBe('separator')
    })

    it('separator is not included in item navigation', async () => {
      el = createMenuWithGroups()
      await waitForUpdates(el)
      const items = el.getItems()
      // Separator is not a menu item, so it's not in the list
      for (const item of items) {
        expect(item.tagName.toLowerCase()).toBe('sys-menu-item')
      }
    })
  })

  // ── Events ────────────────────────────────────
  describe('events', () => {
    it('sys-select event bubbles and is composed', async () => {
      el = createMenu()
      await waitForUpdates(el)
      const handler = vi.fn()
      document.addEventListener('sys-select', handler)
      const items = getItems(el)
      items[0].click()
      expect(handler).toHaveBeenCalledTimes(1)
      const event = handler.mock.calls[0][0] as CustomEvent
      expect(event.bubbles).toBe(true)
      expect(event.composed).toBe(true)
      document.removeEventListener('sys-select', handler)
    })

    it('sys-select detail contains item and value', async () => {
      el = createMenu()
      await waitForUpdates(el)
      const handler = vi.fn()
      el.addEventListener('sys-select', handler)
      const items = getItems(el)
      items[1].click()
      expect(handler.mock.calls[0][0].detail.value).toBe('copy')
      expect(handler.mock.calls[0][0].detail.item).toBe(items[1])
    })

    it('sys-close fires on Escape', async () => {
      el = createMenu()
      await waitForUpdates(el)
      const handler = vi.fn()
      el.addEventListener('sys-close', handler)
      pressKey(el, 'Escape')
      expect(handler).toHaveBeenCalledTimes(1)
    })
  })

  // ── Submenu ───────────────────────────────────
  describe('submenu', () => {
    it('item with nested menu has submenu indicator', async () => {
      el = createMenuWithSubmenu()
      await waitForUpdates(el)
      const items = getItems(el)
      // The "Share" item (index 1) should have submenu arrow
      await items[1].updateComplete
      const arrow = items[1].shadowRoot!.querySelector('[part="submenu-icon"]')
      expect(arrow).toBeTruthy()
    })

    it('item without nested menu has no submenu indicator', async () => {
      el = createMenuWithSubmenu()
      await waitForUpdates(el)
      const items = getItems(el)
      await items[0].updateComplete
      const arrow = items[0].shadowRoot!.querySelector('[part="submenu-icon"]')
      expect(arrow).toBeNull()
    })

    it('ArrowRight opens submenu', async () => {
      el = createMenuWithSubmenu()
      await waitForUpdates(el)
      // Navigate to Share item
      pressKey(el, 'ArrowDown')
      await waitForUpdates(el)
      // Open submenu
      pressKey(el, 'ArrowRight')
      await waitForUpdates(el)
      const items = getItems(el)
      expect(items[1].hasAttribute('data-submenu-open')).toBe(true)
    })

    it('ArrowLeft closes submenu and returns focus to parent', async () => {
      el = createMenuWithSubmenu()
      await waitForUpdates(el)
      const items = getItems(el)

      // Navigate to Share item and open submenu
      pressKey(el, 'ArrowDown')
      pressKey(el, 'ArrowRight')
      await waitForUpdates(el)

      // Now press ArrowLeft on the submenu
      const submenu = items[1].querySelector('sys-menu') as SysMenu
      pressKey(submenu, 'ArrowLeft')
      await waitForUpdates(el)

      expect(items[1].hasAttribute('data-submenu-open')).toBe(false)
    })

    it('submenu items are navigable', async () => {
      el = createMenuWithSubmenu()
      await waitForUpdates(el)

      const items = getItems(el)
      const submenu = items[1].querySelector('sys-menu') as SysMenu
      await submenu.updateComplete

      const subItems = submenu.getItems()
      expect(subItems.length).toBe(2)
      expect(subItems[0].value).toBe('email')
      expect(subItems[1].value).toBe('link')
    })

    it('hasSubmenu returns true for items with nested menu', async () => {
      el = createMenuWithSubmenu()
      await waitForUpdates(el)
      const items = getItems(el)
      expect(items[0].hasSubmenu).toBe(false)
      expect(items[1].hasSubmenu).toBe(true)
      expect(items[2].hasSubmenu).toBe(false)
    })
  })

  // ── ARIA ──────────────────────────────────────
  describe('ARIA', () => {
    it('menu container has role=menu', async () => {
      el = createMenu()
      await waitForUpdates(el)
      const menuDiv = el.shadowRoot!.querySelector('[part="base"]')
      expect(menuDiv!.getAttribute('role')).toBe('menu')
    })

    it('default items have role=menuitem', async () => {
      el = createMenu()
      await waitForUpdates(el)
      const items = getItems(el)
      for (const item of items) {
        const itemEl = getItemElement(item)
        expect(itemEl!.getAttribute('role')).toBe('menuitem')
      }
    })

    it('checkbox items have role=menuitemcheckbox', async () => {
      el = createMenu([
        { label: 'Bold', value: 'bold', type: 'checkbox' },
      ])
      await waitForUpdates(el)
      const items = getItems(el)
      const itemEl = getItemElement(items[0])
      expect(itemEl!.getAttribute('role')).toBe('menuitemcheckbox')
    })

    it('radio items have role=menuitemradio', async () => {
      el = createMenu([
        { label: 'Small', value: 'sm', type: 'radio' },
      ])
      await waitForUpdates(el)
      const items = getItems(el)
      const itemEl = getItemElement(items[0])
      expect(itemEl!.getAttribute('role')).toBe('menuitemradio')
    })

    it('separator has role=separator', async () => {
      el = createMenuWithGroups()
      await waitForUpdates(el)
      const sep = el.querySelector('sys-menu-separator') as SysMenuSeparator
      await sep.updateComplete
      const hr = sep.shadowRoot!.querySelector('[part="base"]')
      expect(hr!.getAttribute('role')).toBe('separator')
    })

    it('group has role=group', async () => {
      el = createMenuWithGroups()
      await waitForUpdates(el)
      const group = el.querySelector('sys-menu-group') as SysMenuGroup
      await group.updateComplete
      const groupDiv = group.shadowRoot!.querySelector('[part="base"]')
      expect(groupDiv!.getAttribute('role')).toBe('group')
    })
  })

  // ── CSS Parts ─────────────────────────────────
  describe('CSS parts', () => {
    it('menu exposes "menu" part', async () => {
      el = createMenu()
      await waitForUpdates(el)
      const part = el.shadowRoot!.querySelector('[part="base"]')
      expect(part).toBeTruthy()
    })

    it('menu-item exposes "item" part', async () => {
      el = createMenu()
      await waitForUpdates(el)
      const items = getItems(el)
      const part = items[0].shadowRoot!.querySelector('[part="base"]')
      expect(part).toBeTruthy()
    })

    it('separator exposes "separator" part', async () => {
      el = createMenuWithGroups()
      await waitForUpdates(el)
      const sep = el.querySelector('sys-menu-separator') as SysMenuSeparator
      await sep.updateComplete
      const part = sep.shadowRoot!.querySelector('[part="base"]')
      expect(part).toBeTruthy()
    })

    it('group exposes "group" part', async () => {
      el = createMenuWithGroups()
      await waitForUpdates(el)
      const group = el.querySelector('sys-menu-group') as SysMenuGroup
      await group.updateComplete
      const part = group.shadowRoot!.querySelector('[part="base"]')
      expect(part).toBeTruthy()
    })

    it('checkbox item exposes "check-indicator" part', async () => {
      el = createMenu([
        { label: 'Bold', value: 'bold', type: 'checkbox' },
      ])
      await waitForUpdates(el)
      const items = getItems(el)
      const part = items[0].shadowRoot!.querySelector('[part="check-indicator"]')
      expect(part).toBeTruthy()
    })

    it('submenu item exposes "submenu-icon" part', async () => {
      el = createMenuWithSubmenu()
      await waitForUpdates(el)
      const items = getItems(el)
      await items[1].updateComplete
      const part = items[1].shadowRoot!.querySelector('[part="submenu-icon"]')
      expect(part).toBeTruthy()
    })
  })

  // ── Styles ────────────────────────────────────
  describe('styles', () => {
    it('menu styles include display: flex', () => {
      const sheet = SysMenu.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('display: flex')
    })

    it('menu-item styles include cursor: pointer', () => {
      const sheet = SysMenuItem.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('cursor: pointer')
    })
  })

  // ── Focus Management ──────────────────────────
  describe('focus management', () => {
    it('focusFirst focuses the first enabled item', async () => {
      el = createMenu()
      await waitForUpdates(el)
      el.focusFirst()
      await waitForUpdates(el)
      const items = el.getEnabledItems()
      const firstEl = getItemElement(items[0])
      expect(firstEl!.getAttribute('tabindex')).toBe('0')
    })

    it('focusLast focuses the last enabled item', async () => {
      el = createMenu()
      await waitForUpdates(el)
      el.focusLast()
      await waitForUpdates(el)
      const items = el.getEnabledItems()
      const lastEl = getItemElement(items[items.length - 1])
      expect(lastEl!.getAttribute('tabindex')).toBe('0')
    })

    it('first disabled item is skipped when setting initial tabindex', async () => {
      el = createMenu([
        { label: 'Cut', value: 'cut', disabled: true },
        { label: 'Copy', value: 'copy' },
        { label: 'Paste', value: 'paste' },
      ])
      await waitForUpdates(el)
      const enabledItems = el.getEnabledItems()
      const firstEnabledEl = getItemElement(enabledItems[0])
      expect(firstEnabledEl!.getAttribute('tabindex')).toBe('0')
      expect(enabledItems[0].value).toBe('copy')
    })
  })

  // ── Edge Cases ────────────────────────────────
  describe('edge cases', () => {
    it('handles empty menu', async () => {
      el = document.createElement('sys-menu') as SysMenu
      document.body.appendChild(el)
      await el.updateComplete
      const items = el.getItems()
      expect(items.length).toBe(0)
    })

    it('Enter on item with submenu does not fire sys-select', async () => {
      el = createMenuWithSubmenu()
      await waitForUpdates(el)
      const handler = vi.fn()
      el.addEventListener('sys-select', handler)
      // Navigate to Share (has submenu)
      pressKey(el, 'ArrowDown')
      pressKey(el, 'Enter')
      await waitForUpdates(el)
      expect(handler).not.toHaveBeenCalled()
    })

    it('all items disabled means no active item', async () => {
      el = createMenu([
        { label: 'Cut', value: 'cut', disabled: true },
        { label: 'Copy', value: 'copy', disabled: true },
      ])
      await waitForUpdates(el)
      const enabledItems = el.getEnabledItems()
      expect(enabledItems.length).toBe(0)
    })
  })

  // ── Danger variant ─────────────────────────────
  describe('danger variant', () => {
    it('danger variant reflects to attribute', async () => {
      el = createMenu([
        { label: 'Delete', value: 'delete' },
      ])
      await waitForUpdates(el)
      const items = getItems(el)
      items[0].variant = 'danger'
      await items[0].updateComplete
      expect(items[0].getAttribute('variant')).toBe('danger')
    })

    it('danger variant default is "default"', async () => {
      el = createMenu([
        { label: 'Copy', value: 'copy' },
      ])
      await waitForUpdates(el)
      const items = getItems(el)
      expect(items[0].variant).toBe('default')
    })

    it('danger variant styles include red color', () => {
      const sheet = SysMenuItem.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain("variant='danger'")
    })
  })

  // ── Submenu delay ──────────────────────────────
  describe('submenu delay', () => {
    it('has a configurable submenu open delay', () => {
      expect(SysMenu.submenuOpenDelay).toBe(200)
    })

    it('has a configurable submenu close delay', () => {
      expect(SysMenu.submenuCloseDelay).toBe(150)
    })

    it('keyboard ArrowRight opens submenu immediately (no delay)', async () => {
      el = createMenuWithSubmenu()
      await waitForUpdates(el)
      // Navigate to Share item
      pressKey(el, 'ArrowDown')
      await waitForUpdates(el)
      // Open submenu via keyboard (should be immediate)
      pressKey(el, 'ArrowRight')
      await waitForUpdates(el)
      const items = getItems(el)
      expect(items[1].hasAttribute('data-submenu-open')).toBe(true)
    })
  })

  // ── Hover transitions ─────────────────────────
  describe('hover transitions', () => {
    it('item styles include fast hover transition (75ms)', () => {
      const sheet = SysMenuItem.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('75ms')
    })

    it('item styles include active press state (50ms)', () => {
      const sheet = SysMenuItem.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('50ms')
    })
  })

  // ── CSS parts (new) ───────────────────────────
  describe('new CSS parts', () => {
    it('menu-item exposes prefix part', async () => {
      el = createMenu()
      await waitForUpdates(el)
      const items = getItems(el)
      const part = items[0].shadowRoot!.querySelector('[part="prefix"]')
      expect(part).toBeTruthy()
    })

    it('menu-item exposes label part', async () => {
      el = createMenu()
      await waitForUpdates(el)
      const items = getItems(el)
      const part = items[0].shadowRoot!.querySelector('[part="label"]')
      expect(part).toBeTruthy()
    })

    it('menu-item exposes suffix part', async () => {
      el = createMenu()
      await waitForUpdates(el)
      const items = getItems(el)
      const part = items[0].shadowRoot!.querySelector('[part="suffix"]')
      expect(part).toBeTruthy()
    })

    it('submenu item exposes "submenu-icon" part', async () => {
      el = createMenuWithSubmenu()
      await waitForUpdates(el)
      const items = getItems(el)
      await items[1].updateComplete
      const part = items[1].shadowRoot!.querySelector('[part="submenu-icon"]')
      expect(part).toBeTruthy()
    })
  })

  // ── Accessibility ─────────────────────────────────
  describe('accessibility', () => {
    it('passes axe-core checks with menu items', async () => {
      el = createMenu()
      await el.updateComplete
      await checkAccessibility(el, { disableRules: ['aria-required-children'] })
    })
  })
})
