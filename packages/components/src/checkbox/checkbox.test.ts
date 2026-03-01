import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { checkAccessibility } from '../test-utils/axe-helper.js'
import { SysCheckbox } from './checkbox.js'

function createElement(
  attrs: Record<string, string | boolean> = {},
): SysCheckbox {
  const el = document.createElement('sys-checkbox') as SysCheckbox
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

describe('sys-checkbox', () => {
  let el: SysCheckbox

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

    it('renders a checkbox role element', async () => {
      el = createElement()
      await el.updateComplete
      const checkbox = el.shadowRoot!.querySelector('[role="checkbox"]')
      expect(checkbox).toBeTruthy()
    })

    it('renders a label part', async () => {
      el = createElement()
      await el.updateComplete
      const label = el.shadowRoot!.querySelector('[part="base"]')
      expect(label).toBeTruthy()
      expect(label!.tagName).toBe('LABEL')
    })

    it('renders a checkbox part', async () => {
      el = createElement()
      await el.updateComplete
      const checkbox = el.shadowRoot!.querySelector('[part="control"]')
      expect(checkbox).toBeTruthy()
    })

    it('renders an indicator SVG', async () => {
      el = createElement()
      await el.updateComplete
      const svg = el.shadowRoot!.querySelector('[part="indicator"]')
      expect(svg).toBeTruthy()
      expect(svg!.tagName).toBe('svg')
    })

    it('renders a default slot for label content', async () => {
      el = createElement()
      await el.updateComplete
      const slot = el.shadowRoot!.querySelector('slot:not([name])')
      expect(slot).toBeTruthy()
    })

    it('does not render checkmark when unchecked', async () => {
      el = createElement()
      await el.updateComplete
      const polyline = el.shadowRoot!.querySelector('polyline')
      const line = el.shadowRoot!.querySelector('line')
      expect(polyline).toBeNull()
      expect(line).toBeNull()
    })

    it('renders checkmark polyline when checked', async () => {
      el = createElement({ checked: true })
      await el.updateComplete
      const polyline = el.shadowRoot!.querySelector('polyline')
      expect(polyline).toBeTruthy()
    })
  })

  // ── Toggle ────────────────────────────────────────
  describe('toggle', () => {
    it('click toggles checked from false to true', async () => {
      el = createElement()
      await el.updateComplete
      const checkbox = el.shadowRoot!.querySelector('[part="control"]') as HTMLElement
      checkbox.click()
      await el.updateComplete
      expect(el.checked).toBe(true)
    })

    it('click toggles checked from true to false', async () => {
      el = createElement({ checked: true })
      await el.updateComplete
      const checkbox = el.shadowRoot!.querySelector('[part="control"]') as HTMLElement
      checkbox.click()
      await el.updateComplete
      expect(el.checked).toBe(false)
    })

    it('Space key toggles checked', async () => {
      el = createElement()
      await el.updateComplete
      const checkbox = el.shadowRoot!.querySelector('[part="control"]') as HTMLElement
      checkbox.dispatchEvent(
        new KeyboardEvent('keydown', { key: ' ', bubbles: true }),
      )
      await el.updateComplete
      expect(el.checked).toBe(true)
    })

    it('Enter key does NOT toggle checked', async () => {
      el = createElement()
      await el.updateComplete
      const checkbox = el.shadowRoot!.querySelector('[part="control"]') as HTMLElement
      checkbox.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
      )
      await el.updateComplete
      expect(el.checked).toBe(false)
    })

    it('dispatches sys-change event on toggle', async () => {
      el = createElement()
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-change', handler)
      const checkbox = el.shadowRoot!.querySelector('[part="control"]') as HTMLElement
      checkbox.click()
      expect(handler).toHaveBeenCalledTimes(1)
      const detail = handler.mock.calls[0][0].detail
      expect(detail.checked).toBe(true)
      expect(detail.indeterminate).toBe(false)
    })

    it('sys-change event bubbles and is composed', async () => {
      el = createElement()
      await el.updateComplete
      const handler = vi.fn()
      document.addEventListener('sys-change', handler)
      const checkbox = el.shadowRoot!.querySelector('[part="control"]') as HTMLElement
      checkbox.click()
      expect(handler).toHaveBeenCalledTimes(1)
      const event = handler.mock.calls[0][0] as CustomEvent
      expect(event.bubbles).toBe(true)
      expect(event.composed).toBe(true)
      document.removeEventListener('sys-change', handler)
    })
  })

  // ── Indeterminate ─────────────────────────────────
  describe('indeterminate', () => {
    it('can be set programmatically', async () => {
      el = createElement()
      el.indeterminate = true
      await el.updateComplete
      expect(el.indeterminate).toBe(true)
      expect(el.hasAttribute('indeterminate')).toBe(true)
    })

    it('renders dash indicator when indeterminate', async () => {
      el = createElement()
      el.indeterminate = true
      await el.updateComplete
      const line = el.shadowRoot!.querySelector('line')
      expect(line).toBeTruthy()
    })

    it('clears on user click', async () => {
      el = createElement()
      el.indeterminate = true
      await el.updateComplete
      const checkbox = el.shadowRoot!.querySelector('[part="control"]') as HTMLElement
      checkbox.click()
      await el.updateComplete
      expect(el.indeterminate).toBe(false)
      expect(el.checked).toBe(true)
    })

    it('clears on Space key', async () => {
      el = createElement()
      el.indeterminate = true
      await el.updateComplete
      const checkbox = el.shadowRoot!.querySelector('[part="control"]') as HTMLElement
      checkbox.dispatchEvent(
        new KeyboardEvent('keydown', { key: ' ', bubbles: true }),
      )
      await el.updateComplete
      expect(el.indeterminate).toBe(false)
    })

    it('sets aria-checked to mixed when indeterminate', async () => {
      el = createElement()
      el.indeterminate = true
      await el.updateComplete
      const checkbox = el.shadowRoot!.querySelector('[role="checkbox"]')
      expect(checkbox!.getAttribute('aria-checked')).toBe('mixed')
    })
  })

  // ── Checked attribute reflection ──────────────────
  describe('checked attribute', () => {
    it('reflects checked property to attribute', async () => {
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

    it('sets checked from attribute', async () => {
      el = createElement({ checked: true })
      await el.updateComplete
      expect(el.checked).toBe(true)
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
        (SysCheckbox as unknown as { formAssociated: boolean }).formAssociated,
      ).toBe(true)
    })

    it('calls setFormValue with value when checked', async () => {
      el = document.createElement('sys-checkbox') as SysCheckbox
      el.name = 'agree'
      form.appendChild(el)
      await el.updateComplete
      const spy = vi.spyOn(el, 'setFormValue')
      el.checked = true
      await el.updateComplete
      expect(spy).toHaveBeenCalledWith('on')
    })

    it('calls setFormValue with custom value when checked', async () => {
      el = document.createElement('sys-checkbox') as SysCheckbox
      el.name = 'agree'
      el.value = 'yes'
      form.appendChild(el)
      await el.updateComplete
      const spy = vi.spyOn(el, 'setFormValue')
      el.checked = true
      await el.updateComplete
      expect(spy).toHaveBeenCalledWith('yes')
    })

    it('calls setFormValue with null when unchecked', async () => {
      el = document.createElement('sys-checkbox') as SysCheckbox
      el.name = 'agree'
      el.checked = true
      form.appendChild(el)
      await el.updateComplete
      const spy = vi.spyOn(el, 'setFormValue')
      el.checked = false
      await el.updateComplete
      expect(spy).toHaveBeenCalledWith(null)
    })

    it('formResetCallback restores default unchecked state', async () => {
      el = document.createElement('sys-checkbox') as SysCheckbox
      el.name = 'agree'
      form.appendChild(el)
      await el.updateComplete
      // Toggle on
      const checkbox = el.shadowRoot!.querySelector('[part="control"]') as HTMLElement
      checkbox.click()
      await el.updateComplete
      expect(el.checked).toBe(true)
      // Reset via callback
      el.formResetCallback()
      await el.updateComplete
      expect(el.checked).toBe(false)
    })

    it('formResetCallback restores default checked state', async () => {
      el = document.createElement('sys-checkbox') as SysCheckbox
      el.name = 'agree'
      el.checked = true
      form.appendChild(el)
      await el.updateComplete
      // Toggle off
      const checkbox = el.shadowRoot!.querySelector('[part="control"]') as HTMLElement
      checkbox.click()
      await el.updateComplete
      expect(el.checked).toBe(false)
      // Reset via callback
      el.formResetCallback()
      await el.updateComplete
      expect(el.checked).toBe(true)
    })

    it('formResetCallback clears indeterminate', async () => {
      el = document.createElement('sys-checkbox') as SysCheckbox
      el.name = 'agree'
      el.indeterminate = true
      form.appendChild(el)
      await el.updateComplete
      el.formResetCallback()
      await el.updateComplete
      expect(el.indeterminate).toBe(false)
    })

    it('default value is "on"', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.value).toBe('on')
    })
  })

  // ── Disabled ──────────────────────────────────────
  describe('disabled', () => {
    it('does not toggle when disabled', async () => {
      el = createElement({ disabled: true })
      await el.updateComplete
      const checkbox = el.shadowRoot!.querySelector('[part="control"]') as HTMLElement
      checkbox.click()
      await el.updateComplete
      expect(el.checked).toBe(false)
    })

    it('does not toggle via Space when disabled', async () => {
      el = createElement({ disabled: true })
      await el.updateComplete
      const checkbox = el.shadowRoot!.querySelector('[part="control"]') as HTMLElement
      checkbox.dispatchEvent(
        new KeyboardEvent('keydown', { key: ' ', bubbles: true }),
      )
      await el.updateComplete
      expect(el.checked).toBe(false)
    })

    it('sets aria-disabled on host', async () => {
      el = createElement({ disabled: true })
      await el.updateComplete
      expect(el.getAttribute('aria-disabled')).toBe('true')
    })

    it('does not fire sys-change when disabled', async () => {
      el = createElement({ disabled: true })
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-change', handler)
      const checkbox = el.shadowRoot!.querySelector('[part="control"]') as HTMLElement
      checkbox.click()
      expect(handler).not.toHaveBeenCalled()
    })

    it('sets aria-disabled on checkbox span', async () => {
      el = createElement({ disabled: true })
      await el.updateComplete
      const checkbox = el.shadowRoot!.querySelector('[role="checkbox"]')
      expect(checkbox!.getAttribute('aria-disabled')).toBe('true')
    })
  })

  // ── Required / validity ───────────────────────────
  describe('required', () => {
    it('validity fails when required and unchecked', async () => {
      el = createElement({ required: true })
      await el.updateComplete
      expect(el.checkValidity()).toBe(false)
      expect(el.validity.valueMissing).toBe(true)
    })

    it('validity passes when required and checked', async () => {
      el = createElement({ required: true, checked: true })
      await el.updateComplete
      expect(el.checkValidity()).toBe(true)
    })

    it('sets aria-required on checkbox span', async () => {
      el = createElement({ required: true })
      await el.updateComplete
      const checkbox = el.shadowRoot!.querySelector('[role="checkbox"]')
      expect(checkbox!.getAttribute('aria-required')).toBe('true')
    })

    it('validity updates when checked changes', async () => {
      el = createElement({ required: true })
      await el.updateComplete
      expect(el.checkValidity()).toBe(false)
      el.checked = true
      await el.updateComplete
      expect(el.checkValidity()).toBe(true)
    })
  })

  // ── ARIA ──────────────────────────────────────────
  describe('aria', () => {
    it('aria-checked is false when unchecked', async () => {
      el = createElement()
      await el.updateComplete
      const checkbox = el.shadowRoot!.querySelector('[role="checkbox"]')
      expect(checkbox!.getAttribute('aria-checked')).toBe('false')
    })

    it('aria-checked is true when checked', async () => {
      el = createElement({ checked: true })
      await el.updateComplete
      const checkbox = el.shadowRoot!.querySelector('[role="checkbox"]')
      expect(checkbox!.getAttribute('aria-checked')).toBe('true')
    })

    it('aria-checked is mixed when indeterminate', async () => {
      el = createElement()
      el.indeterminate = true
      await el.updateComplete
      const checkbox = el.shadowRoot!.querySelector('[role="checkbox"]')
      expect(checkbox!.getAttribute('aria-checked')).toBe('mixed')
    })

    it('tabindex is 0 when not disabled', async () => {
      el = createElement()
      await el.updateComplete
      const checkbox = el.shadowRoot!.querySelector('[part="control"]')
      expect(checkbox!.getAttribute('tabindex')).toBe('0')
    })

    it('indicator SVG has aria-hidden', async () => {
      el = createElement()
      await el.updateComplete
      const svg = el.shadowRoot!.querySelector('[part="indicator"]')
      expect(svg!.getAttribute('aria-hidden')).toBe('true')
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

    it('styles include size-specific rules', () => {
      const sheet = SysCheckbox.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain("size='sm'")
      expect(cssText).toContain("size='lg'")
    })
  })

  // ── CSS / styles ──────────────────────────────────
  describe('styles', () => {
    it('host has display: inline-flex', () => {
      const sheet = SysCheckbox.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('display: inline-flex')
    })

    it('includes forced-colors media query', () => {
      const sheet = SysCheckbox.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('forced-colors')
    })

    it('includes reduced-motion media query', () => {
      const sheet = SysCheckbox.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('prefers-reduced-motion')
    })

    it('includes disabled opacity rule', () => {
      const sheet = SysCheckbox.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('disabled')
      expect(cssText).toContain('opacity')
    })
  })

  // ── Edge cases ────────────────────────────────────
  describe('edge cases', () => {
    it('projects slot content', async () => {
      const container = document.createElement('div')
      container.innerHTML = '<sys-checkbox>Accept terms</sys-checkbox>'
      document.body.appendChild(container)
      el = container.querySelector('sys-checkbox') as SysCheckbox
      await el.updateComplete
      expect(el.textContent).toContain('Accept terms')
      container.remove()
    })

    it('name property can be set', async () => {
      el = createElement()
      el.name = 'my-checkbox'
      await el.updateComplete
      expect(el.name).toBe('my-checkbox')
    })
  })

  // ── Check draw animation ───────────────────────────
  describe('check draw animation', () => {
    it('check polyline has stroke-dasharray draw-in animation in styles', () => {
      const sheet = SysCheckbox.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('check-draw-in')
      expect(cssText).toContain('stroke-dasharray')
      expect(cssText).toContain('stroke-dashoffset')
    })

    it('indeterminate line has dash draw-in animation in styles', () => {
      const sheet = SysCheckbox.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('dash-draw-in')
    })

    it('focus ring uses spring easing in styles', () => {
      const sheet = SysCheckbox.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('cubic-bezier(0.16, 1, 0.3, 1)')
    })

    it('error state has border pulse animation in styles', () => {
      const sheet = SysCheckbox.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('error-border-pulse')
      expect(cssText).toContain(':host([error])')
    })

    it('reduced motion disables stroke animations', () => {
      const sheet = SysCheckbox.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('prefers-reduced-motion')
    })
  })

  // ── Accessibility ─────────────────────────────────
  describe('accessibility', () => {
    // The checkbox internal control gets aria-label from the label property.
    // In jsdom, axe-core may not resolve shadow DOM label associations.
    const toggleFieldRules = ['aria-toggle-field-name']

    it('passes axe-core checks with label', async () => {
      el = createElement({ label: 'Accept terms' })
      await el.updateComplete
      await checkAccessibility(el, { disableRules: toggleFieldRules })
    })

    it('passes axe-core checks when checked', async () => {
      el = createElement({ label: 'Accept terms', checked: true })
      await el.updateComplete
      await checkAccessibility(el, { disableRules: toggleFieldRules })
    })

    it('passes axe-core checks when disabled', async () => {
      el = createElement({ label: 'Accept terms', disabled: true })
      await el.updateComplete
      await checkAccessibility(el, { disableRules: toggleFieldRules })
    })
  })
})
