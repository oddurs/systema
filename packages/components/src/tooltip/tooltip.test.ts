import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { SysTooltip } from './tooltip.js'

// ── Mock Popover API for jsdom ──────────────────────
beforeEach(() => {
  if (!HTMLElement.prototype.showPopover) {
    HTMLElement.prototype.showPopover = function () {
      this.classList.add('open')
    }
  }
  if (!HTMLElement.prototype.hidePopover) {
    HTMLElement.prototype.hidePopover = function () {
      this.classList.remove('open')
    }
  }
})

function createElement(
  attrs: Record<string, string | boolean> = {},
  triggerContent = '<button>Hover me</button>',
  tooltipContent = '',
): SysTooltip {
  const container = document.createElement('div')
  const attrStr = Object.entries(attrs)
    .map(([k, v]) =>
      typeof v === 'boolean' ? (v ? k : '') : `${k}="${v}"`,
    )
    .filter(Boolean)
    .join(' ')
  const contentSlot = tooltipContent
    ? `<span slot="content">${tooltipContent}</span>`
    : ''
  container.innerHTML = `<sys-tooltip ${attrStr}>${triggerContent}${contentSlot}</sys-tooltip>`
  const el = container.firstElementChild as SysTooltip
  document.body.appendChild(el)
  return el
}

function cleanup(el: HTMLElement) {
  el.remove()
}

