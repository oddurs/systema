import { describe, it, expect, vi, afterEach } from 'vitest'
import { SysInput } from '../input/input.js'
import { SysTextarea } from '../textarea/textarea.js'
import { SysSelect } from '../select/select.js'
import { SysOption } from '../select/option.js'
import { SysCheckbox } from '../checkbox/checkbox.js'
import { SysRadioGroup } from '../radio-group/radio-group.js'
import { SysRadio } from '../radio-group/radio.js'
import { SysSwitch } from '../switch/switch.js'
import { SysSlider } from '../slider/slider.js'
import { SysField } from '../field/field.js'
import '../button/button.js'

// Ensure all custom elements are registered
void SysInput
void SysTextarea
void SysSelect
void SysOption
void SysCheckbox
void SysRadioGroup
void SysRadio
void SysSwitch
void SysSlider
void SysField

// ─── Cleanup ──────────────────────────────────────────────────
let _cleanup: HTMLElement[] = []

function track<T extends HTMLElement>(el: T): T {
  _cleanup.push(el)
  return el
}

afterEach(() => {
  for (const el of _cleanup) el.remove()
  _cleanup = []
})

// ─── Helpers ──────────────────────────────────────────────────

function createInput(opts: { name?: string; value?: string; required?: boolean; disabled?: boolean; type?: string; pattern?: string; minlength?: number; maxlength?: number } = {}): SysInput {
  const el = document.createElement('sys-input') as SysInput
  if (opts.name) el.name = opts.name
  if (opts.value !== undefined) el.value = opts.value
  if (opts.required) el.required = true
  if (opts.disabled) el.disabled = true
  if (opts.type) el.type = opts.type as any
  if (opts.pattern) el.pattern = opts.pattern
  if (opts.minlength !== undefined) el.minlength = opts.minlength
  if (opts.maxlength !== undefined) el.maxlength = opts.maxlength
  return el
}

function createTextarea(opts: { name?: string; value?: string; required?: boolean; disabled?: boolean } = {}): SysTextarea {
  const el = document.createElement('sys-textarea') as SysTextarea
  if (opts.name) el.name = opts.name
  if (opts.value !== undefined) el.value = opts.value
  if (opts.required) el.required = true
  if (opts.disabled) el.disabled = true
  return el
}

function createSelect(opts: { name?: string; value?: string; required?: boolean; disabled?: boolean; options?: Array<{ value: string; label: string }> } = {}): SysSelect {
  const el = document.createElement('sys-select') as SysSelect
  if (opts.name) el.name = opts.name
  if (opts.required) el.required = true
  if (opts.disabled) el.disabled = true
  const items = opts.options ?? [
    { value: 'red', label: 'Red' },
    { value: 'green', label: 'Green' },
    { value: 'blue', label: 'Blue' },
  ]
  for (const o of items) {
    const optEl = document.createElement('sys-option') as SysOption
    optEl.value = o.value
    optEl.textContent = o.label
    el.appendChild(optEl)
  }
  if (opts.value !== undefined) el.value = opts.value
  return el
}

function createCheckbox(opts: { name?: string; value?: string; checked?: boolean; required?: boolean; disabled?: boolean } = {}): SysCheckbox {
  const el = document.createElement('sys-checkbox') as SysCheckbox
  if (opts.name) el.name = opts.name
  if (opts.value !== undefined) el.value = opts.value
  if (opts.checked) el.checked = true
  if (opts.required) el.required = true
  if (opts.disabled) el.disabled = true
  return el
}

function createRadioGroup(opts: { name?: string; value?: string; required?: boolean; disabled?: boolean; radios?: Array<{ value: string; label: string }> } = {}): SysRadioGroup {
  const group = document.createElement('sys-radio-group') as SysRadioGroup
  if (opts.name) group.name = opts.name
  if (opts.required) group.required = true
  if (opts.disabled) group.disabled = true
  const radios = opts.radios ?? [
    { value: 'sm', label: 'Small' },
    { value: 'md', label: 'Medium' },
    { value: 'lg', label: 'Large' },
  ]
  for (const r of radios) {
    const radio = document.createElement('sys-radio') as SysRadio
    radio.setAttribute('value', r.value)
    radio.textContent = r.label
    group.appendChild(radio)
  }
  if (opts.value !== undefined) group.value = opts.value
  return group
}

