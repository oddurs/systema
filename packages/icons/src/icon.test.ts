import { describe, it, expect, vi, beforeAll, afterEach } from 'vitest'
import { svg } from 'lit'
import { registerIcons, getIcon, hasIcon } from './registry.js'
import { check, x as xIcon, search } from './icons/action.js'
import { chevronDown, arrowLeft } from './icons/navigation.js'
import { info, circleCheck } from './icons/status.js'
import { registerAllIcons } from './icons/all.js'
import './icon.js'
import type { SysIcon } from './icon.js'

// Register test icons before all tests — using Lucide-wrapped icons
beforeAll(() => {
  registerIcons({
    'test-check': () =>
      svg`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5" /></svg>`,
    'test-x': () =>
      svg`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>`,
    'test-star': () =>
      svg`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" /></svg>`,
  })
})

function createElement(attrs: Record<string, string> = {}): SysIcon {
  const el = document.createElement('sys-icon') as SysIcon
  for (const [key, value] of Object.entries(attrs)) {
    el.setAttribute(key, value)
  }
  document.body.appendChild(el)
  return el
}

afterEach(() => {
  document.body.querySelectorAll('sys-icon').forEach((el) => el.remove())
})

// ── Registry tests ──

describe('Icon Registry', () => {
  it('registers and retrieves icons', () => {
    expect(hasIcon('test-check')).toBe(true)
    expect(getIcon('test-check')).toBeTypeOf('function')
  })

  it('returns undefined for unregistered icons', () => {
    expect(getIcon('non-existent')).toBeUndefined()
  })

  it('hasIcon returns false for unregistered icons', () => {
    expect(hasIcon('non-existent')).toBe(false)
  })

  it('registerIcons can batch register multiple icons', () => {
    registerIcons({
      'batch-a': () => svg`<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/></svg>`,
      'batch-b': () => svg`<svg viewBox="0 0 24 24"><rect width="24" height="24"/></svg>`,
    })
    expect(hasIcon('batch-a')).toBe(true)
    expect(hasIcon('batch-b')).toBe(true)
  })

  it('overwrites existing icons on re-register', () => {
    const original = getIcon('test-check')
    registerIcons({
      'test-check': () => svg`<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/></svg>`,
    })
    expect(getIcon('test-check')).not.toBe(original)
    // Re-register the original for other tests
    registerIcons({
      'test-check': original!,
    })
  })
})

// ── Lucide icon module tests ──

describe('Lucide-wrapped icons', () => {
  it('icon factory functions return SVGTemplateResult', () => {
    const result = check()
    expect(result).toBeTruthy()
    // Lit SVGTemplateResult has strings and values properties
    expect(result).toHaveProperty('strings')
    expect(result).toHaveProperty('values')
  })

  it('icon functions are importable from category modules', () => {
    expect(typeof check).toBe('function')
    expect(typeof xIcon).toBe('function')
    expect(typeof search).toBe('function')
    expect(typeof chevronDown).toBe('function')
    expect(typeof arrowLeft).toBe('function')
    expect(typeof info).toBe('function')
    expect(typeof circleCheck).toBe('function')
  })

  it('registerAllIcons registers icons in the registry', () => {
    registerAllIcons()
    // Check a sample from each category
    expect(hasIcon('check')).toBe(true)
    expect(hasIcon('chevron-down')).toBe(true)
    expect(hasIcon('info')).toBe(true)
    expect(hasIcon('image')).toBe(true)
    expect(hasIcon('settings')).toBe(true)
    expect(hasIcon('user')).toBe(true)
  })
})

// ── Component rendering tests ──

describe('SysIcon', () => {
  it('renders as a custom element', async () => {
    const el = createElement({ name: 'test-check' })
    await el.updateComplete
    expect(el.tagName.toLowerCase()).toBe('sys-icon')
    expect(el.shadowRoot).toBeTruthy()
  })

  it('renders an icon by name from the registry', async () => {
    const el = createElement({ name: 'test-check' })
    await el.updateComplete
    const svg = el.shadowRoot?.querySelector('svg')
    expect(svg).toBeTruthy()
    expect(svg?.getAttribute('viewBox')).toBe('0 0 24 24')
  })

  it('rendered SVG has Lucide stroke attributes', async () => {
    const el = createElement({ name: 'test-check' })
    await el.updateComplete
    const svg = el.shadowRoot?.querySelector('svg')
    expect(svg).toBeTruthy()
    expect(svg?.getAttribute('fill')).toBe('none')
    expect(svg?.getAttribute('stroke')).toBe('currentColor')
    expect(svg?.getAttribute('stroke-width')).toBe('2')
    expect(svg?.getAttribute('stroke-linecap')).toBe('round')
    expect(svg?.getAttribute('stroke-linejoin')).toBe('round')
  })

  it('rendered SVG uses path elements (Lucide style)', async () => {
    const el = createElement({ name: 'test-check' })
    await el.updateComplete
    const path = el.shadowRoot?.querySelector('svg path')
    expect(path).toBeTruthy()
  })

  it('renders nothing when name is not in registry', async () => {
    const el = createElement({ name: 'missing-icon' })
    await el.updateComplete
    const svg = el.shadowRoot?.querySelector('svg')
    expect(svg).toBeNull()
  })

  it('renders nothing when no name or src is provided', async () => {
    const el = createElement()
    await el.updateComplete
    const svg = el.shadowRoot?.querySelector('svg')
    expect(svg).toBeNull()
  })

  it('has a span with part="icon"', async () => {
    const el = createElement({ name: 'test-check' })
    await el.updateComplete
    const span = el.shadowRoot?.querySelector('span[part="icon"]')
    expect(span).toBeTruthy()
  })

  it('updates when name changes', async () => {
    const el = createElement({ name: 'test-check' })
    await el.updateComplete
    let path = el.shadowRoot?.querySelector('svg path')
    expect(path).toBeTruthy()

    el.name = 'test-x'
    await el.updateComplete
    const paths = el.shadowRoot?.querySelectorAll('svg path')
    expect(paths?.length).toBe(2) // Lucide X has two path elements
  })
})

