import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { SysSelect } from './select.js'
import { SysOption } from './option.js'

function createSelect(
  attrs: Record<string, string | boolean> = {},
  options: Array<{ value: string; label?: string; disabled?: boolean }> = [],
): SysSelect {
  const el = document.createElement('sys-select') as SysSelect
  for (const [key, value] of Object.entries(attrs)) {
    if (typeof value === 'boolean') {
      if (value) el.setAttribute(key, '')
    } else {
      el.setAttribute(key, value)
    }
  }
  for (const opt of options) {
    const optEl = document.createElement('sys-option') as SysOption
    optEl.value = opt.value
    if (opt.label) {
      optEl.label = opt.label
      optEl.textContent = opt.label
    } else {
      optEl.textContent = opt.value
    }
    if (opt.disabled) optEl.disabled = true
    el.appendChild(optEl)
  }
  document.body.appendChild(el)
  return el
}

const defaultOptions = [
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
  { value: 'cherry', label: 'Cherry' },
]

function cleanup(el: HTMLElement) {
  el.remove()
}

function triggerKeydown(el: HTMLElement, key: string, opts: Partial<KeyboardEventInit> = {}) {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    composed: true,
    ...opts,
  })
  el.dispatchEvent(event)
}

describe('sys-select', () => {
  let el: SysSelect

  afterEach(() => {
    if (el) cleanup(el)
  })

  // ── Rendering ─────────────────────────────────────
  describe('rendering', () => {
    it('renders the trigger with combobox role', async () => {
      el = createSelect({}, defaultOptions)
      await el.updateComplete
      const trigger = el.shadowRoot!.querySelector('[part="trigger"]')
      expect(trigger).toBeTruthy()
      expect(trigger!.getAttribute('role')).toBe('combobox')
    })

    it('renders the listbox with listbox role', async () => {
      el = createSelect({}, defaultOptions)
      await el.updateComplete
      const listbox = el.shadowRoot!.querySelector('[part="listbox"]')
      expect(listbox).toBeTruthy()
      expect(listbox!.getAttribute('role')).toBe('listbox')
    })

    it('displays placeholder when no value is selected', async () => {
      el = createSelect({ placeholder: 'Choose a fruit' }, defaultOptions)
      await el.updateComplete
      const display = el.shadowRoot!.querySelector('[part="display-value"]')
      expect(display!.textContent).toContain('Choose a fruit')
    })

    it('displays selected value label when value is set', async () => {
      el = createSelect({}, defaultOptions)
      await el.updateComplete
      el.value = 'apple'
      await el.updateComplete
      const display = el.shadowRoot!.querySelector('[part="display-value"]')
      expect(display!.textContent).toContain('Apple')
    })

    it('renders chevron icon', async () => {
      el = createSelect({}, defaultOptions)
      await el.updateComplete
      const chevron = el.shadowRoot!.querySelector('.chevron')
      expect(chevron).toBeTruthy()
    })

    it('renders with size=md by default', async () => {
      el = createSelect({}, defaultOptions)
      await el.updateComplete
      expect(el.size).toBe('md')
    })
  })

  // ── Open / Close ──────────────────────────────────
  describe('open/close', () => {
    it('listbox is hidden when closed', async () => {
      el = createSelect({}, defaultOptions)
      await el.updateComplete
      const listbox = el.shadowRoot!.querySelector('[part="listbox"]')
      expect(listbox!.classList.contains('open')).toBe(false)
    })

    it('click on trigger opens the listbox', async () => {
      el = createSelect({}, defaultOptions)
      await el.updateComplete
      const trigger = el.shadowRoot!.querySelector('[part="trigger"]') as HTMLElement
      trigger.click()
      await el.updateComplete
      expect(el.open).toBe(true)
      const listbox = el.shadowRoot!.querySelector('[part="listbox"]')
      expect(listbox!.classList.contains('open')).toBe(true)
    })

    it('click on trigger again closes the listbox', async () => {
      el = createSelect({}, defaultOptions)
      await el.updateComplete
      const trigger = el.shadowRoot!.querySelector('[part="trigger"]') as HTMLElement
      trigger.click()
      await el.updateComplete
      expect(el.open).toBe(true)
      trigger.click()
      await el.updateComplete
      expect(el.open).toBe(false)
    })

    it('Escape closes the listbox', async () => {
      el = createSelect({}, defaultOptions)
      await el.updateComplete
      el.open = true
      await el.updateComplete
      triggerKeydown(el, 'Escape')
      await el.updateComplete
      expect(el.open).toBe(false)
    })

    it('fires sys-open when opened', async () => {
      el = createSelect({}, defaultOptions)
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-open', handler)
      const trigger = el.shadowRoot!.querySelector('[part="trigger"]') as HTMLElement
      trigger.click()
      expect(handler).toHaveBeenCalledTimes(1)
    })

    it('fires sys-close when closed', async () => {
      el = createSelect({}, defaultOptions)
      await el.updateComplete
      el.open = true
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-close', handler)
      triggerKeydown(el, 'Escape')
      expect(handler).toHaveBeenCalledTimes(1)
    })

    it('click outside closes the listbox', async () => {
      el = createSelect({}, defaultOptions)
      await el.updateComplete
      el.open = true
      await el.updateComplete
      // Simulate a click on the document body outside the element
      document.body.click()
      await el.updateComplete
      expect(el.open).toBe(false)
    })

    it('Tab closes the listbox', async () => {
      el = createSelect({}, defaultOptions)
      await el.updateComplete
      el.open = true
      await el.updateComplete
      triggerKeydown(el, 'Tab')
      await el.updateComplete
      expect(el.open).toBe(false)
    })
  })

  // ── Selection ─────────────────────────────────────
  describe('selection', () => {
    it('clicking an option selects it and updates value', async () => {
      el = createSelect({}, defaultOptions)
      await el.updateComplete
      el.open = true
      await el.updateComplete
      const options = el.querySelectorAll('sys-option')
      options[1].click()
      await el.updateComplete
      expect(el.value).toBe('banana')
    })

    it('clicking an option updates display value', async () => {
      el = createSelect({}, defaultOptions)
      await el.updateComplete
      el.open = true
      await el.updateComplete
      const options = el.querySelectorAll('sys-option')
      options[0].click()
      await el.updateComplete
      const display = el.shadowRoot!.querySelector('[part="display-value"]')
      expect(display!.textContent).toContain('Apple')
    })

    it('clicking an option closes the listbox (single mode)', async () => {
      el = createSelect({}, defaultOptions)
      await el.updateComplete
      el.open = true
      await el.updateComplete
      const options = el.querySelectorAll('sys-option')
      options[0].click()
      await el.updateComplete
      expect(el.open).toBe(false)
    })

    it('fires sys-change on selection', async () => {
      el = createSelect({}, defaultOptions)
      await el.updateComplete
      el.open = true
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-change', handler)
      const options = el.querySelectorAll('sys-option')
      options[2].click()
      expect(handler).toHaveBeenCalledTimes(1)
      expect(handler.mock.calls[0][0].detail.value).toBe('cherry')
    })

    it('sys-change event bubbles and is composed', async () => {
      el = createSelect({}, defaultOptions)
      await el.updateComplete
      el.open = true
      await el.updateComplete
      const handler = vi.fn()
      document.addEventListener('sys-change', handler)
      const options = el.querySelectorAll('sys-option')
      options[0].click()
      expect(handler).toHaveBeenCalledTimes(1)
      const event = handler.mock.calls[0][0] as CustomEvent
      expect(event.bubbles).toBe(true)
      expect(event.composed).toBe(true)
      document.removeEventListener('sys-change', handler)
    })

    it('selected option has aria-selected=true', async () => {
      el = createSelect({}, defaultOptions)
      await el.updateComplete
      el.value = 'banana'
      await el.updateComplete
      const options = el.querySelectorAll('sys-option')
      expect(options[1].getAttribute('aria-selected')).toBe('true')
      expect(options[0].getAttribute('aria-selected')).toBe('false')
    })
  })

  // ── Multiple selection ────────────────────────────
  describe('multiple', () => {
    it('allows toggling multiple options', async () => {
      el = createSelect({ multiple: true }, defaultOptions)
      await el.updateComplete
      el.open = true
      await el.updateComplete
      const options = el.querySelectorAll('sys-option')
      options[0].click()
      await el.updateComplete
      options[1].click()
      await el.updateComplete
      expect(el.value).toEqual(['apple', 'banana'])
    })

    it('toggling a selected option deselects it', async () => {
      el = createSelect({ multiple: true }, defaultOptions)
      el.value = ['apple', 'banana']
      await el.updateComplete
      el.open = true
      await el.updateComplete
      const options = el.querySelectorAll('sys-option')
      options[0].click()
      await el.updateComplete
      expect(el.value).toEqual(['banana'])
    })

    it('does not close listbox on selection in multiple mode', async () => {
      el = createSelect({ multiple: true }, defaultOptions)
      await el.updateComplete
      el.open = true
      await el.updateComplete
      const options = el.querySelectorAll('sys-option')
      options[0].click()
      await el.updateComplete
      expect(el.open).toBe(true)
    })

    it('display value shows comma-separated labels', async () => {
      el = createSelect({ multiple: true }, defaultOptions)
      el.value = ['apple', 'cherry']
      await el.updateComplete
      const display = el.shadowRoot!.querySelector('[part="display-value"]')
      expect(display!.textContent).toContain('Apple')
      expect(display!.textContent).toContain('Cherry')
    })

    it('sets aria-multiselectable on listbox', async () => {
      el = createSelect({ multiple: true }, defaultOptions)
      await el.updateComplete
      const listbox = el.shadowRoot!.querySelector('[part="listbox"]')
      expect(listbox!.getAttribute('aria-multiselectable')).toBe('true')
    })
  })

  // ── Searchable ────────────────────────────────────
  describe('searchable', () => {
    it('renders search input when searchable', async () => {
      el = createSelect({ searchable: true }, defaultOptions)
      await el.updateComplete
      el.open = true
      await el.updateComplete
      const input = el.shadowRoot!.querySelector('[part="search-input"]')
      expect(input).toBeTruthy()
    })

    it('does not render search input when not searchable', async () => {
      el = createSelect({}, defaultOptions)
      await el.updateComplete
      const input = el.shadowRoot!.querySelector('[part="search-input"]')
      expect(input).toBeNull()
    })

    it('typing in search filters visible options', async () => {
      el = createSelect({ searchable: true }, defaultOptions)
      await el.updateComplete
      el.open = true
      await el.updateComplete
      const input = el.shadowRoot!.querySelector('[part="search-input"]') as HTMLInputElement
      // Simulate typing 'ban'
      input.value = 'ban'
      input.dispatchEvent(new Event('input', { bubbles: true }))
      await el.updateComplete
      const options = el.querySelectorAll('sys-option')
      expect(options[0].hasAttribute('hidden')).toBe(true) // Apple
      expect(options[1].hasAttribute('hidden')).toBe(false) // Banana
      expect(options[2].hasAttribute('hidden')).toBe(true) // Cherry
    })

    it('clearing search shows all options', async () => {
      el = createSelect({ searchable: true }, defaultOptions)
      await el.updateComplete
      el.open = true
      await el.updateComplete
      const input = el.shadowRoot!.querySelector('[part="search-input"]') as HTMLInputElement
      input.value = 'ban'
      input.dispatchEvent(new Event('input', { bubbles: true }))
      await el.updateComplete
      input.value = ''
      input.dispatchEvent(new Event('input', { bubbles: true }))
      await el.updateComplete
      const options = el.querySelectorAll('sys-option')
      expect(options[0].hasAttribute('hidden')).toBe(false)
      expect(options[1].hasAttribute('hidden')).toBe(false)
      expect(options[2].hasAttribute('hidden')).toBe(false)
    })
  })

  // ── Keyboard ──────────────────────────────────────
  describe('keyboard', () => {
    it('ArrowDown opens the listbox when closed', async () => {
      el = createSelect({}, defaultOptions)
      await el.updateComplete
      triggerKeydown(el, 'ArrowDown')
      await el.updateComplete
      expect(el.open).toBe(true)
    })

    it('ArrowDown moves active descendant to next option', async () => {
      el = createSelect({}, defaultOptions)
      await el.updateComplete
      el.open = true
      await el.updateComplete
      // First ArrowDown when already open should activate first
      triggerKeydown(el, 'ArrowDown')
      await el.updateComplete
      const options = el.querySelectorAll('sys-option')
      // ArrowDown from first -> moves to second (since #activateFirst already set first, and then #activateNext wraps)
      // Actually: open=true already, so ArrowDown calls #activateNext
      // _activeDescendant is '', so findIndex returns -1, next = 0 => activates first
      expect(el._activeDescendant).toBe(options[0].id)
      triggerKeydown(el, 'ArrowDown')
      await el.updateComplete
      expect(el._activeDescendant).toBe(options[1].id)
    })

    it('ArrowUp opens the listbox when closed', async () => {
      el = createSelect({}, defaultOptions)
      await el.updateComplete
      triggerKeydown(el, 'ArrowUp')
      await el.updateComplete
      expect(el.open).toBe(true)
    })

    it('ArrowUp moves active descendant to previous option', async () => {
      el = createSelect({}, defaultOptions)
      await el.updateComplete
      el.open = true
      await el.updateComplete
      // Activate the second option first
      triggerKeydown(el, 'ArrowDown')
      triggerKeydown(el, 'ArrowDown')
      await el.updateComplete
      const options = el.querySelectorAll('sys-option')
      expect(el._activeDescendant).toBe(options[1].id)
      triggerKeydown(el, 'ArrowUp')
      await el.updateComplete
      expect(el._activeDescendant).toBe(options[0].id)
    })

    it('Enter selects the active option', async () => {
      el = createSelect({}, defaultOptions)
      await el.updateComplete
      el.open = true
      await el.updateComplete
      triggerKeydown(el, 'ArrowDown')
      await el.updateComplete
      triggerKeydown(el, 'Enter')
      await el.updateComplete
      expect(el.value).toBe('apple')
    })

    it('Enter opens the listbox when closed', async () => {
      el = createSelect({}, defaultOptions)
      await el.updateComplete
      triggerKeydown(el, 'Enter')
      await el.updateComplete
      expect(el.open).toBe(true)
    })

    it('Home jumps to first option', async () => {
      el = createSelect({}, defaultOptions)
      await el.updateComplete
      el.open = true
      await el.updateComplete
      // Navigate to last
      triggerKeydown(el, 'End')
      await el.updateComplete
      const options = el.querySelectorAll('sys-option')
      expect(el._activeDescendant).toBe(options[2].id)
      triggerKeydown(el, 'Home')
      await el.updateComplete
      expect(el._activeDescendant).toBe(options[0].id)
    })

    it('End jumps to last option', async () => {
      el = createSelect({}, defaultOptions)
      await el.updateComplete
      el.open = true
      await el.updateComplete
      triggerKeydown(el, 'End')
      await el.updateComplete
      const options = el.querySelectorAll('sys-option')
      expect(el._activeDescendant).toBe(options[2].id)
    })

    it('ArrowDown wraps from last to first', async () => {
      el = createSelect({}, defaultOptions)
      await el.updateComplete
      el.open = true
      await el.updateComplete
      triggerKeydown(el, 'End')
      await el.updateComplete
      triggerKeydown(el, 'ArrowDown')
      await el.updateComplete
      const options = el.querySelectorAll('sys-option')
      expect(el._activeDescendant).toBe(options[0].id)
    })

    it('ArrowUp wraps from first to last', async () => {
      el = createSelect({}, defaultOptions)
      await el.updateComplete
      el.open = true
      await el.updateComplete
      triggerKeydown(el, 'Home')
      await el.updateComplete
      triggerKeydown(el, 'ArrowUp')
      await el.updateComplete
      const options = el.querySelectorAll('sys-option')
      expect(el._activeDescendant).toBe(options[2].id)
    })

    it('type-ahead focuses matching option', async () => {
      el = createSelect({}, defaultOptions)
      await el.updateComplete
      el.open = true
      await el.updateComplete
      triggerKeydown(el, 'b')
      await el.updateComplete
      const options = el.querySelectorAll('sys-option')
      expect(el._activeDescendant).toBe(options[1].id) // Banana
    })

    it('keyboard skips disabled options', async () => {
      el = createSelect({}, [
        { value: 'apple', label: 'Apple' },
        { value: 'banana', label: 'Banana', disabled: true },
        { value: 'cherry', label: 'Cherry' },
      ])
      await el.updateComplete
      el.open = true
      await el.updateComplete
      triggerKeydown(el, 'ArrowDown') // first enabled = apple
      await el.updateComplete
      triggerKeydown(el, 'ArrowDown') // skips banana, goes to cherry
      await el.updateComplete
      const options = el.querySelectorAll('sys-option')
      expect(el._activeDescendant).toBe(options[2].id)
    })
  })

  // ── Disabled ──────────────────────────────────────
  describe('disabled', () => {
    it('trigger ignores clicks when disabled', async () => {
      el = createSelect({ disabled: true }, defaultOptions)
      await el.updateComplete
      const trigger = el.shadowRoot!.querySelector('[part="trigger"]') as HTMLElement
      trigger.click()
      await el.updateComplete
      expect(el.open).toBe(false)
    })

    it('keyboard is ignored when disabled', async () => {
      el = createSelect({ disabled: true }, defaultOptions)
      await el.updateComplete
      triggerKeydown(el, 'ArrowDown')
      await el.updateComplete
      expect(el.open).toBe(false)
    })

    it('sets aria-disabled on host', async () => {
      el = createSelect({ disabled: true }, defaultOptions)
      await el.updateComplete
      expect(el.getAttribute('aria-disabled')).toBe('true')
    })

    it('trigger has tabindex=-1 when disabled', async () => {
      el = createSelect({ disabled: true }, defaultOptions)
      await el.updateComplete
      const trigger = el.shadowRoot!.querySelector('[part="trigger"]')
      expect(trigger!.getAttribute('tabindex')).toBe('-1')
    })

    it('disabled options are skipped during keyboard navigation', async () => {
      el = createSelect({}, [
        { value: 'a', label: 'A' },
        { value: 'b', label: 'B', disabled: true },
        { value: 'c', label: 'C' },
      ])
      await el.updateComplete
      el.open = true
      await el.updateComplete
      triggerKeydown(el, 'Home')
      await el.updateComplete
      const options = el.querySelectorAll('sys-option')
      expect(el._activeDescendant).toBe(options[0].id)
      triggerKeydown(el, 'ArrowDown')
      await el.updateComplete
      // Should skip disabled 'b' and go to 'c'
      expect(el._activeDescendant).toBe(options[2].id)
    })

    it('clicking a disabled option does not select it', async () => {
      el = createSelect({}, [
        { value: 'a', label: 'A' },
        { value: 'b', label: 'B', disabled: true },
      ])
      await el.updateComplete
      el.open = true
      await el.updateComplete
      const options = el.querySelectorAll('sys-option')
      options[1].click()
      await el.updateComplete
      expect(el.value).not.toBe('b')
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
        (SysSelect as unknown as { formAssociated: boolean }).formAssociated,
      ).toBe(true)
    })

    it('sets form value when name and value are provided', async () => {
      el = document.createElement('sys-select') as SysSelect
      el.name = 'fruit'
      el.value = 'apple'
      form.appendChild(el)
      await el.updateComplete
      expect(el.name).toBe('fruit')
      expect(el.value).toBe('apple')
    })

    it('required validation fails when no value', async () => {
      el = createSelect({ required: true, name: 'fruit' }, defaultOptions)
      await el.updateComplete
      expect(el.checkValidity()).toBe(false)
    })

    it('required validation passes when value is set', async () => {
      el = createSelect({ required: true, name: 'fruit' }, defaultOptions)
      el.value = 'apple'
      await el.updateComplete
      expect(el.checkValidity()).toBe(true)
    })

    it('formResetCallback resets value', async () => {
      el = createSelect({ name: 'fruit' }, defaultOptions)
      await el.updateComplete
      el.value = 'banana'
      await el.updateComplete
      el.formResetCallback()
      await el.updateComplete
      expect(el.value).toBe('')
    })

    it('formResetCallback resets multiple value', async () => {
      el = createSelect({ multiple: true, name: 'fruit' }, defaultOptions)
      await el.updateComplete
      el.value = ['banana', 'cherry']
      await el.updateComplete
      el.formResetCallback()
      await el.updateComplete
      expect(el.value).toEqual([])
    })
  })

  // ── ARIA ──────────────────────────────────────────
  describe('ARIA', () => {
    it('trigger has role=combobox', async () => {
      el = createSelect({}, defaultOptions)
      await el.updateComplete
      const trigger = el.shadowRoot!.querySelector('[part="trigger"]')
      expect(trigger!.getAttribute('role')).toBe('combobox')
    })

    it('trigger has aria-expanded=false when closed', async () => {
      el = createSelect({}, defaultOptions)
      await el.updateComplete
      const trigger = el.shadowRoot!.querySelector('[part="trigger"]')
      expect(trigger!.getAttribute('aria-expanded')).toBe('false')
    })

    it('trigger has aria-expanded=true when open', async () => {
      el = createSelect({}, defaultOptions)
      await el.updateComplete
      el.open = true
      await el.updateComplete
      const trigger = el.shadowRoot!.querySelector('[part="trigger"]')
      expect(trigger!.getAttribute('aria-expanded')).toBe('true')
    })

    it('trigger has aria-haspopup=listbox', async () => {
      el = createSelect({}, defaultOptions)
      await el.updateComplete
      const trigger = el.shadowRoot!.querySelector('[part="trigger"]')
      expect(trigger!.getAttribute('aria-haspopup')).toBe('listbox')
    })

    it('listbox has role=listbox', async () => {
      el = createSelect({}, defaultOptions)
      await el.updateComplete
      const listbox = el.shadowRoot!.querySelector('[part="listbox"]')
      expect(listbox!.getAttribute('role')).toBe('listbox')
    })

    it('options have role=option', async () => {
      el = createSelect({}, defaultOptions)
      await el.updateComplete
      const options = el.querySelectorAll('sys-option')
      for (const opt of options) {
        expect(opt.getAttribute('role')).toBe('option')
      }
    })

    it('aria-activedescendant updates with keyboard navigation', async () => {
      el = createSelect({}, defaultOptions)
      await el.updateComplete
      el.open = true
      await el.updateComplete
      triggerKeydown(el, 'ArrowDown')
      await el.updateComplete
      const trigger = el.shadowRoot!.querySelector('[part="trigger"]')
      const options = el.querySelectorAll('sys-option')
      expect(trigger!.getAttribute('aria-activedescendant')).toBe(options[0].id)
    })

    it('selected option has aria-selected=true', async () => {
      el = createSelect({}, defaultOptions)
      el.value = 'cherry'
      await el.updateComplete
      const options = el.querySelectorAll('sys-option')
      expect(options[2].getAttribute('aria-selected')).toBe('true')
      expect(options[0].getAttribute('aria-selected')).toBe('false')
      expect(options[1].getAttribute('aria-selected')).toBe('false')
    })

    it('disabled option has aria-disabled=true', async () => {
      el = createSelect({}, [
        { value: 'a', label: 'A' },
        { value: 'b', label: 'B', disabled: true },
      ])
      await el.updateComplete
      const options = el.querySelectorAll('sys-option')
      expect(options[1].getAttribute('aria-disabled')).toBe('true')
    })

    it('trigger has tabindex=0 when enabled', async () => {
      el = createSelect({}, defaultOptions)
      await el.updateComplete
      const trigger = el.shadowRoot!.querySelector('[part="trigger"]')
      expect(trigger!.getAttribute('tabindex')).toBe('0')
    })
  })

  // ── Sizes ─────────────────────────────────────────
  describe('sizes', () => {
    it('reflects size=sm', async () => {
      el = createSelect({ size: 'sm' }, defaultOptions)
      await el.updateComplete
      expect(el.size).toBe('sm')
      expect(el.getAttribute('size')).toBe('sm')
    })

    it('reflects size=md by default', async () => {
      el = createSelect({}, defaultOptions)
      await el.updateComplete
      expect(el.size).toBe('md')
    })

    it('reflects size=lg', async () => {
      el = createSelect({ size: 'lg' }, defaultOptions)
      await el.updateComplete
      expect(el.size).toBe('lg')
      expect(el.getAttribute('size')).toBe('lg')
    })
  })

  // ── SysOption ─────────────────────────────────────
  describe('sys-option', () => {
    it('renders with role=option', async () => {
      el = createSelect({}, defaultOptions)
      await el.updateComplete
      const option = el.querySelector('sys-option')!
      expect(option.getAttribute('role')).toBe('option')
    })

    it('has value property', async () => {
      el = createSelect({}, defaultOptions)
      await el.updateComplete
      const option = el.querySelector('sys-option')!
      expect(option.value).toBe('apple')
    })

    it('renders part=option', async () => {
      el = createSelect({}, defaultOptions)
      await el.updateComplete
      const option = el.querySelector('sys-option')!
      const inner = option.shadowRoot!.querySelector('[part="option"]')
      expect(inner).toBeTruthy()
    })

    it('has displayLabel from label or textContent', async () => {
      el = createSelect({}, [{ value: 'test', label: 'Test Label' }])
      await el.updateComplete
      const option = el.querySelector('sys-option')!
      expect(option.displayLabel).toBe('Test Label')
    })

    it('generates unique id if none provided', async () => {
      el = createSelect({}, defaultOptions)
      await el.updateComplete
      const options = el.querySelectorAll('sys-option')
      const ids = new Set(Array.from(options).map(o => o.id))
      expect(ids.size).toBe(3)
      for (const id of ids) {
        expect(id).toMatch(/^sys-option-\d+$/)
      }
    })
  })

  // ── CSS custom properties ─────────────────────────
  describe('styles', () => {
    it('styles include display: inline-flex on :host', () => {
      const sheet = SysSelect.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('display: inline-flex')
    })

    it('option styles include display: block on :host', () => {
      const sheet = SysOption.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('display: block')
    })
  })

  // ── Edge cases ────────────────────────────────────
  describe('edge cases', () => {
    it('setting value programmatically syncs selected options', async () => {
      el = createSelect({}, defaultOptions)
      await el.updateComplete
      el.value = 'cherry'
      await el.updateComplete
      const options = el.querySelectorAll('sys-option')
      expect(options[2].selected).toBe(true)
      expect(options[0].selected).toBe(false)
    })

    it('changing value fires no event (only user interaction fires events)', async () => {
      el = createSelect({}, defaultOptions)
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-change', handler)
      el.value = 'banana'
      await el.updateComplete
      expect(handler).not.toHaveBeenCalled()
    })

    it('open reflects to attribute', async () => {
      el = createSelect({}, defaultOptions)
      await el.updateComplete
      el.open = true
      await el.updateComplete
      expect(el.hasAttribute('open')).toBe(true)
      el.open = false
      await el.updateComplete
      expect(el.hasAttribute('open')).toBe(false)
    })

    it('empty options list handles keyboard gracefully', async () => {
      el = createSelect({}, [])
      await el.updateComplete
      el.open = true
      await el.updateComplete
      // Should not throw
      triggerKeydown(el, 'ArrowDown')
      triggerKeydown(el, 'ArrowUp')
      triggerKeydown(el, 'Home')
      triggerKeydown(el, 'End')
      await el.updateComplete
      expect(el._activeDescendant).toBe('')
    })
  })
})
