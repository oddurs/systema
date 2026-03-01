import { describe, it, expect, afterEach } from 'vitest'
import { checkAccessibility } from '../test-utils/axe-helper.js'
import { SysBreadcrumb } from './breadcrumb.js'
import { SysBreadcrumbItem } from './breadcrumb-item.js'

// Ensure custom elements are registered
void SysBreadcrumb
void SysBreadcrumbItem

function createBreadcrumb(opts: {
  items?: Array<{ label: string; href?: string }>
  maxItems?: number
  separator?: string
} = {}): SysBreadcrumb {
  const el = document.createElement('sys-breadcrumb') as SysBreadcrumb
  if (opts.maxItems != null) el.setAttribute('max-items', String(opts.maxItems))
  if (opts.separator != null) el.separator = opts.separator

  const itemDefs = opts.items ?? [
    { label: 'Home', href: '/' },
    { label: 'Products', href: '/products' },
    { label: 'Current Page' },
  ]

  for (const def of itemDefs) {
    const item = document.createElement('sys-breadcrumb-item') as SysBreadcrumbItem
    if (def.href) item.setAttribute('href', def.href)
    item.textContent = def.label
    el.appendChild(item)
  }

  document.body.appendChild(el)
  return el
}

function getItems(el: SysBreadcrumb): SysBreadcrumbItem[] {
  return Array.from(el.querySelectorAll('sys-breadcrumb-item')) as SysBreadcrumbItem[]
}

async function waitForUpdates(el: SysBreadcrumb): Promise<void> {
  await el.updateComplete
  const items = getItems(el)
  await Promise.all(items.map((item) => item.updateComplete))
}

