import { describe, it, expect, afterEach } from 'vitest'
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
      const inner = el.shadowRoot!.querySelector('[part="skeleton"]')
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
      const inner = el.shadowRoot!.querySelector('[part="skeleton"]')
      expect(inner).toBeTruthy()
    })

    it('renders circular shape', async () => {
      el = createElement({ shape: 'circular' })
      await el.updateComplete
      expect(el.shape).toBe('circular')
      expect(el.getAttribute('shape')).toBe('circular')
    })

    it('renders rectangular shape', async () => {
      el = createElement({ shape: 'rectangular' })
      await el.updateComplete
      expect(el.shape).toBe('rectangular')
      expect(el.getAttribute('shape')).toBe('rectangular')
    })
  })

  // ── Animation ───────────────────────────────────
  describe('animation', () => {
    it('supports pulse animation', async () => {
      el = createElement({ animation: 'pulse' })
      await el.updateComplete
      expect(el.animation).toBe('pulse')
    })

    it('supports wave animation', async () => {
      el = createElement({ animation: 'wave' })
      await el.updateComplete
      expect(el.animation).toBe('wave')
      expect(el.getAttribute('animation')).toBe('wave')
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

    it('CSS includes wave keyframes', () => {
      const sheet = SysSkeleton.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('sys-skeleton-wave')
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

  // ── Text lines ──────────────────────────────────
  describe('text lines', () => {
    it('renders single skeleton for lines=1', async () => {
      el = createElement()
      await el.updateComplete
      const lines = el.shadowRoot!.querySelectorAll('.skeleton-line')
      expect(lines.length).toBe(0) // single mode, no .skeleton-line elements
      const skeleton = el.shadowRoot!.querySelector('[part="skeleton"]')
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
      expect(container!.getAttribute('part')).toBe('skeleton')
    })

    it('CSS makes last line shorter (80%)', () => {
      const sheet = SysSkeleton.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('80%')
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
    it('has part="skeleton"', async () => {
      el = createElement()
      await el.updateComplete
      const part = el.shadowRoot!.querySelector('[part="skeleton"]')
      expect(part).toBeTruthy()
    })

    it('has part="skeleton" in multi-line mode', async () => {
      el = createElement({ lines: '3' })
      await el.updateComplete
      const part = el.shadowRoot!.querySelector('[part="skeleton"]')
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
  })
})
