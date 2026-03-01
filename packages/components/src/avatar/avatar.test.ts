import { describe, it, expect, vi, afterEach } from 'vitest'
import { checkAccessibility } from '../test-utils/axe-helper.js'
import { SysAvatar } from './avatar.js'
import { SysAvatarGroup } from './avatar-group.js'

// Ensure custom elements are registered by importing side effects
void SysAvatar
void SysAvatarGroup

function createElement<T extends HTMLElement>(
  tag: string,
  attrs: Record<string, string | boolean> = {},
): T {
  const el = document.createElement(tag) as T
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

// ── sys-avatar ─────────────────────────────────────────
describe('sys-avatar', () => {
  let el: SysAvatar

  afterEach(() => {
    if (el) cleanup(el)
  })

  // ── Rendering ────────────────────────────────────────
  describe('rendering', () => {
    it('renders with default properties', async () => {
      el = createElement<SysAvatar>('sys-avatar')
      await el.updateComplete
      const avatar = el.shadowRoot!.querySelector('[part="base"]')
      expect(avatar).toBeTruthy()
    })

    it('defaults to md size', async () => {
      el = createElement<SysAvatar>('sys-avatar')
      await el.updateComplete
      expect(el.size).toBe('md')
      expect(el.getAttribute('size')).toBe('md')
    })

    it('defaults to circle shape', async () => {
      el = createElement<SysAvatar>('sys-avatar')
      await el.updateComplete
      expect(el.shape).toBe('circle')
      expect(el.getAttribute('shape')).toBe('circle')
    })

    it('renders generic icon when no src or name', async () => {
      el = createElement<SysAvatar>('sys-avatar')
      await el.updateComplete
      const icon = el.shadowRoot!.querySelector('[part="fallback-icon"]')
      expect(icon).toBeTruthy()
      const svgEl = icon!.querySelector('svg')
      expect(svgEl).toBeTruthy()
    })
  })

  // ── Image ────────────────────────────────────────────
  describe('image', () => {
    it('renders image when src is set', async () => {
      el = createElement<SysAvatar>('sys-avatar', { src: 'https://example.com/avatar.jpg' })
      await el.updateComplete
      const img = el.shadowRoot!.querySelector('[part="image"]') as HTMLImageElement
      expect(img).toBeTruthy()
      expect(img.src).toContain('avatar.jpg')
    })

    it('image has loading=lazy', async () => {
      el = createElement<SysAvatar>('sys-avatar', { src: 'https://example.com/avatar.jpg' })
      await el.updateComplete
      const img = el.shadowRoot!.querySelector('[part="image"]') as HTMLImageElement
      expect(img.getAttribute('loading')).toBe('lazy')
    })

    it('image has empty alt attribute', async () => {
      el = createElement<SysAvatar>('sys-avatar', { src: 'https://example.com/avatar.jpg' })
      await el.updateComplete
      const img = el.shadowRoot!.querySelector('[part="image"]') as HTMLImageElement
      expect(img.alt).toBe('')
    })

    it('falls back to icon on image error', async () => {
      el = createElement<SysAvatar>('sys-avatar', { src: 'https://example.com/broken.jpg' })
      await el.updateComplete
      const img = el.shadowRoot!.querySelector('[part="image"]') as HTMLImageElement
      expect(img).toBeTruthy()

      // Simulate image error
      img.dispatchEvent(new Event('error'))
      await el.updateComplete

      const icon = el.shadowRoot!.querySelector('[part="fallback-icon"]')
      expect(icon).toBeTruthy()
      expect(el.shadowRoot!.querySelector('[part="image"]')).toBeNull()
    })

    it('falls back to initials on image error when name is set', async () => {
      el = createElement<SysAvatar>('sys-avatar', {
        src: 'https://example.com/broken.jpg',
        name: 'Jane Doe',
      })
      await el.updateComplete
      const img = el.shadowRoot!.querySelector('[part="image"]') as HTMLImageElement
      img.dispatchEvent(new Event('error'))
      await el.updateComplete

      const initials = el.shadowRoot!.querySelector('[part="initials"]')
      expect(initials).toBeTruthy()
      expect(initials!.textContent).toBe('JD')
    })

    it('dispatches sys-avatar-error on image load failure', async () => {
      el = createElement<SysAvatar>('sys-avatar', { src: 'https://example.com/broken.jpg' })
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-avatar-error', handler)

      const img = el.shadowRoot!.querySelector('[part="image"]') as HTMLImageElement
      img.dispatchEvent(new Event('error'))
      await el.updateComplete

      expect(handler).toHaveBeenCalledTimes(1)
      const detail = handler.mock.calls[0][0].detail
      expect(detail.src).toBe('https://example.com/broken.jpg')
    })

    it('sys-avatar-error bubbles and is composed', async () => {
      el = createElement<SysAvatar>('sys-avatar', { src: 'https://example.com/broken.jpg' })
      await el.updateComplete
      const handler = vi.fn()
      document.addEventListener('sys-avatar-error', handler)

      const img = el.shadowRoot!.querySelector('[part="image"]') as HTMLImageElement
      img.dispatchEvent(new Event('error'))
      await el.updateComplete

      expect(handler).toHaveBeenCalledTimes(1)
      const event = handler.mock.calls[0][0] as CustomEvent
      expect(event.bubbles).toBe(true)
      expect(event.composed).toBe(true)
      document.removeEventListener('sys-avatar-error', handler)
    })

    it('resets image error when src changes', async () => {
      el = createElement<SysAvatar>('sys-avatar', { src: 'https://example.com/broken.jpg' })
      await el.updateComplete
      const img = el.shadowRoot!.querySelector('[part="image"]') as HTMLImageElement
      img.dispatchEvent(new Event('error'))
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="fallback-icon"]')).toBeTruthy()

      // Change src — willUpdate resets _imageError before render
      el.src = 'https://example.com/new.jpg'
      await el.updateComplete
      await el.updateComplete
      const newImg = el.shadowRoot!.querySelector('[part="image"]') as HTMLImageElement
      expect(newImg).toBeTruthy()
    })
  })

  // ── Initials ─────────────────────────────────────────
  describe('initials', () => {
    it('renders initials from name', async () => {
      el = createElement<SysAvatar>('sys-avatar', { name: 'John Smith' })
      await el.updateComplete
      const initials = el.shadowRoot!.querySelector('[part="initials"]')
      expect(initials).toBeTruthy()
      expect(initials!.textContent).toBe('JS')
    })

    it('renders single initial for single-word name', async () => {
      el = createElement<SysAvatar>('sys-avatar', { name: 'Alice' })
      await el.updateComplete
      const initials = el.shadowRoot!.querySelector('[part="initials"]')
      expect(initials!.textContent).toBe('A')
    })

    it('uses first and last name for multi-word name', async () => {
      el = createElement<SysAvatar>('sys-avatar', { name: 'Mary Jane Watson' })
      await el.updateComplete
      const initials = el.shadowRoot!.querySelector('[part="initials"]')
      expect(initials!.textContent).toBe('MW')
    })

    it('prefers image over initials', async () => {
      el = createElement<SysAvatar>('sys-avatar', {
        src: 'https://example.com/avatar.jpg',
        name: 'John Smith',
      })
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="image"]')).toBeTruthy()
      expect(el.shadowRoot!.querySelector('[part="initials"]')).toBeNull()
    })
  })

  // ── Name-based color ─────────────────────────────────
  describe('name-based color', () => {
    it('applies deterministic background color from name', async () => {
      el = createElement<SysAvatar>('sys-avatar', { name: 'John Doe' })
      await el.updateComplete
      const avatar = el.shadowRoot!.querySelector('[part="base"]') as HTMLElement
      expect(avatar.getAttribute('style')).toContain('oklch')
    })

    it('produces same color for same name', async () => {
      el = createElement<SysAvatar>('sys-avatar', { name: 'Test User' })
      await el.updateComplete
      const style1 = (el.shadowRoot!.querySelector('[part="base"]') as HTMLElement).getAttribute('style')

      cleanup(el)
      el = createElement<SysAvatar>('sys-avatar', { name: 'Test User' })
      await el.updateComplete
      const style2 = (el.shadowRoot!.querySelector('[part="base"]') as HTMLElement).getAttribute('style')

      expect(style1).toBe(style2)
    })

    it('produces different color for different names', async () => {
      el = createElement<SysAvatar>('sys-avatar', { name: 'Alice' })
      await el.updateComplete
      const style1 = (el.shadowRoot!.querySelector('[part="base"]') as HTMLElement).getAttribute('style')

      cleanup(el)
      el = createElement<SysAvatar>('sys-avatar', { name: 'Bob' })
      await el.updateComplete
      const style2 = (el.shadowRoot!.querySelector('[part="base"]') as HTMLElement).getAttribute('style')

      expect(style1).not.toBe(style2)
    })

    it('does not apply name-based color without a name', async () => {
      el = createElement<SysAvatar>('sys-avatar')
      await el.updateComplete
      const avatar = el.shadowRoot!.querySelector('[part="base"]') as HTMLElement
      expect(avatar.hasAttribute('style')).toBe(false)
    })
  })

  // ── Sizes ────────────────────────────────────────────
  describe('sizes', () => {
    for (const size of ['xs', 'sm', 'md', 'lg', 'xl'] as const) {
      it(`renders with size=${size}`, async () => {
        el = createElement<SysAvatar>('sys-avatar', { size })
        await el.updateComplete
        expect(el.size).toBe(size)
        expect(el.getAttribute('size')).toBe(size)
      })
    }
  })

  // ── Shapes ───────────────────────────────────────────
  describe('shapes', () => {
    it('renders with shape=circle by default', async () => {
      el = createElement<SysAvatar>('sys-avatar')
      await el.updateComplete
      expect(el.shape).toBe('circle')
    })

    it('renders with shape=square', async () => {
      el = createElement<SysAvatar>('sys-avatar', { shape: 'square' })
      await el.updateComplete
      expect(el.shape).toBe('square')
      expect(el.getAttribute('shape')).toBe('square')
    })
  })

  // ── Status indicator ─────────────────────────────────
  describe('status indicator', () => {
    it('does not render status when not set', async () => {
      el = createElement<SysAvatar>('sys-avatar')
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="status"]')).toBeNull()
    })

    for (const status of ['online', 'offline', 'busy', 'away'] as const) {
      it(`renders status=${status}`, async () => {
        el = createElement<SysAvatar>('sys-avatar', { status })
        await el.updateComplete
        const statusEl = el.shadowRoot!.querySelector('[part="status"]')
        expect(statusEl).toBeTruthy()
        expect(statusEl!.getAttribute('data-status')).toBe(status)
      })
    }
  })

  // ── Accessibility ────────────────────────────────────
  describe('accessibility', () => {
    it('has role=img', async () => {
      el = createElement<SysAvatar>('sys-avatar')
      await el.updateComplete
      const avatar = el.shadowRoot!.querySelector('[part="base"]')
      expect(avatar!.getAttribute('role')).toBe('img')
    })

    it('has aria-label with name when name is set', async () => {
      el = createElement<SysAvatar>('sys-avatar', { name: 'John Doe' })
      await el.updateComplete
      const avatar = el.shadowRoot!.querySelector('[part="base"]')
      expect(avatar!.getAttribute('aria-label')).toBe('John Doe')
    })

    it('has default aria-label when name is not set', async () => {
      el = createElement<SysAvatar>('sys-avatar')
      await el.updateComplete
      const avatar = el.shadowRoot!.querySelector('[part="base"]')
      expect(avatar!.getAttribute('aria-label')).toBe('Avatar')
    })
  })

  // ── Parts ────────────────────────────────────────────
  describe('parts', () => {
    it('has avatar part', async () => {
      el = createElement<SysAvatar>('sys-avatar')
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="base"]')).toBeTruthy()
    })

    it('has image part when src is set', async () => {
      el = createElement<SysAvatar>('sys-avatar', { src: 'https://example.com/a.jpg' })
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="image"]')).toBeTruthy()
    })

    it('has initials part when name is set without src', async () => {
      el = createElement<SysAvatar>('sys-avatar', { name: 'A B' })
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="initials"]')).toBeTruthy()
    })

    it('has fallback-icon part as fallback', async () => {
      el = createElement<SysAvatar>('sys-avatar')
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="fallback-icon"]')).toBeTruthy()
    })

    it('has status part when status is set', async () => {
      el = createElement<SysAvatar>('sys-avatar', { status: 'online' })
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="status"]')).toBeTruthy()
    })
  })
})

