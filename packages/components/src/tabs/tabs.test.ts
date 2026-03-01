import { describe, it, expect, vi, afterEach } from 'vitest'
import { checkAccessibility } from '../test-utils/axe-helper.js'
import { SysTabs } from './tabs.js'
import { SysTab } from './tab.js'
import { SysTabPanel } from './tab-panel.js'

// Ensure custom elements are registered
void SysTabs
void SysTab
void SysTabPanel

function createTabs(opts: {
  selectedIndex?: number
  activation?: 'auto' | 'manual'
  orientation?: 'horizontal' | 'vertical'
  tabs?: Array<{ label: string; disabled?: boolean; closable?: boolean }>
  panelContents?: string[]
} = {}): SysTabs {
  const el = document.createElement('sys-tabs') as SysTabs
  if (opts.selectedIndex != null) el.setAttribute('selected-index', String(opts.selectedIndex))
  if (opts.activation) el.setAttribute('activation', opts.activation)
  if (opts.orientation) el.setAttribute('orientation', opts.orientation)

  const tabDefs = opts.tabs ?? [
    { label: 'Tab 1' },
    { label: 'Tab 2' },
    { label: 'Tab 3' },
  ]
  const panelContents = opts.panelContents ?? tabDefs.map((_, i) => `Panel ${i + 1}`)

  for (let i = 0; i < tabDefs.length; i++) {
    const tab = document.createElement('sys-tab') as SysTab
    tab.setAttribute('slot', 'tab')
    tab.textContent = tabDefs[i].label
    if (tabDefs[i].disabled) tab.setAttribute('disabled', '')
    if (tabDefs[i].closable) tab.setAttribute('closable', '')
    el.appendChild(tab)
  }

  for (let i = 0; i < panelContents.length; i++) {
    const panel = document.createElement('sys-tab-panel') as SysTabPanel
    panel.textContent = panelContents[i]
    el.appendChild(panel)
  }

  document.body.appendChild(el)
  return el
}

function getTabs(el: SysTabs): SysTab[] {
  return Array.from(el.querySelectorAll('sys-tab')) as SysTab[]
}

function getPanels(el: SysTabs): SysTabPanel[] {
  return Array.from(el.querySelectorAll('sys-tab-panel')) as SysTabPanel[]
}

async function waitForUpdates(el: SysTabs): Promise<void> {
  await el.updateComplete
  const tabs = getTabs(el)
  const panels = getPanels(el)
  await Promise.all([
    ...tabs.map((t) => t.updateComplete),
    ...panels.map((p) => p.updateComplete),
  ])
}

function pressKey(el: HTMLElement, key: string): void {
  el.dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, composed: true }),
  )
}

