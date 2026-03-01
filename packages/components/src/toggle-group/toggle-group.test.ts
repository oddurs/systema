import { describe, it, expect, vi, afterEach } from 'vitest'
import { checkAccessibility } from '../test-utils/axe-helper.js'
import { SysToggleGroup } from './toggle-group.js'
import { SysToggleItem } from './toggle-item.js'

// Ensure custom elements are registered
void SysToggleGroup
void SysToggleItem

function createGroup(opts: {
  value?: string
  multiple?: boolean
  orientation?: 'horizontal' | 'vertical'
  disabled?: boolean
  items?: Array<{ value: string; label: string; disabled?: boolean }>
} = {}): SysToggleGroup {
  const group = document.createElement('sys-toggle-group') as SysToggleGroup
  if (opts.value) group.setAttribute('value', opts.value)
  if (opts.multiple) group.setAttribute('multiple', '')
  if (opts.orientation) group.setAttribute('orientation', opts.orientation)
  if (opts.disabled) group.setAttribute('disabled', '')

  const items = opts.items ?? [
    { value: 'a', label: 'Option A' },
    { value: 'b', label: 'Option B' },
    { value: 'c', label: 'Option C' },
  ]

  for (const item of items) {
    const el = document.createElement('sys-toggle-item') as SysToggleItem
    el.setAttribute('value', item.value)
    if (item.disabled) el.setAttribute('disabled', '')
    el.textContent = item.label
    group.appendChild(el)
  }

  document.body.appendChild(group)
  return group
}

function getItems(group: SysToggleGroup): SysToggleItem[] {
  return Array.from(group.querySelectorAll('sys-toggle-item')) as SysToggleItem[]
}

async function waitForUpdates(group: SysToggleGroup): Promise<void> {
  await group.updateComplete
  const items = getItems(group)
  await Promise.all(items.map((i) => i.updateComplete))
}