// ── sys-avatar-group ───────────────────────────────────
describe('sys-avatar-group', () => {
  let el: SysAvatarGroup

  afterEach(() => {
    if (el) cleanup(el)
  })

  it('renders with default properties', async () => {
    el = createElement<SysAvatarGroup>('sys-avatar-group')
    await el.updateComplete
    const group = el.shadowRoot!.querySelector('[part="base"]')
    expect(group).toBeTruthy()
  })

  it('has role=group on the container', async () => {
    el = createElement<SysAvatarGroup>('sys-avatar-group')
    await el.updateComplete
    const group = el.shadowRoot!.querySelector('[part="base"]')
    expect(group!.getAttribute('role')).toBe('group')
  })

  it('has aria-label on the group', async () => {
    el = createElement<SysAvatarGroup>('sys-avatar-group')
    await el.updateComplete
    const group = el.shadowRoot!.querySelector('[part="base"]')
    expect(group!.getAttribute('aria-label')).toBe('Avatar group')
  })

  it('defaults max to Infinity', async () => {
    el = createElement<SysAvatarGroup>('sys-avatar-group')
    await el.updateComplete
    expect(el.max).toBe(Infinity)
  })

  it('accepts max attribute', async () => {
    el = createElement<SysAvatarGroup>('sys-avatar-group', { max: '3' })
    await el.updateComplete
    expect(el.max).toBe(3)
  })

  it('does not show overflow indicator when children are within max', async () => {
    const container = document.createElement('div')
    container.innerHTML = `
      <sys-avatar-group max="5">
        <sys-avatar name="A"></sys-avatar>
        <sys-avatar name="B"></sys-avatar>
      </sys-avatar-group>
    `
    document.body.appendChild(container)
    el = container.querySelector('sys-avatar-group') as SysAvatarGroup
    await el.updateComplete
    // Wait for slotchange
    await new Promise((r) => setTimeout(r, 0))
    await el.updateComplete

    const overflow = el.shadowRoot!.querySelector('[part="overflow-indicator"]')
    expect(overflow).toBeNull()
    container.remove()
  })

  it('shows overflow indicator when children exceed max', async () => {
    const container = document.createElement('div')
    container.innerHTML = `
      <sys-avatar-group max="2">
        <sys-avatar name="A"></sys-avatar>
        <sys-avatar name="B"></sys-avatar>
        <sys-avatar name="C"></sys-avatar>
        <sys-avatar name="D"></sys-avatar>
      </sys-avatar-group>
    `
    document.body.appendChild(container)
    el = container.querySelector('sys-avatar-group') as SysAvatarGroup
    await el.updateComplete
    // Wait for slotchange
    await new Promise((r) => setTimeout(r, 0))
    await el.updateComplete

    const overflow = el.shadowRoot!.querySelector('[part="overflow-indicator"]')
    expect(overflow).toBeTruthy()
    expect(overflow!.textContent).toContain('+2')
    container.remove()
  })

  it('overflow indicator has aria-label with count', async () => {
    const container = document.createElement('div')
    container.innerHTML = `
      <sys-avatar-group max="1">
        <sys-avatar name="A"></sys-avatar>
        <sys-avatar name="B"></sys-avatar>
        <sys-avatar name="C"></sys-avatar>
      </sys-avatar-group>
    `
    document.body.appendChild(container)
    el = container.querySelector('sys-avatar-group') as SysAvatarGroup
    await el.updateComplete
    await new Promise((r) => setTimeout(r, 0))
    await el.updateComplete

    const overflow = el.shadowRoot!.querySelector('[part="overflow-indicator"]')
    expect(overflow!.getAttribute('aria-label')).toBe('2 more')
    container.remove()
  })

  // ── Accessibility ─────────────────────────────────
  describe('accessibility', () => {
    it('passes axe-core checks with initials', async () => {
      const el = document.createElement('sys-avatar') as SysAvatar
      el.setAttribute('initials', 'JD')
      el.setAttribute('label', 'John Doe')
      document.body.appendChild(el)
      await el.updateComplete
      await checkAccessibility(el)
      el.remove()
    })
  })
})