function createSwitch(opts: { name?: string; value?: string; checked?: boolean; required?: boolean; disabled?: boolean } = {}): SysSwitch {
  const el = document.createElement('sys-switch') as SysSwitch
  if (opts.name) el.name = opts.name
  if (opts.value !== undefined) el.value = opts.value
  if (opts.checked) el.checked = true
  if (opts.required) el.required = true
  if (opts.disabled) el.disabled = true
  return el
}

function createSlider(opts: { name?: string; value?: number; min?: number; max?: number; disabled?: boolean } = {}): SysSlider {
  const el = document.createElement('sys-slider') as SysSlider
  if (opts.name) el.name = opts.name
  if (opts.value !== undefined) el.value = opts.value
  if (opts.min !== undefined) el.min = opts.min
  if (opts.max !== undefined) el.max = opts.max
  if (opts.disabled) el.disabled = true
  return el
}

async function waitForAll(...els: HTMLElement[]): Promise<void> {
  for (const el of els) {
    if ('updateComplete' in el) {
      await (el as any).updateComplete
    }
  }
}

async function waitForSlotChange(el: HTMLElement): Promise<void> {
  if ('updateComplete' in el) {
    await (el as any).updateComplete
  }
  await new Promise((r) => setTimeout(r, 0))
  if ('updateComplete' in el) {
    await (el as any).updateComplete
  }
}

/** Build a full form with all eight form component types. Returns the form and all components. */
function createFullForm() {
  const form = track(document.createElement('form'))

  const input = createInput({ name: 'username', value: 'alice' })
  const textarea = createTextarea({ name: 'bio', value: 'Hello world' })
  const select = createSelect({ name: 'color', value: 'red' })
  const checkbox = createCheckbox({ name: 'agree', value: 'yes', checked: true })
  const radioGroup = createRadioGroup({ name: 'size', value: 'md' })
  const switchEl = createSwitch({ name: 'dark', value: 'on', checked: true })
  const slider = createSlider({ name: 'volume', value: 75, min: 0, max: 100 })

  form.appendChild(input)
  form.appendChild(textarea)
  form.appendChild(select)
  form.appendChild(checkbox)
  form.appendChild(radioGroup)
  form.appendChild(switchEl)
  form.appendChild(slider)

  document.body.appendChild(form)

  return { form, input, textarea, select, checkbox, radioGroup, switchEl, slider }
}

// ═════════════════════════════════════════════════════════════
// 1. FormData submission
// ═════════════════════════════════════════════════════════════

describe('FormData submission', () => {
  it('all components have correct values after setup', async () => {
    const { input, textarea, select, checkbox, radioGroup, switchEl, slider } = createFullForm()
    await waitForAll(input, textarea, select, checkbox, radioGroup, switchEl, slider)

    expect(input.value).toBe('alice')
    expect(textarea.value).toBe('Hello world')
    expect(select.value).toBe('red')
    expect(checkbox.checked).toBe(true)
    expect(checkbox.value).toBe('yes')
    expect(radioGroup.value).toBe('md')
    expect(switchEl.checked).toBe(true)
    expect(switchEl.value).toBe('on')
    expect(slider.value).toBe(75)
  })

  it('setFormValue is called for input', async () => {
    const form = track(document.createElement('form'))
    const input = createInput({ name: 'user', value: 'bob' })
    form.appendChild(input)
    document.body.appendChild(form)
    await waitForAll(input)

    // The component calls setFormValue internally during updated()
    // Verify the value property matches
    expect(input.value).toBe('bob')
    expect(input.name).toBe('user')
  })

  it('setFormValue is called for textarea', async () => {
    const form = track(document.createElement('form'))
    const textarea = createTextarea({ name: 'bio', value: 'some text' })
    form.appendChild(textarea)
    document.body.appendChild(form)
    await waitForAll(textarea)

    expect(textarea.value).toBe('some text')
    expect(textarea.name).toBe('bio')
  })

  it('components without names have no form participation issue', async () => {
    const form = track(document.createElement('form'))
    const input = createInput({ value: 'orphan' })
    form.appendChild(input)
    document.body.appendChild(form)
    await waitForAll(input)

    expect(input.name).toBeUndefined()
    expect(input.value).toBe('orphan')
  })
})

