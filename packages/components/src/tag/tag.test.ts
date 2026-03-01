import { describe, it, expect, vi, afterEach } from 'vitest'
import { checkAccessibility } from '../test-utils/axe-helper.js'
import { SysTag } from './tag.js'
import { SysTagGroup } from './tag-group.js'

function createElement(
  attrs: Record<string, string | boolean> = {},
  textContent?: string,
): SysTag {
  const el = document.createElement('sys-tag') as SysTag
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

describe('sys-tag', () => {
  let el: SysTag

  afterEach(() => {
    if (el) cleanup(el)
  })

  // ── Rendering ─────────────────────────────────────
  describe('rendering', () => {
    it('renders with default properties', async () => {
      el = createElement()
      await el.updateComplete
      const tag = el.shadowRoot!.querySelector('[part="base"]')
      expect(tag).toBeTruthy()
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
      container.innerHTML = '<sys-tag>Label</sys-tag>'
      document.body.appendChild(container)
      el = container.querySelector('sys-tag') as SysTag
      await el.updateComplete
      expect(el.textContent).toContain('Label')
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

      // Mock Element.prototype.animate for JSDOM
      const mockAnimate = vi.fn(() => ({
        finished: Promise.resolve(),
      }))
      const base = el.shadowRoot!.querySelector('[part="base"]') as HTMLElement
      base.animate = mockAnimate as unknown as typeof base.animate

      const removeBtn = el.shadowRoot!.querySelector('[part="remove-button"]') as HTMLButtonElement
      removeBtn.click()

      // Wait for the animation promise to resolve
      await new Promise((resolve) => setTimeout(resolve, 0))
      expect(handler).toHaveBeenCalledTimes(1)
    })

    it('remove button has aria-label', async () => {
      el = createElement({ removable: true }, 'Tag')
      await el.updateComplete
      const removeBtn = el.shadowRoot!.querySelector('[part="remove-button"]')
      expect(removeBtn!.getAttribute('aria-label')).toBe('Remove')
    })
  })

  // ── Remove animation ──────────────────────────
  describe('remove animation', () => {
    it('animates before firing sys-dismiss', async () => {
      el = createElement({ removable: true }, 'Tag')
      await el.updateComplete

      const animateSpy = vi.fn(() => ({
        finished: Promise.resolve(),
      }))
      const base = el.shadowRoot!.querySelector('[part="base"]') as HTMLElement
      base.animate = animateSpy as unknown as typeof base.animate

      const handler = vi.fn()
      el.addEventListener('sys-dismiss', handler)

      const removeBtn = el.shadowRoot!.querySelector('[part="remove-button"]') as HTMLButtonElement
      removeBtn.click()

      // Animation should have been called with scale-out keyframes
      expect(animateSpy).toHaveBeenCalledTimes(1)
      const [keyframes, options] = animateSpy.mock.calls[0]
      expect(keyframes).toEqual([
        { transform: 'scale(1)', opacity: 1 },
        { transform: 'scale(0.8)', opacity: 0 },
      ])
      expect(options).toEqual(
        expect.objectContaining({
          duration: 150,
          easing: 'ease-in',
          fill: 'forwards',
        }),
      )

      // Dismiss event fires after animation completes
      await new Promise((resolve) => setTimeout(resolve, 0))
      expect(handler).toHaveBeenCalledTimes(1)
    })
  })

  // ── Selectable ─────────────────────────────────
  describe('selectable', () => {
    it('toggles selected state on click', async () => {
      el = createElement({ selectable: true }, 'Tag')
      await el.updateComplete
      expect(el.selected).toBe(false)
      const tag = el.shadowRoot!.querySelector('[part="base"]') as HTMLElement
      tag.click()
      await el.updateComplete
      expect(el.selected).toBe(true)
    })

    it('fires sys-change with selected detail on click', async () => {
      el = createElement({ selectable: true }, 'Tag')
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-change', handler)
      const tag = el.shadowRoot!.querySelector('[part="base"]') as HTMLElement
      tag.click()
      expect(handler).toHaveBeenCalledTimes(1)
      const event = handler.mock.calls[0][0] as CustomEvent
      expect(event.detail).toEqual({ selected: true })
    })

    it('toggles back to unselected on second click', async () => {
      el = createElement({ selectable: true }, 'Tag')
      await el.updateComplete
      const tag = el.shadowRoot!.querySelector('[part="base"]') as HTMLElement
      tag.click()
      await el.updateComplete
      expect(el.selected).toBe(true)
      tag.click()
      await el.updateComplete
      expect(el.selected).toBe(false)
    })

    it('has aria-pressed when selectable', async () => {
      el = createElement({ selectable: true }, 'Tag')
      await el.updateComplete
      const tag = el.shadowRoot!.querySelector('[part="base"]')
      expect(tag!.getAttribute('aria-pressed')).toBe('false')
      const tagEl = tag as HTMLElement
      tagEl.click()
      await el.updateComplete
      expect(tag!.getAttribute('aria-pressed')).toBe('true')
    })

    it('does not toggle when not selectable', async () => {
      el = createElement({}, 'Tag')
      await el.updateComplete
      const tag = el.shadowRoot!.querySelector('[part="base"]') as HTMLElement
      tag.click()
      await el.updateComplete
      expect(el.selected).toBe(false)
    })

    it('has role=button when selectable', async () => {
      el = createElement({ selectable: true }, 'Tag')
      await el.updateComplete
      const tag = el.shadowRoot!.querySelector('[part="base"]')
      expect(tag!.getAttribute('role')).toBe('button')
    })

    it('does not have role when not selectable', async () => {
      el = createElement({}, 'Tag')
      await el.updateComplete
      const tag = el.shadowRoot!.querySelector('[part="base"]')
      expect(tag!.getAttribute('role')).toBeNull()
    })
  })

  // ── Parts ──────────────────────────────────────
  describe('parts', () => {
    it('has part="tag"', async () => {
      el = createElement()
      await el.updateComplete
      const tag = el.shadowRoot!.querySelector('[part="base"]')
      expect(tag).toBeTruthy()
    })

    it('has part="content"', async () => {
      el = createElement({}, 'Text')
      await el.updateComplete
      const content = el.shadowRoot!.querySelector('[part="content"]')
      expect(content).toBeTruthy()
    })

    it('has part="icon" slot', async () => {
      el = createElement()
      await el.updateComplete
      const icon = el.shadowRoot!.querySelector('[part="icon"]')
      expect(icon).toBeTruthy()
    })

    it('has part="remove-button" when removable', async () => {
      el = createElement({ removable: true }, 'Tag')
      await el.updateComplete
      const removeBtn = el.shadowRoot!.querySelector('[part="remove-button"]')
      expect(removeBtn).toBeTruthy()
    })
  })

  // ── Truncation ────────────────────────────────
  describe('truncation', () => {
    it('content part has text-overflow ellipsis', () => {
      const sheet = SysTag.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('text-overflow: ellipsis')
    })

    it('content part has overflow hidden', () => {
      const sheet = SysTag.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('overflow: hidden')
    })
  })

  // ── Entrance animation ─────────────────────────
  describe('entrance animation', () => {
    it('styles include entrance animation keyframes', () => {
      const sheet = SysTag.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('tag-entrance')
    })
  })

  // ── CSS custom properties ──────────────────────
  describe('css custom properties', () => {
    it('styles include display: inline-flex on :host', () => {
      const sheet = SysTag.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('display: inline-flex')
    })
  })
})

describe('sys-tag-group', () => {
  let groupEl: SysTagGroup

  afterEach(() => {
    if (groupEl) cleanup(groupEl)
  })

  it('renders with tag-group part', async () => {
    groupEl = document.createElement('sys-tag-group') as SysTagGroup
    document.body.appendChild(groupEl)
    await groupEl.updateComplete
    const group = groupEl.shadowRoot!.querySelector('[part="base"]')
    expect(group).toBeTruthy()
  })

  it('has role=group', async () => {
    groupEl = document.createElement('sys-tag-group') as SysTagGroup
    document.body.appendChild(groupEl)
    await groupEl.updateComplete
    const group = groupEl.shadowRoot!.querySelector('[part="base"]')
    expect(group!.getAttribute('role')).toBe('group')
  })

  it('uses custom label for aria-label', async () => {
    groupEl = document.createElement('sys-tag-group') as SysTagGroup
    groupEl.label = 'Filter tags'
    document.body.appendChild(groupEl)
    await groupEl.updateComplete
    const group = groupEl.shadowRoot!.querySelector('[part="base"]')
    expect(group!.getAttribute('aria-label')).toBe('Filter tags')
  })

  it('defaults aria-label to "Tags"', async () => {
    groupEl = document.createElement('sys-tag-group') as SysTagGroup
    document.body.appendChild(groupEl)
    await groupEl.updateComplete
    const group = groupEl.shadowRoot!.querySelector('[part="base"]')
    expect(group!.getAttribute('aria-label')).toBe('Tags')
  })

  it('renders slotted children', async () => {
    const container = document.createElement('div')
    container.innerHTML = `
      <sys-tag-group>
        <sys-tag>One</sys-tag>
        <sys-tag>Two</sys-tag>
      </sys-tag-group>
    `
    document.body.appendChild(container)
    groupEl = container.querySelector('sys-tag-group') as SysTagGroup
    await groupEl.updateComplete
    const slot = groupEl.shadowRoot!.querySelector('slot')
    expect(slot).toBeTruthy()
    container.remove()
  })

  it('uses flex layout', () => {
    const sheet = SysTagGroup.styles
    const cssText = Array.isArray(sheet)
      ? sheet.map((s) => s.cssText).join('')
      : (sheet as { cssText: string }).cssText
    expect(cssText).toContain('display: flex')
    expect(cssText).toContain('flex-wrap: wrap')
    expect(cssText).toContain('gap')
  })

  // ── Keyboard navigation ────────────────────────
  describe('keyboard navigation', () => {
    it('fires sys-dismiss on Backspace for removable focused tag', async () => {
      const container = document.createElement('div')
      container.innerHTML = `
        <sys-tag-group>
          <sys-tag removable>One</sys-tag>
          <sys-tag removable>Two</sys-tag>
          <sys-tag removable>Three</sys-tag>
        </sys-tag-group>
      `
      document.body.appendChild(container)
      groupEl = container.querySelector('sys-tag-group') as SysTagGroup
      await groupEl.updateComplete

      const handler = vi.fn()
      groupEl.addEventListener('sys-dismiss', handler)

      const tags = groupEl.querySelectorAll('sys-tag')
      const secondTag = tags[1] as HTMLElement

      // Simulate Backspace on the second tag
      const event = new KeyboardEvent('keydown', {
        key: 'Backspace',
        bubbles: true,
        composed: true,
      })
      secondTag.dispatchEvent(event)

      expect(handler).toHaveBeenCalledTimes(1)
      container.remove()
    })

    it('fires sys-dismiss on Delete for removable focused tag', async () => {
      const container = document.createElement('div')
      container.innerHTML = `
        <sys-tag-group>
          <sys-tag removable>One</sys-tag>
          <sys-tag removable>Two</sys-tag>
        </sys-tag-group>
      `
      document.body.appendChild(container)
      groupEl = container.querySelector('sys-tag-group') as SysTagGroup
      await groupEl.updateComplete

      const handler = vi.fn()
      groupEl.addEventListener('sys-dismiss', handler)

      const tags = groupEl.querySelectorAll('sys-tag')
      const firstTag = tags[0] as HTMLElement

      const event = new KeyboardEvent('keydown', {
        key: 'Delete',
        bubbles: true,
        composed: true,
      })
      firstTag.dispatchEvent(event)

      expect(handler).toHaveBeenCalledTimes(1)
      container.remove()
    })

    it('does not fire sys-dismiss on Backspace for non-removable tag', async () => {
      const container = document.createElement('div')
      container.innerHTML = `
        <sys-tag-group>
          <sys-tag>One</sys-tag>
          <sys-tag>Two</sys-tag>
        </sys-tag-group>
      `
      document.body.appendChild(container)
      groupEl = container.querySelector('sys-tag-group') as SysTagGroup
      await groupEl.updateComplete

      const handler = vi.fn()
      groupEl.addEventListener('sys-dismiss', handler)

      const tags = groupEl.querySelectorAll('sys-tag')
      const firstTag = tags[0] as HTMLElement

      const event = new KeyboardEvent('keydown', {
        key: 'Backspace',
        bubbles: true,
        composed: true,
      })
      firstTag.dispatchEvent(event)

      expect(handler).not.toHaveBeenCalled()
      container.remove()
    })
  })

  // ── Accessibility ─────────────────────────────────
  describe('accessibility', () => {
    it('passes axe-core checks', async () => {
      const tag = document.createElement('sys-tag') as SysTag
      tag.setAttribute('variant', 'primary')
      tag.textContent = 'Label'
      document.body.appendChild(tag)
      await tag.updateComplete
      await checkAccessibility(tag)
      tag.remove()
    })
  })
})
