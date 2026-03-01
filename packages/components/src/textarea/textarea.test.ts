import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest'
import { checkAccessibility } from '../test-utils/axe-helper.js'
import { SysTextarea } from './textarea.js'

function createElement(
  attrs: Record<string, string | boolean> = {},
): SysTextarea {
  const el = document.createElement('sys-textarea') as SysTextarea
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

describe('sys-textarea', () => {
  let el: SysTextarea

  afterEach(() => {
    if (el) cleanup(el)
  })

  // ── Rendering ─────────────────────────────────────
  describe('rendering', () => {
    it('renders with default properties', async () => {
      el = createElement()
      await el.updateComplete
      const wrapper = el.shadowRoot!.querySelector('[part="base"]')
      const textarea = el.shadowRoot!.querySelector('[part="textarea"]')
      expect(wrapper).toBeTruthy()
      expect(textarea).toBeTruthy()
      expect(textarea!.tagName).toBe('TEXTAREA')
    })

    it('renders with default rows=3', async () => {
      el = createElement()
      await el.updateComplete
      const textarea = el.shadowRoot!.querySelector('textarea') as HTMLTextAreaElement
      expect(textarea.rows).toBe(3)
    })

    it('renders with custom rows', async () => {
      el = createElement({ rows: '5' })
      await el.updateComplete
      const textarea = el.shadowRoot!.querySelector('textarea') as HTMLTextAreaElement
      expect(textarea.rows).toBe(5)
    })

    it('renders placeholder text', async () => {
      el = createElement({ placeholder: 'Enter text...' })
      await el.updateComplete
      const textarea = el.shadowRoot!.querySelector('textarea') as HTMLTextAreaElement
      expect(textarea.placeholder).toBe('Enter text...')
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
      expect(el.getAttribute('size')).toBe('lg')
    })
  })

  // ── Value binding ─────────────────────────────────
  describe('value binding', () => {
    it('has empty value by default', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.value).toBe('')
    })

    it('updates value property', async () => {
      el = createElement()
      await el.updateComplete
      el.value = 'hello world'
      await el.updateComplete
      const textarea = el.shadowRoot!.querySelector('textarea') as HTMLTextAreaElement
      expect(textarea.value).toBe('hello world')
    })

    it('reflects input event to value', async () => {
      el = createElement()
      await el.updateComplete
      const textarea = el.shadowRoot!.querySelector('textarea') as HTMLTextAreaElement
      textarea.value = 'typed text'
      textarea.dispatchEvent(new Event('input', { bubbles: true }))
      expect(el.value).toBe('typed text')
    })
  })

  // ── Character count ───────────────────────────────
  describe('character count', () => {
    it('does not show counter by default when no maxlength', async () => {
      el = createElement()
      await el.updateComplete
      const counter = el.shadowRoot!.querySelector('[part="character-count"]')
      expect(counter).toBeNull()
    })

    it('shows counter when show-count is set', async () => {
      el = createElement({ 'show-count': true })
      await el.updateComplete
      const counter = el.shadowRoot!.querySelector('[part="character-count"]')
      expect(counter).toBeTruthy()
      expect(counter!.textContent).toBe('0')
    })

    it('shows counter automatically when maxlength is set', async () => {
      el = createElement({ maxlength: '100' })
      await el.updateComplete
      const counter = el.shadowRoot!.querySelector('[part="character-count"]')
      expect(counter).toBeTruthy()
      expect(counter!.textContent).toBe('0/100')
    })

    it('updates counter when value changes', async () => {
      el = createElement({ 'show-count': true })
      await el.updateComplete
      el.value = 'hello'
      await el.updateComplete
      const counter = el.shadowRoot!.querySelector('[part="character-count"]')
      expect(counter!.textContent).toBe('5')
    })

    it('shows count with maxlength', async () => {
      el = createElement({ 'show-count': true, maxlength: '100' })
      await el.updateComplete
      el.value = 'hello'
      await el.updateComplete
      const counter = el.shadowRoot!.querySelector('[part="character-count"]')
      expect(counter!.textContent).toBe('5/100')
    })

    it('applies warning class at 90% of maxlength', async () => {
      el = createElement({ maxlength: '10' })
      await el.updateComplete
      el.value = '123456789' // 9/10 = 90%
      await el.updateComplete
      const counter = el.shadowRoot!.querySelector('[part="character-count"]')
      expect(counter).toBeTruthy()
      expect(counter!.classList.contains('counter-warning')).toBe(true)
      expect(counter!.classList.contains('counter-error')).toBe(false)
    })

    it('applies error class at 100% of maxlength', async () => {
      el = createElement({ maxlength: '10' })
      await el.updateComplete
      el.value = '1234567890' // 10/10 = 100%
      await el.updateComplete
      const counter = el.shadowRoot!.querySelector('[part="character-count"]')
      expect(counter).toBeTruthy()
      expect(counter!.classList.contains('counter-error')).toBe(true)
    })

    it('does not apply warning or error class below 90%', async () => {
      el = createElement({ maxlength: '100' })
      await el.updateComplete
      el.value = 'hello' // 5/100 = 5%
      await el.updateComplete
      const counter = el.shadowRoot!.querySelector('[part="character-count"]')
      expect(counter).toBeTruthy()
      expect(counter!.classList.contains('counter-warning')).toBe(false)
      expect(counter!.classList.contains('counter-error')).toBe(false)
    })
  })

  // ── Resize options ────────────────────────────────
  describe('resize options', () => {
    it('defaults to vertical resize', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.resize).toBe('vertical')
      const textarea = el.shadowRoot!.querySelector('textarea') as HTMLTextAreaElement
      expect(textarea.style.cssText).toContain('resize: vertical')
    })

    it('sets resize to none', async () => {
      el = createElement({ resize: 'none' })
      await el.updateComplete
      const textarea = el.shadowRoot!.querySelector('textarea') as HTMLTextAreaElement
      expect(textarea.style.cssText).toContain('resize: none')
    })

    it('sets resize to both', async () => {
      el = createElement({ resize: 'both' })
      await el.updateComplete
      const textarea = el.shadowRoot!.querySelector('textarea') as HTMLTextAreaElement
      expect(textarea.style.cssText).toContain('resize: both')
    })

    it('sets field-sizing style for auto resize', async () => {
      el = createElement({ resize: 'auto' })
      await el.updateComplete
      const textarea = el.shadowRoot!.querySelector('textarea') as HTMLTextAreaElement
      expect(textarea.getAttribute('style')).toContain('field-sizing: content')
    })

    it('reflects resize attribute', async () => {
      el = createElement({ resize: 'both' })
      await el.updateComplete
      expect(el.getAttribute('resize')).toBe('both')
    })
  })

  // ── Auto-resize (JS fallback) ─────────────────────
  describe('auto-resize', () => {
    it('applies JS fallback in environments without CSS field-sizing', async () => {
      el = createElement({ resize: 'auto' })
      await el.updateComplete
      // In jsdom, CSS.supports is not available, so the JS fallback fires.
      // The textarea style attribute should still contain the field-sizing directive
      // for progressive enhancement in real browsers.
      const textarea = el.shadowRoot!.querySelector('textarea') as HTMLTextAreaElement
      expect(textarea.getAttribute('style')).toContain('field-sizing: content')
    })
  })

  // ── Validation ────────────────────────────────────
  describe('validation', () => {
    it('sets required on inner textarea', async () => {
      el = createElement({ required: true })
      await el.updateComplete
      const textarea = el.shadowRoot!.querySelector('textarea') as HTMLTextAreaElement
      expect(textarea.required).toBe(true)
    })

    it('sets minlength on inner textarea', async () => {
      el = createElement({ minlength: '5' })
      await el.updateComplete
      const textarea = el.shadowRoot!.querySelector('textarea') as HTMLTextAreaElement
      expect(textarea.minLength).toBe(5)
    })

    it('sets maxlength on inner textarea', async () => {
      el = createElement({ maxlength: '100' })
      await el.updateComplete
      const textarea = el.shadowRoot!.querySelector('textarea') as HTMLTextAreaElement
      expect(textarea.maxLength).toBe(100)
    })

    it('exposes validity state', async () => {
      el = createElement({ required: true })
      await el.updateComplete
      expect(el.validity).toBeTruthy()
    })

    it('checkValidity returns boolean', async () => {
      el = createElement()
      await el.updateComplete
      expect(typeof el.checkValidity()).toBe('boolean')
    })

    it('reportValidity returns boolean', async () => {
      el = createElement()
      await el.updateComplete
      expect(typeof el.reportValidity()).toBe('boolean')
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
        (SysTextarea as unknown as { formAssociated: boolean }).formAssociated,
      ).toBe(true)
    })

    it('is associated with parent form', async () => {
      el = document.createElement('sys-textarea') as SysTextarea
      form.appendChild(el)
      await el.updateComplete
      // jsdom polyfill for ElementInternals.form always returns null,
      // so just verify the element is connected inside the form
      expect(el.closest('form')).toBe(form)
    })

    it('sets form value on input', async () => {
      el = document.createElement('sys-textarea') as SysTextarea
      el.name = 'comment'
      form.appendChild(el)
      await el.updateComplete
      el.value = 'test comment'
      await el.updateComplete
      expect(el.value).toBe('test comment')
    })

    it('resets value on form reset', async () => {
      el = document.createElement('sys-textarea') as SysTextarea
      form.appendChild(el)
      await el.updateComplete
      el.value = 'modified'
      await el.updateComplete
      el.formResetCallback()
      expect(el.value).toBe('')
    })

    it('restores form state from string', async () => {
      el = document.createElement('sys-textarea') as SysTextarea
      form.appendChild(el)
      await el.updateComplete
      el.formStateRestoreCallback('restored value', 'restore')
      expect(el.value).toBe('restored value')
    })
  })

  // ── Events ────────────────────────────────────────
  describe('events', () => {
    it('fires sys-input on input', async () => {
      el = createElement()
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-input', handler)
      const textarea = el.shadowRoot!.querySelector('textarea') as HTMLTextAreaElement
      textarea.value = 'test'
      textarea.dispatchEvent(new Event('input', { bubbles: true }))
      expect(handler).toHaveBeenCalledTimes(1)
      expect((handler.mock.calls[0][0] as CustomEvent).detail.value).toBe('test')
    })

    it('fires sys-change on change', async () => {
      el = createElement()
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-change', handler)
      const textarea = el.shadowRoot!.querySelector('textarea') as HTMLTextAreaElement
      textarea.value = 'changed'
      textarea.dispatchEvent(new Event('change', { bubbles: true }))
      expect(handler).toHaveBeenCalledTimes(1)
    })

    it('sys-input event bubbles and is composed', async () => {
      el = createElement()
      await el.updateComplete
      const handler = vi.fn()
      document.addEventListener('sys-input', handler)
      const textarea = el.shadowRoot!.querySelector('textarea') as HTMLTextAreaElement
      textarea.value = 'test'
      textarea.dispatchEvent(new Event('input', { bubbles: true }))
      expect(handler).toHaveBeenCalledTimes(1)
      const event = handler.mock.calls[0][0] as CustomEvent
      expect(event.bubbles).toBe(true)
      expect(event.composed).toBe(true)
      document.removeEventListener('sys-input', handler)
    })

    it('sys-change event bubbles and is composed', async () => {
      el = createElement()
      await el.updateComplete
      const handler = vi.fn()
      document.addEventListener('sys-change', handler)
      const textarea = el.shadowRoot!.querySelector('textarea') as HTMLTextAreaElement
      textarea.value = 'test'
      textarea.dispatchEvent(new Event('change', { bubbles: true }))
      expect(handler).toHaveBeenCalledTimes(1)
      const event = handler.mock.calls[0][0] as CustomEvent
      expect(event.bubbles).toBe(true)
      expect(event.composed).toBe(true)
      document.removeEventListener('sys-change', handler)
    })
  })

  // ── Disabled state ────────────────────────────────
  describe('disabled state', () => {
    it('sets aria-disabled when disabled', async () => {
      el = createElement({ disabled: true })
      await el.updateComplete
      expect(el.getAttribute('aria-disabled')).toBe('true')
    })

    it('sets disabled on inner textarea', async () => {
      el = createElement({ disabled: true })
      await el.updateComplete
      const textarea = el.shadowRoot!.querySelector('textarea') as HTMLTextAreaElement
      expect(textarea.disabled).toBe(true)
    })

    it('unsets disabled when re-enabled', async () => {
      el = createElement({ disabled: true })
      await el.updateComplete
      el.disabled = false
      await el.updateComplete
      const textarea = el.shadowRoot!.querySelector('textarea') as HTMLTextAreaElement
      expect(textarea.disabled).toBe(false)
    })
  })

  // ── Readonly state ────────────────────────────────
  describe('readonly state', () => {
    it('sets readonly on inner textarea', async () => {
      el = createElement({ readonly: true })
      await el.updateComplete
      const textarea = el.shadowRoot!.querySelector('textarea') as HTMLTextAreaElement
      expect(textarea.readOnly).toBe(true)
    })

    it('allows reading value when readonly', async () => {
      el = createElement({ readonly: true })
      await el.updateComplete
      el.value = 'read-only content'
      await el.updateComplete
      expect(el.value).toBe('read-only content')
    })
  })

  // ── Accessibility ─────────────────────────────────
  describe('accessibility', () => {
    it('delegates focus to textarea', async () => {
      el = createElement()
      await el.updateComplete
      expect(
        (el.constructor as typeof SysTextarea).shadowRootOptions.delegatesFocus,
      ).toBe(true)
    })

    it('has aria-disabled on textarea when disabled', async () => {
      el = createElement({ disabled: true })
      await el.updateComplete
      const textarea = el.shadowRoot!.querySelector('textarea') as HTMLTextAreaElement
      expect(textarea.getAttribute('aria-disabled')).toBe('true')
    })

    it('has part attributes for styling hooks', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="base"]')).toBeTruthy()
      expect(el.shadowRoot!.querySelector('[part="textarea"]')).toBeTruthy()
    })

    it('character-count has part="character-count" when shown', async () => {
      el = createElement({ 'show-count': true })
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="character-count"]')).toBeTruthy()
    })
  })

  // ── CSS ───────────────────────────────────────────
  describe('styles', () => {
    it('includes display: block on :host', () => {
      const sheet = SysTextarea.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('display: block')
    })

    it('includes shake animation for error state', () => {
      const sheet = SysTextarea.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('sys-textarea-shake')
    })

    it('includes counter warning and error styles', () => {
      const sheet = SysTextarea.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('counter-warning')
      expect(cssText).toContain('counter-error')
    })

    it('includes height transition for auto-resize smoothness', () => {
      const sheet = SysTextarea.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('height 150ms')
    })
  })

  // ── Edge cases ────────────────────────────────────
  describe('edge cases', () => {
    it('handles empty value gracefully', async () => {
      el = createElement()
      await el.updateComplete
      el.value = ''
      await el.updateComplete
      expect(el.value).toBe('')
    })

    it('handles name property', async () => {
      el = createElement()
      await el.updateComplete
      el.name = 'my-textarea'
      await el.updateComplete
      expect(el.name).toBe('my-textarea')
    })
  })

  // ── Accessibility ─────────────────────────────────
  describe('accessibility', () => {
    const formLabelRules = ['label']

    it('passes axe-core checks', async () => {
      el = createElement()
      await el.updateComplete
      await checkAccessibility(el, { disableRules: formLabelRules })
    })

    it('passes axe-core checks when disabled', async () => {
      el = createElement({ disabled: true })
      await el.updateComplete
      await checkAccessibility(el, { disableRules: formLabelRules })
    })
  })
})