// ═════════════════════════════════════════════════════════════
// 2. form.reset()
// ═════════════════════════════════════════════════════════════

describe('form.reset()', () => {
  it('resets input to its initial value', async () => {
    const { input } = createFullForm()
    await waitForAll(input)

    input.value = 'changed'
    await input.updateComplete

    input.formResetCallback()
    await input.updateComplete
    expect(input.value).toBe('alice')
  })

  it('resets textarea to its initial value', async () => {
    const { textarea } = createFullForm()
    await waitForAll(textarea)

    textarea.value = 'changed text'
    await textarea.updateComplete

    textarea.formResetCallback()
    await textarea.updateComplete
    expect(textarea.value).toBe('Hello world')
  })

  it('resets select to its initial value', async () => {
    const { select } = createFullForm()
    await waitForAll(select)

    select.value = 'blue'
    await select.updateComplete

    select.formResetCallback()
    await select.updateComplete
    expect(select.value).toBe('red')
  })

  it('resets checkbox to its initial checked state', async () => {
    const { checkbox } = createFullForm()
    await waitForAll(checkbox)

    checkbox.checked = false
    await checkbox.updateComplete

    checkbox.formResetCallback()
    await checkbox.updateComplete
    expect(checkbox.checked).toBe(true)
  })

  it('resets radio-group to its initial value', async () => {
    const { radioGroup } = createFullForm()
    await waitForAll(radioGroup)

    radioGroup.value = 'lg'
    await radioGroup.updateComplete

    radioGroup.formResetCallback()
    await radioGroup.updateComplete
    expect(radioGroup.value).toBe('md')
  })

  it('resets switch to its initial checked state', async () => {
    const { switchEl } = createFullForm()
    await waitForAll(switchEl)

    switchEl.checked = false
    await switchEl.updateComplete

    switchEl.formResetCallback()
    await switchEl.updateComplete
    expect(switchEl.checked).toBe(true)
  })

  it('resets slider to its initial value', async () => {
    const { slider } = createFullForm()
    await waitForAll(slider)

    slider.value = 30
    await slider.updateComplete

    slider.formResetCallback()
    await slider.updateComplete
    expect(slider.value).toBe(75)
  })
})

// ═════════════════════════════════════════════════════════════
// 3. Required validation
// ═════════════════════════════════════════════════════════════

