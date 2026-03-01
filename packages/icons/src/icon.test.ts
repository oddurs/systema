import { describe, it, expect, vi, beforeAll, afterEach } from 'vitest'
import { svg } from 'lit'
import { registerIcons, getIcon, hasIcon } from './registry.js'
import './icon.js'
import type { SysIcon } from './icon.js'

// Register test icons before all tests
beforeAll(() => {
  registerIcons({
    'test-check': () =>
      svg`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>`,
    'test-x': () =>
      svg`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
    'test-star': () =>
      svg`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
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
    let svg = el.shadowRoot?.querySelector('svg polyline')
    expect(svg).toBeTruthy()

    el.name = 'test-x'
    await el.updateComplete
    const lines = el.shadowRoot?.querySelectorAll('svg line')
    expect(lines?.length).toBeGreaterThan(0)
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
    // The styles set color: var(--sys-icon-color, currentColor)
    // We verify the SVG uses stroke="currentColor"
    const svg = el.shadowRoot?.querySelector('svg')
    expect(svg?.getAttribute('stroke')).toBe('currentColor')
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