describe('sys-tooltip', () => {
  let el: SysTooltip

  afterEach(() => {
    if (el) cleanup(el)
    vi.useRealTimers()
  })

  // ── Rendering ─────────────────────────────────────
  describe('rendering', () => {
    it('renders with default properties', async () => {
      el = createElement()
      await el.updateComplete
      const tooltip = el.shadowRoot!.querySelector('[part="tooltip"]')
      expect(tooltip).toBeTruthy()
    })

    it('renders a default slot for trigger content', async () => {
      el = createElement()
      await el.updateComplete
      const slot = el.shadowRoot!.querySelector('slot:not([name])') as HTMLSlotElement
      expect(slot).toBeTruthy()
    })

    it('renders a content slot inside the tooltip', async () => {
      el = createElement()
      await el.updateComplete
      const tooltip = el.shadowRoot!.querySelector('[part="tooltip"]')
      const slot = tooltip!.querySelector('slot[name="content"]')
      expect(slot).toBeTruthy()
    })

    it('has display: contents on host', () => {
      const sheet = SysTooltip.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('display: contents')
    })
  })

  // ── Show on mouseenter, hide on mouseleave ────────
  describe('mouse interaction', () => {
    it('shows on mouseenter after delay', async () => {
      vi.useFakeTimers()
      el = createElement()
      await el.updateComplete
      const trigger = el.querySelector('button') as HTMLButtonElement
      trigger.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }))
      vi.advanceTimersByTime(200)
      await el.updateComplete
      expect(el.open).toBe(true)
    })

    it('hides on mouseleave', async () => {
      vi.useFakeTimers()
      el = createElement()
      await el.updateComplete
      const trigger = el.querySelector('button') as HTMLButtonElement

      // Show
      trigger.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }))
      vi.advanceTimersByTime(200)
      await el.updateComplete
      expect(el.open).toBe(true)

      // Hide
      trigger.dispatchEvent(new MouseEvent('mouseleave', { bubbles: true }))
      await el.updateComplete
      expect(el.open).toBe(false)
    })

    it('does not show if mouseleave before delay completes', async () => {
      vi.useFakeTimers()
      el = createElement()
      await el.updateComplete
      const trigger = el.querySelector('button') as HTMLButtonElement

      trigger.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }))
      vi.advanceTimersByTime(100) // only 100ms, delay is 200ms
      trigger.dispatchEvent(new MouseEvent('mouseleave', { bubbles: true }))
      vi.advanceTimersByTime(200)
      await el.updateComplete
      expect(el.open).toBe(false)
    })
  })

  // ── Show on focus, hide on blur ───────────────────
  describe('focus interaction', () => {
    it('shows on focusin after delay', async () => {
      vi.useFakeTimers()
      el = createElement()
      await el.updateComplete
      const trigger = el.querySelector('button') as HTMLButtonElement
      trigger.dispatchEvent(new FocusEvent('focusin', { bubbles: true }))
      vi.advanceTimersByTime(200)
      await el.updateComplete
      expect(el.open).toBe(true)
    })

    it('hides on focusout', async () => {
      vi.useFakeTimers()
      el = createElement()
      await el.updateComplete
      const trigger = el.querySelector('button') as HTMLButtonElement

      trigger.dispatchEvent(new FocusEvent('focusin', { bubbles: true }))
      vi.advanceTimersByTime(200)
      await el.updateComplete
      expect(el.open).toBe(true)

      trigger.dispatchEvent(new FocusEvent('focusout', { bubbles: true }))
      await el.updateComplete
      expect(el.open).toBe(false)
    })
  })

  // ── Escape hides tooltip ──────────────────────────
  describe('keyboard', () => {
    it('Escape hides tooltip', async () => {
      vi.useFakeTimers()
      el = createElement()
      await el.updateComplete
      const trigger = el.querySelector('button') as HTMLButtonElement

      trigger.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }))
      vi.advanceTimersByTime(200)
      await el.updateComplete
      expect(el.open).toBe(true)

      el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
      await el.updateComplete
      expect(el.open).toBe(false)
    })

    it('Escape does nothing when tooltip is not open', async () => {
      el = createElement()
      await el.updateComplete
      // Should not throw
      el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
      await el.updateComplete
      expect(el.open).toBe(false)
    })
  })

  // ── Show/hide delay ───────────────────────────────
  describe('delay', () => {
    it('uses default showDelay of 200ms', async () => {
      vi.useFakeTimers()
      el = createElement()
      await el.updateComplete
      expect(el.showDelay).toBe(200)

      const trigger = el.querySelector('button') as HTMLButtonElement
      trigger.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }))

      // Not yet shown
      vi.advanceTimersByTime(100)
      await el.updateComplete
      expect(el.open).toBe(false)

      // Now shown
      vi.advanceTimersByTime(100)
      await el.updateComplete
      expect(el.open).toBe(true)
    })

    it('uses default hideDelay of 0ms', async () => {
      vi.useFakeTimers()
      el = createElement()
      await el.updateComplete
      expect(el.hideDelay).toBe(0)

      const trigger = el.querySelector('button') as HTMLButtonElement
      trigger.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }))
      vi.advanceTimersByTime(200)
      await el.updateComplete
      expect(el.open).toBe(true)

      trigger.dispatchEvent(new MouseEvent('mouseleave', { bubbles: true }))
      // Should hide immediately
      await el.updateComplete
      expect(el.open).toBe(false)
    })

    it('respects custom showDelay', async () => {
      vi.useFakeTimers()
      el = createElement({ 'show-delay': '500' })
      await el.updateComplete
      expect(el.showDelay).toBe(500)

      const trigger = el.querySelector('button') as HTMLButtonElement
      trigger.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }))

      vi.advanceTimersByTime(300)
      await el.updateComplete
      expect(el.open).toBe(false)

      vi.advanceTimersByTime(200)
      await el.updateComplete
      expect(el.open).toBe(true)
    })

    it('respects custom hideDelay', async () => {
      vi.useFakeTimers()
      el = createElement({ 'hide-delay': '300' })
      await el.updateComplete
      expect(el.hideDelay).toBe(300)

      const trigger = el.querySelector('button') as HTMLButtonElement
      trigger.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }))
      vi.advanceTimersByTime(200)
      await el.updateComplete
      expect(el.open).toBe(true)

      trigger.dispatchEvent(new MouseEvent('mouseleave', { bubbles: true }))
      // Not hidden yet
      await el.updateComplete
      expect(el.open).toBe(true)

      vi.advanceTimersByTime(300)
      await el.updateComplete
      expect(el.open).toBe(false)
    })

    it('showDelay=0 shows immediately', async () => {
      el = createElement({ 'show-delay': '0' })
      await el.updateComplete

      const trigger = el.querySelector('button') as HTMLButtonElement
      trigger.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }))
      await el.updateComplete
      expect(el.open).toBe(true)
    })
  })

  // ── Placements ────────────────────────────────────
  describe('placements', () => {
    const allPlacements = ['top', 'bottom', 'left', 'right'] as const

    for (const placement of allPlacements) {
      it(`sets data-placement="${placement}" on tooltip`, async () => {
        el = createElement({ placement })
        await el.updateComplete
        const tooltip = el.shadowRoot!.querySelector('[part="tooltip"]')
        expect(tooltip!.getAttribute('data-placement')).toBe(placement)
      })
    }

    it('reflects placement attribute on host', async () => {
      el = createElement({ placement: 'bottom' })
      await el.updateComplete
      expect(el.getAttribute('placement')).toBe('bottom')
    })

    it('defaults to top', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.placement).toBe('top')
    })

    it('positions tooltip above trigger for placement=top', async () => {
      el = createElement({ placement: 'top' })
      await el.updateComplete
      el.show()
      await el.updateComplete
      const tooltip = el.shadowRoot!.querySelector('[part="tooltip"]') as HTMLElement
      // JS positioning should have set top and left
      expect(tooltip.style.top).toBeTruthy()
      expect(tooltip.style.left).toBeTruthy()
    })
  })

  // ── Arrow ─────────────────────────────────────────
  describe('arrow', () => {
    it('renders arrow element inside tooltip', async () => {
      el = createElement()
      await el.updateComplete
      const arrow = el.shadowRoot!.querySelector('[part="arrow"]')
      expect(arrow).toBeTruthy()
    })

    it('arrow is inside the tooltip container', async () => {
      el = createElement()
      await el.updateComplete
      const tooltip = el.shadowRoot!.querySelector('[part="tooltip"]')
      const arrow = tooltip!.querySelector('[part="arrow"]')
      expect(arrow).toBeTruthy()
    })
  })

  // ── Rich content via slot ─────────────────────────
  describe('content', () => {
    it('renders rich content via content slot', async () => {
      el = createElement({}, '<button>Hover</button>', '<strong>Bold text</strong>')
      await el.updateComplete
      const contentSlot = el.querySelector('[slot="content"]')
      expect(contentSlot).toBeTruthy()
      expect(contentSlot!.innerHTML).toContain('<strong>Bold text</strong>')
    })

    it('renders text via content property', async () => {
      el = createElement({ content: 'Tooltip text' })
      await el.updateComplete
      const tooltip = el.shadowRoot!.querySelector('[part="tooltip"]')
      expect(tooltip!.textContent).toContain('Tooltip text')
    })

    it('content property takes precedence over content slot', async () => {
      el = createElement({ content: 'Property text' }, '<button>Hover</button>', 'Slot text')
      await el.updateComplete
      const tooltip = el.shadowRoot!.querySelector('[part="tooltip"]')
      expect(tooltip!.textContent).toContain('Property text')
      // The content slot should not be rendered when content property is set
      const contentSlotInShadow = tooltip!.querySelector('slot[name="content"]')
      expect(contentSlotInShadow).toBeNull()
    })
  })

  // ── ARIA ──────────────────────────────────────────
  describe('aria', () => {
    it('tooltip has role=tooltip', async () => {
      el = createElement()
      await el.updateComplete
      const tooltip = el.shadowRoot!.querySelector('[part="tooltip"]')
      expect(tooltip!.getAttribute('role')).toBe('tooltip')
    })

    it('sets aria-describedby on trigger when open', async () => {
      vi.useFakeTimers()
      el = createElement()
      await el.updateComplete
      const trigger = el.querySelector('button') as HTMLButtonElement

      trigger.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }))
      vi.advanceTimersByTime(200)
      await el.updateComplete

      const tooltipId = el.shadowRoot!.querySelector('[part="tooltip"]')!.id
      expect(trigger.getAttribute('aria-describedby')).toBe(tooltipId)
    })

    it('removes aria-describedby on trigger when closed', async () => {
      vi.useFakeTimers()
      el = createElement()
      await el.updateComplete
      const trigger = el.querySelector('button') as HTMLButtonElement

      trigger.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }))
      vi.advanceTimersByTime(200)
      await el.updateComplete
      expect(trigger.hasAttribute('aria-describedby')).toBe(true)

      trigger.dispatchEvent(new MouseEvent('mouseleave', { bubbles: true }))
      await el.updateComplete
      expect(trigger.hasAttribute('aria-describedby')).toBe(false)
    })

    it('tooltip has a unique id', async () => {
      el = createElement()
      await el.updateComplete
      const tooltip = el.shadowRoot!.querySelector('[part="tooltip"]')
      expect(tooltip!.id).toBeTruthy()
      expect(tooltip!.id).toMatch(/^sys-tooltip-/)
    })
  })

  // ── Accessibility (axe-core) ──────────────────────
  describe('accessibility', () => {
    it('has no axe-core violations when closed', async () => {
      const { expectAccessible } = await import('@systema/core/testing')
      el = createElement({ content: 'Helpful text' })
      await el.updateComplete
      await expectAccessible(el)
    })

    it('has no axe-core violations when open', async () => {
      const { expectAccessible } = await import('@systema/core/testing')
      el = createElement({ content: 'Helpful text' })
      await el.updateComplete
      el.show()
      await el.updateComplete
      await expectAccessible(el)
    })
  })

  // ── CSS parts ─────────────────────────────────────
  describe('parts', () => {
    it('exposes tooltip part', async () => {
      el = createElement()
      await el.updateComplete
      const tooltip = el.shadowRoot!.querySelector('[part="tooltip"]')
      expect(tooltip).toBeTruthy()
    })

    it('exposes arrow part', async () => {
      el = createElement()
      await el.updateComplete
      const arrow = el.shadowRoot!.querySelector('[part="arrow"]')
      expect(arrow).toBeTruthy()
    })
  })

  // ── open property reflects state ──────────────────
  describe('open property', () => {
    it('reflects open attribute when shown', async () => {
      el = createElement()
      await el.updateComplete
      el.show()
      await el.updateComplete
      expect(el.open).toBe(true)
      expect(el.hasAttribute('open')).toBe(true)
    })

    it('removes open attribute when hidden', async () => {
      el = createElement()
      await el.updateComplete
      el.show()
      await el.updateComplete
      el.hide()
      await el.updateComplete
      expect(el.open).toBe(false)
      expect(el.hasAttribute('open')).toBe(false)
    })
  })

  // ── Scroll hides tooltip ──────────────────────────
  describe('scroll', () => {
    it('hides tooltip on scroll', async () => {
      el = createElement()
      await el.updateComplete
      el.show()
      await el.updateComplete
      expect(el.open).toBe(true)

      window.dispatchEvent(new Event('scroll'))
      await el.updateComplete
      expect(el.open).toBe(false)
    })
  })

  // ── Reduced motion ────────────────────────────────
  describe('reduced motion', () => {
    it('styles include reduced motion media query', () => {
      const sheet = SysTooltip.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('prefers-reduced-motion')
    })

    it('transition is set to none in reduced motion', () => {
      const sheet = SysTooltip.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('transition: none')
    })
  })

  // ── Popover API ───────────────────────────────────
  describe('popover api', () => {
    it('sets popover="manual" on tooltip element', async () => {
      el = createElement()
      await el.updateComplete
      const tooltip = el.shadowRoot!.querySelector('[part="tooltip"]')
      expect(tooltip!.getAttribute('popover')).toBe('manual')
    })

    it('uses showPopover/hidePopover for layering', async () => {
      el = createElement()
      await el.updateComplete
      const tooltip = el.shadowRoot!.querySelector('[part="tooltip"]') as HTMLElement
      const showSpy = vi.spyOn(tooltip, 'showPopover')
      const hideSpy = vi.spyOn(tooltip, 'hidePopover')

      el.show()
      expect(showSpy).toHaveBeenCalledTimes(1)

      el.hide()
      expect(hideSpy).toHaveBeenCalledTimes(1)
    })
  })

  // ── for attribute (ID reference) ──────────────────
  describe('for attribute', () => {
    it('finds trigger by ID when for attribute is set', async () => {
      const externalTrigger = document.createElement('button')
      externalTrigger.id = 'my-trigger'
      externalTrigger.textContent = 'External'
      document.body.appendChild(externalTrigger)

      const container = document.createElement('div')
      container.innerHTML = '<sys-tooltip for="my-trigger" content="Tip text"></sys-tooltip>'
      document.body.appendChild(container)
      el = container.querySelector('sys-tooltip') as SysTooltip
      await el.updateComplete

      vi.useFakeTimers()
      externalTrigger.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }))
      vi.advanceTimersByTime(200)
      await el.updateComplete
      expect(el.open).toBe(true)

      externalTrigger.remove()
      container.remove()
    })
  })

  // ── Events ────────────────────────────────────────
  describe('events', () => {
    it('fires sys-open when shown', async () => {
      el = createElement()
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-open', handler)
      el.show()
      expect(handler).toHaveBeenCalledTimes(1)
    })

    it('fires sys-close when hidden', async () => {
      el = createElement()
      await el.updateComplete
      el.show()
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-close', handler)
      el.hide()
      expect(handler).toHaveBeenCalledTimes(1)
    })

    it('sys-open event includes placement in detail', async () => {
      el = createElement({ placement: 'bottom' })
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-open', handler)
      el.show()
      const detail = handler.mock.calls[0][0].detail
      expect(detail.placement).toBe('bottom')
    })

    it('events bubble and are composed', async () => {
      el = createElement()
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

  // ── Edge cases ────────────────────────────────────
  describe('edge cases', () => {
    it('show() on already open tooltip is safe', async () => {
      el = createElement()
      await el.updateComplete
      el.show()
      await el.updateComplete
      el.show()
      await el.updateComplete
      expect(el.open).toBe(true)
    })

    it('hide() on already closed tooltip is safe', async () => {
      el = createElement()
      await el.updateComplete
      el.hide()
      await el.updateComplete
      expect(el.open).toBe(false)
    })

    it('pointer-events: none on tooltip prevents interaction', () => {
      const sheet = SysTooltip.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('pointer-events: none')
    })
  })
})