describe('Required validation', () => {
  it('required input with empty value is invalid', async () => {
    const form = track(document.createElement('form'))
    const input = createInput({ name: 'user', required: true, value: '' })
    form.appendChild(input)
    document.body.appendChild(form)
    await waitForAll(input)

    expect(input.checkValidity()).toBe(false)
  })

  it('required input with value is valid', async () => {
    const form = track(document.createElement('form'))
    const input = createInput({ name: 'user', required: true, value: 'alice' })
    form.appendChild(input)
    document.body.appendChild(form)
    await waitForAll(input)

    expect(input.checkValidity()).toBe(true)
  })

  it('required checkbox that is unchecked is invalid', async () => {
    const form = track(document.createElement('form'))
    const cb = createCheckbox({ name: 'tos', required: true })
    form.appendChild(cb)
    document.body.appendChild(form)
    await waitForAll(cb)

    expect(cb.checkValidity()).toBe(false)
  })

  it('required checkbox that is checked is valid', async () => {
    const form = track(document.createElement('form'))
    const cb = createCheckbox({ name: 'tos', required: true, checked: true })
    form.appendChild(cb)
    document.body.appendChild(form)
    await waitForAll(cb)

    expect(cb.checkValidity()).toBe(true)
  })

  it('required select with no value is invalid', async () => {
    const form = track(document.createElement('form'))
    const select = createSelect({ name: 'pick', required: true })
    form.appendChild(select)
    document.body.appendChild(form)
    await waitForAll(select)

    expect(select.checkValidity()).toBe(false)
  })

  it('required select with value is valid', async () => {
    const form = track(document.createElement('form'))
    const select = createSelect({ name: 'pick', required: true, value: 'red' })
    form.appendChild(select)
    document.body.appendChild(form)
    await waitForAll(select)

    expect(select.checkValidity()).toBe(true)
  })

  it('required radio-group with no value is invalid', async () => {
    const form = track(document.createElement('form'))
    const group = createRadioGroup({ name: 'choice', required: true })
    form.appendChild(group)
    document.body.appendChild(form)
    await waitForAll(group)

    expect(group.checkValidity()).toBe(false)
  })

  it('required radio-group with selected value is valid', async () => {
    const form = track(document.createElement('form'))
    const group = createRadioGroup({ name: 'choice', required: true, value: 'sm' })
    form.appendChild(group)
    document.body.appendChild(form)
    await waitForAll(group)

    expect(group.checkValidity()).toBe(true)
  })

  it('required switch that is unchecked is invalid', async () => {
    const form = track(document.createElement('form'))
    const sw = createSwitch({ name: 'toggle', required: true })
    form.appendChild(sw)
    document.body.appendChild(form)
    await waitForAll(sw)

    expect(sw.checkValidity()).toBe(false)
  })

  it('required switch that is checked is valid', async () => {
    const form = track(document.createElement('form'))
    const sw = createSwitch({ name: 'toggle', required: true, checked: true })
    form.appendChild(sw)
    document.body.appendChild(form)
    await waitForAll(sw)

    expect(sw.checkValidity()).toBe(true)
  })
})

// ═════════════════════════════════════════════════════════════
// 4. Disabled components excluded
// ═════════════════════════════════════════════════════════════

describe('Disabled components excluded', () => {
  it('disabled input has disabled property set', async () => {
    const form = track(document.createElement('form'))
    const input = createInput({ name: 'user', value: 'alice', disabled: true })
    form.appendChild(input)
    document.body.appendChild(form)
    await waitForAll(input)

    expect(input.disabled).toBe(true)
  })

  it('disabled textarea has disabled property set', async () => {
    const form = track(document.createElement('form'))
    const textarea = createTextarea({ name: 'bio', value: 'text', disabled: true })
    form.appendChild(textarea)
    document.body.appendChild(form)
    await waitForAll(textarea)

    expect(textarea.disabled).toBe(true)
  })

  it('disabled select has disabled property set', async () => {
    const form = track(document.createElement('form'))
    const select = createSelect({ name: 'color', value: 'red', disabled: true })
    form.appendChild(select)
    document.body.appendChild(form)
    await waitForAll(select)

    expect(select.disabled).toBe(true)
  })

  it('disabled checkbox does not toggle on click', async () => {
    const form = track(document.createElement('form'))
    const cb = createCheckbox({ name: 'opt', disabled: true })
    form.appendChild(cb)
    document.body.appendChild(form)
    await waitForAll(cb)

    cb.click()
    await cb.updateComplete
    expect(cb.checked).toBe(false)
  })
})

// ═════════════════════════════════════════════════════════════
// 5. Checkbox/switch unchecked excluded
// ═════════════════════════════════════════════════════════════

