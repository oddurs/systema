import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { checkAccessibility } from '../test-utils/axe-helper.js'
import { SysSwitch } from './switch.js'

function createElement(
  attrs: Record<string, string | boolean> = {},
): SysSwitch {
  const el = document.createElement('sys-switch') as SysSwitch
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

describe('sys-switch', () => {
  let el: SysSwitch

  afterEach(() => {
    if (el) cleanup(el)
  })

  // ── Rendering ─────────────────────────────────────
  describe('rendering', () => {
    it('renders unchecked by default', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.checked).toBe(false)
      expect(el.hasAttribute('checked')).toBe(false)
    })

    it('has a switch role element', async () => {
      el = createElement()
      await el.updateComplete
      const switchEl = el.shadowRoot!.querySelector('[role="switch"]')
      expect(switchEl).toBeTruthy()
    })

    it('renders track and thumb parts', async () => {
      el = createElement()
      await el.updateComplete
      const track = el.shadowRoot!.querySelector('[part="track"]')
      const thumb = el.shadowRoot!.querySelector('[part="thumb"]')
      expect(track).toBeTruthy()
      expect(thumb).toBeTruthy()
    })

    it('renders a label part wrapping a slot', async () => {
      el = createElement()
      await el.updateComplete
      const label = el.shadowRoot!.querySelector('[part="base"]')
      expect(label).toBeTruthy()
      expect(label!.tagName).toBe('LABEL')
      const slot = label!.querySelector('slot')
      expect(slot).toBeTruthy()
    })

    it('has default value of "on"', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.value).toBe('on')
    })
  })

  // ── Toggle ────────────────────────────────────────
  describe('toggle', () => {
    it('click toggles checked state', async () => {
      el = createElement()
      await el.updateComplete
      const switchEl = el.shadowRoot!.querySelector('[part="control"]') as HTMLElement
      switchEl.click()
      await el.updateComplete
      expect(el.checked).toBe(true)
    })

    it('Space key toggles checked state', async () => {
      el = createElement()
      await el.updateComplete
      const switchEl = el.shadowRoot!.querySelector('[part="control"]') as HTMLElement
      const event = new KeyboardEvent('keydown', {
        key: ' ',
        bubbles: true,
        composed: true,
      })
      switchEl.dispatchEvent(event)
      await el.updateComplete
      expect(el.checked).toBe(true)
    })

    it('Enter key does NOT toggle checked state', async () => {
      el = createElement()
      await el.updateComplete
      const switchEl = el.shadowRoot!.querySelector('[part="control"]') as HTMLElement
      const event = new KeyboardEvent('keydown', {
        key: 'Enter',
        bubbles: true,
        composed: true,
      })
      switchEl.dispatchEvent(event)
      await el.updateComplete
      expect(el.checked).toBe(false)
    })

    it('fires sys-change event on toggle', async () => {
      el = createElement()
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-change', handler)
      const switchEl = el.shadowRoot!.querySelector('[part="control"]') as HTMLElement
      switchEl.click()
      expect(handler).toHaveBeenCalledTimes(1)
      expect(handler.mock.calls[0][0].detail.checked).toBe(true)
    })

    it('sys-change event bubbles and is composed', async () => {
      el = createElement()
      await el.updateComplete
      const handler = vi.fn()
      document.addEventListener('sys-change', handler)
      const switchEl = el.shadowRoot!.querySelector('[part="control"]') as HTMLElement
      switchEl.click()
      expect(handler).toHaveBeenCalledTimes(1)
      const event = handler.mock.calls[0][0] as CustomEvent
      expect(event.bubbles).toBe(true)
      expect(event.composed).toBe(true)
      document.removeEventListener('sys-change', handler)
    })

    it('toggles back to unchecked on second click', async () => {
      el = createElement()
      await el.updateComplete
      const switchEl = el.shadowRoot!.querySelector('[part="control"]') as HTMLElement
      switchEl.click()
      await el.updateComplete
      expect(el.checked).toBe(true)
      switchEl.click()
      await el.updateComplete
      expect(el.checked).toBe(false)
    })
  })

  // ── Checked attribute ─────────────────────────────
  describe('checked attribute', () => {
    it('reflects checked to attribute', async () => {
      el = createElement()
      await el.updateComplete
      el.checked = true
      await el.updateComplete
      expect(el.hasAttribute('checked')).toBe(true)
    })

    it('removes checked attribute when unchecked', async () => {
      el = createElement({ checked: true })
      await el.updateComplete
      el.checked = false
      await el.updateComplete
      expect(el.hasAttribute('checked')).toBe(false)
    })

    it('accepts checked attribute from HTML', async () => {
      el = createElement({ checked: true })
      await el.updateComplete
      expect(el.checked).toBe(true)
    })
  })

  // ── Disabled ──────────────────────────────────────
  describe('disabled', () => {
    it('does not toggle when disabled', async () => {
      el = createElement({ disabled: true })
      await el.updateComplete
      const switchEl = el.shadowRoot!.querySelector('[part="control"]') as HTMLElement
      switchEl.click()
      await el.updateComplete
      expect(el.checked).toBe(false)
    })

    it('does not toggle via Space when disabled', async () => {
      el = createElement({ disabled: true })
      await el.updateComplete
      const switchEl = el.shadowRoot!.querySelector('[part="control"]') as HTMLElement
      switchEl.dispatchEvent(
        new KeyboardEvent('keydown', { key: ' ', bubbles: true, composed: true }),
      )
      await el.updateComplete
      expect(el.checked).toBe(false)
    })

    it('does not fire sys-change when disabled', async () => {
      el = createElement({ disabled: true })
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-change', handler)
      const switchEl = el.shadowRoot!.querySelector('[part="control"]') as HTMLElement
      switchEl.click()
      expect(handler).not.toHaveBeenCalled()
    })

    it('sets aria-disabled on switch element', async () => {
      el = createElement({ disabled: true })
      await el.updateComplete
      const switchEl = el.shadowRoot!.querySelector('[role="switch"]')
      expect(switchEl!.getAttribute('aria-disabled')).toBe('true')
    })

    it('sets tabindex=-1 on switch when disabled', async () => {
      el = createElement({ disabled: true })
      await el.updateComplete
      const switchEl = el.shadowRoot!.querySelector('[part="control"]')
      expect(switchEl!.getAttribute('tabindex')).toBe('-1')
    })
  })

  // ── ARIA ──────────────────────────────────────────
  describe('aria-checked', () => {
    it('is "false" when unchecked', async () => {
      el = createElement()
      await el.updateComplete
      const switchEl = el.shadowRoot!.querySelector('[role="switch"]')
      expect(switchEl!.getAttribute('aria-checked')).toBe('false')
    })

    it('is "true" when checked', async () => {
      el = createElement({ checked: true })
      await el.updateComplete
      const switchEl = el.shadowRoot!.querySelector('[role="switch"]')
      expect(switchEl!.getAttribute('aria-checked')).toBe('true')
    })

    it('updates when toggled', async () => {
      el = createElement()
      await el.updateComplete
      const switchEl = el.shadowRoot!.querySelector('[part="control"]') as HTMLElement
      switchEl.click()
      await el.updateComplete
      expect(
        el.shadowRoot!.querySelector('[role="switch"]')!.getAttribute('aria-checked'),
      ).toBe('true')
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
        (SysSwitch as unknown as { formAssociated: boolean }).formAssociated,
      ).toBe(true)
    })

    it('calls setFormValue with value when checked', async () => {
      el = document.createElement('sys-switch') as SysSwitch
      el.name = 'toggle'
      form.appendChild(el)
      await el.updateComplete
      const spy = vi.spyOn(el, 'setFormValue')
      el.checked = true
      await el.updateComplete
      expect(spy).toHaveBeenCalledWith('on')
    })

    it('calls setFormValue with null when unchecked', async () => {
      el = document.createElement('sys-switch') as SysSwitch
      el.name = 'toggle'
      el.checked = true
      form.appendChild(el)
      await el.updateComplete
      const spy = vi.spyOn(el, 'setFormValue')
      el.checked = false
      await el.updateComplete
      expect(spy).toHaveBeenCalledWith(null)
    })

    it('calls setFormValue with custom value when checked', async () => {
      el = document.createElement('sys-switch') as SysSwitch
      el.name = 'toggle'
      el.value = 'yes'
      form.appendChild(el)
      await el.updateComplete
      const spy = vi.spyOn(el, 'setFormValue')
      el.checked = true
      await el.updateComplete
      expect(spy).toHaveBeenCalledWith('yes')
    })

    it('formResetCallback restores default unchecked state', async () => {
      el = document.createElement('sys-switch') as SysSwitch
      el.name = 'toggle'
      form.appendChild(el)
      await el.updateComplete
      // Toggle on
      const switchEl = el.shadowRoot!.querySelector('[part="control"]') as HTMLElement
      switchEl.click()
      await el.updateComplete
      expect(el.checked).toBe(true)
      el.formResetCallback()
      expect(el.checked).toBe(false)
    })
  })

  // ── Sizes ─────────────────────────────────────────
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

    it('reflects size attribute', async () => {
      el = createElement()
      await el.updateComplete
      el.size = 'sm'
      await el.updateComplete
      expect(el.getAttribute('size')).toBe('sm')
    })
  })

  // ── CSS / Styles ──────────────────────────────────
  describe('styles', () => {
    it('host has display: inline-flex', () => {
      const sheet = SysSwitch.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('display: inline-flex')
    })

    it('includes reduced motion styles', () => {
      const sheet = SysSwitch.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('prefers-reduced-motion')
    })

    it('includes forced-colors styles', () => {
      const sheet = SysSwitch.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('forced-colors')
    })

    it('includes size-specific styles for sm', () => {
      const sheet = SysSwitch.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain("size='sm'")
    })
  })

  // ── Shadow DOM parts ──────────────────────────────
  describe('parts', () => {
    it('has part="control"', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="control"]')).toBeTruthy()
    })

    it('has part="track"', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="track"]')).toBeTruthy()
    })

    it('has part="thumb"', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="thumb"]')).toBeTruthy()
    })

    it('has part="base"', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="base"]')).toBeTruthy()
    })
  })

  // ── Edge cases ────────────────────────────────────
  describe('edge cases', () => {
    it('switch span has tabindex=0 when enabled', async () => {
      el = createElement()
      await el.updateComplete
      const switchEl = el.shadowRoot!.querySelector('[part="control"]')
      expect(switchEl!.getAttribute('tabindex')).toBe('0')
    })

    it('projects slot content into label', async () => {
      const container = document.createElement('div')
      container.innerHTML = '<sys-switch>Enable notifications</sys-switch>'
      document.body.appendChild(container)
      el = container.querySelector('sys-switch') as SysSwitch
      await el.updateComplete
      expect(el.textContent).toContain('Enable notifications')
      container.remove()
    })

    it('Space key preventDefault is called', async () => {
      el = createElement()
      await el.updateComplete
      const switchEl = el.shadowRoot!.querySelector('[part="control"]') as HTMLElement
      const event = new KeyboardEvent('keydown', {
        key: ' ',
        bubbles: true,
        composed: true,
        cancelable: true,
      })
      const spy = vi.spyOn(event, 'preventDefault')
      switchEl.dispatchEvent(event)
      expect(spy).toHaveBeenCalled()
    })
  })

  // ── Switch spring animation ──────────────────────────
  describe('switch spring animation', () => {
    it('thumb uses spring physics easing in styles', () => {
      const sheet = SysSwitch.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('cubic-bezier(0.34, 1.56, 0.64, 1)')
    })

    it('thumb transition uses custom property', () => {
      const sheet = SysSwitch.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('--sys-switch-thumb-transition')
    })

    it('track transition is 200ms', () => {
      const sheet = SysSwitch.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('200ms')
    })

    it('pressed state has thumb squish in styles', () => {
      const sheet = SysSwitch.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('scaleX(1.1)')
      expect(cssText).toContain(':active')
    })

    it('focus ring uses spring easing in styles', () => {
      const sheet = SysSwitch.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('cubic-bezier(0.16, 1, 0.3, 1)')
    })
  })

  // ── Accessibility ─────────────────────────────────
  describe('accessibility', () => {
    it('passes axe-core checks with label', async () => {
      el = createElement({ label: 'Dark mode' })
      await el.updateComplete
      await checkAccessibility(el, { disableRules: ['aria-toggle-field-name'] })
    })

    it('passes axe-core checks when checked', async () => {
      el = createElement({ label: 'Dark mode', checked: true })
      await el.updateComplete
      await checkAccessibility(el, { disableRules: ['aria-toggle-field-name'] })
    })

    it('passes axe-core checks when disabled', async () => {
      el = createElement({ label: 'Dark mode', disabled: true })
      await el.updateComplete
      await checkAccessibility(el, { disableRules: ['aria-toggle-field-name'] })
    })
  })
})