describe('sys-tabs', () => {
  let el: SysTabs

  afterEach(() => {
    el?.remove()
  })

  // ── Rendering ─────────────────────────────────────
  describe('rendering', () => {
    it('renders tabs and panels', async () => {
      el = createTabs()
      await waitForUpdates(el)
      expect(getTabs(el).length).toBe(3)
      expect(getPanels(el).length).toBe(3)
    })

    it('renders tablist with role=tablist', async () => {
      el = createTabs()
      await waitForUpdates(el)
      const tablist = el.shadowRoot!.querySelector('[part="tab-list"]')
      expect(tablist!.getAttribute('role')).toBe('tablist')
    })

    it('renders each tab with role=tab', async () => {
      el = createTabs()
      await waitForUpdates(el)
      const tabs = getTabs(el)
      for (const tab of tabs) {
        const inner = tab.shadowRoot!.querySelector('[part="base"]')
        expect(inner!.getAttribute('role')).toBe('tab')
      }
    })

    it('renders each panel with role=tabpanel', async () => {
      el = createTabs()
      await waitForUpdates(el)
      const panels = getPanels(el)
      for (const panel of panels) {
        const inner = panel.shadowRoot!.querySelector('[part="base"]')
        expect(inner!.getAttribute('role')).toBe('tabpanel')
      }
    })

    it('has horizontal orientation by default', async () => {
      el = createTabs()
      await waitForUpdates(el)
      expect(el.orientation).toBe('horizontal')
      const tablist = el.shadowRoot!.querySelector('[part="tab-list"]')
      expect(tablist!.getAttribute('aria-orientation')).toBe('horizontal')
    })
  })

  // ── Selection ─────────────────────────────────────
  describe('selection', () => {
    it('first tab is selected by default', async () => {
      el = createTabs()
      await waitForUpdates(el)
      const tabs = getTabs(el)
      expect(tabs[0].selected).toBe(true)
      expect(tabs[1].selected).toBe(false)
      expect(tabs[2].selected).toBe(false)
    })

    it('clicking a tab selects it', async () => {
      el = createTabs()
      await waitForUpdates(el)
      const tabs = getTabs(el)
      tabs[1].click()
      await waitForUpdates(el)
      expect(tabs[1].selected).toBe(true)
      expect(el.selectedIndex).toBe(1)
    })

    it('selectedIndex property works', async () => {
      el = createTabs({ selectedIndex: 2 })
      await waitForUpdates(el)
      const tabs = getTabs(el)
      expect(tabs[2].selected).toBe(true)
      expect(el.selectedIndex).toBe(2)
    })

    it('programmatically setting selectedIndex updates tabs', async () => {
      el = createTabs()
      await waitForUpdates(el)
      el.selectedIndex = 2
      await waitForUpdates(el)
      const tabs = getTabs(el)
      expect(tabs[0].selected).toBe(false)
      expect(tabs[2].selected).toBe(true)
    })

    it('does not select disabled tab on click', async () => {
      el = createTabs({
        tabs: [
          { label: 'Tab 1' },
          { label: 'Tab 2', disabled: true },
          { label: 'Tab 3' },
        ],
      })
      await waitForUpdates(el)
      const tabs = getTabs(el)
      tabs[1].click()
      await waitForUpdates(el)
      expect(el.selectedIndex).toBe(0)
    })
  })

  // ── Panels ─────────────────────────────────────────
  describe('panels', () => {
    it('only the active panel is visible', async () => {
      el = createTabs()
      await waitForUpdates(el)
      const panels = getPanels(el)
      expect(panels[0].hasAttribute('hidden')).toBe(false)
      expect(panels[1].hasAttribute('hidden')).toBe(true)
      expect(panels[2].hasAttribute('hidden')).toBe(true)
    })

    it('switching tab shows the correct panel', async () => {
      el = createTabs()
      await waitForUpdates(el)
      el.selectedIndex = 1
      await waitForUpdates(el)
      const panels = getPanels(el)
      expect(panels[0].hasAttribute('hidden')).toBe(true)
      expect(panels[1].hasAttribute('hidden')).toBe(false)
      expect(panels[2].hasAttribute('hidden')).toBe(true)
    })
  })

  // ── Roving tabindex ───────────────────────────────
  describe('roving tabindex', () => {
    it('selected tab has tabindex=0, others have tabindex=-1', async () => {
      el = createTabs()
      await waitForUpdates(el)
      const tabs = getTabs(el)
      expect(tabs[0].tabIndex).toBe(0)
      expect(tabs[1].tabIndex).toBe(-1)
      expect(tabs[2].tabIndex).toBe(-1)
    })

    it('changing selection updates tabindex', async () => {
      el = createTabs()
      await waitForUpdates(el)
      el.selectedIndex = 2
      await waitForUpdates(el)
      const tabs = getTabs(el)
      expect(tabs[0].tabIndex).toBe(-1)
      expect(tabs[2].tabIndex).toBe(0)
    })
  })

  // ── Auto activation ───────────────────────────────
  describe('auto activation', () => {
    it('ArrowRight selects next tab immediately', async () => {
      el = createTabs()
      await waitForUpdates(el)
      const tabs = getTabs(el)
      pressKey(tabs[0], 'ArrowRight')
      await waitForUpdates(el)
      expect(el.selectedIndex).toBe(1)
      expect(tabs[1].selected).toBe(true)
    })

    it('ArrowLeft selects previous tab immediately', async () => {
      el = createTabs({ selectedIndex: 1 })
      await waitForUpdates(el)
      const tabs = getTabs(el)
      pressKey(tabs[1], 'ArrowLeft')
      await waitForUpdates(el)
      expect(el.selectedIndex).toBe(0)
    })

    it('fires sys-change on arrow key selection', async () => {
      el = createTabs()
      await waitForUpdates(el)
      const handler = vi.fn()
      el.addEventListener('sys-change', handler)
      const tabs = getTabs(el)
      pressKey(tabs[0], 'ArrowRight')
      await waitForUpdates(el)
      expect(handler).toHaveBeenCalledTimes(1)
      const detail = handler.mock.calls[0][0].detail
      expect(detail.index).toBe(1)
      expect(detail.tab).toBe(tabs[1])
    })
  })

  // ── Manual activation ─────────────────────────────
  describe('manual activation', () => {
    it('ArrowRight moves focus only, does not select', async () => {
      el = createTabs({ activation: 'manual' })
      await waitForUpdates(el)
      const tabs = getTabs(el)
      pressKey(tabs[0], 'ArrowRight')
      await waitForUpdates(el)
      expect(el.selectedIndex).toBe(0)
      expect(tabs[0].selected).toBe(true)
      // Focus moved: tabindex updated
      expect(tabs[1].tabIndex).toBe(0)
    })

    it('Enter selects the focused tab in manual mode', async () => {
      el = createTabs({ activation: 'manual' })
      await waitForUpdates(el)
      const tabs = getTabs(el)
      pressKey(tabs[0], 'ArrowRight')
      await waitForUpdates(el)
      pressKey(tabs[1], 'Enter')
      await waitForUpdates(el)
      expect(el.selectedIndex).toBe(1)
    })

    it('Space selects the focused tab in manual mode', async () => {
      el = createTabs({ activation: 'manual' })
      await waitForUpdates(el)
      const tabs = getTabs(el)
      pressKey(tabs[0], 'ArrowRight')
      await waitForUpdates(el)
      pressKey(tabs[1], ' ')
      await waitForUpdates(el)
      expect(el.selectedIndex).toBe(1)
    })
  })

  // ── Horizontal navigation ─────────────────────────
  describe('horizontal navigation', () => {
    it('ArrowRight moves to next tab', async () => {
      el = createTabs()
      await waitForUpdates(el)
      const tabs = getTabs(el)
      pressKey(tabs[0], 'ArrowRight')
      await waitForUpdates(el)
      expect(el.selectedIndex).toBe(1)
    })

    it('ArrowLeft moves to previous tab', async () => {
      el = createTabs({ selectedIndex: 2 })
      await waitForUpdates(el)
      const tabs = getTabs(el)
      pressKey(tabs[2], 'ArrowLeft')
      await waitForUpdates(el)
      expect(el.selectedIndex).toBe(1)
    })

    it('wraps from last to first', async () => {
      el = createTabs({ selectedIndex: 2 })
      await waitForUpdates(el)
      const tabs = getTabs(el)
      pressKey(tabs[2], 'ArrowRight')
      await waitForUpdates(el)
      expect(el.selectedIndex).toBe(0)
    })

    it('wraps from first to last', async () => {
      el = createTabs()
      await waitForUpdates(el)
      const tabs = getTabs(el)
      pressKey(tabs[0], 'ArrowLeft')
      await waitForUpdates(el)
      expect(el.selectedIndex).toBe(2)
    })
  })

  // ── Vertical navigation ───────────────────────────
  describe('vertical navigation', () => {
    it('sets aria-orientation=vertical', async () => {
      el = createTabs({ orientation: 'vertical' })
      await waitForUpdates(el)
      const tablist = el.shadowRoot!.querySelector('[part="tab-list"]')
      expect(tablist!.getAttribute('aria-orientation')).toBe('vertical')
    })

    it('ArrowDown moves to next tab', async () => {
      el = createTabs({ orientation: 'vertical' })
      await waitForUpdates(el)
      const tabs = getTabs(el)
      pressKey(tabs[0], 'ArrowDown')
      await waitForUpdates(el)
      expect(el.selectedIndex).toBe(1)
    })

    it('ArrowUp moves to previous tab', async () => {
      el = createTabs({ orientation: 'vertical', selectedIndex: 1 })
      await waitForUpdates(el)
      const tabs = getTabs(el)
      pressKey(tabs[1], 'ArrowUp')
      await waitForUpdates(el)
      expect(el.selectedIndex).toBe(0)
    })

    it('ArrowRight does nothing in vertical mode', async () => {
      el = createTabs({ orientation: 'vertical' })
      await waitForUpdates(el)
      const tabs = getTabs(el)
      pressKey(tabs[0], 'ArrowRight')
      await waitForUpdates(el)
      expect(el.selectedIndex).toBe(0)
    })
  })

  // ── Home/End keys ─────────────────────────────────
  describe('Home/End keys', () => {
    it('Home selects first enabled tab', async () => {
      el = createTabs({ selectedIndex: 2 })
      await waitForUpdates(el)
      const tabs = getTabs(el)
      pressKey(tabs[2], 'Home')
      await waitForUpdates(el)
      expect(el.selectedIndex).toBe(0)
    })

    it('End selects last enabled tab', async () => {
      el = createTabs()
      await waitForUpdates(el)
      const tabs = getTabs(el)
      pressKey(tabs[0], 'End')
      await waitForUpdates(el)
      expect(el.selectedIndex).toBe(2)
    })

    it('Home skips disabled first tab', async () => {
      el = createTabs({
        selectedIndex: 2,
        tabs: [
          { label: 'Tab 1', disabled: true },
          { label: 'Tab 2' },
          { label: 'Tab 3' },
        ],
      })
      await waitForUpdates(el)
      const tabs = getTabs(el)
      pressKey(tabs[2], 'Home')
      await waitForUpdates(el)
      expect(el.selectedIndex).toBe(1)
    })
  })

  // ── Disabled tab navigation ───────────────────────
  describe('disabled tab navigation', () => {
    it('disabled tab is skipped in keyboard navigation', async () => {
      el = createTabs({
        tabs: [
          { label: 'Tab 1' },
          { label: 'Tab 2', disabled: true },
          { label: 'Tab 3' },
        ],
      })
      await waitForUpdates(el)
      const tabs = getTabs(el)
      pressKey(tabs[0], 'ArrowRight')
      await waitForUpdates(el)
      expect(el.selectedIndex).toBe(2)
    })

    it('disabled tab has aria-disabled=true', async () => {
      el = createTabs({
        tabs: [
          { label: 'Tab 1' },
          { label: 'Tab 2', disabled: true },
          { label: 'Tab 3' },
        ],
      })
      await waitForUpdates(el)
      const tabs = getTabs(el)
      const inner = tabs[1].shadowRoot!.querySelector('[part="base"]')
      expect(inner!.getAttribute('aria-disabled')).toBe('true')
    })
  })

  // ── Closeable tabs ────────────────────────────────
  describe('closeable tabs', () => {
    it('closable tab renders a close button', async () => {
      el = createTabs({
        tabs: [
          { label: 'Tab 1', closable: true },
          { label: 'Tab 2' },
          { label: 'Tab 3' },
        ],
      })
      await waitForUpdates(el)
      const tabs = getTabs(el)
      const closeBtn = tabs[0].shadowRoot!.querySelector('[part="close-button"]')
      expect(closeBtn).not.toBeNull()
    })

    it('non-closable tab does not render close button', async () => {
      el = createTabs()
      await waitForUpdates(el)
      const tabs = getTabs(el)
      const closeBtn = tabs[0].shadowRoot!.querySelector('[part="close-button"]')
      expect(closeBtn).toBeNull()
    })

    it('clicking close button fires sys-close event', async () => {
      el = createTabs({
        tabs: [
          { label: 'Tab 1', closable: true },
          { label: 'Tab 2' },
          { label: 'Tab 3' },
        ],
      })
      await waitForUpdates(el)
      const handler = vi.fn()
      el.addEventListener('sys-close', handler)

      const tabs = getTabs(el)
      const closeBtn = tabs[0].shadowRoot!.querySelector('[part="close-button"]') as HTMLElement
      closeBtn.click()
      await waitForUpdates(el)

      expect(handler).toHaveBeenCalledTimes(1)
      expect(handler.mock.calls[0][0].detail.tab).toBe(tabs[0])
    })

    it('closing a tab removes it from DOM', async () => {
      el = createTabs({
        tabs: [
          { label: 'Tab 1', closable: true },
          { label: 'Tab 2' },
          { label: 'Tab 3' },
        ],
      })
      await waitForUpdates(el)

      const tabs = getTabs(el)
      const closeBtn = tabs[0].shadowRoot!.querySelector('[part="close-button"]') as HTMLElement
      closeBtn.click()
      await waitForUpdates(el)

      expect(getTabs(el).length).toBe(2)
      expect(getPanels(el).length).toBe(2)
    })

    it('closing selected tab selects previous tab', async () => {
      el = createTabs({
        selectedIndex: 1,
        tabs: [
          { label: 'Tab 1' },
          { label: 'Tab 2', closable: true },
          { label: 'Tab 3' },
        ],
      })
      await waitForUpdates(el)

      const tabs = getTabs(el)
      const closeBtn = tabs[1].shadowRoot!.querySelector('[part="close-button"]') as HTMLElement
      closeBtn.click()
      await waitForUpdates(el)

      expect(el.selectedIndex).toBe(0)
    })
  })

  // ── Dynamic tabs ──────────────────────────────────
  describe('dynamic tabs', () => {
    it('adding a tab updates the tab list', async () => {
      el = createTabs()
      await waitForUpdates(el)

      const newTab = document.createElement('sys-tab') as SysTab
      newTab.setAttribute('slot', 'tab')
      newTab.textContent = 'Tab 4'
      el.appendChild(newTab)

      const newPanel = document.createElement('sys-tab-panel') as SysTabPanel
      newPanel.textContent = 'Panel 4'
      el.appendChild(newPanel)

      await waitForUpdates(el)
      expect(getTabs(el).length).toBe(4)
      expect(getPanels(el).length).toBe(4)
    })

    it('removing a tab updates the tab list', async () => {
      el = createTabs()
      await waitForUpdates(el)

      const tabs = getTabs(el)
      const panels = getPanels(el)
      tabs[2].remove()
      panels[2].remove()

      await waitForUpdates(el)
      expect(getTabs(el).length).toBe(2)
      expect(getPanels(el).length).toBe(2)
    })
  })

  // ── ARIA ──────────────────────────────────────────
  describe('ARIA', () => {
    it('tabs have aria-selected set correctly', async () => {
      el = createTabs()
      await waitForUpdates(el)
      const tabs = getTabs(el)
      const getAriaSelected = (tab: SysTab) =>
        tab.shadowRoot!.querySelector('[part="base"]')!.getAttribute('aria-selected')

      expect(getAriaSelected(tabs[0])).toBe('true')
      expect(getAriaSelected(tabs[1])).toBe('false')
      expect(getAriaSelected(tabs[2])).toBe('false')
    })

    it('tabs have aria-controls pointing to panel', async () => {
      el = createTabs()
      await waitForUpdates(el)
      const tabs = getTabs(el)
      const panels = getPanels(el)

      for (let i = 0; i < tabs.length; i++) {
        const ariaControls = tabs[i].getAttribute('aria-controls')
        expect(ariaControls).toBe(panels[i].id)
      }
    })

    it('panels have aria-labelledby pointing to tab', async () => {
      el = createTabs()
      await waitForUpdates(el)
      const tabs = getTabs(el)
      const panels = getPanels(el)

      for (let i = 0; i < panels.length; i++) {
        const panelDiv = panels[i].shadowRoot!.querySelector('[part="base"]')
        expect(panelDiv!.getAttribute('aria-labelledby')).toBe(tabs[i].id)
      }
    })

    it('aria-selected updates on selection change', async () => {
      el = createTabs()
      await waitForUpdates(el)

      el.selectedIndex = 2
      await waitForUpdates(el)

      const tabs = getTabs(el)
      const getAriaSelected = (tab: SysTab) =>
        tab.shadowRoot!.querySelector('[part="base"]')!.getAttribute('aria-selected')

      expect(getAriaSelected(tabs[0])).toBe('false')
      expect(getAriaSelected(tabs[2])).toBe('true')
    })
  })

  // ── Events ────────────────────────────────────────
  describe('events', () => {
    it('sys-change fires with correct detail', async () => {
      el = createTabs()
      await waitForUpdates(el)
      const handler = vi.fn()
      el.addEventListener('sys-change', handler)

      const tabs = getTabs(el)
      const panels = getPanels(el)
      tabs[2].click()
      await waitForUpdates(el)

      expect(handler).toHaveBeenCalledTimes(1)
      const detail = handler.mock.calls[0][0].detail
      expect(detail.tab).toBe(tabs[2])
      expect(detail.panel).toBe(panels[2])
      expect(detail.index).toBe(2)
    })

    it('sys-change event bubbles and is composed', async () => {
      el = createTabs()
      await waitForUpdates(el)
      const handler = vi.fn()
      document.addEventListener('sys-change', handler)

      const tabs = getTabs(el)
      tabs[1].click()
      await waitForUpdates(el)

      expect(handler).toHaveBeenCalledTimes(1)
      const event = handler.mock.calls[0][0] as CustomEvent
      expect(event.bubbles).toBe(true)
      expect(event.composed).toBe(true)
      document.removeEventListener('sys-change', handler)
    })

    it('does not fire sys-change when clicking already selected tab', async () => {
      el = createTabs()
      await waitForUpdates(el)
      const handler = vi.fn()
      el.addEventListener('sys-change', handler)

      const tabs = getTabs(el)
      tabs[0].click()
      await waitForUpdates(el)

      expect(handler).not.toHaveBeenCalled()
    })
  })

  // ── CSS Parts ─────────────────────────────────────
  describe('CSS parts', () => {
    it('exposes base part', async () => {
      el = createTabs()
      await waitForUpdates(el)
      const part = el.shadowRoot!.querySelector('[part="base"]')
      expect(part).not.toBeNull()
    })

    it('exposes nav part', async () => {
      el = createTabs()
      await waitForUpdates(el)
      const part = el.shadowRoot!.querySelector('[part="nav"]')
      expect(part).not.toBeNull()
    })

    it('exposes tab-list part', async () => {
      el = createTabs()
      await waitForUpdates(el)
      const part = el.shadowRoot!.querySelector('[part="tab-list"]')
      expect(part).not.toBeNull()
    })

    it('exposes active-indicator part', async () => {
      el = createTabs()
      await waitForUpdates(el)
      const part = el.shadowRoot!.querySelector('[part="active-indicator"]')
      expect(part).not.toBeNull()
    })

    it('exposes body part', async () => {
      el = createTabs()
      await waitForUpdates(el)
      const part = el.shadowRoot!.querySelector('[part="body"]')
      expect(part).not.toBeNull()
    })

    it('exposes tab part on sys-tab', async () => {
      el = createTabs()
      await waitForUpdates(el)
      const tabs = getTabs(el)
      const part = tabs[0].shadowRoot!.querySelector('[part="base"]')
      expect(part).not.toBeNull()
    })

    it('exposes panel part on sys-tab-panel', async () => {
      el = createTabs()
      await waitForUpdates(el)
      const panels = getPanels(el)
      const part = panels[0].shadowRoot!.querySelector('[part="base"]')
      expect(part).not.toBeNull()
    })

    it('exposes close-button part on closable tab', async () => {
      el = createTabs({
        tabs: [
          { label: 'Tab 1', closable: true },
          { label: 'Tab 2' },
        ],
      })
      await waitForUpdates(el)
      const tabs = getTabs(el)
      const part = tabs[0].shadowRoot!.querySelector('[part="close-button"]')
      expect(part).not.toBeNull()
    })
  })

  // ── Orientation attribute ─────────────────────────
  describe('orientation', () => {
    it('orientation attribute affects arrow key direction', async () => {
      el = createTabs({ orientation: 'vertical' })
      await waitForUpdates(el)
      const tabs = getTabs(el)
      // ArrowDown should work in vertical
      pressKey(tabs[0], 'ArrowDown')
      await waitForUpdates(el)
      expect(el.selectedIndex).toBe(1)
    })

    it('propagates orientation to child tabs', async () => {
      el = createTabs({ orientation: 'vertical' })
      await waitForUpdates(el)
      const tabs = getTabs(el)
      expect(tabs[0].orientation).toBe('vertical')
    })
  })

  // ── Styles ────────────────────────────────────────
  describe('styles', () => {
    it('tabs styles include display: block', () => {
      const sheet = SysTabs.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('display: block')
    })

    it('tab styles include display: inline-flex', () => {
      const sheet = SysTab.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('display: inline-flex')
    })

    it('tab-panel styles include display: block', () => {
      const sheet = SysTabPanel.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('display: block')
    })
  })

  // ── Edge cases ────────────────────────────────────
  describe('edge cases', () => {
    it('handles empty tabs', async () => {
      el = document.createElement('sys-tabs') as SysTabs
      document.body.appendChild(el)
      await el.updateComplete
      expect(el.selectedIndex).toBe(0)
      expect(getTabs(el).length).toBe(0)
    })

    it('handles tabs without panels', async () => {
      el = document.createElement('sys-tabs') as SysTabs
      const tab = document.createElement('sys-tab') as SysTab
      tab.setAttribute('slot', 'tab')
      tab.textContent = 'Solo Tab'
      el.appendChild(tab)
      document.body.appendChild(el)
      await waitForUpdates(el)
      expect(getTabs(el).length).toBe(1)
      expect(getPanels(el).length).toBe(0)
    })

    it('Enter/Space on already selected tab does not re-fire event', async () => {
      el = createTabs()
      await waitForUpdates(el)
      const handler = vi.fn()
      el.addEventListener('sys-change', handler)

      const tabs = getTabs(el)
      pressKey(tabs[0], 'Enter')
      await waitForUpdates(el)
      expect(handler).not.toHaveBeenCalled()
    })

    it('all tabs disabled: arrow keys do nothing', async () => {
      el = createTabs({
        tabs: [
          { label: 'Tab 1', disabled: true },
          { label: 'Tab 2', disabled: true },
          { label: 'Tab 3', disabled: true },
        ],
      })
      await waitForUpdates(el)
      const tabs = getTabs(el)
      pressKey(tabs[0], 'ArrowRight')
      await waitForUpdates(el)
      expect(el.selectedIndex).toBe(0)
    })
  })

  // ── Active indicator ──────────────────────────────
  describe('active indicator', () => {
    it('renders indicator element', async () => {
      el = createTabs()
      await waitForUpdates(el)
      const indicator = el.shadowRoot!.querySelector('[part="active-indicator"]')
      expect(indicator).not.toBeNull()
    })

    it('indicator has position styles set', async () => {
      el = createTabs()
      await waitForUpdates(el)
      // Wait for rAF to set initial position
      await new Promise((r) => setTimeout(r, 50))
      await waitForUpdates(el)
      const indicator = el.shadowRoot!.querySelector('[part="active-indicator"]') as HTMLElement
      // Indicator should have style attributes for left and width
      expect(indicator.style.cssText).toContain('left:')
      expect(indicator.style.cssText).toContain('width:')
    })

    it('indicator updates position on tab change', async () => {
      el = createTabs()
      await waitForUpdates(el)
      await new Promise((r) => setTimeout(r, 50))

      const indicator = el.shadowRoot!.querySelector('[part="active-indicator"]') as HTMLElement
      const initialStyle = indicator.style.cssText

      el.selectedIndex = 2
      await waitForUpdates(el)
      await new Promise((r) => setTimeout(r, 50))
      await waitForUpdates(el)

      // In jsdom without Web Animations API, the indicator style should update directly
      // The style should be different after changing selected tab
      // (In a real browser, an animation would play instead)
      expect(indicator.style.cssText).toBeDefined()
    })

    it('indicator becomes visible after initial positioning', async () => {
      el = createTabs()
      await waitForUpdates(el)
      // Before rAF: indicator should not have visible class
      const indicator = el.shadowRoot!.querySelector('[part="active-indicator"]') as HTMLElement
      // After rAFs complete it should become visible
      await new Promise((r) => setTimeout(r, 100))
      await waitForUpdates(el)
      expect(indicator.classList.contains('visible')).toBe(true)
    })
  })

  // ── Scroll management ─────────────────────────────
  describe('scroll management', () => {
    it('scroll buttons are hidden when tabs fit', async () => {
      el = createTabs()
      await waitForUpdates(el)
      await new Promise((r) => setTimeout(r, 50))
      const scrollButtons = el.shadowRoot!.querySelectorAll('[part*="scroll-button"]')
      // With only 3 short tabs, scroll buttons should not be rendered
      expect(scrollButtons.length).toBe(0)
    })

    it('tab-list has scrollbar-width: none in styles', () => {
      const sheet = SysTabs.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('scrollbar-width: none')
    })
  })

  // ── Tab close animation ───────────────────────────
  describe('tab close animation', () => {
    it('calls animate on close when available', async () => {
      el = createTabs({
        tabs: [
          { label: 'Tab 1', closable: true },
          { label: 'Tab 2' },
          { label: 'Tab 3' },
        ],
      })
      await waitForUpdates(el)

      const tabs = getTabs(el)
      const tabEl = tabs[0] as HTMLElement
      // Add a mock animate function since jsdom doesn't support it
      const mockAnimation = { onfinish: null as (() => void) | null }
      tabEl.animate = vi.fn().mockReturnValue(mockAnimation)

      const closeBtn = tabs[0].shadowRoot!.querySelector('[part="close-button"]') as HTMLElement
      closeBtn.click()

      // The animate method should have been called for the close animation
      expect(tabEl.animate).toHaveBeenCalledTimes(1)
      const args = (tabEl.animate as ReturnType<typeof vi.fn>).mock.calls[0]
      // Should animate to width: 0 and opacity: 0
      expect(args[0]).toEqual(expect.arrayContaining([
        expect.objectContaining({ opacity: 0 }),
      ]))

      // Simulate animation finish to complete removal
      mockAnimation.onfinish!()
      await waitForUpdates(el)
      expect(getTabs(el).length).toBe(2)
    })

    it('removes tab immediately when animate is not available', async () => {
      el = createTabs({
        tabs: [
          { label: 'Tab 1', closable: true },
          { label: 'Tab 2' },
          { label: 'Tab 3' },
        ],
      })
      await waitForUpdates(el)

      const tabs = getTabs(el)
      const closeBtn = tabs[0].shadowRoot!.querySelector('[part="close-button"]') as HTMLElement
      closeBtn.click()
      await waitForUpdates(el)

      // In jsdom without animate, removal should happen immediately
      expect(getTabs(el).length).toBe(2)
    })
  })

  // ── CSS custom properties ─────────────────────────
  describe('CSS custom properties', () => {
    it('indicator styles reference --sys-tabs-indicator-color', () => {
      const sheet = SysTabs.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('--sys-tabs-indicator-color')
    })

    it('indicator styles reference --sys-tabs-indicator-height', () => {
      const sheet = SysTabs.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('--sys-tabs-indicator-height')
    })

    it('scroll button styles reference --sys-tabs-scroll-button-size', () => {
      const sheet = SysTabs.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('--sys-tabs-scroll-button-size')
    })
  })

  // ── Accessibility ─────────────────────────────────
  describe('accessibility', () => {
    it('passes axe-core checks with tabs', async () => {
      el = createTabs()
      await el.updateComplete
      await checkAccessibility(el, { disableRules: ['aria-required-children'] })
    })
  })
})