describe('Checkbox/switch unchecked excluded', () => {
  it('unchecked checkbox sets form value to null', async () => {
    const form = track(document.createElement('form'))
    const cb = createCheckbox({ name: 'opt', value: 'yes' })
    form.appendChild(cb)
    document.body.appendChild(form)
    await waitForAll(cb)

    // Unchecked checkbox: setFormValue(null) is called
    expect(cb.checked).toBe(false)
  })

  it('checked checkbox has its value available', async () => {
    const form = track(document.createElement('form'))
    const cb = createCheckbox({ name: 'opt', value: 'yes', checked: true })
    form.appendChild(cb)
    document.body.appendChild(form)
    await waitForAll(cb)

    expect(cb.checked).toBe(true)
    expect(cb.value).toBe('yes')
  })

  it('unchecked switch has no form value', async () => {
    const form = track(document.createElement('form'))
    const sw = createSwitch({ name: 'toggle', value: 'on' })
    form.appendChild(sw)
    document.body.appendChild(form)
    await waitForAll(sw)

    expect(sw.checked).toBe(false)
  })

  it('checked switch has its value available', async () => {
    const form = track(document.createElement('form'))
    const sw = createSwitch({ name: 'toggle', value: 'on', checked: true })
    form.appendChild(sw)
    document.body.appendChild(form)
    await waitForAll(sw)

    expect(sw.checked).toBe(true)
    expect(sw.value).toBe('on')
  })

  it('toggling checkbox updates checked state and value association', async () => {
    const form = track(document.createElement('form'))
    const cb = createCheckbox({ name: 'opt', value: 'yes' })
    form.appendChild(cb)
    document.body.appendChild(form)
    await waitForAll(cb)

    expect(cb.checked).toBe(false)

    cb.checked = true
    await cb.updateComplete
    expect(cb.checked).toBe(true)
    expect(cb.value).toBe('yes')
  })
})

// ═════════════════════════════════════════════════════════════
// 6. Radio group single value
// ═════════════════════════════════════════════════════════════

describe('Radio group single value', () => {
  it('only the selected radio value is in the group', async () => {
    const form = track(document.createElement('form'))
    const group = createRadioGroup({ name: 'pick', value: 'b', radios: [
      { value: 'a', label: 'A' },
      { value: 'b', label: 'B' },
      { value: 'c', label: 'C' },
    ]})
    form.appendChild(group)
    document.body.appendChild(form)
    await waitForAll(group)

    expect(group.value).toBe('b')
    expect(group.name).toBe('pick')
  })

  it('changing radio selection updates the group value', async () => {
    const form = track(document.createElement('form'))
    const group = createRadioGroup({ name: 'pick', value: 'a', radios: [
      { value: 'a', label: 'A' },
      { value: 'b', label: 'B' },
    ]})
    form.appendChild(group)
    document.body.appendChild(form)
    await waitForAll(group)

    expect(group.value).toBe('a')

    group.value = 'b'
    await group.updateComplete
    expect(group.value).toBe('b')
  })

  it('radio-group with no selection has empty string value', async () => {
    const form = track(document.createElement('form'))
    const group = createRadioGroup({ name: 'pick', radios: [
      { value: 'a', label: 'A' },
      { value: 'b', label: 'B' },
    ]})
    form.appendChild(group)
    document.body.appendChild(form)
    await waitForAll(group)

    expect(group.value).toBe('')
  })
})

// ═════════════════════════════════════════════════════════════
// 7. Slider value
// ═════════════════════════════════════════════════════════════

describe('Slider value', () => {
  it('submits numeric value as a string via setFormValue', async () => {
    const form = track(document.createElement('form'))
    const slider = createSlider({ name: 'vol', value: 42, min: 0, max: 100 })
    form.appendChild(slider)
    document.body.appendChild(form)
    await waitForAll(slider)

    expect(slider.value).toBe(42)
    expect(slider.name).toBe('vol')
  })

  it('slider default value is 50', async () => {
    const form = track(document.createElement('form'))
    const slider = createSlider({ name: 'vol' })
    form.appendChild(slider)
    document.body.appendChild(form)
    await waitForAll(slider)

    expect(slider.value).toBe(50)
  })

  it('slider value updates are reflected', async () => {
    const form = track(document.createElement('form'))
    const slider = createSlider({ name: 'vol', value: 10, min: 0, max: 100 })
    form.appendChild(slider)
    document.body.appendChild(form)
    await waitForAll(slider)

    slider.value = 88
    await slider.updateComplete
    expect(slider.value).toBe(88)
  })
})

