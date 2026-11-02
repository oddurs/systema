import { describe, it, expect, vi, afterEach } from 'vitest'
import { checkAccessibility } from '../test-utils/axe-helper.js'
import { SysAccordion } from './accordion.js'
import { SysAccordionItem } from './accordion-item.js'

// Ensure custom elements are registered
void SysAccordion
void SysAccordionItem

function createAccordion(opts: {
  multiple?: boolean
  variant?: string
  density?: string
  collapsible?: boolean
  items?: Array<{
    header: string
    content: string
    open?: boolean
    disabled?: boolean
    headingLevel?: number
    value?: string
  }>
} = {}): SysAccordion {
  const accordion = document.createElement('sys-accordion') as SysAccordion
  if (opts.multiple) accordion.setAttribute('multiple', '')
  if (opts.variant) accordion.setAttribute('variant', opts.variant)
  if (opts.density) accordion.setAttribute('density', opts.density)
  if (opts.collapsible === false) accordion.collapsible = false

  const items = opts.items ?? [
    { header: 'Section 1', content: 'Content 1' },
    { header: 'Section 2', content: 'Content 2' },
    { header: 'Section 3', content: 'Content 3' },
  ]

  for (const itemOpts of items) {
    const item = document.createElement(
      'sys-accordion-item',
    ) as SysAccordionItem
    if (itemOpts.open) item.setAttribute('open', '')
    if (itemOpts.disabled) item.setAttribute('disabled', '')
    if (itemOpts.headingLevel)
      item.setAttribute('heading-level', String(itemOpts.headingLevel))
    if (itemOpts.value) item.setAttribute('value', itemOpts.value)

    const headerSpan = document.createElement('span')
    headerSpan.setAttribute('slot', 'header')
    headerSpan.textContent = itemOpts.header
    item.appendChild(headerSpan)

    const contentP = document.createElement('p')
    contentP.textContent = itemOpts.content
    item.appendChild(contentP)

    accordion.appendChild(item)
  }

  document.body.appendChild(accordion)
  return accordion
}

function getItems(accordion: SysAccordion): SysAccordionItem[] {
  return Array.from(
    accordion.querySelectorAll('sys-accordion-item'),
  ) as SysAccordionItem[]
}

function getHeaderButton(item: SysAccordionItem): HTMLButtonElement {
  return item.shadowRoot!.querySelector('[part="header"]') as HTMLButtonElement
}

async function waitForUpdates(accordion: SysAccordion): Promise<void> {
  await accordion.updateComplete
  const items = getItems(accordion)
  await Promise.all(items.map((item) => item.updateComplete))
}

