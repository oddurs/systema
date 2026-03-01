import { describe, it, expect, vi, afterEach } from 'vitest'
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
      const tag = el.shadowRoot!.querySelector('[part="tag"]')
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

  // ── Selectable ─────────────────────────────────
  describe('selectable', () => {
    it('toggles selected state on click', async () => {
      el = createElement({ selectable: true }, 'Tag')
      await el.updateComplete
      expect(el.selected).toBe(false)
      const tag = el.shadowRoot!.querySelector('[part="tag"]') as HTMLElement
      tag.click()
      await el.updateComplete
      expect(el.selected).toBe(true)
    })

    it('fires sys-change with selected detail on click', async () => {
      el = createElement({ selectable: true }, 'Tag')
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-change', handler)
      const tag = el.shadowRoot!.querySelector('[part="tag"]') as HTMLElement
      tag.click()
      expect(handler).toHaveBeenCalledTimes(1)
      const event = handler.mock.calls[0][0] as CustomEvent
      expect(event.detail).toEqual({ selected: true })
    })

    it('toggles back to unselected on second click', async () => {
      el = createElement({ selectable: true }, 'Tag')
      await el.updateComplete
      const tag = el.shadowRoot!.querySelector('[part="tag"]') as HTMLElement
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
      const tag = el.shadowRoot!.querySelector('[part="tag"]')
      expect(tag!.getAttribute('aria-pressed')).toBe('false')
      const tagEl = tag as HTMLElement
      tagEl.click()
      await el.updateComplete
      expect(tag!.getAttribute('aria-pressed')).toBe('true')
    })

    it('does not toggle when not selectable', async () => {
      el = createElement({}, 'Tag')
      await el.updateComplete
      const tag = el.shadowRoot!.querySelector('[part="tag"]') as HTMLElement
      tag.click()
      await el.updateComplete
      expect(el.selected).toBe(false)
    })

    it('has role=button when selectable', async () => {
      el = createElement({ selectable: true }, 'Tag')
      await el.updateComplete
      const tag = el.shadowRoot!.querySelector('[part="tag"]')
      expect(tag!.getAttribute('role')).toBe('button')
    })

    it('does not have role when not selectable', async () => {
      el = createElement({}, 'Tag')
      await el.updateComplete
      const tag = el.shadowRoot!.querySelector('[part="tag"]')
      expect(tag!.getAttribute('role')).toBeNull()
    })
  })

  // ── Parts ──────────────────────────────────────
  describe('parts', () => {
    it('has part="tag"', async () => {
      el = createElement()
      await el.updateComplete
      const tag = el.shadowRoot!.querySelector('[part="tag"]')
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
    const group = groupEl.shadowRoot!.querySelector('[part="tag-group"]')
    expect(group).toBeTruthy()
  })

  it('has role=group', async () => {
    groupEl = document.createElement('sys-tag-group') as SysTagGroup
    document.body.appendChild(groupEl)
    await groupEl.updateComplete
    const group = groupEl.shadowRoot!.querySelector('[part="tag-group"]')
    expect(group!.getAttribute('role')).toBe('group')
  })

  it('uses custom label for aria-label', async () => {
    groupEl = document.createElement('sys-tag-group') as SysTagGroup
    groupEl.label = 'Filter tags'
    document.body.appendChild(groupEl)
    await groupEl.updateComplete
    const group = groupEl.shadowRoot!.querySelector('[part="tag-group"]')
    expect(group!.getAttribute('aria-label')).toBe('Filter tags')
  })

  it('defaults aria-label to "Tags"', async () => {
    groupEl = document.createElement('sys-tag-group') as SysTagGroup
    document.body.appendChild(groupEl)
    await groupEl.updateComplete
    const group = groupEl.shadowRoot!.querySelector('[part="tag-group"]')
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
})