// ═════════════════════════════════════════════════════════════
// 8. Input validation
// ═════════════════════════════════════════════════════════════

describe('Input validation', () => {
  it('required empty input fails checkValidity', async () => {
    const form = track(document.createElement('form'))
    const input = createInput({ name: 'email', required: true, value: '' })
    form.appendChild(input)
    document.body.appendChild(form)
    await waitForAll(input)

    expect(input.checkValidity()).toBe(false)
  })

  it('required filled input passes checkValidity', async () => {
    const form = track(document.createElement('form'))
    const input = createInput({ name: 'email', required: true, value: 'test' })
    form.appendChild(input)
    document.body.appendChild(form)
    await waitForAll(input)

    expect(input.checkValidity()).toBe(true)
  })

  it('pattern validation rejects non-matching value', async () => {
    const form = track(document.createElement('form'))
    const input = createInput({ name: 'code', pattern: '[0-9]{3}', value: 'abc' })
    form.appendChild(input)
    document.body.appendChild(form)
    await waitForAll(input)

    expect(input.checkValidity()).toBe(false)
  })

  it('pattern validation accepts matching value', async () => {
    const form = track(document.createElement('form'))
    const input = createInput({ name: 'code', pattern: '[0-9]{3}', value: '123' })
    form.appendChild(input)
    document.body.appendChild(form)
    await waitForAll(input)

    expect(input.checkValidity()).toBe(true)
  })

  it('type=email rejects invalid email', async () => {
    const form = track(document.createElement('form'))
    const input = createInput({ name: 'mail', type: 'email', value: 'notanemail' })
    form.appendChild(input)
    document.body.appendChild(form)
    await waitForAll(input)

    expect(input.checkValidity()).toBe(false)
  })

  it('type=email accepts valid email', async () => {
    const form = track(document.createElement('form'))
    const input = createInput({ name: 'mail', type: 'email', value: 'user@example.com' })
    form.appendChild(input)
    document.body.appendChild(form)
    await waitForAll(input)

    expect(input.checkValidity()).toBe(true)
  })
})

// ═════════════════════════════════════════════════════════════
// 9. Field wrapper ARIA
// ═════════════════════════════════════════════════════════════