describe('sys-accordion', () => {
  let el: SysAccordion

  afterEach(() => {
    if (el) el.remove()
  })

  // ── Rendering ─────────────────────────────────────
  describe('rendering', () => {
    it('renders an accordion with items', async () => {
      el = createAccordion()
      await waitForUpdates(el)
      const items = getItems(el)
      expect(items.length).toBe(3)
    })

    it('renders header buttons in each item', async () => {
      el = createAccordion()
      await waitForUpdates(el)
      const items = getItems(el)
      for (const item of items) {
        const btn = getHeaderButton(item)
        expect(btn).toBeTruthy()
        expect(btn.tagName).toBe('BUTTON')
      }
    })

    it('renders panel in each item', async () => {
      el = createAccordion()
      await waitForUpdates(el)
      const items = getItems(el)
      for (const item of items) {
        const panel = item.shadowRoot!.querySelector('[part="panel"]')
        expect(panel).toBeTruthy()
      }
    })

    it('renders indicator with chevron', async () => {
      el = createAccordion()
      await waitForUpdates(el)
      const items = getItems(el)
      const indicator = items[0].shadowRoot!.querySelector('[part="indicator"]')
      expect(indicator).toBeTruthy()
      const svg = indicator!.querySelector('svg')
      expect(svg).toBeTruthy()
    })

    it('renders header-content part', async () => {
      el = createAccordion()
      await waitForUpdates(el)
      const items = getItems(el)
      const headerContent = items[0].shadowRoot!.querySelector(
        '[part="header-content"]',
      )
      expect(headerContent).toBeTruthy()
    })

    it('renders nested content in panel', async () => {
      el = createAccordion({
        items: [{ header: 'Title', content: 'Some nested content here' }],
      })
      await waitForUpdates(el)
      const items = getItems(el)
      expect(items[0].textContent).toContain('Some nested content here')
    })
  })

  // ── Single expand mode ────────────────────────────
  describe('single expand mode', () => {
    it('opening one item closes others', async () => {
      el = createAccordion({
        items: [
          { header: 'A', content: 'a', open: true },
          { header: 'B', content: 'b' },
          { header: 'C', content: 'c' },
        ],
      })
      await waitForUpdates(el)
      const items = getItems(el)
      expect(items[0].open).toBe(true)

      // Open second item
      const btn = getHeaderButton(items[1])
      btn.click()
      await waitForUpdates(el)

      expect(items[0].open).toBe(false)
      expect(items[1].open).toBe(true)
      expect(items[2].open).toBe(false)
    })

    it('clicking an already open item closes it', async () => {
      el = createAccordion({
        items: [
          { header: 'A', content: 'a', open: true },
          { header: 'B', content: 'b' },
        ],
      })
      await waitForUpdates(el)
      const items = getItems(el)

      const btn = getHeaderButton(items[0])
      btn.click()
      await waitForUpdates(el)

      expect(items[0].open).toBe(false)
    })

    it('only one item can be open at a time', async () => {
      el = createAccordion()
      await waitForUpdates(el)
      const items = getItems(el)

      // Open first
      getHeaderButton(items[0]).click()
      await waitForUpdates(el)
      expect(items[0].open).toBe(true)

      // Open second
      getHeaderButton(items[1]).click()
      await waitForUpdates(el)
      expect(items[0].open).toBe(false)
      expect(items[1].open).toBe(true)

      // Open third
      getHeaderButton(items[2]).click()
      await waitForUpdates(el)
      expect(items[1].open).toBe(false)
      expect(items[2].open).toBe(true)
    })
  })

  // ── Multiple expand mode ──────────────────────────
  describe('multiple expand mode', () => {
    it('allows multiple items open at once', async () => {
      el = createAccordion({ multiple: true })
      await waitForUpdates(el)
      const items = getItems(el)

      getHeaderButton(items[0]).click()
      await waitForUpdates(el)
      getHeaderButton(items[1]).click()
      await waitForUpdates(el)

      expect(items[0].open).toBe(true)
      expect(items[1].open).toBe(true)
    })

    it('items open/close independently', async () => {
      el = createAccordion({ multiple: true })
      await waitForUpdates(el)
      const items = getItems(el)

      getHeaderButton(items[0]).click()
      await waitForUpdates(el)
      getHeaderButton(items[1]).click()
      await waitForUpdates(el)
      getHeaderButton(items[0]).click()
      await waitForUpdates(el)

      expect(items[0].open).toBe(false)
      expect(items[1].open).toBe(true)
    })

    it('reflects multiple attribute', async () => {
      el = createAccordion({ multiple: true })
      await waitForUpdates(el)
      expect(el.multiple).toBe(true)
      expect(el.hasAttribute('multiple')).toBe(true)
    })
  })

  // ── Click behavior ────────────────────────────────
  describe('click behavior', () => {
    it('click on header toggles item', async () => {
      el = createAccordion()
      await waitForUpdates(el)
      const items = getItems(el)
      const btn = getHeaderButton(items[0])

      btn.click()
      await waitForUpdates(el)
      expect(items[0].open).toBe(true)

      btn.click()
      await waitForUpdates(el)
      expect(items[0].open).toBe(false)
    })
  })

  // ── Open/close via attribute ──────────────────────
  describe('open attribute', () => {
    it('item starts open when open attribute is set', async () => {
      el = createAccordion({
        items: [{ header: 'A', content: 'a', open: true }],
      })
      await waitForUpdates(el)
      const items = getItems(el)
      expect(items[0].open).toBe(true)
      expect(items[0].hasAttribute('open')).toBe(true)
    })

    it('programmatic open attribute change opens item', async () => {
      el = createAccordion()
      await waitForUpdates(el)
      const items = getItems(el)
      items[0].open = true
      await waitForUpdates(el)
      expect(items[0].hasAttribute('open')).toBe(true)
    })

    it('programmatic open attribute change closes item', async () => {
      el = createAccordion({
        items: [{ header: 'A', content: 'a', open: true }],
      })
      await waitForUpdates(el)
      const items = getItems(el)
      items[0].open = false
      await waitForUpdates(el)
      expect(items[0].hasAttribute('open')).toBe(false)
    })
  })

  // ── Keyboard ──────────────────────────────────────
  describe('keyboard', () => {
    it('Enter toggles item', async () => {
      el = createAccordion()
      await waitForUpdates(el)
      const items = getItems(el)
      const btn = getHeaderButton(items[0])

      btn.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, composed: true }),
      )
      await waitForUpdates(el)
      expect(items[0].open).toBe(true)
    })

    it('Space toggles item', async () => {
      el = createAccordion()
      await waitForUpdates(el)
      const items = getItems(el)
      const btn = getHeaderButton(items[0])

      btn.dispatchEvent(
        new KeyboardEvent('keydown', { key: ' ', bubbles: true, composed: true }),
      )
      await waitForUpdates(el)
      expect(items[0].open).toBe(true)
    })

    it('ArrowDown moves focus to next header', async () => {
      el = createAccordion()
      await waitForUpdates(el)
      const items = getItems(el)
      const btn0 = getHeaderButton(items[0])
      const btn1 = getHeaderButton(items[1])
      const focusSpy = vi.spyOn(btn1, 'focus')

      btn0.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, composed: true }),
      )
      await waitForUpdates(el)
      expect(focusSpy).toHaveBeenCalled()
    })

    it('ArrowUp moves focus to previous header', async () => {
      el = createAccordion()
      await waitForUpdates(el)
      const items = getItems(el)
      const btn0 = getHeaderButton(items[0])
      const btn1 = getHeaderButton(items[1])
      const focusSpy = vi.spyOn(btn0, 'focus')

      btn1.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, composed: true }),
      )
      await waitForUpdates(el)
      expect(focusSpy).toHaveBeenCalled()
    })

    it('ArrowDown wraps from last to first', async () => {
      el = createAccordion()
      await waitForUpdates(el)
      const items = getItems(el)
      const btn0 = getHeaderButton(items[0])
      const btn2 = getHeaderButton(items[2])
      const focusSpy = vi.spyOn(btn0, 'focus')

      btn2.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, composed: true }),
      )
      await waitForUpdates(el)
      expect(focusSpy).toHaveBeenCalled()
    })

    it('ArrowUp wraps from first to last', async () => {
      el = createAccordion()
      await waitForUpdates(el)
      const items = getItems(el)
      const btn0 = getHeaderButton(items[0])
      const btn2 = getHeaderButton(items[2])
      const focusSpy = vi.spyOn(btn2, 'focus')

      btn0.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, composed: true }),
      )
      await waitForUpdates(el)
      expect(focusSpy).toHaveBeenCalled()
    })

    it('Home moves focus to first header', async () => {
      el = createAccordion()
      await waitForUpdates(el)
      const items = getItems(el)
      const btn0 = getHeaderButton(items[0])
      const btn2 = getHeaderButton(items[2])
      const focusSpy = vi.spyOn(btn0, 'focus')

      btn2.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Home', bubbles: true, composed: true }),
      )
      await waitForUpdates(el)
      expect(focusSpy).toHaveBeenCalled()
    })

    it('End moves focus to last header', async () => {
      el = createAccordion()
      await waitForUpdates(el)
      const items = getItems(el)
      const btn0 = getHeaderButton(items[0])
      const btn2 = getHeaderButton(items[2])
      const focusSpy = vi.spyOn(btn2, 'focus')

      btn0.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'End', bubbles: true, composed: true }),
      )
      await waitForUpdates(el)
      expect(focusSpy).toHaveBeenCalled()
    })
  })

  // ── Disabled ──────────────────────────────────────
  describe('disabled', () => {
    it('disabled item cannot be opened via click', async () => {
      el = createAccordion({
        items: [{ header: 'A', content: 'a', disabled: true }],
      })
      await waitForUpdates(el)
      const items = getItems(el)
      const btn = getHeaderButton(items[0])
      btn.click()
      await waitForUpdates(el)
      expect(items[0].open).toBe(false)
    })

    it('disabled item is skipped in keyboard navigation', async () => {
      el = createAccordion({
        items: [
          { header: 'A', content: 'a' },
          { header: 'B', content: 'b', disabled: true },
          { header: 'C', content: 'c' },
        ],
      })
      await waitForUpdates(el)
      const items = getItems(el)
      const btn0 = getHeaderButton(items[0])
      const btn2 = getHeaderButton(items[2])
      const focusSpy = vi.spyOn(btn2, 'focus')

      btn0.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, composed: true }),
      )
      await waitForUpdates(el)
      expect(focusSpy).toHaveBeenCalled()
    })

    it('disabled item cannot be opened via toggle()', async () => {
      el = createAccordion({
        items: [{ header: 'A', content: 'a', disabled: true }],
      })
      await waitForUpdates(el)
      const items = getItems(el)
      items[0].toggle()
      await waitForUpdates(el)
      expect(items[0].open).toBe(false)
    })

    it('disabled item has disabled attribute on header button', async () => {
      el = createAccordion({
        items: [{ header: 'A', content: 'a', disabled: true }],
      })
      await waitForUpdates(el)
      const items = getItems(el)
      const btn = getHeaderButton(items[0])
      expect(btn.disabled).toBe(true)
    })
  })

  // ── Events ────────────────────────────────────────
  describe('events', () => {
    it('fires sys-open when item is opened', async () => {
      el = createAccordion()
      await waitForUpdates(el)
      const items = getItems(el)
      const handler = vi.fn()
      items[0].addEventListener('sys-open', handler)

      getHeaderButton(items[0]).click()
      await waitForUpdates(el)

      expect(handler).toHaveBeenCalledTimes(1)
    })

    it('fires sys-close when item is closed', async () => {
      el = createAccordion({
        items: [{ header: 'A', content: 'a', open: true }],
      })
      await waitForUpdates(el)
      const items = getItems(el)
      const handler = vi.fn()
      items[0].addEventListener('sys-close', handler)

      getHeaderButton(items[0]).click()
      await waitForUpdates(el)

      expect(handler).toHaveBeenCalledTimes(1)
    })

    it('sys-open event bubbles to accordion', async () => {
      el = createAccordion()
      await waitForUpdates(el)
      const items = getItems(el)
      const handler = vi.fn()
      el.addEventListener('sys-open', handler)

      getHeaderButton(items[0]).click()
      await waitForUpdates(el)

      expect(handler).toHaveBeenCalledTimes(1)
    })

    it('sys-close event bubbles to accordion', async () => {
      el = createAccordion({
        items: [
          { header: 'A', content: 'a', open: true },
          { header: 'B', content: 'b' },
        ],
      })
      await waitForUpdates(el)
      const items = getItems(el)
      const handler = vi.fn()
      el.addEventListener('sys-close', handler)

      getHeaderButton(items[0]).click()
      await waitForUpdates(el)

      expect(handler).toHaveBeenCalledTimes(1)
    })

    it('sys-open event is composed', async () => {
      el = createAccordion()
      await waitForUpdates(el)
      const items = getItems(el)
      const handler = vi.fn()
      document.addEventListener('sys-open', handler)

      getHeaderButton(items[0]).click()
      await waitForUpdates(el)

      expect(handler).toHaveBeenCalledTimes(1)
      const event = handler.mock.calls[0][0] as CustomEvent
      expect(event.bubbles).toBe(true)
      expect(event.composed).toBe(true)
      document.removeEventListener('sys-open', handler)
    })

    it('does not fire events on initial render with open attribute', async () => {
      const openHandler = vi.fn()
      document.addEventListener('sys-open', openHandler)

      el = createAccordion({
        items: [{ header: 'A', content: 'a', open: true }],
      })
      await waitForUpdates(el)

      expect(openHandler).not.toHaveBeenCalled()
      document.removeEventListener('sys-open', openHandler)
    })

    it('fires sys-toggle before state change', async () => {
      el = createAccordion()
      await waitForUpdates(el)
      const items = getItems(el)
      const handler = vi.fn()
      items[0].addEventListener('sys-toggle', handler)

      getHeaderButton(items[0]).click()
      await waitForUpdates(el)

      expect(handler).toHaveBeenCalledTimes(1)
      const event = handler.mock.calls[0][0] as CustomEvent
      expect(event.detail).toEqual({ open: true, value: '' })
    })

    it('sys-toggle includes value in detail', async () => {
      el = createAccordion({
        items: [{ header: 'A', content: 'a', value: 'item-a' }],
      })
      await waitForUpdates(el)
      const items = getItems(el)
      const handler = vi.fn()
      items[0].addEventListener('sys-toggle', handler)

      getHeaderButton(items[0]).click()
      await waitForUpdates(el)

      const event = handler.mock.calls[0][0] as CustomEvent
      expect(event.detail).toEqual({ open: true, value: 'item-a' })
    })

    it('sys-toggle is cancelable', async () => {
      el = createAccordion()
      await waitForUpdates(el)
      const items = getItems(el)
      items[0].addEventListener('sys-toggle', (e: Event) => {
        e.preventDefault()
      })

      getHeaderButton(items[0]).click()
      await waitForUpdates(el)

      // Should remain closed since toggle was prevented
      expect(items[0].open).toBe(false)
    })

    it('fires sys-change on accordion when items change', async () => {
      el = createAccordion({
        items: [
          { header: 'A', content: 'a', value: 'a' },
          { header: 'B', content: 'b', value: 'b' },
        ],
      })
      await waitForUpdates(el)
      const handler = vi.fn()
      el.addEventListener('sys-change', handler)

      const items = getItems(el)
      getHeaderButton(items[0]).click()
      await waitForUpdates(el)

      expect(handler).toHaveBeenCalled()
      const event = handler.mock.calls[0][0] as CustomEvent
      expect(event.detail.value).toContain('a')
    })
  })

  // ── ARIA ──────────────────────────────────────────
  describe('ARIA', () => {
    it('header has aria-expanded=false when closed', async () => {
      el = createAccordion()
      await waitForUpdates(el)
      const items = getItems(el)
      const btn = getHeaderButton(items[0])
      expect(btn.getAttribute('aria-expanded')).toBe('false')
    })

    it('header has aria-expanded=true when open', async () => {
      el = createAccordion({
        items: [{ header: 'A', content: 'a', open: true }],
      })
      await waitForUpdates(el)
      const items = getItems(el)
      const btn = getHeaderButton(items[0])
      expect(btn.getAttribute('aria-expanded')).toBe('true')
    })

    it('header aria-controls references panel id', async () => {
      el = createAccordion()
      await waitForUpdates(el)
      const items = getItems(el)
      const btn = getHeaderButton(items[0])
      const panelId = btn.getAttribute('aria-controls')
      expect(panelId).toBeTruthy()

      const panel = items[0].shadowRoot!.querySelector(`#${panelId}`)
      expect(panel).toBeTruthy()
      expect(panel!.getAttribute('role')).toBe('region')
    })

    it('panel has aria-labelledby referencing header', async () => {
      el = createAccordion()
      await waitForUpdates(el)
      const items = getItems(el)
      const btn = getHeaderButton(items[0])
      const panel = items[0].shadowRoot!.querySelector('[part="panel"]')

      expect(panel!.getAttribute('aria-labelledby')).toBe(btn.id)
    })

    it('panel has role=region', async () => {
      el = createAccordion()
      await waitForUpdates(el)
      const items = getItems(el)
      const panel = items[0].shadowRoot!.querySelector('[part="panel"]')
      expect(panel!.getAttribute('role')).toBe('region')
    })

    it('heading level defaults to h3', async () => {
      el = createAccordion()
      await waitForUpdates(el)
      const items = getItems(el)
      const heading = items[0].shadowRoot!.querySelector('h3')
      expect(heading).toBeTruthy()
    })

    it('heading level reflects headingLevel property', async () => {
      el = createAccordion({
        items: [{ header: 'A', content: 'a', headingLevel: 2 }],
      })
      await waitForUpdates(el)
      const items = getItems(el)
      const h2 = items[0].shadowRoot!.querySelector('h2')
      const h3 = items[0].shadowRoot!.querySelector('h3')
      expect(h2).toBeTruthy()
      expect(h3).toBeNull()
    })

    it('heading level can be set to h4', async () => {
      el = createAccordion({
        items: [{ header: 'A', content: 'a', headingLevel: 4 }],
      })
      await waitForUpdates(el)
      const items = getItems(el)
      const h4 = items[0].shadowRoot!.querySelector('h4')
      expect(h4).toBeTruthy()
    })

    it('aria-expanded updates on toggle', async () => {
      el = createAccordion()
      await waitForUpdates(el)
      const items = getItems(el)
      const btn = getHeaderButton(items[0])

      expect(btn.getAttribute('aria-expanded')).toBe('false')
      btn.click()
      await waitForUpdates(el)
      expect(btn.getAttribute('aria-expanded')).toBe('true')
      btn.click()
      await waitForUpdates(el)
      expect(btn.getAttribute('aria-expanded')).toBe('false')
    })
  })

  // ── Value property ────────────────────────────────
  describe('value property', () => {
    it('item value defaults to empty string', async () => {
      el = createAccordion()
      await waitForUpdates(el)
      const items = getItems(el)
      expect(items[0].value).toBe('')
    })

    it('item value reflects to attribute', async () => {
      el = createAccordion({
        items: [{ header: 'A', content: 'a', value: 'section-a' }],
      })
      await waitForUpdates(el)
      const items = getItems(el)
      expect(items[0].value).toBe('section-a')
      expect(items[0].getAttribute('value')).toBe('section-a')
    })

    it('accordion value getter returns open item values', async () => {
      el = createAccordion({
        multiple: true,
        items: [
          { header: 'A', content: 'a', value: 'a', open: true },
          { header: 'B', content: 'b', value: 'b' },
          { header: 'C', content: 'c', value: 'c', open: true },
        ],
      })
      await waitForUpdates(el)
      expect(el.value).toEqual(['a', 'c'])
    })

    it('accordion value getter returns empty array when all closed', async () => {
      el = createAccordion({
        items: [
          { header: 'A', content: 'a', value: 'a' },
          { header: 'B', content: 'b', value: 'b' },
        ],
      })
      await waitForUpdates(el)
      expect(el.value).toEqual([])
    })
  })

  // ── Collapsible property ─────────────────────────
  describe('collapsible property', () => {
    it('defaults to true', async () => {
      el = createAccordion()
      await waitForUpdates(el)
      expect(el.collapsible).toBe(true)
    })

    it('reflects to attribute', async () => {
      el = createAccordion()
      await waitForUpdates(el)
      expect(el.hasAttribute('collapsible')).toBe(true)
    })
  })

  // ── Variant property ──────────────────────────────
  describe('variants', () => {
    it('default variant is "default"', async () => {
      el = createAccordion()
      await waitForUpdates(el)
      expect(el.variant).toBe('default')
    })

    it('variant reflects to attribute', async () => {
      el = createAccordion({ variant: 'bordered' })
      await waitForUpdates(el)
      expect(el.getAttribute('variant')).toBe('bordered')
    })

    it('separated variant reflects to attribute', async () => {
      el = createAccordion({ variant: 'separated' })
      await waitForUpdates(el)
      expect(el.getAttribute('variant')).toBe('separated')
    })

    it('flush variant reflects to attribute', async () => {
      el = createAccordion({ variant: 'flush' })
      await waitForUpdates(el)
      expect(el.getAttribute('variant')).toBe('flush')
    })

    it('styles include variant selectors', () => {
      const sheet = SysAccordion.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain("variant='default'")
      expect(cssText).toContain("variant='bordered'")
      expect(cssText).toContain("variant='separated'")
      expect(cssText).toContain("variant='flush'")
    })
  })

  // ── Dynamic items ─────────────────────────────────
  describe('dynamic items', () => {
    it('handles dynamically added items', async () => {
      el = createAccordion()
      await waitForUpdates(el)

      const newItem = document.createElement(
        'sys-accordion-item',
      ) as SysAccordionItem
      const header = document.createElement('span')
      header.setAttribute('slot', 'header')
      header.textContent = 'Section 4'
      newItem.appendChild(header)
      newItem.innerHTML += '<p>Content 4</p>'
      el.appendChild(newItem)
      await newItem.updateComplete

      const items = getItems(el)
      expect(items.length).toBe(4)
    })

    it('handles dynamically removed items', async () => {
      el = createAccordion()
      await waitForUpdates(el)

      const items = getItems(el)
      items[2].remove()

      const remainingItems = getItems(el)
      expect(remainingItems.length).toBe(2)
    })

    it('keyboard navigation works after adding items', async () => {
      el = createAccordion()
      await waitForUpdates(el)

      const newItem = document.createElement(
        'sys-accordion-item',
      ) as SysAccordionItem
      const header = document.createElement('span')
      header.setAttribute('slot', 'header')
      header.textContent = 'Section 4'
      newItem.appendChild(header)
      el.appendChild(newItem)
      await newItem.updateComplete

      const items = getItems(el)
      const btn2 = getHeaderButton(items[2])
      const btn3 = getHeaderButton(items[3])
      const focusSpy = vi.spyOn(btn3, 'focus')

      btn2.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, composed: true }),
      )
      await waitForUpdates(el)
      expect(focusSpy).toHaveBeenCalled()
    })
  })

  // ── CSS parts ─────────────────────────────────────
  describe('CSS parts', () => {
    it('exposes header part', async () => {
      el = createAccordion()
      await waitForUpdates(el)
      const items = getItems(el)
      const header = items[0].shadowRoot!.querySelector('[part="header"]')
      expect(header).toBeTruthy()
    })

    it('exposes panel part', async () => {
      el = createAccordion()
      await waitForUpdates(el)
      const items = getItems(el)
      const panel = items[0].shadowRoot!.querySelector('[part="panel"]')
      expect(panel).toBeTruthy()
    })

    it('exposes indicator part', async () => {
      el = createAccordion()
      await waitForUpdates(el)
      const items = getItems(el)
      const indicator = items[0].shadowRoot!.querySelector(
        '[part="indicator"]',
      )
      expect(indicator).toBeTruthy()
    })

    it('exposes header-content part', async () => {
      el = createAccordion()
      await waitForUpdates(el)
      const items = getItems(el)
      const headerContent = items[0].shadowRoot!.querySelector(
        '[part="header-content"]',
      )
      expect(headerContent).toBeTruthy()
    })
  })

  // ── Indicator ─────────────────────────────────────
  describe('indicator', () => {
    it('indicator has aria-hidden', async () => {
      el = createAccordion()
      await waitForUpdates(el)
      const items = getItems(el)
      const indicator = items[0].shadowRoot!.querySelector(
        '[part="indicator"]',
      )
      expect(indicator!.getAttribute('aria-hidden')).toBe('true')
    })

    it('styles include indicator rotation on open', () => {
      const sheet = SysAccordionItem.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('rotate(180deg)')
    })

    it('indicator rotation uses configurable duration', () => {
      const sheet = SysAccordionItem.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('--sys-accordion-transition-duration')
    })
  })

  // ── Styles ────────────────────────────────────────
  describe('styles', () => {
    it('accordion styles include display: block', () => {
      const sheet = SysAccordion.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('display: block')
    })

    it('accordion styles include interpolate-size', () => {
      const sheet = SysAccordion.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('interpolate-size')
    })

    it('accordion-item styles include reduced motion media query', () => {
      const sheet = SysAccordionItem.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('prefers-reduced-motion')
    })

    it('accordion-item styles include forced-colors media query', () => {
      const sheet = SysAccordionItem.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('forced-colors')
    })

    it('accordion-item styles include hover state', () => {
      const sheet = SysAccordionItem.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain(':hover')
    })

    it('accordion-item styles use overflow: clip', () => {
      const sheet = SysAccordionItem.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('overflow: clip')
    })
  })

  // ── Edge cases ────────────────────────────────────
  describe('edge cases', () => {
    it('handles empty accordion', async () => {
      el = document.createElement('sys-accordion') as SysAccordion
      document.body.appendChild(el)
      await el.updateComplete
      const items = getItems(el)
      expect(items.length).toBe(0)
    })

    it('handles single item accordion', async () => {
      el = createAccordion({
        items: [{ header: 'Only', content: 'content' }],
      })
      await waitForUpdates(el)
      const items = getItems(el)
      expect(items.length).toBe(1)

      getHeaderButton(items[0]).click()
      await waitForUpdates(el)
      expect(items[0].open).toBe(true)
    })

    it('toggle() method works', async () => {
      el = createAccordion()
      await waitForUpdates(el)
      const items = getItems(el)

      items[0].toggle()
      await waitForUpdates(el)
      expect(items[0].open).toBe(true)

      items[0].toggle()
      await waitForUpdates(el)
      expect(items[0].open).toBe(false)
    })

    it('headerElement getter returns the button', async () => {
      el = createAccordion()
      await waitForUpdates(el)
      const items = getItems(el)
      const headerEl = items[0].headerElement
      expect(headerEl).toBeTruthy()
      expect(headerEl!.tagName).toBe('BUTTON')
    })
  })

  // ── Height animation ───────────────────────────────
  describe('height animation', () => {
    it('panel has height: 0 when closed (via CSS)', () => {
      const sheet = SysAccordionItem.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('height: 0')
    })

    it('panel has height: auto when open (via CSS)', () => {
      const sheet = SysAccordionItem.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('height: auto')
    })

    it('transition duration uses custom property', () => {
      const sheet = SysAccordionItem.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('--sys-accordion-transition-duration')
    })

    it('calls animate when opening (if available)', async () => {
      el = createAccordion()
      await waitForUpdates(el)
      const items = getItems(el)
      const panel = items[0].shadowRoot!.querySelector('[part="panel"]') as HTMLElement
      // Mock animate since jsdom doesn't support it
      const mockAnimation = { onfinish: null as (() => void) | null, cancel: vi.fn() }
      panel.animate = vi.fn().mockReturnValue(mockAnimation)

      getHeaderButton(items[0]).click()
      await waitForUpdates(el)

      expect(panel.animate).toHaveBeenCalledTimes(1)
      const args = (panel.animate as ReturnType<typeof vi.fn>).mock.calls[0]
      // First keyframe should have height: 0px
      expect(args[0][0]).toEqual(expect.objectContaining({ height: '0px' }))
    })
  })

  // ── Density variants ───────────────────────────────
  describe('density variants', () => {
    it('default density is "default"', async () => {
      el = createAccordion()
      await waitForUpdates(el)
      expect(el.density).toBe('default')
    })

    it('compact density reflects to attribute', async () => {
      el = createAccordion()
      await waitForUpdates(el)
      el.density = 'compact'
      await el.updateComplete
      expect(el.getAttribute('density')).toBe('compact')
    })

    it('spacious density reflects to attribute', async () => {
      el = createAccordion()
      await waitForUpdates(el)
      el.density = 'spacious'
      await el.updateComplete
      expect(el.getAttribute('density')).toBe('spacious')
    })

    it('compact styles reference smaller padding', () => {
      const sheet = SysAccordion.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain("density='compact'")
    })

    it('spacious styles reference larger padding', () => {
      const sheet = SysAccordion.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain("density='spacious'")
    })
  })

  // ── Content part ───────────────────────────────────
  describe('content part', () => {
    it('exposes content part', async () => {
      el = createAccordion()
      await waitForUpdates(el)
      const items = getItems(el)
      const content = items[0].shadowRoot!.querySelector('[part="content"]')
      expect(content).toBeTruthy()
    })

    it('content has padding custom properties', () => {
      const sheet = SysAccordionItem.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('--sys-accordion-content-padding')
    })
  })

  // ── Accessibility ─────────────────────────────────
  describe('accessibility', () => {
    it('passes axe-core checks with items', async () => {
      el = createAccordion()
      await el.updateComplete
      await checkAccessibility(el)
    })
  })
})