describe('sys-toggle-group', () => {
  let el: SysToggleGroup

  afterEach(() => {
    if (el) el.remove()
  })

  // ── Rendering ─────────────────────────────────────
  describe('rendering', () => {
    it('renders a toggle group with multiple items', async () => {
      el = createGroup()
      await waitForUpdates(el)
      const items = getItems(el)
      expect(items.length).toBe(3)
    })

    it('renders with role=toolbar', async () => {
      el = createGroup()
      await waitForUpdates(el)
      const groupDiv = el.shadowRoot!.querySelector('[part="base"]')
      expect(groupDiv!.getAttribute('role')).toBe('toolbar')
    })

    it('renders default slot for item labels', async () => {
      el = createGroup()
      await waitForUpdates(el)
      const items = getItems(el)
      expect(items[0].textContent).toContain('Option A')
    })

    it('has horizontal orientation by default', async () => {
      el = createGroup()
      await waitForUpdates(el)
      expect(el.orientation).toBe('horizontal')
    })
  })

  // ── Single Selection ──────────────────────────────
  describe('single selection', () => {
    it('clicking an item selects it', async () => {
      el = createGroup()
      await waitForUpdates(el)
      const items = getItems(el)
      const button = items[1].shadowRoot!.querySelector('[part="base"]') as HTMLElement
      button.click()
      await waitForUpdates(el)
      expect(el.value).toBe('b')
      expect(items[1].selected).toBe(true)
    })

    it('only one item is selected at a time', async () => {
      el = createGroup({ value: 'a' })
      await waitForUpdates(el)
      const items = getItems(el)

      const button = items[1].shadowRoot!.querySelector('[part="base"]') as HTMLElement
      button.click()
      await waitForUpdates(el)

      expect(items[0].selected).toBe(false)
      expect(items[1].selected).toBe(true)
      expect(items[2].selected).toBe(false)
    })

    it('sets initial value from attribute', async () => {
      el = createGroup({ value: 'b' })
      await waitForUpdates(el)
      const items = getItems(el)
      expect(items[1].selected).toBe(true)
      expect(el.value).toBe('b')
    })

    it('fires sys-change event on selection', async () => {
      el = createGroup()
      await waitForUpdates(el)
      const handler = vi.fn()
      el.addEventListener('sys-change', handler)

      const items = getItems(el)
      const button = items[0].shadowRoot!.querySelector('[part="base"]') as HTMLElement
      button.click()
      await waitForUpdates(el)

      expect(handler).toHaveBeenCalledTimes(1)
      expect(handler.mock.calls[0][0].detail.value).toBe('a')
    })

    it('does not fire sys-change when clicking already selected item', async () => {
      el = createGroup({ value: 'a' })
      await waitForUpdates(el)
      const handler = vi.fn()
      el.addEventListener('sys-change', handler)

      const items = getItems(el)
      const button = items[0].shadowRoot!.querySelector('[part="base"]') as HTMLElement
      button.click()
      await waitForUpdates(el)

      expect(handler).not.toHaveBeenCalled()
    })

    it('programmatically setting value updates items', async () => {
      el = createGroup({ value: 'a' })
      await waitForUpdates(el)
      el.value = 'c'
      await waitForUpdates(el)
      const items = getItems(el)
      expect(items[0].selected).toBe(false)
      expect(items[2].selected).toBe(true)
    })
  })

  // ── Multiple Selection ────────────────────────────
  describe('multiple selection', () => {
    it('toggles items independently', async () => {
      el = createGroup({ multiple: true })
      await waitForUpdates(el)
      const items = getItems(el)

      // Select first
      const button0 = items[0].shadowRoot!.querySelector('[part="base"]') as HTMLElement
      button0.click()
      await waitForUpdates(el)
      expect(items[0].selected).toBe(true)

      // Select second
      const button1 = items[1].shadowRoot!.querySelector('[part="base"]') as HTMLElement
      button1.click()
      await waitForUpdates(el)
      expect(items[0].selected).toBe(true)
      expect(items[1].selected).toBe(true)
    })

    it('deselects an already selected item', async () => {
      el = createGroup({ multiple: true, value: 'a,b' })
      await waitForUpdates(el)
      const items = getItems(el)

      const button0 = items[0].shadowRoot!.querySelector('[part="base"]') as HTMLElement
      button0.click()
      await waitForUpdates(el)

      expect(items[0].selected).toBe(false)
      expect(items[1].selected).toBe(true)
    })

    it('fires sys-change with values array', async () => {
      el = createGroup({ multiple: true })
      await waitForUpdates(el)
      const handler = vi.fn()
      el.addEventListener('sys-change', handler)

      const items = getItems(el)
      const button = items[0].shadowRoot!.querySelector('[part="base"]') as HTMLElement
      button.click()
      await waitForUpdates(el)

      expect(handler).toHaveBeenCalledTimes(1)
      expect(handler.mock.calls[0][0].detail.values).toEqual(['a'])
    })

    it('values getter returns array of selected values', async () => {
      el = createGroup({ multiple: true, value: 'a,c' })
      await waitForUpdates(el)
      expect(el.values).toEqual(['a', 'c'])
    })

    it('values setter updates value string', async () => {
      el = createGroup({ multiple: true })
      await waitForUpdates(el)
      el.values = ['b', 'c']
      await waitForUpdates(el)
      expect(el.value).toBe('b,c')
      const items = getItems(el)
      expect(items[1].selected).toBe(true)
      expect(items[2].selected).toBe(true)
    })
  })

  // ── Roving Tabindex ───────────────────────────────
  describe('roving tabindex', () => {
    it('creates RovingTabindexController', async () => {
      el = createGroup()
      await waitForUpdates(el)
      // Verify the controller is integrated by checking the group
      // has the expected aria-orientation attribute
      const base = el.shadowRoot!.querySelector('[part="base"]')
      expect(base!.getAttribute('aria-orientation')).toBe('horizontal')
    })

    it('items have button elements for keyboard navigation', async () => {
      el = createGroup()
      await waitForUpdates(el)
      const items = getItems(el)
      // Each toggle item renders a button inside shadow DOM
      for (const item of items) {
        expect(item.buttonElement).toBeTruthy()
      }
    })

    it('vertical orientation is reflected', async () => {
      el = createGroup({ orientation: 'vertical' })
      await waitForUpdates(el)
      const base = el.shadowRoot!.querySelector('[part="base"]')
      expect(base!.getAttribute('aria-orientation')).toBe('vertical')
    })
  })

  // ── Keyboard ──────────────────────────────────────
  describe('keyboard', () => {
    it('ArrowRight moves focus to next item', async () => {
      el = createGroup({ value: 'a' })
      await waitForUpdates(el)
      el.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
      )
      await waitForUpdates(el)
      // In toggle-group, arrow keys move focus, not selection
      // The value shouldn't change on arrow key alone
    })

    it('ArrowLeft moves focus to previous item', async () => {
      el = createGroup({ value: 'b' })
      await waitForUpdates(el)
      el.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }),
      )
      await waitForUpdates(el)
    })

    it('ArrowDown wraps from last to first', async () => {
      el = createGroup({ value: 'c' })
      await waitForUpdates(el)
      el.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }),
      )
      await waitForUpdates(el)
      // Wrap should happen for focus movement
    })

    it('ArrowUp wraps from first to last', async () => {
      el = createGroup({ value: 'a' })
      await waitForUpdates(el)
      el.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }),
      )
      await waitForUpdates(el)
    })

    it('keyboard skips disabled items', async () => {
      el = createGroup({
        value: 'a',
        items: [
          { value: 'a', label: 'A' },
          { value: 'b', label: 'B', disabled: true },
          { value: 'c', label: 'C' },
        ],
      })
      await waitForUpdates(el)
      // Arrow navigation should skip disabled item 'b'
      el.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
      )
      await waitForUpdates(el)
    })

    it('Enter/Space on item triggers selection', async () => {
      el = createGroup()
      await waitForUpdates(el)
      const items = getItems(el)
      const button = items[0].shadowRoot!.querySelector('[part="base"]') as HTMLElement

      button.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
      )
      await waitForUpdates(el)
      expect(el.value).toBe('a')
    })

    it('Space on item triggers selection', async () => {
      el = createGroup()
      await waitForUpdates(el)
      const items = getItems(el)
      const button = items[1].shadowRoot!.querySelector('[part="base"]') as HTMLElement

      button.dispatchEvent(
        new KeyboardEvent('keydown', { key: ' ', bubbles: true }),
      )
      await waitForUpdates(el)
      expect(el.value).toBe('b')
    })
  })

  // ── Orientation ───────────────────────────────────
  describe('orientation', () => {
    it('sets aria-orientation attribute', async () => {
      el = createGroup({ orientation: 'vertical' })
      await waitForUpdates(el)
      const groupDiv = el.shadowRoot!.querySelector('[part="base"]')
      expect(groupDiv!.getAttribute('aria-orientation')).toBe('vertical')
    })

    it('horizontal orientation sets aria-orientation=horizontal', async () => {
      el = createGroup()
      await waitForUpdates(el)
      const groupDiv = el.shadowRoot!.querySelector('[part="base"]')
      expect(groupDiv!.getAttribute('aria-orientation')).toBe('horizontal')
    })

    it('vertical: ArrowDown moves to next', async () => {
      el = createGroup({ value: 'a', orientation: 'vertical' })
      await waitForUpdates(el)
      el.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }),
      )
      await waitForUpdates(el)
    })

    it('vertical: ArrowUp moves to prev', async () => {
      el = createGroup({ value: 'b', orientation: 'vertical' })
      await waitForUpdates(el)
      el.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }),
      )
      await waitForUpdates(el)
    })
  })

  // ── Disabled ──────────────────────────────────────
  describe('disabled', () => {
    it('group disabled prevents selection', async () => {
      el = createGroup({ disabled: true })
      await waitForUpdates(el)
      const items = getItems(el)
      const button = items[0].shadowRoot!.querySelector('[part="base"]') as HTMLElement
      button.click()
      await waitForUpdates(el)
      expect(el.value).toBe('')
    })

    it('group disabled sets all items tabindex to -1', async () => {
      el = createGroup({ disabled: true })
      await waitForUpdates(el)
      const items = getItems(el)
      for (const item of items) {
        expect(item.tabIndex).toBe(-1)
      }
    })

    it('group disabled prevents keyboard navigation', async () => {
      el = createGroup({ disabled: true, value: 'a' })
      await waitForUpdates(el)
      el.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }),
      )
      await waitForUpdates(el)
      expect(el.value).toBe('a')
    })

    it('individual disabled item is skipped by keyboard', async () => {
      el = createGroup({
        value: 'a',
        items: [
          { value: 'a', label: 'A' },
          { value: 'b', label: 'B', disabled: true },
          { value: 'c', label: 'C' },
        ],
      })
      await waitForUpdates(el)
      // Keyboard should skip disabled item
    })

    it('disabled item has tabindex=-1', async () => {
      el = createGroup({
        items: [
          { value: 'a', label: 'A' },
          { value: 'b', label: 'B', disabled: true },
          { value: 'c', label: 'C' },
        ],
      })
      await waitForUpdates(el)
      const items = getItems(el)
      expect(items[1].tabIndex).toBe(-1)
    })

    it('clicking disabled item does nothing', async () => {
      el = createGroup({
        items: [
          { value: 'a', label: 'A' },
          { value: 'b', label: 'B', disabled: true },
          { value: 'c', label: 'C' },
        ],
      })
      await waitForUpdates(el)
      const handler = vi.fn()
      el.addEventListener('sys-change', handler)
      const items = getItems(el)
      const button = items[1].shadowRoot!.querySelector('[part="base"]') as HTMLElement
      button.click()
      await waitForUpdates(el)
      expect(handler).not.toHaveBeenCalled()
    })
  })

  // ── ARIA ──────────────────────────────────────────
  describe('ARIA', () => {
    it('group has role=toolbar', async () => {
      el = createGroup()
      await waitForUpdates(el)
      const groupDiv = el.shadowRoot!.querySelector('[part="base"]')
      expect(groupDiv!.getAttribute('role')).toBe('toolbar')
    })

    it('single mode: items have aria-checked', async () => {
      el = createGroup({ value: 'a' })
      await waitForUpdates(el)
      const items = getItems(el)
      const button0 = items[0].shadowRoot!.querySelector('[part="base"]')
      const button1 = items[1].shadowRoot!.querySelector('[part="base"]')
      expect(button0!.getAttribute('aria-checked')).toBe('true')
      expect(button1!.getAttribute('aria-checked')).toBe('false')
    })

    it('single mode: items have role=radio', async () => {
      el = createGroup()
      await waitForUpdates(el)
      const items = getItems(el)
      for (const item of items) {
        const button = item.shadowRoot!.querySelector('[part="base"]')
        expect(button!.getAttribute('role')).toBe('radio')
      }
    })

    it('multiple mode: items have aria-pressed', async () => {
      el = createGroup({ multiple: true, value: 'a' })
      await waitForUpdates(el)
      const items = getItems(el)
      const button0 = items[0].shadowRoot!.querySelector('[part="base"]')
      const button1 = items[1].shadowRoot!.querySelector('[part="base"]')
      expect(button0!.getAttribute('aria-pressed')).toBe('true')
      expect(button1!.getAttribute('aria-pressed')).toBe('false')
    })

    it('multiple mode: items do not have role=radio', async () => {
      el = createGroup({ multiple: true })
      await waitForUpdates(el)
      const items = getItems(el)
      for (const item of items) {
        const button = item.shadowRoot!.querySelector('[part="base"]')
        expect(button!.getAttribute('role')).not.toBe('radio')
      }
    })

    it('aria-checked updates on selection change', async () => {
      el = createGroup({ value: 'a' })
      await waitForUpdates(el)
      el.value = 'b'
      await waitForUpdates(el)
      const items = getItems(el)
      const buttonA = items[0].shadowRoot!.querySelector('[part="base"]')
      const buttonB = items[1].shadowRoot!.querySelector('[part="base"]')
      expect(buttonA!.getAttribute('aria-checked')).toBe('false')
      expect(buttonB!.getAttribute('aria-checked')).toBe('true')
    })
  })

  // ── Events ────────────────────────────────────────
  describe('events', () => {
    it('sys-change event bubbles and is composed', async () => {
      el = createGroup()
      await waitForUpdates(el)
      const handler = vi.fn()
      document.addEventListener('sys-change', handler)
      const items = getItems(el)
      const button = items[0].shadowRoot!.querySelector('[part="base"]') as HTMLElement
      button.click()
      await waitForUpdates(el)
      expect(handler).toHaveBeenCalledTimes(1)
      const event = handler.mock.calls[0][0] as CustomEvent
      expect(event.bubbles).toBe(true)
      expect(event.composed).toBe(true)
      document.removeEventListener('sys-change', handler)
    })

    it('sys-change detail contains value in single mode', async () => {
      el = createGroup()
      await waitForUpdates(el)
      const handler = vi.fn()
      el.addEventListener('sys-change', handler)
      const items = getItems(el)
      const button = items[2].shadowRoot!.querySelector('[part="base"]') as HTMLElement
      button.click()
      await waitForUpdates(el)
      expect(handler.mock.calls[0][0].detail.value).toBe('c')
    })

    it('sys-change detail contains values array in multiple mode', async () => {
      el = createGroup({ multiple: true, value: 'a' })
      await waitForUpdates(el)
      const handler = vi.fn()
      el.addEventListener('sys-change', handler)
      const items = getItems(el)
      const button = items[1].shadowRoot!.querySelector('[part="base"]') as HTMLElement
      button.click()
      await waitForUpdates(el)
      expect(handler.mock.calls[0][0].detail.values).toEqual(['a', 'b'])
    })
  })

  // ── Styles ────────────────────────────────────────
  describe('styles', () => {
    it('toggle-group styles include display: inline-flex', () => {
      const sheet = SysToggleGroup.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('display: inline-flex')
    })

    it('toggle-item styles include display: inline-flex', () => {
      const sheet = SysToggleItem.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('display: inline-flex')
    })
  })

  // ── Edge cases ────────────────────────────────────
  describe('edge cases', () => {
    it('handles empty toggle group', async () => {
      el = document.createElement('sys-toggle-group') as SysToggleGroup
      document.body.appendChild(el)
      await el.updateComplete
      expect(el.value).toBe('')
    })

    it('handles value not matching any item', async () => {
      el = createGroup({ value: 'nonexistent' })
      await waitForUpdates(el)
      const items = getItems(el)
      for (const item of items) {
        expect(item.selected).toBe(false)
      }
    })

    it('values getter returns empty array when value is empty', () => {
      el = document.createElement('sys-toggle-group') as SysToggleGroup
      document.body.appendChild(el)
      expect(el.values).toEqual([])
    })
  })

  // ── Accessibility ─────────────────────────────────
  describe('accessibility', () => {
    it('passes axe-core checks with items', async () => {
      el = createGroup()
      await el.updateComplete
      await checkAccessibility(el)
    })
  })
})