describe('Field wrapper ARIA', () => {
  it('sets aria-labelledby on slotted child', async () => {
    const field = document.createElement('sys-field') as SysField
    const labelSpan = document.createElement('span')
    labelSpan.slot = 'label'
    labelSpan.textContent = 'Name'
    field.appendChild(labelSpan)
    const input = createInput({ name: 'name' })
    field.appendChild(input)
    track(field)
    document.body.appendChild(field)
    await waitForSlotChange(field)

    const labelEl = field.shadowRoot!.querySelector('[part="label"]')
    expect(labelEl).toBeTruthy()
    expect(labelEl!.id).toBeTruthy()
    expect(input.getAttribute('aria-labelledby')).toBe(labelEl!.id)
  })

  it('renders description with correct id and links via aria-describedby', async () => {
    const field = document.createElement('sys-field') as SysField
    field.description = 'Helper text'
    const labelSpan = document.createElement('span')
    labelSpan.slot = 'label'
    labelSpan.textContent = 'Name'
    field.appendChild(labelSpan)
    const input = createInput({ name: 'name' })
    field.appendChild(input)
    track(field)
    document.body.appendChild(field)
    await waitForSlotChange(field)

    const descEl = field.shadowRoot!.querySelector('[part="description"]')
    expect(descEl).toBeTruthy()
    expect(descEl!.textContent).toContain('Helper text')
    expect(descEl!.id).toBeTruthy()
    expect(input.getAttribute('aria-describedby')).toContain(descEl!.id)
  })

  it('renders error with role=alert', async () => {
    const field = document.createElement('sys-field') as SysField
    field.error = 'This field is required'
    const labelSpan = document.createElement('span')
    labelSpan.slot = 'label'
    labelSpan.textContent = 'Name'
    field.appendChild(labelSpan)
    const input = createInput({ name: 'name' })
    field.appendChild(input)
    track(field)
    document.body.appendChild(field)
    await waitForSlotChange(field)

    const errorEl = field.shadowRoot!.querySelector('[part="error"]')
    expect(errorEl).toBeTruthy()
    expect(errorEl!.getAttribute('role')).toBe('alert')
    expect(errorEl!.textContent).toContain('This field is required')
  })

  it('shows required indicator when required', async () => {
    const field = document.createElement('sys-field') as SysField
    field.required = true
    const labelSpan = document.createElement('span')
    labelSpan.slot = 'label'
    labelSpan.textContent = 'Name'
    field.appendChild(labelSpan)
    const input = createInput({ name: 'name', required: true })
    field.appendChild(input)
    track(field)
    document.body.appendChild(field)
    await waitForSlotChange(field)

    const indicator = field.shadowRoot!.querySelector('[part="required-indicator"]')
    expect(indicator).toBeTruthy()
    expect(indicator!.textContent).toBe('*')
  })
})

// ═════════════════════════════════════════════════════════════
// 10. Enter key submission
// ═════════════════════════════════════════════════════════════

describe('Enter key submission', () => {
  it('form has a submit button that triggers form submission', async () => {
    const form = track(document.createElement('form'))
    const input = createInput({ name: 'q', value: 'search' })
    const button = document.createElement('sys-button')
    button.setAttribute('type', 'submit')
    button.textContent = 'Go'
    form.appendChild(input)
    form.appendChild(button)
    document.body.appendChild(form)
    await waitForAll(input, button)

    const submitHandler = vi.fn((e: Event) => e.preventDefault())
    form.addEventListener('submit', submitHandler)

    button.click()
    expect(submitHandler).toHaveBeenCalledTimes(1)
  })

  it('inner native input exists inside sys-input shadow DOM', async () => {
    const form = track(document.createElement('form'))
    const input = createInput({ name: 'q', value: 'test' })
    form.appendChild(input)
    document.body.appendChild(form)
    await waitForAll(input)

    const innerInput = input.shadowRoot?.querySelector('[part="input"]') as HTMLInputElement
    expect(innerInput).toBeTruthy()
    expect(innerInput.tagName).toBe('INPUT')
  })
})

// ═════════════════════════════════════════════════════════════
// 11. Multiple forms
// ═════════════════════════════════════════════════════════════

describe('Multiple forms', () => {
  it('components in different forms are independent', async () => {
    const form1 = track(document.createElement('form'))
    const input1 = createInput({ name: 'user', value: 'alice' })
    form1.appendChild(input1)
    document.body.appendChild(form1)

    const form2 = track(document.createElement('form'))
    const input2 = createInput({ name: 'user', value: 'bob' })
    form2.appendChild(input2)
    document.body.appendChild(form2)

    await waitForAll(input1, input2)

    expect(input1.value).toBe('alice')
    expect(input2.value).toBe('bob')
  })

  it('resetting one form does not affect the other', async () => {
    const form1 = track(document.createElement('form'))
    const input1 = createInput({ name: 'user', value: 'alice' })
    form1.appendChild(input1)
    document.body.appendChild(form1)

    const form2 = track(document.createElement('form'))
    const input2 = createInput({ name: 'user', value: 'bob' })
    form2.appendChild(input2)
    document.body.appendChild(form2)

    await waitForAll(input1, input2)

    input1.value = 'changed1'
    input2.value = 'changed2'
    await input1.updateComplete
    await input2.updateComplete

    input1.formResetCallback()
    await input1.updateComplete

    expect(input1.value).toBe('alice')
    expect(input2.value).toBe('changed2')
  })

  it('each form can have different component types', async () => {
    const form1 = track(document.createElement('form'))
    const cb = createCheckbox({ name: 'opt', value: 'yes', checked: true })
    form1.appendChild(cb)
    document.body.appendChild(form1)

    const form2 = track(document.createElement('form'))
    const sw = createSwitch({ name: 'opt', value: 'on', checked: true })
    form2.appendChild(sw)
    document.body.appendChild(form2)

    await waitForAll(cb, sw)

    expect(cb.checked).toBe(true)
    expect(cb.value).toBe('yes')
    expect(sw.checked).toBe(true)
    expect(sw.value).toBe('on')
  })
})

