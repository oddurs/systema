import { describe, it, expect, afterEach } from 'vitest'
import { checkAccessibility } from '../test-utils/axe-helper.js'
import { SysField } from './field.js'
import '../input/input.js'

function createElement(
  attrs: Record<string, string | boolean> = {},
): SysField {
  const el = document.createElement('sys-field') as SysField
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

async function waitForSlotChange(el: SysField): Promise<void> {
  await el.updateComplete
  // SlotChange events fire asynchronously. Wait for a microtask.
  await new Promise((r) => setTimeout(r, 0))
  await el.updateComplete
}

describe('sys-field', () => {
  let el: SysField

  afterEach(() => {
    if (el) cleanup(el)
  })

  // ── Rendering ─────────────────────────────────────
  describe('rendering', () => {
    it('renders with default properties', async () => {
      el = createElement()
      await el.updateComplete
      const field = el.shadowRoot!.querySelector('[part="base"]')
      expect(field).toBeTruthy()
    })

    it('renders label slot', async () => {
      el = createElement()
      await el.updateComplete
      const label = el.shadowRoot!.querySelector('[part="label"]')
      expect(label).toBeTruthy()
      const slot = label!.querySelector('slot[name="label"]')
      expect(slot).toBeTruthy()
    })

    it('renders default content slot', async () => {
      el = createElement()
      await el.updateComplete
      const slot = el.shadowRoot!.querySelector(
        'slot:not([name])',
      ) as HTMLSlotElement
      expect(slot).toBeTruthy()
    })

    it('renders description when set', async () => {
      el = createElement({ description: 'Help text here' })
      await el.updateComplete
      const desc = el.shadowRoot!.querySelector('[part="description"]')
      expect(desc).toBeTruthy()
      expect(desc!.textContent).toContain('Help text here')
    })

    it('does not render description when not set', async () => {
      el = createElement()
      await el.updateComplete
      const desc = el.shadowRoot!.querySelector('[part="description"]')
      expect(desc).toBeNull()
    })

    it('renders error when set', async () => {
      el = createElement({ error: 'This field is required' })
      await el.updateComplete
      const error = el.shadowRoot!.querySelector('[part="error"]')
      expect(error).toBeTruthy()
      expect(error!.textContent).toContain('This field is required')
    })

    it('does not render error when not set', async () => {
      el = createElement()
      await el.updateComplete
      const error = el.shadowRoot!.querySelector('[part="error"]')
      expect(error).toBeNull()
    })

    it('renders both description and error simultaneously', async () => {
      el = createElement({
        description: 'Enter your email',
        error: 'Invalid email',
      })
      await el.updateComplete
      const desc = el.shadowRoot!.querySelector('[part="description"]')
      const error = el.shadowRoot!.querySelector('[part="error"]')
      expect(desc).toBeTruthy()
      expect(error).toBeTruthy()
    })
  })

  // ── Required indicator ────────────────────────────
  describe('required', () => {
    it('shows required indicator when required is true', async () => {
      el = createElement({ required: true })
      await el.updateComplete
      const indicator = el.shadowRoot!.querySelector(
        '[part="required-indicator"]',
      )
      expect(indicator).toBeTruthy()
      expect(indicator!.textContent).toBe('*')
    })

    it('hides required indicator when required is false', async () => {
      el = createElement()
      await el.updateComplete
      const indicator = el.shadowRoot!.querySelector(
        '[part="required-indicator"]',
      )
      expect(indicator).toBeNull()
    })

    it('required indicator has aria-hidden="true"', async () => {
      el = createElement({ required: true })
      await el.updateComplete
      const indicator = el.shadowRoot!.querySelector(
        '[part="required-indicator"]',
      )
      expect(indicator!.getAttribute('aria-hidden')).toBe('true')
    })
  })

  // ── Error ─────────────────────────────────────────
  describe('error', () => {
    it('error element has role="alert"', async () => {
      el = createElement({ error: 'Error message' })
      await el.updateComplete
      const error = el.shadowRoot!.querySelector('[part="error"]')
      expect(error!.getAttribute('role')).toBe('alert')
    })

    it('error has a unique id for aria-describedby', async () => {
      el = createElement({ error: 'Error' })
      await el.updateComplete
      const error = el.shadowRoot!.querySelector('[part="error"]')
      expect(error!.id).toBeTruthy()
      expect(error!.id).toContain('sys-field-error')
    })

    it('dynamically shows error when property changes', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="error"]')).toBeNull()
      el.error = 'New error'
      await el.updateComplete
      const error = el.shadowRoot!.querySelector('[part="error"]')
      expect(error).toBeTruthy()
      expect(error!.textContent).toContain('New error')
    })

    it('dynamically removes error when cleared', async () => {
      el = createElement({ error: 'Error' })
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="error"]')).toBeTruthy()
      el.error = undefined
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="error"]')).toBeNull()
    })
  })

  // ── Label position ────────────────────────────────
  describe('label position', () => {
    it('defaults to top layout', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.labelPosition).toBe('top')
      const field = el.shadowRoot!.querySelector('[part="base"]')
      expect(field!.classList.contains('top')).toBe(true)
    })

    it('renders start layout when label-position="start"', async () => {
      el = createElement({ 'label-position': 'start' })
      await el.updateComplete
      expect(el.labelPosition).toBe('start')
      const field = el.shadowRoot!.querySelector('[part="base"]')
      expect(field!.classList.contains('start')).toBe(true)
    })

    it('reflects label-position to attribute', async () => {
      el = createElement()
      await el.updateComplete
      el.labelPosition = 'start'
      await el.updateComplete
      expect(el.getAttribute('label-position')).toBe('start')
    })

    it('top layout uses column flex direction', () => {
      const sheet = SysField.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('flex-direction: column')
    })

    it('start layout uses row flex direction', () => {
      const sheet = SysField.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('flex-direction: row')
    })
  })

  // ── ARIA linkage ──────────────────────────────────
  describe('ARIA linkage', () => {
    it('sets aria-labelledby on slotted child', async () => {
      const container = document.createElement('div')
      container.innerHTML = `
        <sys-field>
          <span slot="label">Name</span>
          <sys-input></sys-input>
        </sys-field>
      `
      document.body.appendChild(container)
      el = container.querySelector('sys-field') as SysField
      await waitForSlotChange(el)

      const input = container.querySelector('sys-input')!
      const labelId = el.shadowRoot!.querySelector('[part="label"]')!.id
      expect(input.getAttribute('aria-labelledby')).toBe(labelId)
      container.remove()
    })

    it('sets aria-describedby when description is present', async () => {
      const container = document.createElement('div')
      container.innerHTML = `
        <sys-field description="Enter your name">
          <span slot="label">Name</span>
          <sys-input></sys-input>
        </sys-field>
      `
      document.body.appendChild(container)
      el = container.querySelector('sys-field') as SysField
      await waitForSlotChange(el)

      const input = container.querySelector('sys-input')!
      const descId =
        el.shadowRoot!.querySelector('[part="description"]')!.id
      expect(input.getAttribute('aria-describedby')).toContain(descId)
      container.remove()
    })

    it('sets aria-describedby with both description and error', async () => {
      const container = document.createElement('div')
      container.innerHTML = `
        <sys-field description="Enter your name" error="Required">
          <span slot="label">Name</span>
          <sys-input></sys-input>
        </sys-field>
      `
      document.body.appendChild(container)
      el = container.querySelector('sys-field') as SysField
      await waitForSlotChange(el)

      const input = container.querySelector('sys-input')!
      const describedBy = input.getAttribute('aria-describedby')!
      const descId =
        el.shadowRoot!.querySelector('[part="description"]')!.id
      const errorId = el.shadowRoot!.querySelector('[part="error"]')!.id
      expect(describedBy).toContain(descId)
      expect(describedBy).toContain(errorId)
      container.remove()
    })

    it('removes aria-describedby when description and error are cleared', async () => {
      const container = document.createElement('div')
      container.innerHTML = `
        <sys-field description="Help text">
          <span slot="label">Name</span>
          <sys-input></sys-input>
        </sys-field>
      `
      document.body.appendChild(container)
      el = container.querySelector('sys-field') as SysField
      await waitForSlotChange(el)

      const input = container.querySelector('sys-input')!
      expect(input.hasAttribute('aria-describedby')).toBe(true)

      el.description = undefined
      await el.updateComplete
      expect(input.hasAttribute('aria-describedby')).toBe(false)
      container.remove()
    })

    it('updates aria-describedby when error is added dynamically', async () => {
      const container = document.createElement('div')
      container.innerHTML = `
        <sys-field>
          <span slot="label">Name</span>
          <sys-input></sys-input>
        </sys-field>
      `
      document.body.appendChild(container)
      el = container.querySelector('sys-field') as SysField
      await waitForSlotChange(el)

      const input = container.querySelector('sys-input')!
      expect(input.hasAttribute('aria-describedby')).toBe(false)

      el.error = 'Required field'
      await el.updateComplete

      const errorEl = el.shadowRoot!.querySelector('[part="error"]')!
      expect(input.getAttribute('aria-describedby')).toContain(errorEl.id)
      container.remove()
    })
  })

  // ── Slot change ───────────────────────────────────
  describe('slot change', () => {
    it('handles slot change when child is added later', async () => {
      el = createElement({ description: 'Help' })
      await el.updateComplete

      const input = document.createElement('sys-input')
      el.appendChild(input)
      await waitForSlotChange(el)

      const labelId = el.shadowRoot!.querySelector('[part="label"]')!.id
      expect(input.getAttribute('aria-labelledby')).toBe(labelId)
    })

    it('applies ARIA to first slotted element only', async () => {
      el = createElement()
      await el.updateComplete

      const input1 = document.createElement('sys-input')
      const input2 = document.createElement('sys-input')
      el.appendChild(input1)
      el.appendChild(input2)
      await waitForSlotChange(el)

      const labelId = el.shadowRoot!.querySelector('[part="label"]')!.id
      expect(input1.getAttribute('aria-labelledby')).toBe(labelId)
      expect(input2.hasAttribute('aria-labelledby')).toBe(false)
    })
  })

  // ── Integration with sys-input ────────────────────
  describe('works with sys-input', () => {
    it('wraps sys-input with label and description', async () => {
      const container = document.createElement('div')
      container.innerHTML = `
        <sys-field description="Your full name">
          <span slot="label">Full Name</span>
          <sys-input placeholder="John Doe"></sys-input>
        </sys-field>
      `
      document.body.appendChild(container)
      el = container.querySelector('sys-field') as SysField
      await waitForSlotChange(el)

      const input = container.querySelector('sys-input')!
      expect(input.getAttribute('aria-labelledby')).toBeTruthy()
      expect(input.getAttribute('aria-describedby')).toBeTruthy()
      container.remove()
    })

    it('wraps sys-input with error state', async () => {
      const container = document.createElement('div')
      container.innerHTML = `
        <sys-field error="This field is required">
          <span slot="label">Email</span>
          <sys-input type="email"></sys-input>
        </sys-field>
      `
      document.body.appendChild(container)
      el = container.querySelector('sys-field') as SysField
      await waitForSlotChange(el)

      const input = container.querySelector('sys-input')!
      const errorEl = el.shadowRoot!.querySelector('[part="error"]')!
      expect(errorEl.getAttribute('role')).toBe('alert')
      expect(input.getAttribute('aria-describedby')).toContain(errorEl.id)
      container.remove()
    })
  })

  // ── Parts ─────────────────────────────────────────
  describe('parts', () => {
    it('has part="base" on outer container', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="base"]')).toBeTruthy()
    })

    it('has part="label" on label element', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="label"]')).toBeTruthy()
    })

    it('has part="content" on content wrapper', async () => {
      el = createElement()
      await el.updateComplete
      expect(
        el.shadowRoot!.querySelector('[part="content"]'),
      ).toBeTruthy()
    })

    it('has part="description" on description element', async () => {
      el = createElement({ description: 'Desc' })
      await el.updateComplete
      expect(
        el.shadowRoot!.querySelector('[part="description"]'),
      ).toBeTruthy()
    })

    it('has part="error" on error element', async () => {
      el = createElement({ error: 'Err' })
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="error"]')).toBeTruthy()
    })

    it('has part="required-indicator" on required indicator', async () => {
      el = createElement({ required: true })
      await el.updateComplete
      expect(
        el.shadowRoot!.querySelector('[part="required-indicator"]'),
      ).toBeTruthy()
    })
  })

  // ── CSS custom properties ─────────────────────────
  describe('css custom properties', () => {
    it('styles include display: block on :host', () => {
      const sheet = SysField.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('display: block')
    })

    it('styles reference danger color for error', () => {
      const sheet = SysField.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('sys-color-danger-default')
    })

    it('styles reference muted color for description', () => {
      const sheet = SysField.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('sys-color-on-surface-muted')
    })
  })

  // ── Error animations ─────────────────────────────
  describe('error animations', () => {
    it('error element has slide-in animation in styles', () => {
      const sheet = SysField.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('error-slide-in')
    })

    it('label transitions color on error state via CSS', () => {
      const sheet = SysField.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain(':host([error])')
    })

    it('required indicator has pulse animation on error', () => {
      const sheet = SysField.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('required-pulse')
    })

    it('error attribute is reflected to host', async () => {
      el = createElement({ error: 'Required' })
      await el.updateComplete
      expect(el.hasAttribute('error')).toBe(true)
    })

    it('error attribute is removed when error is cleared', async () => {
      el = createElement({ error: 'Required' })
      await el.updateComplete
      el.error = undefined
      await el.updateComplete
      expect(el.hasAttribute('error')).toBe(false)
    })

    it('description fades when error is present via CSS', () => {
      const sheet = SysField.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      // Description should have opacity transition for crossfade
      expect(cssText).toContain(':host([error])')
      expect(cssText).toContain('opacity')
    })

    it('reduced motion disables animations', () => {
      const sheet = SysField.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('prefers-reduced-motion')
    })
  })

  // ── Unique IDs ────────────────────────────────────
  describe('unique IDs', () => {
    it('generates unique IDs for label, description, and error', async () => {
      const el1 = createElement({
        description: 'Desc 1',
        error: 'Err 1',
      })
      const el2 = createElement({
        description: 'Desc 2',
        error: 'Err 2',
      })
      await el1.updateComplete
      await el2.updateComplete

      const label1 = el1.shadowRoot!.querySelector('[part="label"]')!.id
      const label2 = el2.shadowRoot!.querySelector('[part="label"]')!.id
      expect(label1).not.toBe(label2)

      const desc1 =
        el1.shadowRoot!.querySelector('[part="description"]')!.id
      const desc2 =
        el2.shadowRoot!.querySelector('[part="description"]')!.id
      expect(desc1).not.toBe(desc2)

      const error1 = el1.shadowRoot!.querySelector('[part="error"]')!.id
      const error2 = el2.shadowRoot!.querySelector('[part="error"]')!.id
      expect(error1).not.toBe(error2)

      cleanup(el1)
      cleanup(el2)
    })
  })

  // ── Accessibility ─────────────────────────────────
  describe('accessibility', () => {
    it('passes axe-core checks with label and input', async () => {
      el = createElement({ label: 'Email' })
      el.innerHTML = '<sys-input></sys-input>'
      await el.updateComplete
      await checkAccessibility(el, { disableRules: ['aria-prohibited-attr', 'label'] })
    })
  })
})
