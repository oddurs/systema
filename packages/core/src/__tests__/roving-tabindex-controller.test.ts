import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { html, LitElement } from 'lit'
import { customElement, queryAll } from 'lit/decorators.js'
import { RovingTabindexController } from '../controllers/roving-tabindex-controller.js'
import type { NavigationMode } from '../controllers/roving-tabindex-controller.js'

// ---------------------------------------------------------------------------
// Test host component
// ---------------------------------------------------------------------------

@customElement('test-roving-host')
class TestRovingHost extends LitElement {
  controller!: RovingTabindexController

  mode: NavigationMode = 'horizontal'
  wrap = false
  columns = 1
  typeAheadTimeout = 500

  override createRenderRoot() {
    // Use light DOM so we can easily query children in tests
    return this
  }

  override connectedCallback() {
    super.connectedCallback()
    this.controller = new RovingTabindexController(this, {
      elements: () => Array.from(this.querySelectorAll<HTMLElement>('[role="tab"]')),
      mode: this.mode,
      wrap: this.wrap,
      columns: this.columns,
      typeAheadTimeout: this.typeAheadTimeout,
    })
  }

  override render() {
    return html`<slot></slot>`
  }
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function press(el: HTMLElement, key: string): void {
  el.dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      cancelable: true,
      composed: true,
    }),
  )
}

function focusIn(el: HTMLElement, target: HTMLElement): void {
  target.dispatchEvent(
    new FocusEvent('focusin', { bubbles: true, composed: true }),
  )
}

function createHost(options: {
  mode?: NavigationMode
  wrap?: boolean
  columns?: number
  items?: string[]
  disabledIndices?: number[]
  typeAheadTimeout?: number
}): TestRovingHost {
  const {
    mode = 'horizontal',
    wrap = false,
    columns = 1,
    items = ['Alpha', 'Bravo', 'Charlie', 'Delta'],
    disabledIndices = [],
    typeAheadTimeout = 500,
  } = options

  const host = document.createElement('div')
  host.innerHTML = `<test-roving-host></test-roving-host>`
  const el = host.querySelector('test-roving-host') as TestRovingHost
  el.mode = mode
  el.wrap = wrap
  el.columns = columns
  el.typeAheadTimeout = typeAheadTimeout

  // We need to manually add items before connecting
  for (let i = 0; i < items.length; i++) {
    const item = document.createElement('button')
    item.setAttribute('role', 'tab')
    item.textContent = items[i]
    if (disabledIndices.includes(i)) {
      item.disabled = true
    }
    el.appendChild(item)
  }

  document.body.appendChild(el)
  return el
}

function getItems(host: TestRovingHost): HTMLElement[] {
  return Array.from(host.querySelectorAll<HTMLElement>('[role="tab"]'))
}

