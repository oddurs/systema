import { describe, it, expect, vi, afterEach } from 'vitest'
import { checkAccessibility } from '../test-utils/axe-helper.js'
import { SysBadge } from './badge.js'

function createElement(
  attrs: Record<string, string | boolean> = {},
  textContent?: string,
): SysBadge {
  const el = document.createElement('sys-badge') as SysBadge
  for (const [key, value] of Object.entries(attrs)) {
    if (typeof value === 'boolean') {
      if (value) el.setAttribute(key, '')
    } else {
      el.setAttribute(key, value)
    }
  }
  if (textContent !== undefined) {
    el.textContent = textContent
  }
  document.body.appendChild(el)
  return el
}

function cleanup(el: HTMLElement) {
  el.remove()
}

describe('sys-badge', () => {
  let el: SysBadge

  afterEach(() => {
    if (el) cleanup(el)
  })

  // ── Rendering ─────────────────────────────────────
  describe('rendering', () => {
    it('renders with default properties', async () => {
      el = createElement()
      await el.updateComplete
      const badge = el.shadowRoot!.querySelector('[part="base"]')
      expect(badge).toBeTruthy()
    })

    it('renders with variant=primary by default', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.variant).toBe('primary')
      expect(el.getAttribute('variant')).toBe('primary')
    })

    it('renders content part', async () => {
      el = createElement({}, 'Status')
      await el.updateComplete
      const content = el.shadowRoot!.querySelector('[part="content"]')
      expect(content).toBeTruthy()
    })

    it('projects slot content', async () => {
      const container = document.createElement('div')
      container.innerHTML = '<sys-badge>New</sys-badge>'
      document.body.appendChild(container)
      el = container.querySelector('sys-badge') as SysBadge
      await el.updateComplete
      expect(el.textContent).toContain('New')
      container.remove()
    })
  })

  // ── Variants ────────────────────────────────────
  describe('variants', () => {
    it('renders with variant=primary', async () => {
      el = createElement({ variant: 'primary' })
      await el.updateComplete
      expect(el.variant).toBe('primary')
      expect(el.getAttribute('variant')).toBe('primary')
    })

    it('renders with variant=secondary', async () => {
      el = createElement({ variant: 'secondary' })
      await el.updateComplete
      expect(el.variant).toBe('secondary')
      expect(el.getAttribute('variant')).toBe('secondary')
    })

    it('renders with variant=success', async () => {
      el = createElement({ variant: 'success' })
      await el.updateComplete
      expect(el.variant).toBe('success')
      expect(el.getAttribute('variant')).toBe('success')
    })

    it('renders with variant=warning', async () => {
      el = createElement({ variant: 'warning' })
      await el.updateComplete
      expect(el.variant).toBe('warning')
      expect(el.getAttribute('variant')).toBe('warning')
    })

    it('renders with variant=error', async () => {
      el = createElement({ variant: 'error' })
      await el.updateComplete
      expect(el.variant).toBe('error')
      expect(el.getAttribute('variant')).toBe('error')
    })

    it('renders with variant=info', async () => {
      el = createElement({ variant: 'info' })
      await el.updateComplete
      expect(el.variant).toBe('info')
      expect(el.getAttribute('variant')).toBe('info')
    })

    it('renders with variant=outline', async () => {
      el = createElement({ variant: 'outline' })
      await el.updateComplete
      expect(el.variant).toBe('outline')
      expect(el.getAttribute('variant')).toBe('outline')
    })

    it('reflects variant to attribute', async () => {
      el = createElement()
      await el.updateComplete
      el.variant = 'error'
      await el.updateComplete
      expect(el.getAttribute('variant')).toBe('error')
    })
  })

  // ── Sizes ──────────────────────────────────────
  describe('sizes', () => {
    it('renders with size=sm', async () => {
      el = createElement({ size: 'sm' })
      await el.updateComplete
      expect(el.size).toBe('sm')
      expect(el.getAttribute('size')).toBe('sm')
    })

    it('renders with size=md by default', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.size).toBe('md')
    })

    it('renders with size=lg', async () => {
      el = createElement({ size: 'lg' })
      await el.updateComplete
      expect(el.size).toBe('lg')
      expect(el.getAttribute('size')).toBe('lg')
    })

    it('reflects size to attribute', async () => {
      el = createElement()
      await el.updateComplete
      el.size = 'lg'
      await el.updateComplete
      expect(el.getAttribute('size')).toBe('lg')
    })
  })

  // ── Pill shape ─────────────────────────────────
  describe('pill shape', () => {
    it('reflects pill attribute', async () => {
      el = createElement({ pill: true })
      await el.updateComplete
      expect(el.pill).toBe(true)
      expect(el.hasAttribute('pill')).toBe(true)
    })

    it('pill defaults to false', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.pill).toBe(false)
      expect(el.hasAttribute('pill')).toBe(false)
    })

    it('styles include pill border-radius rule', () => {
      const sheet = SysBadge.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('9999px')
    })
  })

  // ── Dot mode ───────────────────────────────────
  describe('dot mode', () => {
    it('reflects dot attribute', async () => {
      el = createElement({ dot: true })
      await el.updateComplete
      expect(el.dot).toBe(true)
      expect(el.hasAttribute('dot')).toBe(true)
    })

    it('dot mode hides content', async () => {
      el = createElement({ dot: true }, '5')
      await el.updateComplete
      const content = el.shadowRoot!.querySelector('[part="content"]')
      expect(content).toBeNull()
    })

    it('dot mode does not show remove button even when removable', async () => {
      el = createElement({ dot: true, removable: true })
      await el.updateComplete
      const removeBtn = el.shadowRoot!.querySelector('[part="remove-button"]')
      expect(removeBtn).toBeNull()
    })
  })

  // ── Counter mode ───────────────────────────────
  describe('counter mode', () => {
    it('displays number as-is when under max', async () => {
      el = createElement({}, '5')
      el.max = 99
      await el.updateComplete
      const content = el.shadowRoot!.querySelector('[part="content"]')
      expect(content?.textContent).toBe('5')
    })

    it('displays max+ when number exceeds max', async () => {
      el = createElement({}, '150')
      el.max = 99
      await el.updateComplete
      const content = el.shadowRoot!.querySelector('[part="content"]')
      expect(content?.textContent).toBe('99+')
    })

    it('displays exact max value without plus', async () => {
      el = createElement({}, '99')
      el.max = 99
      await el.updateComplete
      const content = el.shadowRoot!.querySelector('[part="content"]')
      expect(content?.textContent).toBe('99')
    })

    it('works without max set (plain number)', async () => {
      el = createElement({}, '42')
      await el.updateComplete
      const content = el.shadowRoot!.querySelector('[part="content"]')
      expect(content).toBeTruthy()
    })
  })

  // ── Removable ──────────────────────────────────
  describe('removable', () => {
    it('shows remove button when removable', async () => {
      el = createElement({ removable: true }, 'Tag')
      await el.updateComplete
      const removeBtn = el.shadowRoot!.querySelector('[part="remove-button"]')
      expect(removeBtn).toBeTruthy()
    })

    it('does not show remove button by default', async () => {
      el = createElement({}, 'Tag')
      await el.updateComplete
      const removeBtn = el.shadowRoot!.querySelector('[part="remove-button"]')
      expect(removeBtn).toBeNull()
    })

    it('fires sys-dismiss on remove button click', async () => {
      el = createElement({ removable: true }, 'Tag')
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-dismiss', handler)
      const removeBtn = el.shadowRoot!.querySelector('[part="remove-button"]') as HTMLButtonElement
      removeBtn.click()
      expect(handler).toHaveBeenCalledTimes(1)
    })

    it('sys-dismiss event bubbles and is composed', async () => {
      el = createElement({ removable: true }, 'Tag')
      await el.updateComplete
      const handler = vi.fn()
      document.addEventListener('sys-dismiss', handler)
      const removeBtn = el.shadowRoot!.querySelector('[part="remove-button"]') as HTMLButtonElement
      removeBtn.click()
      expect(handler).toHaveBeenCalledTimes(1)
      const event = handler.mock.calls[0][0] as CustomEvent
      expect(event.bubbles).toBe(true)
      expect(event.composed).toBe(true)
      document.removeEventListener('sys-dismiss', handler)
    })

    it('remove button has aria-label', async () => {
      el = createElement({ removable: true }, 'Tag')
      await el.updateComplete
      const removeBtn = el.shadowRoot!.querySelector('[part="remove-button"]')
      expect(removeBtn!.getAttribute('aria-label')).toBe('Remove')
    })
  })

  // ── Accessibility ──────────────────────────────
  describe('accessibility', () => {
    it('dot mode badge has role=status', async () => {
      el = createElement({ dot: true })
      await el.updateComplete
      const badge = el.shadowRoot!.querySelector('[part="base"]')
      expect(badge!.getAttribute('role')).toBe('status')
    })

    it('counter mode badge has role=status', async () => {
      el = createElement({}, '42')
      await el.updateComplete
      const badge = el.shadowRoot!.querySelector('[part="base"]')
      expect(badge!.getAttribute('role')).toBe('status')
    })

    it('respects aria-label attribute', async () => {
      el = createElement({ dot: true, 'aria-label': '3 notifications' })
      await el.updateComplete
      const badge = el.shadowRoot!.querySelector('[part="base"]')
      expect(badge!.getAttribute('aria-label')).toBe('3 notifications')
    })
  })

  // ── Parts ──────────────────────────────────────
  describe('parts', () => {
    it('has part="badge"', async () => {
      el = createElement()
      await el.updateComplete
      const badge = el.shadowRoot!.querySelector('[part="base"]')
      expect(badge).toBeTruthy()
    })

    it('has part="content"', async () => {
      el = createElement({}, 'Text')
      await el.updateComplete
      const content = el.shadowRoot!.querySelector('[part="content"]')
      expect(content).toBeTruthy()
    })

    it('has part="remove-button" when removable', async () => {
      el = createElement({ removable: true }, 'Tag')
      await el.updateComplete
      const removeBtn = el.shadowRoot!.querySelector('[part="remove-button"]')
      expect(removeBtn).toBeTruthy()
    })
  })

  // ── CSS custom properties ──────────────────────
  describe('css custom properties', () => {
    it('styles include display: inline-flex on :host', () => {
      const sheet = SysBadge.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('display: inline-flex')
    })
  })

  // ── Pulse animation ────────────────────────────
  describe('pulse', () => {
    it('reflects pulse attribute', async () => {
      el = createElement({ pulse: true })
      await el.updateComplete
      expect(el.pulse).toBe(true)
      expect(el.hasAttribute('pulse')).toBe(true)
    })

    it('pulse defaults to false', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.pulse).toBe(false)
      expect(el.hasAttribute('pulse')).toBe(false)
    })

    it('styles include pulse keyframes', () => {
      const sheet = SysBadge.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('badge-pulse')
      expect(cssText).toContain('scale(1.15)')
    })
  })

  // ── Positioned mode ────────────────────────────
  describe('positioned mode', () => {
    it('reflects position attribute', async () => {
      el = createElement({ position: 'top-right' })
      await el.updateComplete
      expect(el.position).toBe('top-right')
      expect(el.getAttribute('position')).toBe('top-right')
    })

    it('position defaults to undefined', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.position).toBeUndefined()
      expect(el.hasAttribute('position')).toBe(false)
    })

    it('styles include position absolute for positioned badges', () => {
      const sheet = SysBadge.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('position: absolute')
    })

    it('supports all four position values', async () => {
      const positions = ['top-right', 'top-left', 'bottom-right', 'bottom-left'] as const
      for (const pos of positions) {
        el = createElement({ position: pos })
        await el.updateComplete
        expect(el.position).toBe(pos)
        cleanup(el)
      }
    })
  })

  // ── Count animation ────────────────────────────
  describe('count animation', () => {
    it('styles include count animation keyframes', () => {
      const sheet = SysBadge.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('badge-count-tick')
      expect(cssText).toContain('translateY')
    })

    it('triggers count animation class on text change', async () => {
      el = createElement({}, '5')
      el.max = 99
      await el.updateComplete
      // Trigger a text content change
      el.textContent = '10'
      // Wait for MutationObserver + requestUpdate + render cycle
      await new Promise((r) => setTimeout(r, 0))
      await el.updateComplete
      const content = el.shadowRoot!.querySelector('[part="content"]')
      expect(content?.classList.contains('count-animate')).toBe(true)
    })
  })

  // ── Entrance animation ─────────────────────────
  describe('entrance animation', () => {
    it('styles include entrance animation keyframes', () => {
      const sheet = SysBadge.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('badge-entrance')
    })
  })

  // ── Reduced motion ─────────────────────────────
  describe('reduced motion', () => {
    it('styles include prefers-reduced-motion rules', () => {
      const sheet = SysBadge.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('prefers-reduced-motion')
    })
  })

  // ── Accessibility ─────────────────────────────────
  describe('accessibility', () => {
    it('passes axe-core checks', async () => {
      el = createElement({ variant: 'primary' })
      el.textContent = '5'
      await el.updateComplete
      await checkAccessibility(el)
    })
  })
})
