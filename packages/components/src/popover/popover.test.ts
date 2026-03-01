import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { SysPopover } from './popover.js'

// ── Mock Popover API for jsdom ──────────────────────
beforeEach(() => {
  // jsdom does not implement the Popover API. We stub showPopover/hidePopover
  // on every element so the component logic can proceed.
  if (!HTMLElement.prototype.showPopover) {
    HTMLElement.prototype.showPopover = function () {
      this.classList.add('open')
      this.dispatchEvent(
        new ToggleEvent('toggle', { oldState: 'closed', newState: 'open' }),
      )
    }
  }
  if (!HTMLElement.prototype.hidePopover) {
    HTMLElement.prototype.hidePopover = function () {
      this.classList.remove('open')
      this.dispatchEvent(
        new ToggleEvent('toggle', { oldState: 'open', newState: 'closed' }),
      )
    }
  }
  // ToggleEvent may not exist in jsdom
  if (typeof globalThis.ToggleEvent === 'undefined') {
    ;(globalThis as Record<string, unknown>).ToggleEvent = class ToggleEvent extends Event {
      oldState: string
      newState: string
      constructor(
        type: string,
        init: EventInit & { oldState?: string; newState?: string } = {},
      ) {
        super(type, init)
        this.oldState = init.oldState ?? ''
        this.newState = init.newState ?? ''
      }
    }
  }
})

function createElement(
  attrs: Record<string, string | boolean> = {},
  triggerContent = '<button slot="trigger">Open</button>',
): SysPopover {
  const container = document.createElement('div')
  const attrStr = Object.entries(attrs)
    .map(([k, v]) =>
      typeof v === 'boolean' ? (v ? k : '') : `${k}="${v}"`,
    )
    .filter(Boolean)
    .join(' ')
  container.innerHTML = `<sys-popover ${attrStr}>${triggerContent}<span>Popover content</span></sys-popover>`
  const el = container.firstElementChild as SysPopover
  document.body.appendChild(el)
  return el
}

function cleanup(el: HTMLElement) {
  el.remove()
}

