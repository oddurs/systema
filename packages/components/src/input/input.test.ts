import { describe, it, expect, vi, afterEach } from 'vitest'
import { checkAccessibility } from '../test-utils/axe-helper.js'
import { SysInput } from './input.js'

function createElement(
  attrs: Record<string, string | boolean | number> = {},
): SysInput {
  const el = document.createElement('sys-input') as SysInput
  for (const [key, value] of Object.entries(attrs)) {
    if (typeof value === 'boolean') {
      if (value) el.setAttribute(key, '')
    } else {
      el.setAttribute(key, String(value))
    }
  }
  document.body.appendChild(el)
  return el
}

function cleanup(el: HTMLElement) {
  el.remove()
}

function getInput(el: SysInput): HTMLInputElement {
  return el.shadowRoot!.querySelector('[part="input"]') as HTMLInputElement
}

describe('sys-input', () => {
  let el: SysInput

  afterEach(() => {
    if (el) cleanup(el)
  })

  // -- Rendering -------------------------------------------
  describe('rendering', () => {
    it('renders with default properties', async () => {
      el = createElement()
      await el.updateComplete
      const input = getInput(el)
      expect(input).toBeTruthy()
      expect(input.tagName).toBe('INPUT')
    })

    it('renders a wrapper part', async () => {
      el = createElement()
      await el.updateComplete
      const wrapper = el.shadowRoot!.querySelector('[part="base"]')
      expect(wrapper).toBeTruthy()
    })

    it('defaults to type text', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.type).toBe('text')
    })

    it('renders with type=email', async () => {
      el = createElement({ type: 'email' })
      await el.updateComplete
      expect(el.type).toBe('email')
      expect(getInput(el).type).toBe('email')
    })

    it('renders with type=password', async () => {
      el = createElement({ type: 'password' })
      await el.updateComplete
      expect(el.type).toBe('password')
      expect(getInput(el).type).toBe('password')
    })

    it('renders with type=number', async () => {
      el = createElement({ type: 'number' })
      await el.updateComplete
      expect(el.type).toBe('number')
      expect(getInput(el).type).toBe('number')
    })

    it('renders with type=search', async () => {
      el = createElement({ type: 'search' })
      await el.updateComplete
      expect(el.type).toBe('search')
      expect(getInput(el).type).toBe('search')
    })

    it('renders with type=tel', async () => {
      el = createElement({ type: 'tel' })
      await el.updateComplete
      expect(el.type).toBe('tel')
      expect(getInput(el).type).toBe('tel')
    })

    it('renders with type=url', async () => {
      el = createElement({ type: 'url' })
      await el.updateComplete
      expect(el.type).toBe('url')
      expect(getInput(el).type).toBe('url')
    })

    it('renders placeholder', async () => {
      el = createElement({ placeholder: 'Enter text...' })
      await el.updateComplete
      expect(getInput(el).placeholder).toBe('Enter text...')
    })
  })

  // -- Value -----------------------------------------------
  describe('value', () => {
    it('defaults to empty string', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.value).toBe('')
    })

    it('input event changes value', async () => {
      el = createElement()
      await el.updateComplete
      const input = getInput(el)
      input.value = 'hello'
      input.dispatchEvent(new Event('input', { bubbles: true }))
      expect(el.value).toBe('hello')
    })

    it('setting value property updates internal input', async () => {
      el = createElement()
      await el.updateComplete
      el.value = 'test'
      await el.updateComplete
      expect(getInput(el).value).toBe('test')
    })

    it('two-way binding works', async () => {
      el = createElement()
      await el.updateComplete
      el.value = 'initial'
      await el.updateComplete
      expect(getInput(el).value).toBe('initial')
      const input = getInput(el)
      input.value = 'updated'
      input.dispatchEvent(new Event('input', { bubbles: true }))
      expect(el.value).toBe('updated')
    })
  })

  // -- Events ----------------------------------------------
  describe('events', () => {
    it('fires sys-input on native input event', async () => {
      el = createElement()
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-input', handler)
      const input = getInput(el)
      input.value = 'a'
      input.dispatchEvent(new Event('input', { bubbles: true }))
      expect(handler).toHaveBeenCalledTimes(1)
      const detail = handler.mock.calls[0][0].detail
      expect(detail.value).toBe('a')
    })

    it('fires sys-change on native change event', async () => {
      el = createElement()
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-change', handler)
      const input = getInput(el)
      input.value = 'changed'
      input.dispatchEvent(new Event('change', { bubbles: true }))
      expect(handler).toHaveBeenCalledTimes(1)
    })

    it('sys-input event detail contains value', async () => {
      el = createElement()
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-input', handler)
      const input = getInput(el)
      input.value = 'hello world'
      input.dispatchEvent(new Event('input', { bubbles: true }))
      expect(handler.mock.calls[0][0].detail.value).toBe('hello world')
    })

    it('sys-input event bubbles and is composed', async () => {
      el = createElement()
      await el.updateComplete
      const handler = vi.fn()
      document.addEventListener('sys-input', handler)
      const input = getInput(el)
      input.value = 'test'
      input.dispatchEvent(new Event('input', { bubbles: true }))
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
      const input = getInput(el)
      input.dispatchEvent(new Event('change', { bubbles: true }))
      expect(handler).toHaveBeenCalledTimes(1)
      const event = handler.mock.calls[0][0] as CustomEvent
      expect(event.bubbles).toBe(true)
      expect(event.composed).toBe(true)
      document.removeEventListener('sys-change', handler)
    })
  })

  // -- Clear button ----------------------------------------
  describe('clear button', () => {
    it('is not visible when value is empty (non-search)', async () => {
      el = createElement()
      await el.updateComplete
      const btn = el.shadowRoot!.querySelector('[part="clear-button"]')
      expect(btn).toBeNull()
    })

    it('is visible when value is set', async () => {
      el = createElement()
      el.value = 'something'
      await el.updateComplete
      const btn = el.shadowRoot!.querySelector('[part="clear-button"]')
      expect(btn).toBeTruthy()
    })

    it('click clears the value', async () => {
      el = createElement()
      el.value = 'clear me'
      await el.updateComplete
      const btn = el.shadowRoot!.querySelector(
        '[part="clear-button"]',
      ) as HTMLButtonElement
      btn.click()
      await el.updateComplete
      expect(el.value).toBe('')
    })

    it('fires sys-change when cleared', async () => {
      el = createElement()
      el.value = 'text'
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-change', handler)
      const btn = el.shadowRoot!.querySelector(
        '[part="clear-button"]',
      ) as HTMLButtonElement
      btn.click()
      expect(handler).toHaveBeenCalledTimes(1)
      expect(handler.mock.calls[0][0].detail.value).toBe('')
    })

    it('fires sys-input when cleared', async () => {
      el = createElement()
      el.value = 'text'
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-input', handler)
      const btn = el.shadowRoot!.querySelector(
        '[part="clear-button"]',
      ) as HTMLButtonElement
      btn.click()
      expect(handler).toHaveBeenCalledTimes(1)
    })

    it('has aria-label "Clear"', async () => {
      el = createElement()
      el.value = 'text'
      await el.updateComplete
      const btn = el.shadowRoot!.querySelector(
        '[part="clear-button"]',
      ) as HTMLButtonElement
      expect(btn.getAttribute('aria-label')).toBe('Clear')
    })

    it('disappears after clearing', async () => {
      el = createElement()
      el.value = 'text'
      await el.updateComplete
      const btn = el.shadowRoot!.querySelector(
        '[part="clear-button"]',
      ) as HTMLButtonElement
      btn.click()
      await el.updateComplete
      const btnAfter = el.shadowRoot!.querySelector('[part="clear-button"]')
      expect(btnAfter).toBeNull()
    })

    it('clear button has fade-in animation in styles', () => {
      const sheet = SysInput.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('sys-input-fade-scale-in')
    })
  })

  // -- Password toggle ------------------------------------
  describe('password toggle', () => {
    it('shows toggle button for type=password', async () => {
      el = createElement({ type: 'password' })
      await el.updateComplete
      const btn = el.shadowRoot!.querySelector('[part="password-toggle"]')
      expect(btn).toBeTruthy()
    })

    it('does not show toggle button for type=text', async () => {
      el = createElement({ type: 'text' })
      await el.updateComplete
      const btn = el.shadowRoot!.querySelector('[part="password-toggle"]')
      expect(btn).toBeNull()
    })

    it('clicking toggle switches input type to text', async () => {
      el = createElement({ type: 'password' })
      await el.updateComplete
      const btn = el.shadowRoot!.querySelector(
        '[part="password-toggle"]',
      ) as HTMLButtonElement
      btn.click()
      await el.updateComplete
      expect(getInput(el).type).toBe('text')
    })

    it('clicking toggle twice returns to password', async () => {
      el = createElement({ type: 'password' })
      await el.updateComplete
      const btn = el.shadowRoot!.querySelector(
        '[part="password-toggle"]',
      ) as HTMLButtonElement
      btn.click()
      await el.updateComplete
      btn.click()
      await el.updateComplete
      expect(getInput(el).type).toBe('password')
    })

    it('aria-label updates on toggle', async () => {
      el = createElement({ type: 'password' })
      await el.updateComplete
      const btn = el.shadowRoot!.querySelector(
        '[part="password-toggle"]',
      ) as HTMLButtonElement
      expect(btn.getAttribute('aria-label')).toBe('Show password')
      btn.click()
      await el.updateComplete
      const btnAfter = el.shadowRoot!.querySelector(
        '[part="password-toggle"]',
      ) as HTMLButtonElement
      expect(btnAfter.getAttribute('aria-label')).toBe('Hide password')
    })

    it('password toggle has fade-in animation in styles', () => {
      const sheet = SysInput.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('sys-input-fade-scale-in')
    })
  })

  // -- Search icon ----------------------------------------
  describe('search icon', () => {
    it('renders search icon for type=search', async () => {
      el = createElement({ type: 'search' })
      await el.updateComplete
      const icon = el.shadowRoot!.querySelector('.search-icon')
      expect(icon).toBeTruthy()
    })

    it('does not render search icon for type=text', async () => {
      el = createElement({ type: 'text' })
      await el.updateComplete
      const icon = el.shadowRoot!.querySelector('.search-icon')
      expect(icon).toBeNull()
    })

    it('search icon has aria-hidden', async () => {
      el = createElement({ type: 'search' })
      await el.updateComplete
      const icon = el.shadowRoot!.querySelector('.search-icon')
      expect(icon!.getAttribute('aria-hidden')).toBe('true')
    })

    it('search icon has prefix part', async () => {
      el = createElement({ type: 'search' })
      await el.updateComplete
      const icon = el.shadowRoot!.querySelector('.search-icon')
      expect(icon!.getAttribute('part')).toBe('prefix')
    })
  })

  // -- Character count ------------------------------------
  describe('character count', () => {
    it('does not show character count by default', async () => {
      el = createElement()
      await el.updateComplete
      const count = el.shadowRoot!.querySelector('[part="character-count"]')
      expect(count).toBeNull()
    })

    it('shows character count when show-count is set', async () => {
      el = createElement({ 'show-count': true })
      await el.updateComplete
      const count = el.shadowRoot!.querySelector('[part="character-count"]')
      expect(count).toBeTruthy()
    })

    it('displays current character count', async () => {
      el = createElement({ 'show-count': true })
      el.value = 'hello'
      await el.updateComplete
      const count = el.shadowRoot!.querySelector('[part="character-count"]')
      expect(count!.textContent).toContain('5')
    })

    it('displays count/max format when maxlength is set', async () => {
      el = createElement({ 'show-count': true, maxlength: 100 })
      el.value = 'hello world'
      await el.updateComplete
      const count = el.shadowRoot!.querySelector('[part="character-count"]')
      expect(count!.textContent).toContain('11/100')
    })

    it('updates count on input', async () => {
      el = createElement({ 'show-count': true })
      await el.updateComplete
      const input = getInput(el)
      input.value = 'ab'
      input.dispatchEvent(new Event('input', { bubbles: true }))
      await el.updateComplete
      const count = el.shadowRoot!.querySelector('[part="character-count"]')
      expect(count!.textContent).toContain('2')
    })

    it('character count has aria-live', async () => {
      el = createElement({ 'show-count': true })
      await el.updateComplete
      const count = el.shadowRoot!.querySelector('[part="character-count"]')
      expect(count!.getAttribute('aria-live')).toBe('polite')
    })
  })

  // -- Number buttons -------------------------------------
  describe('number buttons', () => {
    it('shows number buttons for type=number', async () => {
      el = createElement({ type: 'number' })
      await el.updateComplete
      const buttons = el.shadowRoot!.querySelector('[part="number-buttons"]')
      expect(buttons).toBeTruthy()
    })

    it('does not show number buttons for type=text', async () => {
      el = createElement({ type: 'text' })
      await el.updateComplete
      const buttons = el.shadowRoot!.querySelector('[part="number-buttons"]')
      expect(buttons).toBeNull()
    })

    it('increment button has aria-label', async () => {
      el = createElement({ type: 'number' })
      await el.updateComplete
      const btn = el.shadowRoot!.querySelector('.number-btn-up')
      expect(btn!.getAttribute('aria-label')).toBe('Increment')
    })

    it('decrement button has aria-label', async () => {
      el = createElement({ type: 'number' })
      await el.updateComplete
      const btn = el.shadowRoot!.querySelector('.number-btn-down')
      expect(btn!.getAttribute('aria-label')).toBe('Decrement')
    })
  })

  // -- Slots -----------------------------------------------
  describe('slots', () => {
    it('has prefix slot', async () => {
      el = createElement()
      await el.updateComplete
      const slot = el.shadowRoot!.querySelector(
        'slot[name="prefix"]',
      ) as HTMLSlotElement
      expect(slot).toBeTruthy()
    })

    it('has suffix slot', async () => {
      el = createElement()
      await el.updateComplete
      const slot = el.shadowRoot!.querySelector(
        'slot[name="suffix"]',
      ) as HTMLSlotElement
      expect(slot).toBeTruthy()
    })

    it('renders prefix part', async () => {
      el = createElement()
      await el.updateComplete
      const prefix = el.shadowRoot!.querySelector('[part="prefix"]')
      expect(prefix).toBeTruthy()
    })

    it('renders suffix part', async () => {
      el = createElement()
      await el.updateComplete
      const suffix = el.shadowRoot!.querySelector('[part="suffix"]')
      expect(suffix).toBeTruthy()
    })
  })

  // -- Validation ------------------------------------------
  describe('validation', () => {
    it('required empty input has valueMissing', async () => {
      el = createElement({ required: true })
      await el.updateComplete
      const input = getInput(el)
      // Force a validity sync by triggering input
      input.value = ''
      input.dispatchEvent(new Event('input', { bubbles: true }))
      await el.updateComplete
      expect(el.validity.valueMissing).toBe(true)
    })

    it('required input with value is valid', async () => {
      el = createElement({ required: true })
      await el.updateComplete
      const input = getInput(el)
      input.value = 'hello'
      input.dispatchEvent(new Event('input', { bubbles: true }))
      await el.updateComplete
      expect(el.validity.valid).toBe(true)
    })

    it('sets required attribute on native input', async () => {
      el = createElement({ required: true })
      await el.updateComplete
      expect(getInput(el).required).toBe(true)
    })

    it('sets minlength on native input', async () => {
      el = createElement({ minlength: 3 })
      await el.updateComplete
      expect(getInput(el).getAttribute('minlength')).toBe('3')
    })

    it('sets maxlength on native input', async () => {
      el = createElement({ maxlength: 10 })
      await el.updateComplete
      expect(getInput(el).getAttribute('maxlength')).toBe('10')
    })

    it('sets pattern on native input', async () => {
      el = createElement({ pattern: '[A-Z]+' })
      await el.updateComplete
      expect(getInput(el).getAttribute('pattern')).toBe('[A-Z]+')
    })

    it('checkValidity returns true for valid input', async () => {
      el = createElement()
      await el.updateComplete
      const input = getInput(el)
      input.value = 'valid'
      input.dispatchEvent(new Event('input', { bubbles: true }))
      await el.updateComplete
      expect(el.checkValidity()).toBe(true)
    })

    it('reportValidity returns false for invalid required input', async () => {
      el = createElement({ required: true })
      await el.updateComplete
      const input = getInput(el)
      input.value = ''
      input.dispatchEvent(new Event('input', { bubbles: true }))
      await el.updateComplete
      expect(el.reportValidity()).toBe(false)
    })
  })

  // -- Form participation ----------------------------------
  describe('form participation', () => {
    it('has static formAssociated = true', () => {
      expect(
        (SysInput as unknown as { formAssociated: boolean }).formAssociated,
      ).toBe(true)
    })

    it('sets form value on value change', async () => {
      el = createElement()
      await el.updateComplete
      const spy = vi.spyOn(el, 'setFormValue')
      el.value = 'form-value'
      await el.updateComplete
      expect(spy).toHaveBeenCalledWith('form-value')
    })

    it('formResetCallback restores default value', async () => {
      el = createElement()
      await el.updateComplete
      el.value = 'modified'
      await el.updateComplete
      el.formResetCallback()
      expect(el.value).toBe('')
    })

    it('formStateRestoreCallback restores value from string', async () => {
      el = createElement()
      await el.updateComplete
      el.formStateRestoreCallback('restored', 'restore')
      expect(el.value).toBe('restored')
    })

    it('name is set on native input', async () => {
      el = createElement({ name: 'username' })
      await el.updateComplete
      expect(getInput(el).getAttribute('name')).toBe('username')
    })
  })

  // -- States ----------------------------------------------
  describe('states', () => {
    it('sets disabled attribute on host', async () => {
      el = createElement({ disabled: true })
      await el.updateComplete
      expect(el.hasAttribute('disabled')).toBe(true)
    })

    it('sets aria-disabled when disabled', async () => {
      el = createElement({ disabled: true })
      await el.updateComplete
      expect(el.getAttribute('aria-disabled')).toBe('true')
    })

    it('sets readonly attribute on native input', async () => {
      el = createElement({ readonly: true })
      await el.updateComplete
      expect(getInput(el).readOnly).toBe(true)
    })

    it('reflects readonly to host', async () => {
      el = createElement({ readonly: true })
      await el.updateComplete
      expect(el.hasAttribute('readonly')).toBe(true)
    })

    it('error state sets error attribute on host', async () => {
      el = createElement({ error: true })
      await el.updateComplete
      expect(el.hasAttribute('error')).toBe(true)
    })

    it('error state sets aria-invalid on input', async () => {
      el = createElement({ error: true })
      await el.updateComplete
      const input = getInput(el)
      expect(input.getAttribute('aria-invalid')).toBe('true')
    })

    it('no aria-invalid when error is not set', async () => {
      el = createElement()
      await el.updateComplete
      const input = getInput(el)
      expect(input.hasAttribute('aria-invalid')).toBe(false)
    })
  })

  // -- Keyboard --------------------------------------------
  describe('keyboard', () => {
    it('standard input behavior preserved', async () => {
      el = createElement()
      await el.updateComplete
      const input = getInput(el)
      input.value = 'abc'
      input.dispatchEvent(new Event('input', { bubbles: true }))
      expect(el.value).toBe('abc')
    })

    it('typing characters fires sys-input', async () => {
      el = createElement()
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-input', handler)
      const input = getInput(el)
      input.value = 'x'
      input.dispatchEvent(new Event('input', { bubbles: true }))
      expect(handler).toHaveBeenCalledTimes(1)
    })
  })

  // -- Accessibility ---------------------------------------
  describe('accessibility', () => {
    it('aria-invalid is true when error state is set', async () => {
      el = createElement({ error: true })
      await el.updateComplete
      const input = getInput(el)
      expect(input.getAttribute('aria-invalid')).toBe('true')
    })

    it('aria-invalid is not present when no error', async () => {
      el = createElement()
      await el.updateComplete
      const input = getInput(el)
      expect(input.hasAttribute('aria-invalid')).toBe(false)
    })

    it('delegatesFocus is true', () => {
      expect(SysInput.shadowRootOptions.delegatesFocus).toBe(true)
    })

    it('password toggle has correct initial aria-label', async () => {
      el = createElement({ type: 'password' })
      await el.updateComplete
      const btn = el.shadowRoot!.querySelector('[part="password-toggle"]')
      expect(btn!.getAttribute('aria-label')).toBe('Show password')
    })

    it('clear button has aria-label', async () => {
      el = createElement()
      el.value = 'text'
      await el.updateComplete
      const btn = el.shadowRoot!.querySelector('[part="clear-button"]')
      expect(btn!.getAttribute('aria-label')).toBe('Clear')
    })
  })

  // -- Sizes -----------------------------------------------
  describe('sizes', () => {
    it('defaults to size=md', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.size).toBe('md')
      expect(el.getAttribute('size')).toBe('md')
    })

    it('renders with size=sm', async () => {
      el = createElement({ size: 'sm' })
      await el.updateComplete
      expect(el.size).toBe('sm')
      expect(el.getAttribute('size')).toBe('sm')
    })

    it('renders with size=lg', async () => {
      el = createElement({ size: 'lg' })
      await el.updateComplete
      expect(el.size).toBe('lg')
      expect(el.getAttribute('size')).toBe('lg')
    })
  })

  // -- CSS custom properties --------------------------------
  describe('css custom properties', () => {
    it('styles include display: block on :host', () => {
      const sheet = SysInput.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('display: block')
    })

    it('styles include --sys-input-focus-transition', () => {
      const sheet = SysInput.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('--sys-input-focus-transition')
    })

    it('styles include --sys-input-error-shake-duration', () => {
      const sheet = SysInput.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('--sys-input-error-shake-duration')
    })

    it('styles include cubic-bezier spring easing for focus', () => {
      const sheet = SysInput.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('cubic-bezier(0.16, 1, 0.3, 1)')
    })
  })

  // -- Animations ------------------------------------------
  describe('animations', () => {
    it('styles include fade-scale-in animation keyframes', () => {
      const sheet = SysInput.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('@keyframes sys-input-fade-scale-in')
    })

    it('clear button has animation in styles', () => {
      const sheet = SysInput.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('sys-input-fade-scale-in')
    })

    it('error state border transition uses 200ms', () => {
      const sheet = SysInput.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('border-color 200ms')
    })

    it('styles include prefers-reduced-motion media query', () => {
      const sheet = SysInput.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('prefers-reduced-motion')
    })
  })

  // -- Parts -----------------------------------------------
  describe('parts', () => {
    it('has part="base"', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="base"]')).toBeTruthy()
    })

    it('has part="input"', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="input"]')).toBeTruthy()
    })

    it('has part="prefix"', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="prefix"]')).toBeTruthy()
    })

    it('has part="suffix"', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="suffix"]')).toBeTruthy()
    })

    it('has part="clear-button" when value is set', async () => {
      el = createElement()
      el.value = 'text'
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="clear-button"]')).toBeTruthy()
    })

    it('has part="password-toggle" for password type', async () => {
      el = createElement({ type: 'password' })
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="password-toggle"]')).toBeTruthy()
    })

    it('has part="character-count" when show-count is set', async () => {
      el = createElement({ 'show-count': true })
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="character-count"]')).toBeTruthy()
    })

    it('has part="number-buttons" for number type', async () => {
      el = createElement({ type: 'number' })
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="number-buttons"]')).toBeTruthy()
    })
  })

  // -- Autocomplete ----------------------------------------
  describe('autocomplete', () => {
    it('sets autocomplete on native input', async () => {
      el = createElement({ autocomplete: 'email' })
      await el.updateComplete
      expect(getInput(el).getAttribute('autocomplete')).toBe('email')
    })

    it('does not set autocomplete when not provided', async () => {
      el = createElement()
      await el.updateComplete
      expect(getInput(el).hasAttribute('autocomplete')).toBe(false)
    })
  })

  // -- Edge cases ------------------------------------------
  describe('edge cases', () => {
    it('setting value to empty string works', async () => {
      el = createElement()
      el.value = 'something'
      await el.updateComplete
      el.value = ''
      await el.updateComplete
      expect(el.value).toBe('')
      expect(getInput(el).value).toBe('')
    })

    it('password toggle resets when formResetCallback is called', async () => {
      el = createElement({ type: 'password' })
      await el.updateComplete
      const btn = el.shadowRoot!.querySelector(
        '[part="password-toggle"]',
      ) as HTMLButtonElement
      btn.click()
      await el.updateComplete
      expect(getInput(el).type).toBe('text')
      el.formResetCallback()
      await el.updateComplete
      expect(getInput(el).type).toBe('password')
    })

    it('clear button does not appear for type=search with empty value', async () => {
      el = createElement({ type: 'search' })
      await el.updateComplete
      const btn = el.shadowRoot!.querySelector('[part="clear-button"]')
      // showClearButton is true for search, but we only render it when value.length > 0
      expect(btn).toBeNull()
    })

    it('clear button appears for type=search with value', async () => {
      el = createElement({ type: 'search' })
      el.value = 'query'
      await el.updateComplete
      const btn = el.shadowRoot!.querySelector('[part="clear-button"]')
      expect(btn).toBeTruthy()
    })
  })

  // ── Accessibility ─────────────────────────────────
  describe('accessibility', () => {
    // Note: sys-input is designed to be used inside sys-field which provides
    // the label association. When tested standalone, we disable the label rule.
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

    it('passes axe-core checks in error state', async () => {
      el = createElement({ error: true })
      await el.updateComplete
      await checkAccessibility(el, { disableRules: formLabelRules })
    })
  })
})