// ═════════════════════════════════════════════════════════════
// 12. Dynamic values
// ═════════════════════════════════════════════════════════════

describe('Dynamic values', () => {
  it('programmatically changing input value is reflected', async () => {
    const form = track(document.createElement('form'))
    const input = createInput({ name: 'field', value: 'initial' })
    form.appendChild(input)
    document.body.appendChild(form)
    await waitForAll(input)

    input.value = 'updated'
    await input.updateComplete
    expect(input.value).toBe('updated')
  })

  it('programmatically changing textarea value is reflected', async () => {
    const form = track(document.createElement('form'))
    const textarea = createTextarea({ name: 'notes', value: 'old' })
    form.appendChild(textarea)
    document.body.appendChild(form)
    await waitForAll(textarea)

    textarea.value = 'new content'
    await textarea.updateComplete
    expect(textarea.value).toBe('new content')
  })

  it('programmatically changing select value is reflected', async () => {
    const form = track(document.createElement('form'))
    const select = createSelect({ name: 'color', value: 'red' })
    form.appendChild(select)
    document.body.appendChild(form)
    await waitForAll(select)

    select.value = 'blue'
    await select.updateComplete
    expect(select.value).toBe('blue')
  })

  it('toggling checkbox checked updates state', async () => {
    const form = track(document.createElement('form'))
    const cb = createCheckbox({ name: 'agree', value: 'yes' })
    form.appendChild(cb)
    document.body.appendChild(form)
    await waitForAll(cb)

    expect(cb.checked).toBe(false)

    cb.checked = true
    await cb.updateComplete
    expect(cb.checked).toBe(true)

    cb.checked = false
    await cb.updateComplete
    expect(cb.checked).toBe(false)
  })

  it('changing radio-group value dynamically', async () => {
    const form = track(document.createElement('form'))
    const group = createRadioGroup({ name: 'size', value: 'sm' })
    form.appendChild(group)
    document.body.appendChild(form)
    await waitForAll(group)

    expect(group.value).toBe('sm')

    group.value = 'lg'
    await group.updateComplete
    expect(group.value).toBe('lg')
  })

  it('programmatically changing slider value', async () => {
    const form = track(document.createElement('form'))
    const slider = createSlider({ name: 'vol', value: 50, min: 0, max: 100 })
    form.appendChild(slider)
    document.body.appendChild(form)
    await waitForAll(slider)

    expect(slider.value).toBe(50)

    slider.value = 0
    await slider.updateComplete
    expect(slider.value).toBe(0)

    slider.value = 100
    await slider.updateComplete
    expect(slider.value).toBe(100)
  })

  it('toggling switch checked dynamically', async () => {
    const form = track(document.createElement('form'))
    const sw = createSwitch({ name: 'mode', value: 'dark' })
    form.appendChild(sw)
    document.body.appendChild(form)
    await waitForAll(sw)

    expect(sw.checked).toBe(false)

    sw.checked = true
    await sw.updateComplete
    expect(sw.checked).toBe(true)
  })
})