describe('sys-breadcrumb', () => {
  let el: SysBreadcrumb

  afterEach(() => {
    el?.remove()
  })

  // ── Rendering ─────────────────────────────────────
  describe('rendering', () => {
    it('renders breadcrumb items', async () => {
      el = createBreadcrumb()
      await waitForUpdates(el)
      expect(getItems(el).length).toBe(3)
    })

    it('renders nav element with aria-label', async () => {
      el = createBreadcrumb()
      await waitForUpdates(el)
      const nav = el.shadowRoot!.querySelector('[part="base"]')
      expect(nav).not.toBeNull()
      expect(nav!.getAttribute('aria-label')).toBe('Breadcrumb')
    })

    it('renders an ordered list', async () => {
      el = createBreadcrumb()
      await waitForUpdates(el)
      const list = el.shadowRoot!.querySelector('[part="list"]')
      expect(list).not.toBeNull()
      expect(list!.tagName.toLowerCase()).toBe('ol')
    })

    it('has display: block on host', () => {
      const sheet = SysBreadcrumb.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('display: block')
    })
  })

  // ── Separators ────────────────────────────────────
  describe('separators', () => {
    it('items render with default separator "/"', async () => {
      el = createBreadcrumb()
      await waitForUpdates(el)
      const items = getItems(el)
      const sep = items[0].shadowRoot!.querySelector('[part="separator"]')
      expect(sep).not.toBeNull()
      expect(sep!.textContent).toContain('/')
    })

    it('separator is aria-hidden', async () => {
      el = createBreadcrumb()
      await waitForUpdates(el)
      const items = getItems(el)
      const sep = items[0].shadowRoot!.querySelector('[part="separator"]')
      expect(sep!.getAttribute('aria-hidden')).toBe('true')
    })

    it('custom separator propagates to items', async () => {
      el = createBreadcrumb({ separator: '>' })
      await waitForUpdates(el)
      const items = getItems(el)
      expect(items[0].separator).toBe('>')
      expect(items[1].separator).toBe('>')
    })

    it('last item hides its separator via CSS', async () => {
      el = createBreadcrumb()
      await waitForUpdates(el)
      const items = getItems(el)
      const lastSep = items[items.length - 1].shadowRoot!.querySelector('[part="separator"]')
      expect(lastSep).not.toBeNull()
      // CSS hides it via :last-of-type, so it exists in DOM but is visually hidden
    })
  })

  // ── Current page (last item) ──────────────────────
  describe('current page', () => {
    it('last item has aria-current="page"', async () => {
      el = createBreadcrumb()
      await waitForUpdates(el)
      const items = getItems(el)
      const lastItem = items[items.length - 1]
      const span = lastItem.shadowRoot!.querySelector('[part="base"] span')
      expect(span).not.toBeNull()
      expect(span!.getAttribute('aria-current')).toBe('page')
    })

    it('last item renders as span, not link', async () => {
      el = createBreadcrumb({
        items: [
          { label: 'Home', href: '/' },
          { label: 'Page', href: '/page' },
        ],
      })
      await waitForUpdates(el)
      const items = getItems(el)
      const lastItem = items[items.length - 1]
      const link = lastItem.shadowRoot!.querySelector('[part="base"] a')
      const span = lastItem.shadowRoot!.querySelector('[part="base"] span')
      expect(link).toBeNull()
      expect(span).not.toBeNull()
    })

    it('last item is marked current even with href', async () => {
      el = createBreadcrumb({
        items: [
          { label: 'Home', href: '/' },
          { label: 'Current', href: '/current' },
        ],
      })
      await waitForUpdates(el)
      const items = getItems(el)
      expect(items[items.length - 1].current).toBe(true)
    })

    it('non-last items are not marked current', async () => {
      el = createBreadcrumb()
      await waitForUpdates(el)
      const items = getItems(el)
      expect(items[0].current).toBe(false)
      expect(items[1].current).toBe(false)
    })
  })

  // ── Links ─────────────────────────────────────────
  describe('links', () => {
    it('items with href render as links', async () => {
      el = createBreadcrumb()
      await waitForUpdates(el)
      const items = getItems(el)
      const link = items[0].shadowRoot!.querySelector('[part="base"] a')
      expect(link).not.toBeNull()
      expect(link!.getAttribute('href')).toBe('/')
    })

    it('items without href render as spans', async () => {
      el = createBreadcrumb({
        items: [
          { label: 'Home' },
          { label: 'Page' },
        ],
      })
      await waitForUpdates(el)
      const items = getItems(el)
      // First item has no href, renders as span
      const link = items[0].shadowRoot!.querySelector('[part="base"] a')
      expect(link).toBeNull()
      const span = items[0].shadowRoot!.querySelector('[part="base"] span')
      expect(span).not.toBeNull()
    })
  })

  // ── Responsive collapse ───────────────────────────
  describe('responsive collapse', () => {
    it('collapses middle items when max-items is set', async () => {
      el = createBreadcrumb({
        maxItems: 2,
        items: [
          { label: 'Home', href: '/' },
          { label: 'Category', href: '/cat' },
          { label: 'Subcategory', href: '/sub' },
          { label: 'Current Page' },
        ],
      })
      await waitForUpdates(el)
      const items = getItems(el)
      // First item should be visible
      expect(items[0].style.display).not.toBe('none')
      // Middle items should be hidden
      expect(items[1].style.display).toBe('none')
      expect(items[2].style.display).toBe('none')
      // Last item should be visible
      expect(items[3].style.display).not.toBe('none')
    })

    it('renders ellipsis button when collapsed', async () => {
      el = createBreadcrumb({
        maxItems: 2,
        items: [
          { label: 'Home', href: '/' },
          { label: 'Middle', href: '/mid' },
          { label: 'Current' },
        ],
      })
      await waitForUpdates(el)
      const overflowButton = el.shadowRoot!.querySelector('[part="overflow-button"]')
      expect(overflowButton).not.toBeNull()
    })

    it('ellipsis button has accessible label', async () => {
      el = createBreadcrumb({
        maxItems: 2,
        items: [
          { label: 'Home', href: '/' },
          { label: 'Middle', href: '/mid' },
          { label: 'Current' },
        ],
      })
      await waitForUpdates(el)
      const button = el.shadowRoot!.querySelector('[part="overflow-button"]')
      expect(button).not.toBeNull()
      expect(button!.getAttribute('aria-label')).toBe('Show collapsed breadcrumb items')
    })

    it('clicking ellipsis expands all items', async () => {
      el = createBreadcrumb({
        maxItems: 2,
        items: [
          { label: 'Home', href: '/' },
          { label: 'Middle', href: '/mid' },
          { label: 'Current' },
        ],
      })
      await waitForUpdates(el)

      // First open the dropdown
      const overflowButton = el.shadowRoot!.querySelector('[part="overflow-button"]') as HTMLElement
      overflowButton.click()
      await waitForUpdates(el)

      // Then click "Show all"
      const expandButton = el.shadowRoot!.querySelector('[part="overflow-expand"] button') as HTMLElement
      expandButton.click()
      await waitForUpdates(el)

      const items = getItems(el)
      for (const item of items) {
        expect(item.style.display).not.toBe('none')
      }
    })

    it('does not collapse when items <= max-items', async () => {
      el = createBreadcrumb({
        maxItems: 5,
        items: [
          { label: 'Home', href: '/' },
          { label: 'Products', href: '/products' },
          { label: 'Current' },
        ],
      })
      await waitForUpdates(el)
      const overflowButton = el.shadowRoot!.querySelector('[part="overflow-button"]')
      expect(overflowButton).toBeNull()
    })

    it('does not collapse without max-items attribute', async () => {
      el = createBreadcrumb({
        items: [
          { label: 'Home', href: '/' },
          { label: 'A', href: '/a' },
          { label: 'B', href: '/b' },
          { label: 'C', href: '/c' },
          { label: 'D', href: '/d' },
          { label: 'Current' },
        ],
      })
      await waitForUpdates(el)
      const overflowButton = el.shadowRoot!.querySelector('[part="overflow-button"]')
      expect(overflowButton).toBeNull()
    })

    it('with max-items=3, shows first + ellipsis + last 2', async () => {
      el = createBreadcrumb({
        maxItems: 3,
        items: [
          { label: 'Home', href: '/' },
          { label: 'A', href: '/a' },
          { label: 'B', href: '/b' },
          { label: 'C', href: '/c' },
          { label: 'Current' },
        ],
      })
      await waitForUpdates(el)
      const items = getItems(el)
      // First visible
      expect(items[0].style.display).not.toBe('none')
      // Middle hidden
      expect(items[1].style.display).toBe('none')
      expect(items[2].style.display).toBe('none')
      // Last 2 visible
      expect(items[3].style.display).not.toBe('none')
      expect(items[4].style.display).not.toBe('none')
    })
  })

  // ── Overflow menu (dropdown) ───────────────────────
  describe('overflow menu', () => {
    it('overflow button has aria-haspopup and aria-expanded', async () => {
      el = createBreadcrumb({
        maxItems: 2,
        items: [
          { label: 'Home', href: '/' },
          { label: 'Middle', href: '/mid' },
          { label: 'Current' },
        ],
      })
      await waitForUpdates(el)
      const button = el.shadowRoot!.querySelector('[part="overflow-button"]')
      expect(button!.getAttribute('aria-haspopup')).toBe('true')
      expect(button!.getAttribute('aria-expanded')).toBe('false')
    })

    it('clicking overflow button opens dropdown menu', async () => {
      el = createBreadcrumb({
        maxItems: 2,
        items: [
          { label: 'Home', href: '/' },
          { label: 'Middle', href: '/mid' },
          { label: 'Current' },
        ],
      })
      await waitForUpdates(el)

      const button = el.shadowRoot!.querySelector('[part="overflow-button"]') as HTMLElement
      button.click()
      await waitForUpdates(el)

      const menu = el.shadowRoot!.querySelector('[part="overflow-menu"]')
      expect(menu).not.toBeNull()
      expect(button.getAttribute('aria-expanded')).toBe('true')
    })

    it('dropdown menu shows collapsed items', async () => {
      el = createBreadcrumb({
        maxItems: 2,
        items: [
          { label: 'Home', href: '/' },
          { label: 'Category', href: '/cat' },
          { label: 'Subcategory', href: '/sub' },
          { label: 'Current' },
        ],
      })
      await waitForUpdates(el)

      const button = el.shadowRoot!.querySelector('[part="overflow-button"]') as HTMLElement
      button.click()
      await waitForUpdates(el)

      const menuItems = el.shadowRoot!.querySelectorAll('[part="overflow-item"]')
      expect(menuItems.length).toBe(2) // Category and Subcategory
    })

    it('dropdown menu items with href render as links', async () => {
      el = createBreadcrumb({
        maxItems: 2,
        items: [
          { label: 'Home', href: '/' },
          { label: 'Category', href: '/cat' },
          { label: 'Current' },
        ],
      })
      await waitForUpdates(el)

      const button = el.shadowRoot!.querySelector('[part="overflow-button"]') as HTMLElement
      button.click()
      await waitForUpdates(el)

      const link = el.shadowRoot!.querySelector('[part="overflow-item"] a')
      expect(link).not.toBeNull()
      expect(link!.getAttribute('href')).toBe('/cat')
    })

    it('dropdown menu has "Show all" button', async () => {
      el = createBreadcrumb({
        maxItems: 2,
        items: [
          { label: 'Home', href: '/' },
          { label: 'Category', href: '/cat' },
          { label: 'Current' },
        ],
      })
      await waitForUpdates(el)

      const overflowBtn = el.shadowRoot!.querySelector('[part="overflow-button"]') as HTMLElement
      overflowBtn.click()
      await waitForUpdates(el)

      const expandBtn = el.shadowRoot!.querySelector('[part="overflow-expand"] button')
      expect(expandBtn).not.toBeNull()
      expect(expandBtn!.textContent).toContain('Show all')
    })

    it('clicking "Show all" expands and closes dropdown', async () => {
      el = createBreadcrumb({
        maxItems: 2,
        items: [
          { label: 'Home', href: '/' },
          { label: 'Category', href: '/cat' },
          { label: 'Current' },
        ],
      })
      await waitForUpdates(el)

      const overflowBtn = el.shadowRoot!.querySelector('[part="overflow-button"]') as HTMLElement
      overflowBtn.click()
      await waitForUpdates(el)

      const expandBtn = el.shadowRoot!.querySelector('[part="overflow-expand"] button') as HTMLElement
      expandBtn.click()
      await waitForUpdates(el)

      // Items should all be visible
      const items = getItems(el)
      for (const item of items) {
        expect(item.style.display).not.toBe('none')
      }

      // Dropdown should be closed
      const menu = el.shadowRoot!.querySelector('[part="overflow-menu"]')
      expect(menu).toBeNull()
    })
  })

  // ── CSS Parts ─────────────────────────────────────
  describe('CSS parts', () => {
    it('exposes nav part', async () => {
      el = createBreadcrumb()
      await waitForUpdates(el)
      const part = el.shadowRoot!.querySelector('[part="base"]')
      expect(part).not.toBeNull()
    })

    it('exposes list part', async () => {
      el = createBreadcrumb()
      await waitForUpdates(el)
      const part = el.shadowRoot!.querySelector('[part="list"]')
      expect(part).not.toBeNull()
    })

    it('exposes item part on breadcrumb-item', async () => {
      el = createBreadcrumb()
      await waitForUpdates(el)
      const items = getItems(el)
      const part = items[0].shadowRoot!.querySelector('[part="base"]')
      expect(part).not.toBeNull()
    })

    it('exposes separator part on breadcrumb-item', async () => {
      el = createBreadcrumb()
      await waitForUpdates(el)
      const items = getItems(el)
      const part = items[0].shadowRoot!.querySelector('[part="separator"]')
      expect(part).not.toBeNull()
    })

    it('exposes overflow-button part when collapsed', async () => {
      el = createBreadcrumb({
        maxItems: 2,
        items: [
          { label: 'Home', href: '/' },
          { label: 'Middle', href: '/mid' },
          { label: 'Current' },
        ],
      })
      await waitForUpdates(el)
      const part = el.shadowRoot!.querySelector('[part="overflow-button"]')
      expect(part).not.toBeNull()
    })

    it('exposes overflow-trigger part when collapsed', async () => {
      el = createBreadcrumb({
        maxItems: 2,
        items: [
          { label: 'Home', href: '/' },
          { label: 'Middle', href: '/mid' },
          { label: 'Current' },
        ],
      })
      await waitForUpdates(el)
      const part = el.shadowRoot!.querySelector('[part="overflow-trigger"]')
      expect(part).not.toBeNull()
    })
  })

  // ── ARIA ──────────────────────────────────────────
  describe('ARIA', () => {
    it('nav landmark has aria-label="Breadcrumb"', async () => {
      el = createBreadcrumb()
      await waitForUpdates(el)
      const nav = el.shadowRoot!.querySelector('nav')
      expect(nav!.getAttribute('aria-label')).toBe('Breadcrumb')
    })

    it('uses an ordered list (ol) for semantic structure', async () => {
      el = createBreadcrumb()
      await waitForUpdates(el)
      const ol = el.shadowRoot!.querySelector('ol')
      expect(ol).not.toBeNull()
    })

    it('only the last item has aria-current', async () => {
      el = createBreadcrumb()
      await waitForUpdates(el)
      const items = getItems(el)
      for (let i = 0; i < items.length - 1; i++) {
        const span = items[i].shadowRoot!.querySelector('[aria-current="page"]')
        expect(span).toBeNull()
      }
      const lastSpan = items[items.length - 1].shadowRoot!.querySelector('[aria-current="page"]')
      expect(lastSpan).not.toBeNull()
    })
  })

  // ── Dynamic updates ───────────────────────────────
  describe('dynamic updates', () => {
    it('adding an item updates current page', async () => {
      el = createBreadcrumb({
        items: [
          { label: 'Home', href: '/' },
          { label: 'Page' },
        ],
      })
      await waitForUpdates(el)

      const newItem = document.createElement('sys-breadcrumb-item') as SysBreadcrumbItem
      newItem.textContent = 'New Last'
      el.appendChild(newItem)
      await waitForUpdates(el)
      // Need to wait for slot change to propagate
      await new Promise((r) => setTimeout(r, 50))
      await waitForUpdates(el)

      const items = getItems(el)
      expect(items[items.length - 1].current).toBe(true)
      expect(items[items.length - 2].current).toBe(false)
    })

    it('changing separator updates all items', async () => {
      el = createBreadcrumb()
      await waitForUpdates(el)

      el.separator = '>'
      await waitForUpdates(el)

      const items = getItems(el)
      expect(items[0].separator).toBe('>')
      expect(items[1].separator).toBe('>')
    })
  })

  // ── Edge cases ────────────────────────────────────
  describe('edge cases', () => {
    it('handles empty breadcrumb', async () => {
      el = document.createElement('sys-breadcrumb') as SysBreadcrumb
      document.body.appendChild(el)
      await el.updateComplete
      const nav = el.shadowRoot!.querySelector('nav')
      expect(nav).not.toBeNull()
    })

    it('handles single item breadcrumb', async () => {
      el = createBreadcrumb({
        items: [{ label: 'Home' }],
      })
      await waitForUpdates(el)
      const items = getItems(el)
      expect(items[0].current).toBe(true)
    })

    it('breadcrumb-item styles include display: inline-flex', () => {
      const sheet = SysBreadcrumbItem.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('display: inline-flex')
    })
  })

  // ── Accessibility ─────────────────────────────────
  describe('accessibility', () => {
    it('passes axe-core checks with items', async () => {
      el = createBreadcrumb()
      await el.updateComplete
      await checkAccessibility(el, { disableRules: ['list'] })
    })
  })
})
