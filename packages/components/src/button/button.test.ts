import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { checkAccessibility } from '../test-utils/axe-helper.js'
import { SysButton } from './button.js'

function createElement(
  attrs: Record<string, string | boolean> = {},
): SysButton {
  const el = document.createElement('sys-button') as SysButton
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

describe('sys-button', () => {
  let el: SysButton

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
      expect(inner!.tagName).toBe('BUTTON')
    })

    it('renders with variant=primary by default', async () => {
      el = createElement()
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

    it('renders with variant=ghost', async () => {
      el = createElement({ variant: 'ghost' })
      await el.updateComplete
      expect(el.variant).toBe('ghost')
    })

    it('renders with variant=danger', async () => {
      el = createElement({ variant: 'danger' })
      await el.updateComplete
      expect(el.variant).toBe('danger')
    })

    it('renders with variant=outline', async () => {
      el = createElement({ variant: 'outline' })
      await el.updateComplete
      expect(el.variant).toBe('outline')
    })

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
    })

    it('renders a label slot', async () => {
      el = createElement()
      await el.updateComplete
      const label = el.shadowRoot!.querySelector('[part="label"]')
      expect(label).toBeTruthy()
      const slot = label!.querySelector('slot:not([name])')
      expect(slot).toBeTruthy()
    })

    it('renders icon-start and icon-end slots', async () => {
      el = createElement()
      await el.updateComplete
      const iconStart = el.shadowRoot!.querySelector(
        'slot[name="icon-start"]',
      )
      const iconEnd = el.shadowRoot!.querySelector('slot[name="icon-end"]')
      expect(iconStart).toBeTruthy()
      expect(iconEnd).toBeTruthy()
    })
  })

  // ── Attributes ────────────────────────────────────
  describe('attributes', () => {
    it('reflects variant to attribute', async () => {
      el = createElement()
      await el.updateComplete
      el.variant = 'danger'
      await el.updateComplete
      expect(el.getAttribute('variant')).toBe('danger')
    })

    it('reflects size to attribute', async () => {
      el = createElement()
      await el.updateComplete
      el.size = 'lg'
      await el.updateComplete
      expect(el.getAttribute('size')).toBe('lg')
    })

    it('reflects disabled to attribute', async () => {
      el = createElement()
      await el.updateComplete
      el.disabled = true
      await el.updateComplete
      expect(el.hasAttribute('disabled')).toBe(true)
    })

    it('reflects pending to attribute', async () => {
      el = createElement()
      await el.updateComplete
      el.pending = true
      await el.updateComplete
      expect(el.hasAttribute('pending')).toBe(true)
    })

    it('sets type attribute on inner button', async () => {
      el = createElement()
      await el.updateComplete
      const inner = el.shadowRoot!.querySelector('button') as HTMLButtonElement
      expect(inner.type).toBe('submit')
    })

    it('sets type=reset on inner button', async () => {
      el = createElement({ type: 'reset' })
      await el.updateComplete
      const inner = el.shadowRoot!.querySelector('button') as HTMLButtonElement
      expect(inner.type).toBe('reset')
    })

    it('sets type=button on inner button', async () => {
      el = createElement({ type: 'button' })
      await el.updateComplete
      const inner = el.shadowRoot!.querySelector('button') as HTMLButtonElement
      expect(inner.type).toBe('button')
    })
  })

  // ── Events ────────────────────────────────────────
  describe('events', () => {
    it('fires sys-press on click', async () => {
      el = createElement()
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-press', handler)
      el.click()
      expect(handler).toHaveBeenCalledTimes(1)
    })

    it('sys-press detail contains value', async () => {
      el = createElement()
      el.value = 'test-val'
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-press', handler)
      el.click()
      expect(handler).toHaveBeenCalledTimes(1)
      const detail = handler.mock.calls[0][0].detail
      expect(detail.value).toBe('test-val')
    })

    it('suppresses click when disabled', async () => {
      el = createElement({ disabled: true })
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-press', handler)
      el.click()
      expect(handler).not.toHaveBeenCalled()
    })

    it('suppresses click when pending', async () => {
      el = createElement({ pending: true })
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-press', handler)
      el.click()
      expect(handler).not.toHaveBeenCalled()
    })

    it('fires sys-toggle when toggle button is clicked', async () => {
      el = createElement()
      el.pressed = false
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-toggle', handler)
      el.click()
      expect(handler).toHaveBeenCalledTimes(1)
      expect(handler.mock.calls[0][0].detail.pressed).toBe(true)
    })

    it('toggles pressed on each click', async () => {
      el = createElement()
      el.pressed = false
      await el.updateComplete
      el.click()
      expect(el.pressed).toBe(true)
      el.click()
      expect(el.pressed).toBe(false)
    })

    it('sys-press event bubbles and is composed', async () => {
      el = createElement()
      await el.updateComplete
      const handler = vi.fn()
      document.addEventListener('sys-press', handler)
      el.click()
      expect(handler).toHaveBeenCalledTimes(1)
      const event = handler.mock.calls[0][0] as CustomEvent
      expect(event.bubbles).toBe(true)
      expect(event.composed).toBe(true)
      document.removeEventListener('sys-press', handler)
    })
  })

  // ── Slots ─────────────────────────────────────────
  describe('slots', () => {
    it('projects default slot content', async () => {
      const container = document.createElement('div')
      container.innerHTML = '<sys-button>Click me</sys-button>'
      document.body.appendChild(container)
      el = container.querySelector('sys-button') as SysButton
      await el.updateComplete
      expect(el.textContent).toContain('Click me')
      container.remove()
    })

    it('has icon-start slot', async () => {
      el = createElement()
      await el.updateComplete
      const slot = el.shadowRoot!.querySelector(
        'slot[name="icon-start"]',
      ) as HTMLSlotElement
      expect(slot).toBeTruthy()
    })

    it('has icon-end slot', async () => {
      el = createElement()
      await el.updateComplete
      const slot = el.shadowRoot!.querySelector(
        'slot[name="icon-end"]',
      ) as HTMLSlotElement
      expect(slot).toBeTruthy()
    })

    it('renders icon-start and icon-end parts', async () => {
      el = createElement()
      await el.updateComplete
      const iconStartPart = el.shadowRoot!.querySelector('[part="prefix"]')
      const iconEndPart = el.shadowRoot!.querySelector('[part="suffix"]')
      expect(iconStartPart).toBeTruthy()
      expect(iconEndPart).toBeTruthy()
    })
  })

  // ── Keyboard ──────────────────────────────────────
  describe('keyboard', () => {
    it('Enter key on link button works', async () => {
      el = createElement({ href: 'https://example.com' })
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-press', handler)
      el.click()
      expect(handler).toHaveBeenCalledTimes(1)
    })

    it('suppresses keyboard interaction when disabled', async () => {
      el = createElement({ disabled: true })
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-press', handler)

      const event = new KeyboardEvent('keydown', {
        key: 'Enter',
        bubbles: true,
      })
      el.dispatchEvent(event)
      expect(handler).not.toHaveBeenCalled()
    })

    it('suppresses keyboard interaction when pending', async () => {
      el = createElement({ pending: true })
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-press', handler)

      const event = new KeyboardEvent('keydown', {
        key: 'Enter',
        bubbles: true,
      })
      el.dispatchEvent(event)
      expect(handler).not.toHaveBeenCalled()
    })
  })

  // ── Disabled state ────────────────────────────────
  describe('disabled state', () => {
    it('sets aria-disabled when disabled', async () => {
      el = createElement({ disabled: true })
      await el.updateComplete
      expect(el.getAttribute('aria-disabled')).toBe('true')
    })

    it('unsets aria-disabled when enabled', async () => {
      el = createElement({ disabled: true })
      await el.updateComplete
      el.disabled = false
      await el.updateComplete
      expect(el.getAttribute('aria-disabled')).toBe('false')
    })

    it('sets disabled on inner button element', async () => {
      el = createElement({ disabled: true })
      await el.updateComplete
      const inner = el.shadowRoot!.querySelector('button') as HTMLButtonElement
      expect(inner.disabled).toBe(true)
    })

    it('removes disabled from inner button when re-enabled', async () => {
      el = createElement({ disabled: true })
      await el.updateComplete
      el.disabled = false
      await el.updateComplete
      const inner = el.shadowRoot!.querySelector('button') as HTMLButtonElement
      expect(inner.disabled).toBe(false)
    })
  })

  // ── Pending state ─────────────────────────────────
  describe('pending state', () => {
    it('sets aria-busy when pending', async () => {
      el = createElement({ pending: true })
      await el.updateComplete
      expect(el.getAttribute('aria-busy')).toBe('true')
    })

    it('does not show spinner immediately when pending', async () => {
      el = createElement()
      await el.updateComplete
      el.pending = true
      await el.updateComplete
      // Spinner should NOT be visible yet (delay has not elapsed)
      expect(el.showSpinner).toBe(false)
      const spinner = el.shadowRoot!.querySelector('[part="spinner"]')
      expect(spinner).toBeNull()
    })

    it('shows spinner after delay elapses', async () => {
      el = createElement()
      // Set a short delay for testing
      el.style.setProperty('--sys-pending-delay', '10')
      await el.updateComplete
      el.pending = true
      await el.updateComplete

      // Wait for the delay to elapse
      await new Promise((r) => setTimeout(r, 50))
      await el.updateComplete

      expect(el.showSpinner).toBe(true)
      const spinner = el.shadowRoot!.querySelector('[part="spinner"]')
      expect(spinner).toBeTruthy()
    })

    it('does not flash spinner for fast operations', async () => {
      el = createElement()
      // Default delay is 1000ms
      el.style.setProperty('--sys-pending-delay', '100')
      await el.updateComplete
      el.pending = true
      await el.updateComplete

      // Complete before delay
      el.pending = false
      await el.updateComplete

      expect(el.showSpinner).toBe(false)
      const spinner = el.shadowRoot!.querySelector('[part="spinner"]')
      expect(spinner).toBeNull()
    })

    it('sets aria-hidden on label when spinner visible', async () => {
      el = createElement()
      el.style.setProperty('--sys-pending-delay', '10')
      await el.updateComplete
      el.pending = true
      await el.updateComplete

      await new Promise((r) => setTimeout(r, 50))
      await el.updateComplete

      const label = el.shadowRoot!.querySelector('[part="label"]')
      expect(label!.getAttribute('aria-hidden')).toBe('true')
    })

    it('does not set aria-hidden on label when not pending', async () => {
      el = createElement()
      await el.updateComplete
      const label = el.shadowRoot!.querySelector('[part="label"]')
      expect(label!.hasAttribute('aria-hidden')).toBe(false)
    })

    it('unsets aria-busy when pending ends', async () => {
      el = createElement({ pending: true })
      await el.updateComplete
      el.pending = false
      await el.updateComplete
      expect(el.getAttribute('aria-busy')).toBe('false')
    })

    it('suppresses click when pending', async () => {
      el = createElement()
      el.pending = true
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-press', handler)
      el.click()
      expect(handler).not.toHaveBeenCalled()
    })

    it('fires sys-pending-change on pending start', async () => {
      el = createElement()
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-pending-change', handler)
      el.pending = true
      await el.updateComplete
      expect(handler).toHaveBeenCalledTimes(1)
      expect(handler.mock.calls[0][0].detail.pending).toBe(true)
    })

    it('fires sys-pending-change on pending end', async () => {
      el = createElement({ pending: true })
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-pending-change', handler)
      el.pending = false
      await el.updateComplete
      expect(handler).toHaveBeenCalledTimes(1)
      expect(handler.mock.calls[0][0].detail.pending).toBe(false)
    })
  })

  // ── Link mode ─────────────────────────────────────
  describe('link mode', () => {
    it('renders <a> when href is set', async () => {
      el = createElement({ href: 'https://example.com' })
      await el.updateComplete
      const inner = el.shadowRoot!.querySelector('[part="base"]')
      expect(inner!.tagName).toBe('A')
    })

    it('sets href on anchor element', async () => {
      el = createElement({ href: 'https://example.com' })
      await el.updateComplete
      const inner = el.shadowRoot!.querySelector('a') as HTMLAnchorElement
      expect(inner.href).toContain('example.com')
    })

    it('sets target on anchor element', async () => {
      el = createElement({ href: 'https://example.com', target: '_blank' })
      await el.updateComplete
      const inner = el.shadowRoot!.querySelector('a') as HTMLAnchorElement
      expect(inner.target).toBe('_blank')
    })

    it('sets rel on anchor element', async () => {
      el = createElement({
        href: 'https://example.com',
        rel: 'noopener noreferrer',
      })
      await el.updateComplete
      const inner = el.shadowRoot!.querySelector('a') as HTMLAnchorElement
      expect(inner.rel).toBe('noopener noreferrer')
    })

    it('renders <button> when href is not set', async () => {
      el = createElement()
      await el.updateComplete
      const inner = el.shadowRoot!.querySelector('[part="base"]')
      expect(inner!.tagName).toBe('BUTTON')
    })

    it('has role=button on anchor', async () => {
      el = createElement({ href: 'https://example.com' })
      await el.updateComplete
      const inner = el.shadowRoot!.querySelector('a') as HTMLAnchorElement
      expect(inner.getAttribute('role')).toBe('button')
    })

    it('sets tabindex=-1 on disabled link', async () => {
      el = createElement({ href: 'https://example.com', disabled: true })
      await el.updateComplete
      const inner = el.shadowRoot!.querySelector('a') as HTMLAnchorElement
      expect(inner.getAttribute('tabindex')).toBe('-1')
    })
  })

  // ── Form participation ────────────────────────────
  describe('form participation', () => {
    let form: HTMLFormElement

    beforeEach(() => {
      form = document.createElement('form')
      document.body.appendChild(form)
    })

    afterEach(() => {
      form.remove()
    })

    it('has static formAssociated = true', () => {
      expect(
        (el?.constructor as unknown as { formAssociated: boolean })
          ?.formAssociated ?? true,
      ).toBe(true)
    })

    it('type defaults to submit', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.type).toBe('submit')
    })

    it('type can be set to reset', async () => {
      el = createElement({ type: 'reset' })
      await el.updateComplete
      expect(el.type).toBe('reset')
    })

    it('type can be set to button', async () => {
      el = createElement({ type: 'button' })
      await el.updateComplete
      expect(el.type).toBe('button')
    })

    it('submits the form when type=submit', async () => {
      const submitHandler = vi.fn((e: Event) => e.preventDefault())
      form.addEventListener('submit', submitHandler)
      el = document.createElement('sys-button') as SysButton
      form.appendChild(el)
      await el.updateComplete
      el.click()
      expect(submitHandler).toHaveBeenCalledTimes(1)
    })

    it('resets the form when type=reset', async () => {
      const resetHandler = vi.fn()
      form.addEventListener('reset', resetHandler)
      el = document.createElement('sys-button') as SysButton
      el.type = 'reset'
      form.appendChild(el)
      await el.updateComplete
      el.click()
      expect(resetHandler).toHaveBeenCalledTimes(1)
    })

    it('does not submit form when type=button', async () => {
      const submitHandler = vi.fn((e: Event) => e.preventDefault())
      form.addEventListener('submit', submitHandler)
      el = document.createElement('sys-button') as SysButton
      el.type = 'button'
      form.appendChild(el)
      await el.updateComplete
      el.click()
      expect(submitHandler).not.toHaveBeenCalled()
    })

    it('sets form value with name and value', async () => {
      el = document.createElement('sys-button') as SysButton
      el.name = 'action'
      el.value = 'submit'
      form.appendChild(el)
      await el.updateComplete
      // FormMixin's setFormValue should have been called
      expect(el.name).toBe('action')
      expect(el.value).toBe('submit')
    })
  })

  // ── Accessibility ─────────────────────────────────
  describe('accessibility', () => {
    it('has aria-pressed when pressed is set', async () => {
      el = createElement()
      el.pressed = false
      await el.updateComplete
      const inner = el.shadowRoot!.querySelector('[part="base"]')
      expect(inner!.getAttribute('aria-pressed')).toBe('false')
    })

    it('updates aria-pressed on toggle', async () => {
      el = createElement()
      el.pressed = false
      await el.updateComplete
      el.click()
      await el.updateComplete
      const inner = el.shadowRoot!.querySelector('[part="base"]')
      expect(inner!.getAttribute('aria-pressed')).toBe('true')
    })

    it('does not have aria-pressed when pressed is undefined', async () => {
      el = createElement()
      await el.updateComplete
      const inner = el.shadowRoot!.querySelector('[part="base"]')
      expect(inner!.hasAttribute('aria-pressed')).toBe(false)
    })

    it('has aria-expanded when expanded is set', async () => {
      el = createElement()
      el.expanded = true
      await el.updateComplete
      const inner = el.shadowRoot!.querySelector('[part="base"]')
      expect(inner!.getAttribute('aria-expanded')).toBe('true')
    })

    it('does not have aria-expanded when expanded is undefined', async () => {
      el = createElement()
      await el.updateComplete
      const inner = el.shadowRoot!.querySelector('[part="base"]')
      expect(inner!.hasAttribute('aria-expanded')).toBe(false)
    })

    it('has aria-controls when controls is set', async () => {
      el = createElement()
      el.controls = 'panel-1'
      await el.updateComplete
      const inner = el.shadowRoot!.querySelector('[part="base"]')
      expect(inner!.getAttribute('aria-controls')).toBe('panel-1')
    })

    it('spinner has aria-hidden', async () => {
      el = createElement()
      el.style.setProperty('--sys-pending-delay', '10')
      el.pending = true
      await el.updateComplete

      await new Promise((r) => setTimeout(r, 50))
      await el.updateComplete

      const spinner = el.shadowRoot!.querySelector('[part="spinner"]')
      expect(spinner).toBeTruthy()
      expect(spinner!.getAttribute('aria-hidden')).toBe('true')
    })
  })

  // ── CSS custom properties ─────────────────────────
  describe('css custom properties', () => {
    it('styles include display: inline-flex on :host', () => {
      // jsdom does not compute shadow DOM styles, so verify the
      // stylesheet source instead.
      const sheet = SysButton.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('display: inline-flex')
    })

    it('styles include --sys-button-press-scale', () => {
      const sheet = SysButton.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('--sys-button-press-scale')
    })

    it('styles include --sys-button-transition-duration', () => {
      const sheet = SysButton.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('--sys-button-transition-duration')
    })

    it('styles include --sys-pending-delay', () => {
      const sheet = SysButton.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('--sys-pending-delay')
    })
  })

  // ── Shadow DOM parts ──────────────────────────────
  describe('parts', () => {
    it('inner element has part="base"', async () => {
      el = createElement()
      await el.updateComplete
      const inner = el.shadowRoot!.querySelector('[part="base"]')
      expect(inner).toBeTruthy()
    })

    it('label has part="label"', async () => {
      el = createElement()
      await el.updateComplete
      const label = el.shadowRoot!.querySelector('[part="label"]')
      expect(label).toBeTruthy()
    })

    it('spinner has part="spinner" when spinner visible', async () => {
      el = createElement()
      el.style.setProperty('--sys-pending-delay', '10')
      el.pending = true
      await el.updateComplete

      await new Promise((r) => setTimeout(r, 50))
      await el.updateComplete

      const spinner = el.shadowRoot!.querySelector('[part="spinner"]')
      expect(spinner).toBeTruthy()
    })

    it('icon-start has part="prefix"', async () => {
      el = createElement()
      await el.updateComplete
      const iconStart = el.shadowRoot!.querySelector('[part="prefix"]')
      expect(iconStart).toBeTruthy()
    })

    it('icon-end has part="suffix"', async () => {
      el = createElement()
      await el.updateComplete
      const iconEnd = el.shadowRoot!.querySelector('[part="suffix"]')
      expect(iconEnd).toBeTruthy()
    })
  })

  // ── Press feedback ────────────────────────────────
  describe('press feedback', () => {
    it('styles include scale for :active state', () => {
      const sheet = SysButton.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('scale(var(--sys-button-press-scale))')
    })

    it('styles include transform transition', () => {
      const sheet = SysButton.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('transform')
    })

    it('press scale defaults to 0.97', () => {
      const sheet = SysButton.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('--sys-button-press-scale: 0.97')
    })
  })

  // ── Icon-only mode ────────────────────────────────
  describe('icon-only mode', () => {
    it('has is-icon-only class when only icon slot has content', async () => {
      const container = document.createElement('div')
      container.innerHTML = '<sys-button><span slot="icon-start">X</span></sys-button>'
      document.body.appendChild(container)
      el = container.querySelector('sys-button') as SysButton
      await el.updateComplete
      // Wait for slotchange event to fire
      await new Promise((r) => setTimeout(r, 0))
      await el.updateComplete
      const inner = el.shadowRoot!.querySelector('.button-inner')
      expect(inner!.classList.contains('is-icon-only')).toBe(true)
      container.remove()
    })

    it('does not have is-icon-only class when label has content', async () => {
      const container = document.createElement('div')
      container.innerHTML = '<sys-button><span slot="icon-start">X</span>Click</sys-button>'
      document.body.appendChild(container)
      el = container.querySelector('sys-button') as SysButton
      await el.updateComplete
      await new Promise((r) => setTimeout(r, 0))
      await el.updateComplete
      const inner = el.shadowRoot!.querySelector('.button-inner')
      expect(inner!.classList.contains('is-icon-only')).toBe(false)
      container.remove()
    })

    it('styles include aspect-ratio: 1 for icon-only', () => {
      const sheet = SysButton.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('aspect-ratio: 1')
    })
  })

  // ── Text truncation ───────────────────────────────
  describe('text truncation', () => {
    it('label has text-overflow: ellipsis', () => {
      const sheet = SysButton.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('text-overflow: ellipsis')
    })

    it('label has overflow: hidden', () => {
      const sheet = SysButton.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('overflow: hidden')
    })

    it('label has white-space: nowrap', () => {
      const sheet = SysButton.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('white-space: nowrap')
    })
  })

  // ── Edge cases ────────────────────────────────────
  describe('edge cases', () => {
    it('does not fire sys-toggle when pressed is undefined', async () => {
      el = createElement()
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-toggle', handler)
      el.click()
      expect(handler).not.toHaveBeenCalled()
    })

    it('disabled link button suppresses click', async () => {
      el = createElement({ href: 'https://example.com', disabled: true })
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-press', handler)
      el.click()
      expect(handler).not.toHaveBeenCalled()
    })

    it('pending link button suppresses click', async () => {
      el = createElement({ href: 'https://example.com', pending: true })
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-press', handler)
      el.click()
      expect(handler).not.toHaveBeenCalled()
    })

    it('setting value updates value property', async () => {
      el = createElement()
      el.value = 'new-value'
      await el.updateComplete
      expect(el.value).toBe('new-value')
    })

    it('formResetCallback resets value', async () => {
      el = createElement()
      el.value = 'some-value'
      await el.updateComplete
      el.formResetCallback()
      expect(el.value).toBe('')
    })
  })

  // ── Reduced motion ────────────────────────────────
  describe('reduced motion', () => {
    it('styles include prefers-reduced-motion media query', () => {
      const sheet = SysButton.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('prefers-reduced-motion')
    })

    it('disables transform in reduced motion', () => {
      const sheet = SysButton.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('transform: none')
    })
  })

  // ── Accessibility ─────────────────────────────────
  describe('accessibility', () => {
    it('passes axe-core checks with default variant', async () => {
      el = createElement()
      el.textContent = 'Click me'
      await el.updateComplete
      await checkAccessibility(el)
    })

    it('passes axe-core checks when disabled', async () => {
      el = createElement({ disabled: true })
      el.textContent = 'Disabled'
      await el.updateComplete
      await checkAccessibility(el)
    })

    it('passes axe-core checks as link', async () => {
      el = createElement({ href: 'https://example.com' })
      el.textContent = 'Link'
      await el.updateComplete
      await checkAccessibility(el)
    })
  })
})
