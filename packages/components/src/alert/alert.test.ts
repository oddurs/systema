import { describe, it, expect, vi, afterEach } from 'vitest'
import { checkAccessibility } from '../test-utils/axe-helper.js'
import { SysAlert } from './alert.js'

function createElement(
  attrs: Record<string, string | boolean> = {},
): SysAlert {
  const el = document.createElement('sys-alert') as SysAlert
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

describe('sys-alert', () => {
  let el: SysAlert

  afterEach(() => {
    if (el) cleanup(el)
  })

  // ── Rendering ─────────────────────────────────────
  describe('rendering', () => {
    it('renders with default properties', async () => {
      el = createElement()
      await el.updateComplete
      const alert = el.shadowRoot!.querySelector('[part="base"]')
      expect(alert).toBeTruthy()
    })

    it('renders with variant=info by default', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.variant).toBe('info')
      expect(el.getAttribute('variant')).toBe('info')
    })

    it('renders description part with default slot', async () => {
      el = createElement()
      await el.updateComplete
      const description = el.shadowRoot!.querySelector('[part="description"]')
      expect(description).toBeTruthy()
      const slot = description!.querySelector('slot:not([name])')
      expect(slot).toBeTruthy()
    })
  })

  // ── Variants ──────────────────────────────────────
  describe('variants', () => {
    it('renders with variant=info', async () => {
      el = createElement({ variant: 'info' })
      await el.updateComplete
      expect(el.variant).toBe('info')
      expect(el.getAttribute('variant')).toBe('info')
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

    it('reflects variant to attribute', async () => {
      el = createElement()
      await el.updateComplete
      el.variant = 'error'
      await el.updateComplete
      expect(el.getAttribute('variant')).toBe('error')
    })

    it('each variant renders a default icon', async () => {
      for (const variant of ['info', 'success', 'warning', 'error'] as const) {
        const testEl = createElement({ variant })
        await testEl.updateComplete
        const icon = testEl.shadowRoot!.querySelector('[part="icon"]')
        const svg = icon!.querySelector('svg')
        expect(svg).toBeTruthy()
        cleanup(testEl)
      }
    })
  })

  // ── ARIA roles ────────────────────────────────────
  describe('aria roles', () => {
    it('info variant has role=status', async () => {
      el = createElement({ variant: 'info' })
      await el.updateComplete
      const alert = el.shadowRoot!.querySelector('[part="base"]')
      expect(alert!.getAttribute('role')).toBe('status')
    })

    it('success variant has role=status', async () => {
      el = createElement({ variant: 'success' })
      await el.updateComplete
      const alert = el.shadowRoot!.querySelector('[part="base"]')
      expect(alert!.getAttribute('role')).toBe('status')
    })

    it('warning variant has role=alert', async () => {
      el = createElement({ variant: 'warning' })
      await el.updateComplete
      const alert = el.shadowRoot!.querySelector('[part="base"]')
      expect(alert!.getAttribute('role')).toBe('alert')
    })

    it('error variant has role=alert', async () => {
      el = createElement({ variant: 'error' })
      await el.updateComplete
      const alert = el.shadowRoot!.querySelector('[part="base"]')
      expect(alert!.getAttribute('role')).toBe('alert')
    })

    it('role updates when variant changes', async () => {
      el = createElement({ variant: 'info' })
      await el.updateComplete
      let alert = el.shadowRoot!.querySelector('[part="base"]')
      expect(alert!.getAttribute('role')).toBe('status')

      el.variant = 'error'
      await el.updateComplete
      alert = el.shadowRoot!.querySelector('[part="base"]')
      expect(alert!.getAttribute('role')).toBe('alert')
    })
  })

  // ── Dismissible ───────────────────────────────────
  describe('dismissible', () => {
    it('does not show close button by default', async () => {
      el = createElement()
      await el.updateComplete
      const closeBtn = el.shadowRoot!.querySelector('[part="close-button"]')
      expect(closeBtn).toBeNull()
    })

    it('shows close button when dismissible', async () => {
      el = createElement({ dismissible: true })
      await el.updateComplete
      const closeBtn = el.shadowRoot!.querySelector('[part="close-button"]')
      expect(closeBtn).toBeTruthy()
    })

    it('close button has aria-label', async () => {
      el = createElement({ dismissible: true })
      await el.updateComplete
      const closeBtn = el.shadowRoot!.querySelector('[part="close-button"]')
      expect(closeBtn!.getAttribute('aria-label')).toBe('Dismiss')
    })

    it('fires sys-dismiss on close button click', async () => {
      el = createElement({ dismissible: true })
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-dismiss', handler)
      const closeBtn = el.shadowRoot!.querySelector('[part="close-button"]') as HTMLButtonElement
      closeBtn.click()
      expect(handler).toHaveBeenCalledTimes(1)
    })

    it('sys-dismiss event bubbles and is composed', async () => {
      el = createElement({ dismissible: true })
      await el.updateComplete
      const handler = vi.fn()
      document.addEventListener('sys-dismiss', handler)
      const closeBtn = el.shadowRoot!.querySelector('[part="close-button"]') as HTMLButtonElement
      closeBtn.click()
      expect(handler).toHaveBeenCalledTimes(1)
      const event = handler.mock.calls[0][0] as CustomEvent
      expect(event.bubbles).toBe(true)
      expect(event.composed).toBe(true)
      document.removeEventListener('sys-dismiss', handler)
    })

    it('reflects dismissible attribute', async () => {
      el = createElement()
      await el.updateComplete
      el.dismissible = true
      await el.updateComplete
      expect(el.hasAttribute('dismissible')).toBe(true)
    })
  })

  // ── Slots ─────────────────────────────────────────
  describe('slots', () => {
    it('has a default slot for description', async () => {
      el = createElement()
      await el.updateComplete
      const slot = el.shadowRoot!.querySelector('slot:not([name])')
      expect(slot).toBeTruthy()
    })

    it('has a title slot', async () => {
      el = createElement()
      await el.updateComplete
      const slot = el.shadowRoot!.querySelector('slot[name="title"]')
      expect(slot).toBeTruthy()
    })

    it('has an icon slot', async () => {
      el = createElement()
      await el.updateComplete
      const slot = el.shadowRoot!.querySelector('slot[name="icon"]')
      expect(slot).toBeTruthy()
    })

    it('has an action slot', async () => {
      el = createElement()
      await el.updateComplete
      const slot = el.shadowRoot!.querySelector('slot[name="action"]')
      expect(slot).toBeTruthy()
    })

    it('projects default slot content', async () => {
      const container = document.createElement('div')
      container.innerHTML = '<sys-alert>This is a message</sys-alert>'
      document.body.appendChild(container)
      el = container.querySelector('sys-alert') as SysAlert
      await el.updateComplete
      expect(el.textContent).toContain('This is a message')
      container.remove()
    })
  })

  // ── Parts ─────────────────────────────────────────
  describe('parts', () => {
    it('has part="alert"', async () => {
      el = createElement()
      await el.updateComplete
      const alert = el.shadowRoot!.querySelector('[part="base"]')
      expect(alert).toBeTruthy()
    })

    it('has part="icon"', async () => {
      el = createElement()
      await el.updateComplete
      const icon = el.shadowRoot!.querySelector('[part="icon"]')
      expect(icon).toBeTruthy()
    })

    it('has part="title"', async () => {
      el = createElement()
      await el.updateComplete
      const title = el.shadowRoot!.querySelector('[part="title"]')
      expect(title).toBeTruthy()
    })

    it('has part="description"', async () => {
      el = createElement()
      await el.updateComplete
      const description = el.shadowRoot!.querySelector('[part="description"]')
      expect(description).toBeTruthy()
    })

    it('has part="action"', async () => {
      el = createElement()
      await el.updateComplete
      const action = el.shadowRoot!.querySelector('[part="action"]')
      expect(action).toBeTruthy()
    })

    it('has part="close-button" when dismissible', async () => {
      el = createElement({ dismissible: true })
      await el.updateComplete
      const closeBtn = el.shadowRoot!.querySelector('[part="close-button"]')
      expect(closeBtn).toBeTruthy()
    })
  })

  // ── CSS custom properties ─────────────────────────
  describe('css custom properties', () => {
    it('styles include display: block on :host', () => {
      const sheet = SysAlert.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('display: block')
    })
  })

  // ── Accessibility ─────────────────────────────────
  describe('accessibility', () => {
    it('passes axe-core checks with info variant', async () => {
      el = createElement({ variant: 'info' })
      el.textContent = 'This is an informational message.'
      await el.updateComplete
      await checkAccessibility(el)
    })

    it('passes axe-core checks with error variant', async () => {
      el = createElement({ variant: 'error' })
      el.textContent = 'Something went wrong.'
      await el.updateComplete
      await checkAccessibility(el)
    })
  })
})
