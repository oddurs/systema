import { describe, it, expect, afterEach } from 'vitest'
import { checkAccessibility } from '../test-utils/axe-helper.js'
import { SysSeparator } from './separator.js'

function createElement(
  attrs: Record<string, string | boolean> = {},
): SysSeparator {
  const el = document.createElement('sys-separator') as SysSeparator
  for (const [key, value] of Object.entries(attrs)) {
    if (typeof value === 'boolean') {
      if (value) el.setAttribute(key, '')
    } else {
      el.setAttribute(key, value)
    }
  }
  document.body.appendChild(el)
  return el
}

function cleanup(el: HTMLElement) {
  el.remove()
}

describe('sys-separator', () => {
  let el: SysSeparator

  afterEach(() => {
    if (el) cleanup(el)
  })

  // -- Rendering --
  describe('rendering', () => {
    it('renders with default properties', async () => {
      el = createElement()
      await el.updateComplete
      const inner = el.shadowRoot!.querySelector('[part="base"]')
      expect(inner).toBeTruthy()
    })

    it('defaults to horizontal orientation', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.orientation).toBe('horizontal')
      expect(el.getAttribute('orientation')).toBe('horizontal')
    })

    it('renders with vertical orientation', async () => {
      el = createElement({ orientation: 'vertical' })
      await el.updateComplete
      expect(el.orientation).toBe('vertical')
      expect(el.getAttribute('orientation')).toBe('vertical')
    })

    it('does not render label when not set', async () => {
      el = createElement()
      await el.updateComplete
      const label = el.shadowRoot!.querySelector('[part="label"]')
      expect(label).toBeNull()
    })

    it('renders label when set', async () => {
      el = createElement({ label: 'OR' })
      await el.updateComplete
      const label = el.shadowRoot!.querySelector('[part="label"]')
      expect(label).toBeTruthy()
      expect(label!.textContent).toBe('OR')
    })
  })

  // -- ARIA --
  describe('aria', () => {
    it('has role=separator by default', async () => {
      el = createElement()
      await el.updateComplete
      const inner = el.shadowRoot!.querySelector('[part="base"]')
      expect(inner!.getAttribute('role')).toBe('separator')
    })

    it('has aria-orientation=horizontal by default', async () => {
      el = createElement()
      await el.updateComplete
      const inner = el.shadowRoot!.querySelector('[part="base"]')
      expect(inner!.getAttribute('aria-orientation')).toBe('horizontal')
    })

    it('has aria-orientation=vertical when vertical', async () => {
      el = createElement({ orientation: 'vertical' })
      await el.updateComplete
      const inner = el.shadowRoot!.querySelector('[part="base"]')
      expect(inner!.getAttribute('aria-orientation')).toBe('vertical')
    })

    it('has role=none when decorative', async () => {
      el = createElement({ decorative: true })
      await el.updateComplete
      const inner = el.shadowRoot!.querySelector('[part="base"]')
      expect(inner!.getAttribute('role')).toBe('none')
    })

    it('does not have aria-orientation when decorative', async () => {
      el = createElement({ decorative: true })
      await el.updateComplete
      const inner = el.shadowRoot!.querySelector('[part="base"]')
      expect(inner!.hasAttribute('aria-orientation')).toBe(false)
    })
  })

  // -- Attributes --
  describe('attributes', () => {
    it('reflects orientation to attribute', async () => {
      el = createElement()
      await el.updateComplete
      el.orientation = 'vertical'
      await el.updateComplete
      expect(el.getAttribute('orientation')).toBe('vertical')
    })

    it('reflects decorative to attribute', async () => {
      el = createElement()
      await el.updateComplete
      el.decorative = true
      await el.updateComplete
      expect(el.hasAttribute('decorative')).toBe(true)
    })

    it('removes decorative attribute when set to false', async () => {
      el = createElement({ decorative: true })
      await el.updateComplete
      el.decorative = false
      await el.updateComplete
      expect(el.hasAttribute('decorative')).toBe(false)
    })
  })

  // -- Parts --
  describe('parts', () => {
    it('has part="separator"', async () => {
      el = createElement()
      await el.updateComplete
      const inner = el.shadowRoot!.querySelector('[part="base"]')
      expect(inner).toBeTruthy()
    })

    it('has part="label" when label is set', async () => {
      el = createElement({ label: 'Section' })
      await el.updateComplete
      const label = el.shadowRoot!.querySelector('[part="label"]')
      expect(label).toBeTruthy()
    })

    it('does not have part="label" when no label', async () => {
      el = createElement()
      await el.updateComplete
      const label = el.shadowRoot!.querySelector('[part="label"]')
      expect(label).toBeNull()
    })
  })

  // -- Label --
  describe('label', () => {
    it('displays label text', async () => {
      el = createElement({ label: 'OR' })
      await el.updateComplete
      const label = el.shadowRoot!.querySelector('[part="label"]')
      expect(label!.textContent).toBe('OR')
    })

    it('updates label when property changes', async () => {
      el = createElement({ label: 'OR' })
      await el.updateComplete
      el.label = 'AND'
      await el.updateComplete
      const label = el.shadowRoot!.querySelector('[part="label"]')
      expect(label!.textContent).toBe('AND')
    })

    it('removes label when cleared', async () => {
      el = createElement({ label: 'OR' })
      await el.updateComplete
      el.label = undefined
      await el.updateComplete
      const label = el.shadowRoot!.querySelector('[part="label"]')
      expect(label).toBeNull()
    })
  })

  // -- CSS --
  describe('css', () => {
    it('styles include display: block on :host', () => {
      const sheet = SysSeparator.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('display: block')
    })

    it('styles include separator color custom property', () => {
      const sheet = SysSeparator.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('--sys-separator-color')
    })
  })

  // ── Accessibility ─────────────────────────────────
  describe('accessibility', () => {
    it('passes axe-core checks', async () => {
      el = createElement({ orientation: 'horizontal' })
      await el.updateComplete
      await checkAccessibility(el)
    })
  })
})