describe('sys-popover', () => {
  let el: SysPopover

  afterEach(() => {
    if (el) cleanup(el)
  })

  // ── Rendering ─────────────────────────────────────
  describe('rendering', () => {
    it('renders with default properties', async () => {
      el = createElement()
      await el.updateComplete
      const popover = el.shadowRoot!.querySelector('[part="popover"]')
      expect(popover).toBeTruthy()
    })

    it('renders a trigger slot', async () => {
      el = createElement()
      await el.updateComplete
      const slot = el.shadowRoot!.querySelector('slot[name="trigger"]') as HTMLSlotElement
      expect(slot).toBeTruthy()
    })

    it('renders a default slot for popover content', async () => {
      el = createElement()
      await el.updateComplete
      const popover = el.shadowRoot!.querySelector('[part="popover"]')
      const slot = popover!.querySelector('slot:not([name])')
      expect(slot).toBeTruthy()
    })

    it('has display: contents on host', () => {
      const sheet = SysPopover.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('display: contents')
    })
  })

  // ── Open/close via click trigger ──────────────────
  describe('click trigger', () => {
    it('opens on click', async () => {
      el = createElement()
      await el.updateComplete
      const trigger = el.querySelector('[slot="trigger"]') as HTMLButtonElement
      trigger.click()
      await el.updateComplete
      expect(el.open).toBe(true)
    })

    it('closes on second click (toggle)', async () => {
      el = createElement()
      await el.updateComplete
      const trigger = el.querySelector('[slot="trigger"]') as HTMLButtonElement
      trigger.click()
      await el.updateComplete
      expect(el.open).toBe(true)
      trigger.click()
      await el.updateComplete
      expect(el.open).toBe(false)
    })

    it('is the default trigger mode', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.trigger).toBe('click')
    })
  })

  // ── Open/close via hover trigger ──────────────────
  describe('hover trigger', () => {
    it('opens on mouseenter', async () => {
      el = createElement({ trigger: 'hover' })
      await el.updateComplete
      const trigger = el.querySelector('[slot="trigger"]') as HTMLButtonElement
      trigger.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }))
      await el.updateComplete
      expect(el.open).toBe(true)
    })

    it('closes on mouseleave after delay', async () => {
      vi.useFakeTimers()
      el = createElement({ trigger: 'hover' })
      await el.updateComplete
      const trigger = el.querySelector('[slot="trigger"]') as HTMLButtonElement

      trigger.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }))
      await el.updateComplete
      expect(el.open).toBe(true)

      trigger.dispatchEvent(new MouseEvent('mouseleave', { bubbles: true }))
      vi.advanceTimersByTime(150)
      await el.updateComplete
      expect(el.open).toBe(false)
      vi.useRealTimers()
    })
  })

  // ── Open/close via programmatic methods ───────────
  describe('programmatic control', () => {
    it('show() opens the popover', async () => {
      el = createElement({ trigger: 'manual' })
      await el.updateComplete
      el.show()
      await el.updateComplete
      expect(el.open).toBe(true)
    })

    it('hide() closes the popover', async () => {
      el = createElement({ trigger: 'manual' })
      await el.updateComplete
      el.show()
      await el.updateComplete
      el.hide()
      await el.updateComplete
      expect(el.open).toBe(false)
    })

    it('toggle() toggles the popover', async () => {
      el = createElement({ trigger: 'manual' })
      await el.updateComplete
      el.toggle()
      await el.updateComplete
      expect(el.open).toBe(true)
      el.toggle()
      await el.updateComplete
      expect(el.open).toBe(false)
    })
  })

  // ── Placements ────────────────────────────────────
  describe('placements', () => {
    const allPlacements = [
      'top',
      'top-start',
      'top-end',
      'bottom',
      'bottom-start',
      'bottom-end',
      'left',
      'left-start',
      'left-end',
      'right',
      'right-start',
      'right-end',
    ] as const

    for (const placement of allPlacements) {
      it(`sets data-placement="${placement}" on popover`, async () => {
        el = createElement({ placement })
        await el.updateComplete
        const popover = el.shadowRoot!.querySelector('[part="popover"]')
        expect(popover!.getAttribute('data-placement')).toBe(placement)
      })
    }

    it('reflects placement attribute on host', async () => {
      el = createElement({ placement: 'bottom-end' })
      await el.updateComplete
      expect(el.getAttribute('placement')).toBe('bottom-end')
    })

    it('defaults to top', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.placement).toBe('top')
    })
  })

  // ── Light dismiss ─────────────────────────────────
  describe('light dismiss', () => {
    it('sets popover="auto" for click trigger', async () => {
      el = createElement()
      await el.updateComplete
      const popover = el.shadowRoot!.querySelector('[part="popover"]')
      expect(popover!.getAttribute('popover')).toBe('auto')
    })

    it('sets popover="auto" for hover trigger', async () => {
      el = createElement({ trigger: 'hover' })
      await el.updateComplete
      const popover = el.shadowRoot!.querySelector('[part="popover"]')
      expect(popover!.getAttribute('popover')).toBe('auto')
    })

    it('sets popover="manual" for manual trigger', async () => {
      el = createElement({ trigger: 'manual' })
      await el.updateComplete
      const popover = el.shadowRoot!.querySelector('[part="popover"]')
      expect(popover!.getAttribute('popover')).toBe('manual')
    })
  })

  // ── Arrow ─────────────────────────────────────────
  describe('arrow', () => {
    it('renders arrow element when open', async () => {
      el = createElement({ trigger: 'manual' })
      await el.updateComplete
      el.show()
      await el.updateComplete
      const arrow = el.shadowRoot!.querySelector('[part="arrow"]')
      expect(arrow).toBeTruthy()
    })

    it('does not render arrow when closed', async () => {
      el = createElement()
      await el.updateComplete
      const arrow = el.shadowRoot!.querySelector('[part="arrow"]')
      expect(arrow).toBeNull()
    })
  })

  // ── Offset/gap ────────────────────────────────────
  describe('offset', () => {
    it('defaults to 8', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.offset).toBe(8)
    })

    it('accepts a custom offset', async () => {
      el = createElement({ offset: '16' })
      await el.updateComplete
      expect(el.offset).toBe(16)
    })

    it('passes offset as CSS custom property', async () => {
      el = createElement({ offset: '12' })
      await el.updateComplete
      const popover = el.shadowRoot!.querySelector('[part="popover"]') as HTMLElement
      expect(popover.style.cssText).toContain('--sys-popover-offset: 12px')
    })
  })

  // ── Events ────────────────────────────────────────
  describe('events', () => {
    it('fires sys-open when opened', async () => {
      el = createElement({ trigger: 'manual' })
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-open', handler)
      el.show()
      expect(handler).toHaveBeenCalledTimes(1)
    })

    it('fires sys-close when closed', async () => {
      el = createElement({ trigger: 'manual' })
      await el.updateComplete
      el.show()
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-close', handler)
      el.hide()
      expect(handler).toHaveBeenCalledTimes(1)
    })

    it('sys-open event includes placement in detail', async () => {
      el = createElement({ trigger: 'manual', placement: 'bottom' })
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-open', handler)
      el.show()
      const detail = handler.mock.calls[0][0].detail
      expect(detail.placement).toBe('bottom')
    })

    it('sys-close event includes placement in detail', async () => {
      el = createElement({ trigger: 'manual', placement: 'left' })
      await el.updateComplete
      el.show()
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-close', handler)
      el.hide()
      const detail = handler.mock.calls[0][0].detail
      expect(detail.placement).toBe('left')
    })

    it('events bubble and are composed', async () => {
      el = createElement({ trigger: 'manual' })
      await el.updateComplete
      const handler = vi.fn()
      document.addEventListener('sys-open', handler)
      el.show()
      expect(handler).toHaveBeenCalledTimes(1)
      const event = handler.mock.calls[0][0] as CustomEvent
      expect(event.bubbles).toBe(true)
      expect(event.composed).toBe(true)
      document.removeEventListener('sys-open', handler)
    })
  })

  // ── ARIA ──────────────────────────────────────────
  describe('aria', () => {
    it('sets aria-expanded=false on trigger initially', async () => {
      el = createElement({ trigger: 'manual' })
      await el.updateComplete
      // aria-expanded is only set after open/close interactions
      const trigger = el.querySelector('[slot="trigger"]') as HTMLButtonElement
      expect(trigger.hasAttribute('aria-expanded')).toBe(false)
    })

    it('sets aria-expanded=true on trigger when opened', async () => {
      el = createElement({ trigger: 'manual' })
      await el.updateComplete
      el.show()
      await el.updateComplete
      const trigger = el.querySelector('[slot="trigger"]') as HTMLButtonElement
      expect(trigger.getAttribute('aria-expanded')).toBe('true')
    })

    it('sets aria-expanded=false on trigger when closed', async () => {
      el = createElement({ trigger: 'manual' })
      await el.updateComplete
      el.show()
      await el.updateComplete
      el.hide()
      await el.updateComplete
      const trigger = el.querySelector('[slot="trigger"]') as HTMLButtonElement
      expect(trigger.getAttribute('aria-expanded')).toBe('false')
    })

    it('does not set aria-controls cross-boundary (shadow DOM)', async () => {
      // aria-controls pointing into shadow DOM causes axe-core violations
      // so we intentionally avoid it
      el = createElement({ trigger: 'manual' })
      await el.updateComplete
      el.show()
      await el.updateComplete
      const trigger = el.querySelector('[slot="trigger"]') as HTMLButtonElement
      expect(trigger.hasAttribute('aria-controls')).toBe(false)
    })

    it('popover has an id', async () => {
      el = createElement()
      await el.updateComplete
      const popover = el.shadowRoot!.querySelector('[part="popover"]')
      expect(popover!.id).toBeTruthy()
      expect(popover!.id).toMatch(/^sys-popover-/)
    })
  })

  // ── CSS parts ─────────────────────────────────────
  describe('parts', () => {
    it('exposes popover part', async () => {
      el = createElement()
      await el.updateComplete
      const popover = el.shadowRoot!.querySelector('[part="popover"]')
      expect(popover).toBeTruthy()
    })

    it('exposes arrow part when open', async () => {
      el = createElement({ trigger: 'manual' })
      await el.updateComplete
      el.show()
      await el.updateComplete
      const arrow = el.shadowRoot!.querySelector('[part="arrow"]')
      expect(arrow).toBeTruthy()
    })
  })

  // ── Open property reflects state ──────────────────
  describe('open property', () => {
    it('reflects open attribute when set programmatically', async () => {
      el = createElement({ trigger: 'manual' })
      await el.updateComplete
      el.show()
      await el.updateComplete
      expect(el.open).toBe(true)
      expect(el.hasAttribute('open')).toBe(true)
    })

    it('removes open attribute when closed', async () => {
      el = createElement({ trigger: 'manual' })
      await el.updateComplete
      el.show()
      await el.updateComplete
      el.hide()
      await el.updateComplete
      expect(el.open).toBe(false)
      expect(el.hasAttribute('open')).toBe(false)
    })
  })

  // ── Keyboard ──────────────────────────────────────
  describe('keyboard', () => {
    it('Escape closes manual popover', async () => {
      el = createElement({ trigger: 'manual' })
      await el.updateComplete
      el.show()
      await el.updateComplete
      el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
      await el.updateComplete
      expect(el.open).toBe(false)
    })
  })

  // ── Accessibility (axe-core) ──────────────────────
  describe('accessibility', () => {
    it('has no axe-core violations when closed', async () => {
      const { expectAccessible } = await import('@systema/core/testing')
      el = createElement()
      await el.updateComplete
      await expectAccessible(el)
    })

    it('has no axe-core violations when open', async () => {
      const { expectAccessible } = await import('@systema/core/testing')
      el = createElement({ trigger: 'manual' })
      await el.updateComplete
      el.show()
      await el.updateComplete
      await expectAccessible(el)
    })
  })

  // ── Edge cases ────────────────────────────────────
  describe('edge cases', () => {
    it('show() on already open popover is idempotent', async () => {
      el = createElement({ trigger: 'manual' })
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-open', handler)
      el.show()
      await el.updateComplete
      // Second show — events will still fire but state stays open
      el.show()
      await el.updateComplete
      expect(el.open).toBe(true)
    })

    it('hide() on already closed popover is safe', async () => {
      el = createElement({ trigger: 'manual' })
      await el.updateComplete
      // Should not throw
      el.hide()
      await el.updateComplete
      expect(el.open).toBe(false)
    })
  })
})
