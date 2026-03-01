import { describe, it, expect, afterEach } from 'vitest'
import { checkAccessibility } from '../test-utils/axe-helper.js'
import { SysSkeleton } from './skeleton.js'

function createElement(
  attrs: Record<string, string | boolean | number> = {},
): SysSkeleton {
  const el = document.createElement('sys-skeleton') as SysSkeleton
  for (const [key, value] of Object.entries(attrs)) {
    if (typeof value === 'boolean') {
      if (value) el.setAttribute(key, '')
    } else {
      el.setAttribute(key, String(value))
    }
  }
  document.body.appendChild(el)
  return el
}

function cleanup(el: HTMLElement) {
  el.remove()
}

describe('sys-skeleton', () => {
  let el: SysSkeleton

  afterEach(() => {
    if (el) cleanup(el)
  })

  // ── Rendering ─────────────────────────────────────
  describe('rendering', () => {
    it('renders with default properties', async () => {
      el = createElement()
      await el.updateComplete
      const inner = el.shadowRoot!.querySelector('[part="base"]')
      expect(inner).toBeTruthy()
    })

    it('defaults to text shape', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.shape).toBe('text')
      expect(el.getAttribute('shape')).toBe('text')
    })

    it('defaults to pulse animation', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.animation).toBe('pulse')
      expect(el.getAttribute('animation')).toBe('pulse')
    })
  })

  // ── Shapes ──────────────────────────────────────
  describe('shapes', () => {
    it('renders text shape', async () => {
      el = createElement({ shape: 'text' })
      await el.updateComplete
      expect(el.shape).toBe('text')
      const inner = el.shadowRoot!.querySelector('[part="base"]')
      expect(inner).toBeTruthy()
    })

    it('renders circle shape', async () => {
      el = createElement({ shape: 'circle' })
      await el.updateComplete
      expect(el.shape).toBe('circle')
      expect(el.getAttribute('shape')).toBe('circle')
    })

    it('renders rectangle shape', async () => {
      el = createElement({ shape: 'rectangle' })
      await el.updateComplete
      expect(el.shape).toBe('rectangle')
      expect(el.getAttribute('shape')).toBe('rectangle')
    })
  })

  // ── Animation ───────────────────────────────────
  describe('animation', () => {
    it('supports pulse animation', async () => {
      el = createElement({ animation: 'pulse' })
      await el.updateComplete
      expect(el.animation).toBe('pulse')
    })

    it('supports sheen animation', async () => {
      el = createElement({ animation: 'sheen' })
      await el.updateComplete
      expect(el.animation).toBe('sheen')
      expect(el.getAttribute('animation')).toBe('sheen')
    })

    it('supports no animation', async () => {
      el = createElement({ animation: 'none' })
      await el.updateComplete
      expect(el.animation).toBe('none')
      expect(el.getAttribute('animation')).toBe('none')
    })

    it('CSS includes pulse keyframes', () => {
      const sheet = SysSkeleton.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('sys-skeleton-pulse')
    })

    it('CSS includes sheen keyframes', () => {
      const sheet = SysSkeleton.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('sys-skeleton-sheen')
    })

    it('pulse animation uses 2s duration', () => {
      const sheet = SysSkeleton.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('2s')
    })

    it('sheen animation uses 1.5s duration', () => {
      const sheet = SysSkeleton.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('1.5s')
    })

    it('sheen gradient uses 30deg angle', () => {
      const sheet = SysSkeleton.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('30deg')
    })

    it('pulse oscillates opacity between 0.4 and 1', () => {
      const sheet = SysSkeleton.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('opacity: 0.4')
      expect(cssText).toContain('opacity: 1')
    })

    it('CSS includes reduced motion media query', () => {
      const sheet = SysSkeleton.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('prefers-reduced-motion')
    })
  })

  // ── Custom dimensions ───────────────────────────
  describe('custom dimensions', () => {
    it('applies custom width', async () => {
      el = createElement()
      el.width = '200px'
      await el.updateComplete
      expect(el.style.getPropertyValue('--sys-skeleton-width')).toBe('200px')
    })

    it('applies custom height', async () => {
      el = createElement()
      el.height = '40px'
      await el.updateComplete
      expect(el.style.getPropertyValue('--sys-skeleton-height')).toBe('40px')
    })

    it('removes custom width when cleared', async () => {
      el = createElement()
      el.width = '200px'
      await el.updateComplete
      el.width = undefined
      await el.updateComplete
      expect(el.style.getPropertyValue('--sys-skeleton-width')).toBe('')
    })

    it('removes custom height when cleared', async () => {
      el = createElement()
      el.height = '40px'
      await el.updateComplete
      el.height = undefined
      await el.updateComplete
      expect(el.style.getPropertyValue('--sys-skeleton-height')).toBe('')
    })
  })

  // ── Custom clip-path ──────────────────────────────
  describe('custom clip-path', () => {
    it('applies custom clip-path', async () => {
      el = createElement()
      el.clipPath = 'circle(50%)'
      await el.updateComplete
      expect(el.style.getPropertyValue('--sys-skeleton-clip-path')).toBe('circle(50%)')
    })

    it('removes clip-path when cleared', async () => {
      el = createElement()
      el.clipPath = 'circle(50%)'
      await el.updateComplete
      el.clipPath = undefined
      await el.updateComplete
      expect(el.style.getPropertyValue('--sys-skeleton-clip-path')).toBe('')
    })

    it('CSS includes clip-path property on base', () => {
      const sheet = SysSkeleton.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('clip-path')
    })
  })

  // ── Text lines ──────────────────────────────────
  describe('text lines', () => {
    it('renders single skeleton for lines=1', async () => {
      el = createElement()
      await el.updateComplete
      const lines = el.shadowRoot!.querySelectorAll('.skeleton-line')
      expect(lines.length).toBe(0) // single mode, no .skeleton-line elements
      const skeleton = el.shadowRoot!.querySelector('[part="base"]')
      expect(skeleton).toBeTruthy()
      expect(skeleton!.classList.contains('skeleton-lines')).toBe(false)
    })

    it('renders multiple lines when lines > 1', async () => {
      el = createElement({ lines: '3' })
      await el.updateComplete
      const lines = el.shadowRoot!.querySelectorAll('.skeleton-line')
      expect(lines.length).toBe(3)
    })

    it('wraps multiple lines in skeleton-lines container', async () => {
      el = createElement({ lines: '2' })
      await el.updateComplete
      const container = el.shadowRoot!.querySelector('.skeleton-lines')
      expect(container).toBeTruthy()
      expect(container!.getAttribute('part')).toBe('base')
    })

    it('CSS applies varying widths (100%, 90%, 70%) pattern', () => {
      const sheet = SysSkeleton.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('90%')
      expect(cssText).toContain('70%')
    })

    it('last line is shorter (70%)', () => {
      const sheet = SysSkeleton.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain(':last-child')
      expect(cssText).toContain('70%')
    })
  })

  // ── Accessibility ───────────────────────────────
  describe('accessibility', () => {
    it('sets aria-busy=true', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.getAttribute('aria-busy')).toBe('true')
    })

    it('sets role=status', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.getAttribute('role')).toBe('status')
    })

    it('sets default aria-label to Loading', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.getAttribute('aria-label')).toBe('Loading')
    })

    it('supports custom label', async () => {
      el = createElement({ label: 'Loading profile' })
      await el.updateComplete
      expect(el.getAttribute('aria-label')).toBe('Loading profile')
    })

    it('updates aria-label when label property changes', async () => {
      el = createElement()
      await el.updateComplete
      el.label = 'Loading content'
      await el.updateComplete
      expect(el.getAttribute('aria-label')).toBe('Loading content')
    })
  })

  // ── Parts ───────────────────────────────────────
  describe('parts', () => {
    it('has part="base"', async () => {
      el = createElement()
      await el.updateComplete
      const part = el.shadowRoot!.querySelector('[part="base"]')
      expect(part).toBeTruthy()
    })

    it('has part="base" in multi-line mode', async () => {
      el = createElement({ lines: '3' })
      await el.updateComplete
      const part = el.shadowRoot!.querySelector('[part="base"]')
      expect(part).toBeTruthy()
    })
  })

  // ── CSS custom properties ───────────────────────
  describe('css custom properties', () => {
    it('styles include display: block on :host', () => {
      const sheet = SysSkeleton.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('display: block')
    })

    it('styles include --sys-skeleton-border-radius', () => {
      const sheet = SysSkeleton.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('--sys-skeleton-border-radius')
    })

    it('styles include --sys-skeleton-color', () => {
      const sheet = SysSkeleton.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('--sys-skeleton-color')
    })

    it('styles include --sys-skeleton-sheen-color', () => {
      const sheet = SysSkeleton.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('--sys-skeleton-sheen-color')
    })
  })

  // ── Accessibility ─────────────────────────────────
  describe('accessibility', () => {
    it('passes axe-core checks', async () => {
      el = createElement()
      await el.updateComplete
      await checkAccessibility(el)
    })
  })
})