// ── Size tests ──

describe('SysIcon sizes', () => {
  it('defaults to size="md"', async () => {
    const el = createElement({ name: 'test-check' })
    await el.updateComplete
    expect(el.size).toBe('md')
    expect(el.getAttribute('size')).toBe('md')
  })

  it('reflects size="xs" to attribute', async () => {
    const el = createElement({ name: 'test-check', size: 'xs' })
    await el.updateComplete
    expect(el.getAttribute('size')).toBe('xs')
  })

  it('reflects size="sm" to attribute', async () => {
    const el = createElement({ name: 'test-check', size: 'sm' })
    await el.updateComplete
    expect(el.getAttribute('size')).toBe('sm')
  })

  it('reflects size="lg" to attribute', async () => {
    const el = createElement({ name: 'test-check', size: 'lg' })
    await el.updateComplete
    expect(el.getAttribute('size')).toBe('lg')
  })

  it('reflects size="xl" to attribute', async () => {
    const el = createElement({ name: 'test-check', size: 'xl' })
    await el.updateComplete
    expect(el.getAttribute('size')).toBe('xl')
  })
})

// ── Accessibility tests ──

describe('SysIcon accessibility', () => {
  it('sets role="img" and aria-label when label is provided', async () => {
    const el = createElement({ name: 'test-check', label: 'Confirmed' })
    await el.updateComplete
    expect(el.getAttribute('role')).toBe('img')
    expect(el.getAttribute('aria-label')).toBe('Confirmed')
    expect(el.hasAttribute('aria-hidden')).toBe(false)
  })

  it('sets aria-hidden="true" when no label is provided', async () => {
    const el = createElement({ name: 'test-check' })
    await el.updateComplete
    expect(el.getAttribute('aria-hidden')).toBe('true')
    expect(el.hasAttribute('role')).toBe(false)
    expect(el.hasAttribute('aria-label')).toBe(false)
  })

  it('updates accessibility when label changes', async () => {
    const el = createElement({ name: 'test-check' })
    await el.updateComplete
    expect(el.getAttribute('aria-hidden')).toBe('true')

    el.label = 'Check mark'
    await el.updateComplete
    expect(el.getAttribute('role')).toBe('img')
    expect(el.getAttribute('aria-label')).toBe('Check mark')
    expect(el.hasAttribute('aria-hidden')).toBe(false)
  })

  it('removes role and aria-label when label is cleared', async () => {
    const el = createElement({ name: 'test-check', label: 'Check' })
    await el.updateComplete
    expect(el.getAttribute('role')).toBe('img')

    el.label = ''
    await el.updateComplete
    expect(el.hasAttribute('role')).toBe(false)
    expect(el.hasAttribute('aria-label')).toBe(false)
    expect(el.getAttribute('aria-hidden')).toBe('true')
  })
})

// ── RTL tests ──

describe('SysIcon RTL', () => {
  it('reflects flip-rtl attribute', async () => {
    const el = createElement({ name: 'test-check', 'flip-rtl': '' })
    await el.updateComplete
    expect(el.flipRtl).toBe(true)
    expect(el.hasAttribute('flip-rtl')).toBe(true)
  })

  it('does not have flip-rtl by default', async () => {
    const el = createElement({ name: 'test-check' })
    await el.updateComplete
    expect(el.flipRtl).toBe(false)
    expect(el.hasAttribute('flip-rtl')).toBe(false)
  })
})

// ── Event tests ──

describe('SysIcon events', () => {
  it('fires sys-icon-loaded after registry lookup', async () => {
    const handler = vi.fn()
    const el = createElement()
    el.addEventListener('sys-icon-loaded', handler)
    el.name = 'test-check'
    await el.updateComplete
    expect(handler).toHaveBeenCalledOnce()
    const event = handler.mock.calls[0][0] as CustomEvent
    expect(event.detail.name).toBe('test-check')
  })

  it('sys-icon-loaded event bubbles and is composed', async () => {
    const handler = vi.fn()
    document.body.addEventListener('sys-icon-loaded', handler)
    const el = createElement({ name: 'test-star' })
    await el.updateComplete
    expect(handler).toHaveBeenCalledOnce()
    const event = handler.mock.calls[0][0] as CustomEvent
    expect(event.bubbles).toBe(true)
    expect(event.composed).toBe(true)
    document.body.removeEventListener('sys-icon-loaded', handler)
  })

  it('does not fire sys-icon-loaded for missing icons', async () => {
    const handler = vi.fn()
    const el = createElement()
    el.addEventListener('sys-icon-loaded', handler)
    el.name = 'totally-missing'
    await el.updateComplete
    expect(handler).not.toHaveBeenCalled()
  })
})

// ── Color inheritance test ──

describe('SysIcon color', () => {
  it('inherits currentColor by default', async () => {
    const el = createElement({ name: 'test-check' })
    await el.updateComplete
    // Lucide icons use stroke="currentColor" with fill="none"
    const svg = el.shadowRoot?.querySelector('svg')
    expect(svg?.getAttribute('stroke')).toBe('currentColor')
    expect(svg?.getAttribute('fill')).toBe('none')
  })
})

// ── Slot test ──

describe('SysIcon slot', () => {
  it('has a default slot for user-provided SVGs', async () => {
    const el = createElement()
    await el.updateComplete
    const slot = el.shadowRoot?.querySelector('slot')
    expect(slot).toBeTruthy()
  })
})