function cleanup(el: HTMLElement): void {
  el.remove()
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('RovingTabindexController', () => {
  let host: TestRovingHost

  afterEach(() => {
    if (host) cleanup(host)
  })

  // ---- Initialization ----

  describe('initialization', () => {
    it('sets tabindex="0" on first element and "-1" on rest after focusin', async () => {
      host = createHost({})
      await host.updateComplete
      const items = getItems(host)

      // Simulate focus into the group
      focusIn(host, items[0])
      await host.updateComplete

      expect(items[0].getAttribute('tabindex')).toBe('0')
      expect(items[1].getAttribute('tabindex')).toBe('-1')
      expect(items[2].getAttribute('tabindex')).toBe('-1')
      expect(items[3].getAttribute('tabindex')).toBe('-1')
    })

    it('explicitly updating tabindices sets correct initial state', async () => {
      host = createHost({})
      await host.updateComplete

      host.controller.updateTabindices()
      const items = getItems(host)

      expect(items[0].getAttribute('tabindex')).toBe('0')
      expect(items[1].getAttribute('tabindex')).toBe('-1')
    })
  })

  // ---- Horizontal mode ----

  describe('horizontal mode', () => {
    it('moves focus right with ArrowRight', async () => {
      host = createHost({ mode: 'horizontal' })
      await host.updateComplete
      const items = getItems(host)

      focusIn(host, items[0])
      press(host, 'ArrowRight')

      expect(items[1].getAttribute('tabindex')).toBe('0')
      expect(items[0].getAttribute('tabindex')).toBe('-1')
    })

    it('moves focus left with ArrowLeft', async () => {
      host = createHost({ mode: 'horizontal' })
      await host.updateComplete
      const items = getItems(host)

      focusIn(host, items[2])
      press(host, 'ArrowLeft')

      expect(items[1].getAttribute('tabindex')).toBe('0')
    })

    it('ignores ArrowDown/ArrowUp in horizontal mode', async () => {
      host = createHost({ mode: 'horizontal' })
      await host.updateComplete
      const items = getItems(host)

      focusIn(host, items[0])
      press(host, 'ArrowDown')

      expect(items[0].getAttribute('tabindex')).toBe('0')
    })

    it('stops at last element without wrapping', async () => {
      host = createHost({ mode: 'horizontal', wrap: false })
      await host.updateComplete
      const items = getItems(host)

      focusIn(host, items[3])
      press(host, 'ArrowRight')

      // Should stay on last element
      expect(items[3].getAttribute('tabindex')).toBe('0')
    })

    it('stops at first element without wrapping', async () => {
      host = createHost({ mode: 'horizontal', wrap: false })
      await host.updateComplete
      const items = getItems(host)

      focusIn(host, items[0])
      press(host, 'ArrowLeft')

      expect(items[0].getAttribute('tabindex')).toBe('0')
    })
  })

  // ---- Vertical mode ----

  describe('vertical mode', () => {
    it('moves focus with ArrowDown', async () => {
      host = createHost({ mode: 'vertical' })
      await host.updateComplete
      const items = getItems(host)

      focusIn(host, items[0])
      press(host, 'ArrowDown')

      expect(items[1].getAttribute('tabindex')).toBe('0')
    })

    it('moves focus with ArrowUp', async () => {
      host = createHost({ mode: 'vertical' })
      await host.updateComplete
      const items = getItems(host)

      focusIn(host, items[2])
      press(host, 'ArrowUp')

      expect(items[1].getAttribute('tabindex')).toBe('0')
    })

    it('ignores ArrowLeft/ArrowRight in vertical mode', async () => {
      host = createHost({ mode: 'vertical' })
      await host.updateComplete
      const items = getItems(host)

      focusIn(host, items[0])
      press(host, 'ArrowRight')

      expect(items[0].getAttribute('tabindex')).toBe('0')
    })
  })

  // ---- Both mode ----

  describe('both mode', () => {
    it('navigates with all four arrow keys', async () => {
      host = createHost({ mode: 'both' })
      await host.updateComplete
      const items = getItems(host)

      focusIn(host, items[0])

      press(host, 'ArrowRight')
      expect(items[1].getAttribute('tabindex')).toBe('0')

      press(host, 'ArrowDown')
      expect(items[2].getAttribute('tabindex')).toBe('0')

      press(host, 'ArrowLeft')
      expect(items[1].getAttribute('tabindex')).toBe('0')

      press(host, 'ArrowUp')
      expect(items[0].getAttribute('tabindex')).toBe('0')
    })
  })

  // ---- Wrapping ----

  describe('wrapping', () => {
    it('wraps from last to first with ArrowRight', async () => {
      host = createHost({ mode: 'horizontal', wrap: true })
      await host.updateComplete
      const items = getItems(host)

      focusIn(host, items[3])
      press(host, 'ArrowRight')

      expect(items[0].getAttribute('tabindex')).toBe('0')
    })

    it('wraps from first to last with ArrowLeft', async () => {
      host = createHost({ mode: 'horizontal', wrap: true })
      await host.updateComplete
      const items = getItems(host)

      focusIn(host, items[0])
      press(host, 'ArrowLeft')

      expect(items[3].getAttribute('tabindex')).toBe('0')
    })

    it('wraps in vertical mode', async () => {
      host = createHost({ mode: 'vertical', wrap: true })
      await host.updateComplete
      const items = getItems(host)

      focusIn(host, items[3])
      press(host, 'ArrowDown')

      expect(items[0].getAttribute('tabindex')).toBe('0')
    })
  })

  // ---- Disabled elements ----

  describe('disabled elements', () => {
    it('skips disabled elements when navigating forward', async () => {
      host = createHost({
        mode: 'horizontal',
        disabledIndices: [1],
      })
      await host.updateComplete
      const items = getItems(host)

      focusIn(host, items[0])
      press(host, 'ArrowRight')

      // Should skip index 1 (disabled) and land on index 2
      expect(items[2].getAttribute('tabindex')).toBe('0')
    })

    it('skips disabled elements when navigating backward', async () => {
      host = createHost({
        mode: 'horizontal',
        disabledIndices: [1],
      })
      await host.updateComplete
      const items = getItems(host)

      focusIn(host, items[2])
      press(host, 'ArrowLeft')

      // Should skip index 1 (disabled) and land on index 0
      expect(items[0].getAttribute('tabindex')).toBe('0')
    })

    it('skips disabled elements with wrapping', async () => {
      host = createHost({
        mode: 'horizontal',
        wrap: true,
        disabledIndices: [0],
      })
      await host.updateComplete
      const items = getItems(host)

      focusIn(host, items[3])
      press(host, 'ArrowRight')

      // Should skip index 0 (disabled) and land on index 1
      expect(items[1].getAttribute('tabindex')).toBe('0')
    })

    it('skips aria-disabled="true" elements', async () => {
      host = createHost({ mode: 'horizontal' })
      await host.updateComplete
      const items = getItems(host)
      items[1].setAttribute('aria-disabled', 'true')

      focusIn(host, items[0])
      press(host, 'ArrowRight')

      expect(items[2].getAttribute('tabindex')).toBe('0')
    })

    it('Home skips disabled elements', async () => {
      host = createHost({
        mode: 'horizontal',
        disabledIndices: [0],
      })
      await host.updateComplete
      const items = getItems(host)

      focusIn(host, items[3])
      press(host, 'Home')

      expect(items[1].getAttribute('tabindex')).toBe('0')
    })

    it('End skips disabled elements', async () => {
      host = createHost({
        mode: 'horizontal',
        disabledIndices: [3],
      })
      await host.updateComplete
      const items = getItems(host)

      focusIn(host, items[0])
      press(host, 'End')

      expect(items[2].getAttribute('tabindex')).toBe('0')
    })
  })

  // ---- Home / End ----

  describe('Home / End', () => {
    it('Home moves to first focusable element', async () => {
      host = createHost({ mode: 'horizontal' })
      await host.updateComplete
      const items = getItems(host)

      focusIn(host, items[3])
      press(host, 'Home')

      expect(items[0].getAttribute('tabindex')).toBe('0')
    })

    it('End moves to last focusable element', async () => {
      host = createHost({ mode: 'horizontal' })
      await host.updateComplete
      const items = getItems(host)

      focusIn(host, items[0])
      press(host, 'End')

      expect(items[3].getAttribute('tabindex')).toBe('0')
    })
  })

  // ---- Grid mode ----

  describe('grid mode', () => {
    // Grid layout (3 columns, 6 items):
    // [0] [1] [2]
    // [3] [4] [5]

    it('ArrowRight moves one step in grid', async () => {
      host = createHost({
        mode: 'grid',
        columns: 3,
        items: ['A', 'B', 'C', 'D', 'E', 'F'],
      })
      await host.updateComplete
      const items = getItems(host)

      focusIn(host, items[0])
      press(host, 'ArrowRight')

      expect(items[1].getAttribute('tabindex')).toBe('0')
    })

    it('ArrowDown moves by column count in grid', async () => {
      host = createHost({
        mode: 'grid',
        columns: 3,
        items: ['A', 'B', 'C', 'D', 'E', 'F'],
      })
      await host.updateComplete
      const items = getItems(host)

      focusIn(host, items[1])
      press(host, 'ArrowDown')

      // 1 + 3 = 4
      expect(items[4].getAttribute('tabindex')).toBe('0')
    })

    it('ArrowUp moves up by column count in grid', async () => {
      host = createHost({
        mode: 'grid',
        columns: 3,
        items: ['A', 'B', 'C', 'D', 'E', 'F'],
      })
      await host.updateComplete
      const items = getItems(host)

      focusIn(host, items[4])
      press(host, 'ArrowUp')

      // 4 - 3 = 1
      expect(items[1].getAttribute('tabindex')).toBe('0')
    })

    it('stops at grid boundary without wrapping', async () => {
      host = createHost({
        mode: 'grid',
        columns: 3,
        wrap: false,
        items: ['A', 'B', 'C', 'D', 'E', 'F'],
      })
      await host.updateComplete
      const items = getItems(host)

      focusIn(host, items[4])
      press(host, 'ArrowDown')

      // 4 + 3 = 7, out of bounds. Stay at 4.
      expect(items[4].getAttribute('tabindex')).toBe('0')
    })

    it('wraps in grid mode when enabled', async () => {
      host = createHost({
        mode: 'grid',
        columns: 3,
        wrap: true,
        items: ['A', 'B', 'C', 'D', 'E', 'F'],
      })
      await host.updateComplete
      const items = getItems(host)

      focusIn(host, items[4])
      press(host, 'ArrowDown')

      // 4 + 3 = 7, wraps. Should land on a valid index.
      const activeIdx = host.controller.activeIndex
      expect(activeIdx).toBeGreaterThanOrEqual(0)
      expect(activeIdx).toBeLessThan(6)
    })
  })

  // ---- Type-ahead ----

  describe('type-ahead', () => {
    it('focuses element matching typed character', async () => {
      host = createHost({
        mode: 'vertical',
        items: ['Apple', 'Banana', 'Cherry', 'Date'],
      })
      await host.updateComplete
      const items = getItems(host)

      focusIn(host, items[0])
      press(host, 'c')

      expect(items[2].getAttribute('tabindex')).toBe('0')
    })

    it('matches multi-character type-ahead buffer', async () => {
      host = createHost({
        mode: 'vertical',
        items: ['Apple', 'Apricot', 'Banana', 'Cherry'],
      })
      await host.updateComplete
      const items = getItems(host)

      focusIn(host, items[0])
      press(host, 'a')
      press(host, 'p')
      press(host, 'r')

      // "apr" should match "Apricot"
      expect(items[1].getAttribute('tabindex')).toBe('0')
    })

    it('clears type-ahead buffer after timeout', async () => {
      vi.useFakeTimers()
      host = createHost({
        mode: 'vertical',
        items: ['Apple', 'Banana', 'Cherry', 'Date'],
        typeAheadTimeout: 100,
      })
      await host.updateComplete
      const items = getItems(host)

      focusIn(host, items[0])
      press(host, 'b')
      expect(items[1].getAttribute('tabindex')).toBe('0')

      // Wait for buffer to clear
      vi.advanceTimersByTime(150)

      // Now 'd' should match 'Date', not 'bd...'
      press(host, 'd')
      expect(items[3].getAttribute('tabindex')).toBe('0')

      vi.useRealTimers()
    })

    it('cycles through elements with same first letter', async () => {
      host = createHost({
        mode: 'vertical',
        items: ['Alpha', 'Able', 'Bravo', 'Ace'],
      })
      await host.updateComplete
      const items = getItems(host)

      focusIn(host, items[0])
      // First 'a' should move to next 'A' item since we're already on one
      press(host, 'a')
      expect(items[1].getAttribute('tabindex')).toBe('0')
    })

    it('skips disabled elements in type-ahead', async () => {
      host = createHost({
        mode: 'vertical',
        items: ['Alpha', 'Bravo', 'Charlie', 'Delta'],
        disabledIndices: [1],
      })
      await host.updateComplete
      const items = getItems(host)

      focusIn(host, items[0])
      press(host, 'b')

      // 'Bravo' is disabled; should not focus it
      expect(items[1].getAttribute('tabindex')).not.toBe('0')
    })

    it('ignores type-ahead with modifier keys', async () => {
      host = createHost({
        mode: 'vertical',
        items: ['Apple', 'Banana', 'Cherry', 'Date'],
      })
      await host.updateComplete
      const items = getItems(host)

      focusIn(host, items[0])

      // Ctrl+C should not trigger type-ahead
      host.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'c',
          ctrlKey: true,
          bubbles: true,
          cancelable: true,
          composed: true,
        }),
      )

      expect(items[0].getAttribute('tabindex')).toBe('0')
    })
  })

  // ---- Event prevention ----

  describe('event handling', () => {
    it('prevents default on arrow key events', async () => {
      host = createHost({ mode: 'horizontal' })
      await host.updateComplete
      const items = getItems(host)

      focusIn(host, items[0])

      const event = new KeyboardEvent('keydown', {
        key: 'ArrowRight',
        bubbles: true,
        cancelable: true,
        composed: true,
      })
      const spy = vi.spyOn(event, 'preventDefault')
      host.dispatchEvent(event)

      expect(spy).toHaveBeenCalled()
    })

    it('prevents default on Home key', async () => {
      host = createHost({ mode: 'horizontal' })
      await host.updateComplete
      const items = getItems(host)

      focusIn(host, items[2])

      const event = new KeyboardEvent('keydown', {
        key: 'Home',
        bubbles: true,
        cancelable: true,
        composed: true,
      })
      const spy = vi.spyOn(event, 'preventDefault')
      host.dispatchEvent(event)

      expect(spy).toHaveBeenCalled()
    })

    it('prevents default on End key', async () => {
      host = createHost({ mode: 'horizontal' })
      await host.updateComplete
      const items = getItems(host)

      focusIn(host, items[0])

      const event = new KeyboardEvent('keydown', {
        key: 'End',
        bubbles: true,
        cancelable: true,
        composed: true,
      })
      const spy = vi.spyOn(event, 'preventDefault')
      host.dispatchEvent(event)

      expect(spy).toHaveBeenCalled()
    })
  })

  // ---- Public API ----

  describe('public API', () => {
    it('activeIndex returns current index', async () => {
      host = createHost({ mode: 'horizontal' })
      await host.updateComplete
      const items = getItems(host)

      focusIn(host, items[2])

      expect(host.controller.activeIndex).toBe(2)
    })

    it('setActiveIndex updates the active element', async () => {
      host = createHost({ mode: 'horizontal' })
      await host.updateComplete
      const items = getItems(host)

      focusIn(host, items[0])
      host.controller.setActiveIndex(2)

      expect(items[2].getAttribute('tabindex')).toBe('0')
      expect(items[0].getAttribute('tabindex')).toBe('-1')
    })

    it('setActiveIndex ignores out-of-range indices', async () => {
      host = createHost({ mode: 'horizontal' })
      await host.updateComplete
      const items = getItems(host)

      focusIn(host, items[0])
      host.controller.setActiveIndex(99)

      expect(items[0].getAttribute('tabindex')).toBe('0')
    })

    it('setActiveIndex ignores disabled elements', async () => {
      host = createHost({
        mode: 'horizontal',
        disabledIndices: [2],
      })
      await host.updateComplete
      const items = getItems(host)

      focusIn(host, items[0])
      host.controller.setActiveIndex(2)

      // Should not change since index 2 is disabled
      expect(items[0].getAttribute('tabindex')).toBe('0')
    })

    it('focusElement sets active and calls focus', async () => {
      host = createHost({ mode: 'horizontal' })
      await host.updateComplete
      const items = getItems(host)

      focusIn(host, items[0])
      const spy = vi.spyOn(items[2], 'focus')
      host.controller.focusElement(2)

      expect(spy).toHaveBeenCalled()
      expect(items[2].getAttribute('tabindex')).toBe('0')
    })
  })

  // ---- Disconnection ----

  describe('lifecycle', () => {
    it('cleans up event listeners on disconnect', async () => {
      host = createHost({ mode: 'horizontal' })
      await host.updateComplete
      const items = getItems(host)

      focusIn(host, items[0])

      // Remove from DOM (triggers hostDisconnected)
      host.remove()

      // Arrow keys should no longer change anything
      press(host, 'ArrowRight')
      // No error thrown, and state shouldn't change
      expect(host.controller.activeIndex).toBe(0)

      // Re-add to allow afterEach cleanup to work
      document.body.appendChild(host)
    })
  })
})
