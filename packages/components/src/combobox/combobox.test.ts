import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { checkAccessibility } from '../test-utils/axe-helper.js'
import { SysCombobox } from './combobox.js'
import '../select/option.js'
import type { SysOption } from '../select/option.js'

function createCombobox(
  attrs: Record<string, string | boolean | number> = {},
  slottedOptions: Array<{ value: string; label?: string; disabled?: boolean }> = [],
): SysCombobox {
  const el = document.createElement('sys-combobox') as SysCombobox
  for (const [key, value] of Object.entries(attrs)) {
    if (typeof value === 'boolean') {
      if (value) el.setAttribute(key, '')
    } else {
      el.setAttribute(key, String(value))
    }
  }
  for (const opt of slottedOptions) {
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

function getInput(el: SysCombobox): HTMLInputElement {
  return el.shadowRoot!.querySelector('.combobox-input') as HTMLInputElement
}

function simulateInput(el: SysCombobox, value: string): void {
  const input = getInput(el)
  input.value = value
  input.dispatchEvent(new Event('input', { bubbles: true }))
}

describe('sys-combobox', () => {
  let el: SysCombobox

  afterEach(() => {
    if (el) cleanup(el)
  })

  // -- Rendering ------------------------------------------
  describe('rendering', () => {
    it('renders with an input element with role=combobox', async () => {
      el = createCombobox({}, defaultOptions)
      await el.updateComplete
      const input = getInput(el)
      expect(input).toBeTruthy()
      expect(input.getAttribute('role')).toBe('combobox')
    })

    it('renders the listbox with role=listbox', async () => {
      el = createCombobox({}, defaultOptions)
      await el.updateComplete
      const listbox = el.shadowRoot!.querySelector('[part="listbox"]')
      expect(listbox).toBeTruthy()
      expect(listbox!.getAttribute('role')).toBe('listbox')
    })

    it('displays placeholder when no value is selected', async () => {
      el = createCombobox({ placeholder: 'Search fruits...' }, defaultOptions)
      await el.updateComplete
      const input = getInput(el)
      expect(input.placeholder).toBe('Search fruits...')
    })

    it('renders chevron icon', async () => {
      el = createCombobox({}, defaultOptions)
      await el.updateComplete
      const chevron = el.shadowRoot!.querySelector('.chevron')
      expect(chevron).toBeTruthy()
    })

    it('renders with size=md by default', async () => {
      el = createCombobox({}, defaultOptions)
      await el.updateComplete
      expect(el.size).toBe('md')
    })
  })

  // -- Open / Close ---------------------------------------
  describe('open/close', () => {
    it('listbox is hidden when closed', async () => {
      el = createCombobox({}, defaultOptions)
      await el.updateComplete
      const listbox = el.shadowRoot!.querySelector('[part="listbox"]')
      expect(listbox!.classList.contains('open')).toBe(false)
    })

    it('typing in the input opens the listbox', async () => {
      el = createCombobox({}, defaultOptions)
      await el.updateComplete
      simulateInput(el, 'a')
      await el.updateComplete
      expect(el.open).toBe(true)
    })

    it('Escape closes the listbox', async () => {
      el = createCombobox({}, defaultOptions)
      await el.updateComplete
      el.open = true
      await el.updateComplete
      triggerKeydown(el, 'Escape')
      await el.updateComplete
      expect(el.open).toBe(false)
    })

    it('fires sys-open when opened', async () => {
      el = createCombobox({}, defaultOptions)
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-open', handler)
      simulateInput(el, 'a')
      expect(handler).toHaveBeenCalledTimes(1)
    })

    it('fires sys-close when closed via Escape', async () => {
      el = createCombobox({}, defaultOptions)
      await el.updateComplete
      el.open = true
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-close', handler)
      triggerKeydown(el, 'Escape')
      expect(handler).toHaveBeenCalledTimes(1)
    })

    it('click outside closes the listbox', async () => {
      el = createCombobox({}, defaultOptions)
      await el.updateComplete
      el.open = true
      await el.updateComplete
      document.body.click()
      await el.updateComplete
      expect(el.open).toBe(false)
    })

    it('Tab closes the listbox', async () => {
      el = createCombobox({}, defaultOptions)
      await el.updateComplete
      el.open = true
      await el.updateComplete
      triggerKeydown(el, 'Tab')
      await el.updateComplete
      expect(el.open).toBe(false)
    })

    it('chevron click toggles the listbox', async () => {
      el = createCombobox({}, defaultOptions)
      await el.updateComplete
      const chevron = el.shadowRoot!.querySelector('.chevron') as HTMLElement
      chevron.click()
      await el.updateComplete
      expect(el.open).toBe(true)
      chevron.click()
      await el.updateComplete
      expect(el.open).toBe(false)
    })
  })

  // -- Filtering ------------------------------------------
  describe('filtering', () => {
    it('typing filters visible slotted options', async () => {
      el = createCombobox({}, defaultOptions)
      await el.updateComplete
      simulateInput(el, 'ban')
      await el.updateComplete
      const options = el.querySelectorAll('sys-option')
      expect(options[0].hasAttribute('hidden')).toBe(true)  // Apple
      expect(options[1].hasAttribute('hidden')).toBe(false) // Banana
      expect(options[2].hasAttribute('hidden')).toBe(true)  // Cherry
    })

    it('clearing input shows all options', async () => {
      el = createCombobox({}, defaultOptions)
      await el.updateComplete
      simulateInput(el, 'ban')
      await el.updateComplete
      simulateInput(el, '')
      await el.updateComplete
      const options = el.querySelectorAll('sys-option')
      expect(options[0].hasAttribute('hidden')).toBe(false)
      expect(options[1].hasAttribute('hidden')).toBe(false)
      expect(options[2].hasAttribute('hidden')).toBe(false)
    })

    it('filtering is case-insensitive', async () => {
      el = createCombobox({}, defaultOptions)
      await el.updateComplete
      simulateInput(el, 'BAN')
      await el.updateComplete
      const options = el.querySelectorAll('sys-option')
      expect(options[1].hasAttribute('hidden')).toBe(false) // Banana
    })

    it('filters property-based options', async () => {
      el = createCombobox()
      el.options = [
        { label: 'React', value: 'react' },
        { label: 'Vue', value: 'vue' },
        { label: 'Angular', value: 'angular' },
      ]
      await el.updateComplete
      el.open = true
      await el.updateComplete
      simulateInput(el, 'rea')
      await el.updateComplete
      // Only React should show
      const optionEls = el.shadowRoot!.querySelectorAll('[part="option"]')
      expect(optionEls.length).toBe(1)
      expect(optionEls[0].textContent).toBe('React')
    })

    it('fires sys-input event on typing', async () => {
      el = createCombobox({}, defaultOptions)
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-input', handler)
      simulateInput(el, 'ap')
      expect(handler).toHaveBeenCalledTimes(1)
      expect(handler.mock.calls[0][0].detail.value).toBe('ap')
    })
  })

  // -- Selection with slotted options ---------------------
  describe('selection (slotted options)', () => {
    it('clicking a slotted option selects it', async () => {
      el = createCombobox({}, defaultOptions)
      await el.updateComplete
      el.open = true
      await el.updateComplete
      const options = el.querySelectorAll('sys-option')
      options[1].click()
      await el.updateComplete
      expect(el.value).toBe('banana')
    })

    it('selecting closes the listbox in single mode', async () => {
      el = createCombobox({}, defaultOptions)
      await el.updateComplete
      el.open = true
      await el.updateComplete
      const options = el.querySelectorAll('sys-option')
      options[0].click()
      await el.updateComplete
      expect(el.open).toBe(false)
    })

    it('fires sys-change on selection', async () => {
      el = createCombobox({}, defaultOptions)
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
      el = createCombobox({}, defaultOptions)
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
  })

  // -- Selection with property options --------------------
  describe('selection (property options)', () => {
    it('clicking a property option selects it', async () => {
      el = createCombobox()
      el.options = [
        { label: 'Red', value: 'red' },
        { label: 'Green', value: 'green' },
        { label: 'Blue', value: 'blue' },
      ]
      await el.updateComplete
      el.open = true
      await el.updateComplete
      const optionEls = el.shadowRoot!.querySelectorAll('[part="option"]')
      ;(optionEls[1] as HTMLElement).click()
      await el.updateComplete
      expect(el.value).toBe('green')
    })

    it('property option renders aria-selected correctly', async () => {
      el = createCombobox()
      el.options = [
        { label: 'Red', value: 'red' },
        { label: 'Blue', value: 'blue' },
      ]
      el.value = 'blue'
      await el.updateComplete
      el.open = true
      await el.updateComplete
      const optionEls = el.shadowRoot!.querySelectorAll('[part="option"]')
      expect(optionEls[0].getAttribute('aria-selected')).toBe('false')
      expect(optionEls[1].getAttribute('aria-selected')).toBe('true')
    })
  })

  // -- Multiple selection ---------------------------------
  describe('multiple', () => {
    it('allows toggling multiple options', async () => {
      el = createCombobox({ multiple: true }, defaultOptions)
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
      el = createCombobox({ multiple: true }, defaultOptions)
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
      el = createCombobox({ multiple: true }, defaultOptions)
      await el.updateComplete
      el.open = true
      await el.updateComplete
      const options = el.querySelectorAll('sys-option')
      options[0].click()
      await el.updateComplete
      expect(el.open).toBe(true)
    })

    it('renders tags for selected values', async () => {
      el = createCombobox({ multiple: true }, defaultOptions)
      el.value = ['apple', 'cherry']
      await el.updateComplete
      const tags = el.shadowRoot!.querySelectorAll('[part="tag"]')
      expect(tags.length).toBe(2)
    })

    it('removes tag when remove button is clicked', async () => {
      el = createCombobox({ multiple: true }, defaultOptions)
      el.value = ['apple', 'banana']
      await el.updateComplete
      const removeButtons = el.shadowRoot!.querySelectorAll('.tag-remove')
      ;(removeButtons[0] as HTMLElement).click()
      await el.updateComplete
      expect(el.value).toEqual(['banana'])
    })

    it('sets aria-multiselectable on listbox', async () => {
      el = createCombobox({ multiple: true }, defaultOptions)
      await el.updateComplete
      const listbox = el.shadowRoot!.querySelector('[part="listbox"]')
      expect(listbox!.getAttribute('aria-multiselectable')).toBe('true')
    })

    it('Backspace in multi removes last tag when input is empty', async () => {
      el = createCombobox({ multiple: true }, defaultOptions)
      el.value = ['apple', 'banana']
      await el.updateComplete
      triggerKeydown(el, 'Backspace')
      await el.updateComplete
      expect(el.value).toEqual(['apple'])
    })

    it('Backspace does nothing when input has text', async () => {
      el = createCombobox({ multiple: true }, defaultOptions)
      el.value = ['apple', 'banana']
      el._inputValue = 'ch'
      await el.updateComplete
      triggerKeydown(el, 'Backspace')
      await el.updateComplete
      expect(el.value).toEqual(['apple', 'banana'])
    })

    it('clears input value after selection in multi mode', async () => {
      el = createCombobox({ multiple: true }, defaultOptions)
      await el.updateComplete
      simulateInput(el, 'ap')
      await el.updateComplete
      const options = el.querySelectorAll('sys-option')
      options[0].click()
      await el.updateComplete
      expect(el._inputValue).toBe('')
    })
  })

  // -- Allow create ---------------------------------------
  describe('allow-create', () => {
    it('shows "Create X" option when no match and allow-create is set', async () => {
      el = createCombobox({ 'allow-create': true }, defaultOptions)
      await el.updateComplete
      el.open = true
      simulateInput(el, 'mango')
      await el.updateComplete
      const createOpt = el.shadowRoot!.querySelector('[part="create-option"]')
      expect(createOpt).toBeTruthy()
      expect(createOpt!.textContent).toContain('mango')
    })

    it('does not show "Create X" when there is an exact match', async () => {
      el = createCombobox({ 'allow-create': true }, defaultOptions)
      await el.updateComplete
      el.open = true
      simulateInput(el, 'Apple')
      await el.updateComplete
      const createOpt = el.shadowRoot!.querySelector('[part="create-option"]')
      expect(createOpt).toBeNull()
    })

    it('clicking create option selects the new value', async () => {
      el = createCombobox({ 'allow-create': true }, defaultOptions)
      await el.updateComplete
      el.open = true
      simulateInput(el, 'mango')
      await el.updateComplete
      const createOpt = el.shadowRoot!.querySelector('[part="create-option"]') as HTMLElement
      createOpt.click()
      await el.updateComplete
      expect(el.value).toBe('mango')
    })

    it('does not show create option when allow-create is false', async () => {
      el = createCombobox({}, defaultOptions)
      await el.updateComplete
      el.open = true
      simulateInput(el, 'mango')
      await el.updateComplete
      const createOpt = el.shadowRoot!.querySelector('[part="create-option"]')
      expect(createOpt).toBeNull()
    })
  })

  // -- Async loading --------------------------------------
  describe('async loading', () => {
    it('shows loading indicator when loading is true', async () => {
      el = createCombobox({ loading: true })
      await el.updateComplete
      el.open = true
      await el.updateComplete
      const indicator = el.shadowRoot!.querySelector('[part="loading-indicator"]')
      expect(indicator).toBeTruthy()
    })

    it('hides loading indicator when loading is false', async () => {
      el = createCombobox()
      await el.updateComplete
      el.open = true
      await el.updateComplete
      const indicator = el.shadowRoot!.querySelector('[part="loading-indicator"]')
      expect(indicator).toBeNull()
    })

    it('fires sys-search event after debounce', async () => {
      vi.useFakeTimers()
      el = createCombobox({ debounce: 200 })
      document.body.appendChild(el)
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-search', handler)
      simulateInput(el, 'test')
      expect(handler).not.toHaveBeenCalled()
      vi.advanceTimersByTime(200)
      expect(handler).toHaveBeenCalledTimes(1)
      expect(handler.mock.calls[0][0].detail.value).toBe('test')
      vi.useRealTimers()
    })

    it('fires sys-search immediately when debounce is 0', async () => {
      vi.useFakeTimers()
      el = createCombobox({ debounce: 0 })
      document.body.appendChild(el)
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-search', handler)
      simulateInput(el, 'test')
      vi.advanceTimersByTime(0)
      expect(handler).toHaveBeenCalledTimes(1)
      vi.useRealTimers()
    })

    it('debounces multiple rapid inputs', async () => {
      vi.useFakeTimers()
      el = createCombobox({ debounce: 300 })
      document.body.appendChild(el)
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-search', handler)
      simulateInput(el, 't')
      vi.advanceTimersByTime(100)
      simulateInput(el, 'te')
      vi.advanceTimersByTime(100)
      simulateInput(el, 'tes')
      vi.advanceTimersByTime(100)
      simulateInput(el, 'test')
      expect(handler).not.toHaveBeenCalled()
      vi.advanceTimersByTime(300)
      expect(handler).toHaveBeenCalledTimes(1)
      expect(handler.mock.calls[0][0].detail.value).toBe('test')
      vi.useRealTimers()
    })
  })

  // -- Keyboard -------------------------------------------
  describe('keyboard', () => {
    it('ArrowDown opens the listbox when closed', async () => {
      el = createCombobox({}, defaultOptions)
      await el.updateComplete
      triggerKeydown(el, 'ArrowDown')
      await el.updateComplete
      expect(el.open).toBe(true)
    })

    it('ArrowDown moves active descendant to next option', async () => {
      el = createCombobox({}, defaultOptions)
      await el.updateComplete
      el.open = true
      await el.updateComplete
      triggerKeydown(el, 'ArrowDown')
      await el.updateComplete
      const options = el.querySelectorAll('sys-option')
      expect(el._activeDescendant).toBe(options[0].id)
      triggerKeydown(el, 'ArrowDown')
      await el.updateComplete
      expect(el._activeDescendant).toBe(options[1].id)
    })

    it('ArrowUp opens the listbox when closed', async () => {
      el = createCombobox({}, defaultOptions)
      await el.updateComplete
      triggerKeydown(el, 'ArrowUp')
      await el.updateComplete
      expect(el.open).toBe(true)
    })

    it('ArrowUp moves active descendant to previous option', async () => {
      el = createCombobox({}, defaultOptions)
      await el.updateComplete
      el.open = true
      await el.updateComplete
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
      el = createCombobox({}, defaultOptions)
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
      el = createCombobox({}, defaultOptions)
      await el.updateComplete
      triggerKeydown(el, 'Enter')
      await el.updateComplete
      expect(el.open).toBe(true)
    })

    it('Home jumps to first option', async () => {
      el = createCombobox({}, defaultOptions)
      await el.updateComplete
      el.open = true
      await el.updateComplete
      triggerKeydown(el, 'End')
      await el.updateComplete
      const options = el.querySelectorAll('sys-option')
      expect(el._activeDescendant).toBe(options[2].id)
      triggerKeydown(el, 'Home')
      await el.updateComplete
      expect(el._activeDescendant).toBe(options[0].id)
    })

    it('End jumps to last option', async () => {
      el = createCombobox({}, defaultOptions)
      await el.updateComplete
      el.open = true
      await el.updateComplete
      triggerKeydown(el, 'End')
      await el.updateComplete
      const options = el.querySelectorAll('sys-option')
      expect(el._activeDescendant).toBe(options[2].id)
    })

    it('ArrowDown wraps from last to first', async () => {
      el = createCombobox({}, defaultOptions)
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
      el = createCombobox({}, defaultOptions)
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

    it('Enter selects create option when it is active', async () => {
      el = createCombobox({ 'allow-create': true }, defaultOptions)
      await el.updateComplete
      el.open = true
      simulateInput(el, 'mango')
      await el.updateComplete
      // Navigate to create option (it's the last navigable item)
      triggerKeydown(el, 'End')
      await el.updateComplete
      triggerKeydown(el, 'Enter')
      await el.updateComplete
      expect(el.value).toBe('mango')
    })
  })

  // -- Disabled -------------------------------------------
  describe('disabled', () => {
    it('keyboard is ignored when disabled', async () => {
      el = createCombobox({ disabled: true }, defaultOptions)
      await el.updateComplete
      triggerKeydown(el, 'ArrowDown')
      await el.updateComplete
      expect(el.open).toBe(false)
    })

    it('sets aria-disabled on host', async () => {
      el = createCombobox({ disabled: true }, defaultOptions)
      await el.updateComplete
      expect(el.getAttribute('aria-disabled')).toBe('true')
    })

    it('input element is disabled', async () => {
      el = createCombobox({ disabled: true }, defaultOptions)
      await el.updateComplete
      const input = getInput(el)
      expect(input.disabled).toBe(true)
    })

    it('chevron click does nothing when disabled', async () => {
      el = createCombobox({ disabled: true }, defaultOptions)
      await el.updateComplete
      const chevron = el.shadowRoot!.querySelector('.chevron') as HTMLElement
      chevron.click()
      await el.updateComplete
      expect(el.open).toBe(false)
    })
  })

  // -- Form participation ---------------------------------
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
        (SysCombobox as unknown as { formAssociated: boolean }).formAssociated,
      ).toBe(true)
    })

    it('sets form value when name and value are provided', async () => {
      el = document.createElement('sys-combobox') as SysCombobox
      el.name = 'fruit'
      el.value = 'apple'
      form.appendChild(el)
      await el.updateComplete
      expect(el.name).toBe('fruit')
      expect(el.value).toBe('apple')
    })

    it('required validation fails when no value', async () => {
      el = createCombobox({ required: true, name: 'fruit' }, defaultOptions)
      await el.updateComplete
      expect(el.checkValidity()).toBe(false)
    })

    it('required validation passes when value is set', async () => {
      el = createCombobox({ required: true, name: 'fruit' }, defaultOptions)
      el.value = 'apple'
      await el.updateComplete
      expect(el.checkValidity()).toBe(true)
    })

    it('formResetCallback resets value', async () => {
      el = createCombobox({ name: 'fruit' }, defaultOptions)
      await el.updateComplete
      el.value = 'banana'
      await el.updateComplete
      el.formResetCallback()
      await el.updateComplete
      expect(el.value).toBe('')
    })

    it('formResetCallback resets multiple value', async () => {
      el = createCombobox({ multiple: true, name: 'fruit' }, defaultOptions)
      await el.updateComplete
      el.value = ['banana', 'cherry']
      await el.updateComplete
      el.formResetCallback()
      await el.updateComplete
      expect(el.value).toEqual([])
    })
  })

  // -- ARIA -----------------------------------------------
  describe('ARIA', () => {
    it('input has role=combobox', async () => {
      el = createCombobox({}, defaultOptions)
      await el.updateComplete
      const input = getInput(el)
      expect(input.getAttribute('role')).toBe('combobox')
    })

    it('input has aria-expanded=false when closed', async () => {
      el = createCombobox({}, defaultOptions)
      await el.updateComplete
      const input = getInput(el)
      expect(input.getAttribute('aria-expanded')).toBe('false')
    })

    it('input has aria-expanded=true when open', async () => {
      el = createCombobox({}, defaultOptions)
      await el.updateComplete
      el.open = true
      await el.updateComplete
      const input = getInput(el)
      expect(input.getAttribute('aria-expanded')).toBe('true')
    })

    it('input has aria-autocomplete=list', async () => {
      el = createCombobox({}, defaultOptions)
      await el.updateComplete
      const input = getInput(el)
      expect(input.getAttribute('aria-autocomplete')).toBe('list')
    })

    it('input has aria-controls pointing to listbox', async () => {
      el = createCombobox({}, defaultOptions)
      await el.updateComplete
      const input = getInput(el)
      const listbox = el.shadowRoot!.querySelector('[part="listbox"]')
      expect(input.getAttribute('aria-controls')).toBe(listbox!.id)
    })

    it('aria-activedescendant updates with keyboard navigation', async () => {
      el = createCombobox({}, defaultOptions)
      await el.updateComplete
      el.open = true
      await el.updateComplete
      triggerKeydown(el, 'ArrowDown')
      await el.updateComplete
      const input = getInput(el)
      const options = el.querySelectorAll('sys-option')
      expect(input.getAttribute('aria-activedescendant')).toBe(options[0].id)
    })

    it('listbox has role=listbox', async () => {
      el = createCombobox({}, defaultOptions)
      await el.updateComplete
      const listbox = el.shadowRoot!.querySelector('[part="listbox"]')
      expect(listbox!.getAttribute('role')).toBe('listbox')
    })

    it('slotted options have role=option', async () => {
      el = createCombobox({}, defaultOptions)
      await el.updateComplete
      const options = el.querySelectorAll('sys-option')
      for (const opt of options) {
        expect(opt.getAttribute('role')).toBe('option')
      }
    })

    it('property options have role=option', async () => {
      el = createCombobox()
      el.options = [{ label: 'A', value: 'a' }]
      await el.updateComplete
      el.open = true
      await el.updateComplete
      const optionEls = el.shadowRoot!.querySelectorAll('[part="option"]')
      expect(optionEls[0].getAttribute('role')).toBe('option')
    })
  })

  // -- Sizes ----------------------------------------------
  describe('sizes', () => {
    it('reflects size=sm', async () => {
      el = createCombobox({ size: 'sm' }, defaultOptions)
      await el.updateComplete
      expect(el.size).toBe('sm')
      expect(el.getAttribute('size')).toBe('sm')
    })

    it('reflects size=md by default', async () => {
      el = createCombobox({}, defaultOptions)
      await el.updateComplete
      expect(el.size).toBe('md')
    })

    it('reflects size=lg', async () => {
      el = createCombobox({ size: 'lg' }, defaultOptions)
      await el.updateComplete
      expect(el.size).toBe('lg')
      expect(el.getAttribute('size')).toBe('lg')
    })
  })

  // -- Styles ---------------------------------------------
  describe('styles', () => {
    it('styles include display: inline-flex on :host', () => {
      const sheet = SysCombobox.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('display: inline-flex')
    })
  })

  // -- Edge cases -----------------------------------------
  describe('edge cases', () => {
    it('empty options list handles keyboard gracefully', async () => {
      el = createCombobox({}, [])
      await el.updateComplete
      el.open = true
      await el.updateComplete
      triggerKeydown(el, 'ArrowDown')
      triggerKeydown(el, 'ArrowUp')
      triggerKeydown(el, 'Home')
      triggerKeydown(el, 'End')
      await el.updateComplete
      expect(el._activeDescendant).toBe('')
    })

    it('changing value programmatically does not fire sys-change', async () => {
      el = createCombobox({}, defaultOptions)
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-change', handler)
      el.value = 'banana'
      await el.updateComplete
      expect(handler).not.toHaveBeenCalled()
    })

    it('open reflects to attribute', async () => {
      el = createCombobox({}, defaultOptions)
      await el.updateComplete
      el.open = true
      await el.updateComplete
      expect(el.hasAttribute('open')).toBe(true)
      el.open = false
      await el.updateComplete
      expect(el.hasAttribute('open')).toBe(false)
    })

    it('shows "No results found" when filter matches nothing and no create', async () => {
      el = createCombobox({}, defaultOptions)
      await el.updateComplete
      el.open = true
      simulateInput(el, 'xyz')
      await el.updateComplete
      const noResults = el.shadowRoot!.querySelector('[part="empty-message"]')
      expect(noResults).toBeTruthy()
      expect(noResults!.textContent).toContain('No results found')
    })

    it('does not show "No results" when loading', async () => {
      el = createCombobox({ loading: true })
      await el.updateComplete
      el.open = true
      simulateInput(el, 'xyz')
      await el.updateComplete
      const noResults = el.shadowRoot!.querySelector('[part="empty-message"]')
      expect(noResults).toBeNull()
    })

    it('disabled option in property list is not clickable', async () => {
      el = createCombobox()
      el.options = [
        { label: 'A', value: 'a' },
        { label: 'B', value: 'b', disabled: true },
      ]
      await el.updateComplete
      el.open = true
      await el.updateComplete
      const optionEls = el.shadowRoot!.querySelectorAll('[part="option"]')
      ;(optionEls[1] as HTMLElement).click()
      await el.updateComplete
      expect(el.value).not.toBe('b')
    })
  })

  // -- Dropdown animation ---------------------------------
  describe('dropdown animation', () => {
    it('listbox has dropdown animation in styles', () => {
      const sheet = SysCombobox.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('combobox-dropdown-in')
    })

    it('option has staggered fade-in animation in styles', () => {
      const sheet = SysCombobox.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('option-fade-in')
      expect(cssText).toContain('--option-index')
    })

    it('tag has scale-in animation in styles', () => {
      const sheet = SysCombobox.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('tag-scale-in')
    })

    it('reduced motion disables all animations', () => {
      const sheet = SysCombobox.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('prefers-reduced-motion')
    })
  })

  // -- Highlight matching text ----------------------------
  describe('highlight matching', () => {
    it('highlights matching substring in property options', async () => {
      el = createCombobox()
      el.options = [
        { label: 'Apple', value: 'apple' },
        { label: 'Banana', value: 'banana' },
      ]
      await el.updateComplete
      el.open = true
      simulateInput(el, 'an')
      await el.updateComplete
      const optionEls = el.shadowRoot!.querySelectorAll('[part="option"]')
      // Banana should have a <mark> element
      const mark = optionEls[0].querySelector('mark')
      expect(mark).toBeTruthy()
      expect(mark!.textContent).toBe('an')
    })

    it('highlight is case-insensitive', async () => {
      el = createCombobox()
      el.options = [
        { label: 'Apple', value: 'apple' },
      ]
      await el.updateComplete
      el.open = true
      simulateInput(el, 'APP')
      await el.updateComplete
      const optionEls = el.shadowRoot!.querySelectorAll('[part="option"]')
      const mark = optionEls[0].querySelector('mark')
      expect(mark).toBeTruthy()
      expect(mark!.textContent).toBe('App')
    })

    it('no highlight when input is empty', async () => {
      el = createCombobox()
      el.options = [
        { label: 'Apple', value: 'apple' },
      ]
      await el.updateComplete
      el.open = true
      await el.updateComplete
      const optionEls = el.shadowRoot!.querySelectorAll('[part="option"]')
      const mark = optionEls[0].querySelector('mark')
      expect(mark).toBeNull()
    })

    it('options have stagger index style variable', async () => {
      el = createCombobox()
      el.options = [
        { label: 'A', value: 'a' },
        { label: 'B', value: 'b' },
        { label: 'C', value: 'c' },
      ]
      await el.updateComplete
      el.open = true
      await el.updateComplete
      const optionEls = el.shadowRoot!.querySelectorAll('[part="option"]')
      expect((optionEls[0] as HTMLElement).style.getPropertyValue('--option-index')).toBeTruthy()
      expect((optionEls[2] as HTMLElement).style.getPropertyValue('--option-index')).toBeTruthy()
    })
  })

  // -- Empty state ----------------------------------------
  describe('empty state', () => {
    it('shows empty message with part="empty-message"', async () => {
      el = createCombobox({}, defaultOptions)
      await el.updateComplete
      el.open = true
      simulateInput(el, 'xyz')
      await el.updateComplete
      const emptyMsg = el.shadowRoot!.querySelector('[part="empty-message"]')
      expect(emptyMsg).toBeTruthy()
      expect(emptyMsg!.textContent).toContain('No results found')
    })

    it('does not show empty message when options match', async () => {
      el = createCombobox({}, defaultOptions)
      await el.updateComplete
      el.open = true
      simulateInput(el, 'app')
      await el.updateComplete
      const emptyMsg = el.shadowRoot!.querySelector('[part="empty-message"]')
      expect(emptyMsg).toBeNull()
    })

    it('does not show empty message when loading', async () => {
      el = createCombobox({ loading: true })
      await el.updateComplete
      el.open = true
      simulateInput(el, 'xyz')
      await el.updateComplete
      const emptyMsg = el.shadowRoot!.querySelector('[part="empty-message"]')
      expect(emptyMsg).toBeNull()
    })

    it('mark element has transparent background in styles', () => {
      const sheet = SysCombobox.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('mark')
      expect(cssText).toContain('background: transparent')
    })
  })

  // ── Accessibility ─────────────────────────────────
  describe('accessibility', () => {
    it('passes axe-core checks with label', async () => {
      el = createCombobox({ label: 'Select a fruit' }, defaultOptions)
      await el.updateComplete
      await checkAccessibility(el, { disableRules: ['aria-input-field-name', 'aria-allowed-attr', 'label'] })
    })

    it('passes axe-core checks when disabled', async () => {
      el = createCombobox({ label: 'Select a fruit', disabled: true }, defaultOptions)
      await el.updateComplete
      await checkAccessibility(el, { disableRules: ['aria-input-field-name', 'aria-allowed-attr', 'label'] })
    })
  })
})
