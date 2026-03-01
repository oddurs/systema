import { describe, it, expect, afterEach } from 'vitest'
import { checkAccessibility } from '../test-utils/axe-helper.js'
import { SysProgress } from './progress.js'

function createElement(
  attrs: Record<string, string | boolean> = {},
): SysProgress {
  const el = document.createElement('sys-progress') as SysProgress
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

describe('sys-progress', () => {
  let el: SysProgress

  afterEach(() => {
    if (el) cleanup(el)
  })

  // -- Rendering ------------------------------------------
  describe('rendering', () => {
    it('renders with default properties', async () => {
      el = createElement()
      await el.updateComplete
      const progress = el.shadowRoot!.querySelector('[part="base"]')
      expect(progress).toBeTruthy()
    })

    it('renders linear variant by default', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.variant).toBe('linear')
      const track = el.shadowRoot!.querySelector('[part="track"]')
      expect(track).toBeTruthy()
      expect(track!.tagName).not.toBe('svg')
    })

    it('renders circular variant', async () => {
      el = createElement({ variant: 'circular' })
      await el.updateComplete
      expect(el.variant).toBe('circular')
      const svgEl = el.shadowRoot!.querySelector('svg')
      expect(svgEl).toBeTruthy()
    })
  })

  // -- Determinate ----------------------------------------
  describe('determinate', () => {
    it('renders fill with correct width for value=50', async () => {
      el = createElement({ value: '50' })
      await el.updateComplete
      const fill = el.shadowRoot!.querySelector('[part="fill"]') as HTMLElement
      expect(fill.style.inlineSize).toBe('50%')
    })

    it('renders fill with 0% for value=0', async () => {
      el = createElement({ value: '0' })
      await el.updateComplete
      const fill = el.shadowRoot!.querySelector('[part="fill"]') as HTMLElement
      expect(fill.style.inlineSize).toBe('0%')
    })

    it('renders fill with 100% for value=100', async () => {
      el = createElement({ value: '100' })
      await el.updateComplete
      const fill = el.shadowRoot!.querySelector('[part="fill"]') as HTMLElement
      expect(fill.style.inlineSize).toBe('100%')
    })

    it('clamps value to min/max range', async () => {
      el = createElement({ value: '200', max: '100' })
      await el.updateComplete
      const fill = el.shadowRoot!.querySelector('[part="fill"]') as HTMLElement
      expect(fill.style.inlineSize).toBe('100%')
    })

    it('clamps value below min', async () => {
      el = createElement({ value: '-10', min: '0' })
      await el.updateComplete
      const fill = el.shadowRoot!.querySelector('[part="fill"]') as HTMLElement
      expect(fill.style.inlineSize).toBe('0%')
    })

    it('supports custom min/max range', async () => {
      el = createElement({ value: '50', min: '0', max: '200' })
      await el.updateComplete
      const fill = el.shadowRoot!.querySelector('[part="fill"]') as HTMLElement
      expect(fill.style.inlineSize).toBe('25%')
    })

    it('renders correct circular arc for determinate value', async () => {
      el = createElement({ variant: 'circular', value: '50' })
      await el.updateComplete
      const fillCircle = el.shadowRoot!.querySelector('.fill-circle')
      expect(fillCircle).toBeTruthy()
      const dashoffset = fillCircle!.getAttribute('stroke-dashoffset')
      expect(Number(dashoffset)).toBeGreaterThan(0)
    })

    it('uses 300ms transition for smooth value changes', () => {
      const sheet = SysProgress.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('300ms')
    })
  })

  // -- Indeterminate --------------------------------------
  describe('indeterminate', () => {
    it('is indeterminate when no value is set', async () => {
      el = createElement()
      await el.updateComplete
      const progress = el.shadowRoot!.querySelector('[part="base"]')
      expect(progress!.classList.contains('indeterminate')).toBe(true)
    })

    it('is determinate when value is set', async () => {
      el = createElement({ value: '50' })
      await el.updateComplete
      const progress = el.shadowRoot!.querySelector('[part="base"]')
      expect(progress!.classList.contains('indeterminate')).toBe(false)
    })

    it('circular indeterminate has spin animation class', async () => {
      el = createElement({ variant: 'circular' })
      await el.updateComplete
      const progress = el.shadowRoot!.querySelector('[part="base"]')
      expect(progress!.classList.contains('indeterminate')).toBe(true)
      expect(progress!.classList.contains('circular')).toBe(true)
    })

    it('renders two fill bars for indeterminate linear', async () => {
      el = createElement()
      await el.updateComplete
      const fills = el.shadowRoot!.querySelectorAll('[part="fill"]')
      expect(fills.length).toBe(2)
    })

    it('second fill bar has fill-secondary class', async () => {
      el = createElement()
      await el.updateComplete
      const secondary = el.shadowRoot!.querySelector('.fill-secondary')
      expect(secondary).toBeTruthy()
    })

    it('CSS includes two-bar animation keyframes', () => {
      const sheet = SysProgress.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('sys-progress-indeterminate-primary')
      expect(cssText).toContain('sys-progress-indeterminate-secondary')
    })
  })

  // -- Label ----------------------------------------------
  describe('label', () => {
    it('does not show label by default', async () => {
      el = createElement({ value: '50' })
      await el.updateComplete
      const label = el.shadowRoot!.querySelector('[part="label"]')
      expect(label).toBeNull()
    })

    it('shows percentage label when showLabel is true', async () => {
      el = createElement({ value: '50', 'show-label': true })
      await el.updateComplete
      const label = el.shadowRoot!.querySelector('[part="label"]')
      expect(label).toBeTruthy()
      expect(label!.textContent).toBe('50%')
    })

    it('shows custom label text', async () => {
      el = createElement({ value: '50', 'show-label': true, label: 'Loading...' })
      await el.updateComplete
      const label = el.shadowRoot!.querySelector('[part="label"]')
      expect(label).toBeTruthy()
      expect(label!.textContent).toBe('Loading...')
    })

    it('rounds percentage in label', async () => {
      el = createElement({ value: '33', 'show-label': true })
      await el.updateComplete
      const label = el.shadowRoot!.querySelector('[part="label"]')
      expect(label!.textContent).toBe('33%')
    })

    it('label has fade-in transition CSS', () => {
      const sheet = SysProgress.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('opacity')
    })
  })

  // -- Label position -------------------------------------
  describe('label position', () => {
    it('defaults to bottom label position', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.labelPosition).toBe('bottom')
    })

    it('supports side label position', async () => {
      el = createElement({ 'label-position': 'side', 'show-label': true, value: '50' })
      await el.updateComplete
      expect(el.labelPosition).toBe('side')
      expect(el.getAttribute('label-position')).toBe('side')
    })

    it('adds label-side class when label-position is side', async () => {
      el = createElement({ 'label-position': 'side', value: '50' })
      await el.updateComplete
      const base = el.shadowRoot!.querySelector('[part="base"]')!
      expect(base.classList.contains('label-side')).toBe(true)
    })

    it('CSS includes label-side flex-direction row', () => {
      const sheet = SysProgress.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('label-side')
      expect(cssText).toContain('flex-direction')
    })
  })

  // -- Sizes ----------------------------------------------
  describe('sizes', () => {
    it('defaults to size=md', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.size).toBe('md')
    })

    it('accepts size=sm', async () => {
      el = createElement({ size: 'sm' })
      await el.updateComplete
      expect(el.size).toBe('sm')
      expect(el.getAttribute('size')).toBe('sm')
    })

    it('accepts size=lg', async () => {
      el = createElement({ size: 'lg' })
      await el.updateComplete
      expect(el.size).toBe('lg')
      expect(el.getAttribute('size')).toBe('lg')
    })
  })

  // -- ARIA -----------------------------------------------
  describe('accessibility', () => {
    it('has role=progressbar', async () => {
      el = createElement({ value: '50' })
      await el.updateComplete
      const progress = el.shadowRoot!.querySelector('[role="progressbar"]')
      expect(progress).toBeTruthy()
    })

    it('sets aria-valuenow for determinate', async () => {
      el = createElement({ value: '75' })
      await el.updateComplete
      const progress = el.shadowRoot!.querySelector('[role="progressbar"]')
      expect(progress!.getAttribute('aria-valuenow')).toBe('75')
    })

    it('sets aria-valuemin for determinate', async () => {
      el = createElement({ value: '50' })
      await el.updateComplete
      const progress = el.shadowRoot!.querySelector('[role="progressbar"]')
      expect(progress!.getAttribute('aria-valuemin')).toBe('0')
    })

    it('sets aria-valuemax for determinate', async () => {
      el = createElement({ value: '50' })
      await el.updateComplete
      const progress = el.shadowRoot!.querySelector('[role="progressbar"]')
      expect(progress!.getAttribute('aria-valuemax')).toBe('100')
    })

    it('sets aria-valuetext for determinate', async () => {
      el = createElement({ value: '50', 'show-label': true })
      await el.updateComplete
      const progress = el.shadowRoot!.querySelector('[role="progressbar"]')
      expect(progress!.getAttribute('aria-valuetext')).toBe('50%')
    })

    it('does not set aria-valuenow for indeterminate', async () => {
      el = createElement()
      await el.updateComplete
      const progress = el.shadowRoot!.querySelector('[role="progressbar"]')
      expect(progress!.hasAttribute('aria-valuenow')).toBe(false)
    })

    it('does not set aria-valuemin for indeterminate', async () => {
      el = createElement()
      await el.updateComplete
      const progress = el.shadowRoot!.querySelector('[role="progressbar"]')
      expect(progress!.hasAttribute('aria-valuemin')).toBe(false)
    })

    it('does not set aria-valuemax for indeterminate', async () => {
      el = createElement()
      await el.updateComplete
      const progress = el.shadowRoot!.querySelector('[role="progressbar"]')
      expect(progress!.hasAttribute('aria-valuemax')).toBe(false)
    })
  })

  // -- Parts ----------------------------------------------
  describe('parts', () => {
    it('has part="base"', async () => {
      el = createElement({ value: '50' })
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="base"]')).toBeTruthy()
    })

    it('has part="track"', async () => {
      el = createElement({ value: '50' })
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="track"]')).toBeTruthy()
    })

    it('has part="fill"', async () => {
      el = createElement({ value: '50' })
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="fill"]')).toBeTruthy()
    })

    it('has part="label" when showLabel is true', async () => {
      el = createElement({ value: '50', 'show-label': true })
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="label"]')).toBeTruthy()
    })
  })

  // -- CSS custom properties ------------------------------
  describe('css custom properties', () => {
    it('styles include display: block on :host', () => {
      const sheet = SysProgress.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('display: block')
    })

    it('styles include --sys-progress-border-radius', () => {
      const sheet = SysProgress.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('--sys-progress-border-radius')
    })

    it('styles include --sys-progress-height', () => {
      const sheet = SysProgress.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('--sys-progress-height')
    })

    it('styles include --sys-progress-track-color', () => {
      const sheet = SysProgress.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('--sys-progress-track-color')
    })

    it('styles include --sys-progress-fill-color', () => {
      const sheet = SysProgress.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('--sys-progress-fill-color')
    })
  })

  // -- Edge cases -----------------------------------------
  describe('edge cases', () => {
    it('handles max equal to min gracefully', async () => {
      el = createElement({ value: '50', min: '50', max: '50' })
      await el.updateComplete
      const fill = el.shadowRoot!.querySelector('[part="fill"]') as HTMLElement
      expect(fill.style.inlineSize).toBe('0%')
    })

    it('reflects variant to attribute', async () => {
      el = createElement()
      await el.updateComplete
      el.variant = 'circular'
      await el.updateComplete
      expect(el.getAttribute('variant')).toBe('circular')
    })
  })

  // ── Accessibility ─────────────────────────────────
  describe('accessibility', () => {
    it('passes axe-core checks with value', async () => {
      el = createElement({ value: '50', label: 'Loading' })
      await el.updateComplete
      await checkAccessibility(el, { disableRules: ['aria-progressbar-name'] })
    })

    it('passes axe-core checks in indeterminate state', async () => {
      el = createElement({ indeterminate: true, label: 'Loading' })
      await el.updateComplete
      await checkAccessibility(el, { disableRules: ['aria-progressbar-name'] })
    })
  })
})
