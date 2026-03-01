import { describe, it, expect } from 'vitest'
import { html } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import { SysBaseElement } from '../sys-base-element.js'
import { FormMixin } from '../mixins/form-mixin.js'

@customElement('test-form-control')
class TestFormControl extends FormMixin(SysBaseElement) {
  @property()
  accessor value = ''

  @property()
  accessor name = ''

  override render() {
    return html`<input .value=${this.value} />`
  }

  override updated(changed: Map<string, unknown>) {
    super.updated(changed)
    if (changed.has('value')) {
      this.setFormValue(this.value)
    }
  }

  override formResetCallback() {
    this.value = ''
  }

  override formDisabledCallback(disabled: boolean) {
    this.toggleAttribute('disabled', disabled)
  }

  override formStateRestoreCallback(state: string | FormData, _mode: string) {
    if (typeof state === 'string') {
      this.value = state
    }
  }
}

describe('FormMixin', () => {
  function createElement(): TestFormControl {
    const el = document.createElement('test-form-control') as TestFormControl
    return el
  }

  it('has static formAssociated = true', () => {
    expect((TestFormControl as unknown as { formAssociated: boolean }).formAssociated).toBe(true)
  })

  it('can instantiate with attachInternals', () => {
    const el = createElement()
    document.body.appendChild(el)
    expect(el).toBeInstanceOf(TestFormControl)
    el.remove()
  })

  it('setFormValue works', async () => {
    const el = createElement()
    document.body.appendChild(el)
    await el.updateComplete

    el.value = 'hello'
    await el.updateComplete

    // No error thrown = setFormValue worked
    expect(el.value).toBe('hello')
    el.remove()
  })

  it('checkValidity returns true by default', () => {
    const el = createElement()
    document.body.appendChild(el)
    expect(el.checkValidity()).toBe(true)
    el.remove()
  })

  it('reportValidity returns true by default', () => {
    const el = createElement()
    document.body.appendChild(el)
    expect(el.reportValidity()).toBe(true)
    el.remove()
  })

  it('setValidity with flags makes element invalid', () => {
    const el = createElement()
    document.body.appendChild(el)

    el.setValidity({ valueMissing: true }, 'Field is required')
    expect(el.checkValidity()).toBe(false)
    expect(el.validationMessage).toBe('Field is required')

    el.remove()
  })

  it('setValidity without flags clears validity', () => {
    const el = createElement()
    document.body.appendChild(el)

    el.setValidity({ valueMissing: true }, 'Required')
    expect(el.checkValidity()).toBe(false)

    el.setValidity()
    expect(el.checkValidity()).toBe(true)

    el.remove()
  })

  it('validity property reflects current state', () => {
    const el = createElement()
    document.body.appendChild(el)

    expect(el.validity.valid).toBe(true)

    el.setValidity({ typeMismatch: true }, 'Invalid type')
    expect(el.validity.valid).toBe(false)
    expect(el.validity.typeMismatch).toBe(true)

    el.remove()
  })

  it('formResetCallback is called and resets value', () => {
    const el = createElement()
    document.body.appendChild(el)
    el.value = 'modified'

    el.formResetCallback()
    expect(el.value).toBe('')

    el.remove()
  })

  it('formDisabledCallback toggles disabled attribute', () => {
    const el = createElement()
    document.body.appendChild(el)

    el.formDisabledCallback(true)
    expect(el.hasAttribute('disabled')).toBe(true)

    el.formDisabledCallback(false)
    expect(el.hasAttribute('disabled')).toBe(false)

    el.remove()
  })

  it('formStateRestoreCallback restores value', () => {
    const el = createElement()
    document.body.appendChild(el)

    el.formStateRestoreCallback('restored-value', 'restore')
    expect(el.value).toBe('restored-value')

    el.remove()
  })

  it('formAssociatedCallback is a no-op by default', () => {
    const el = createElement()
    document.body.appendChild(el)
    // Should not throw
    el.formAssociatedCallback(null)
    el.remove()
  })

  it('form getter returns null when not in a form', () => {
    const el = createElement()
    document.body.appendChild(el)
    expect(el.form).toBeNull()
    el.remove()
  })
})

// Test base FormMixin callbacks without overrides
@customElement('test-form-base')
class TestFormBase extends FormMixin(SysBaseElement) {
  override render() {
    return html`<span>base</span>`
  }
}

describe('FormMixin base callbacks', () => {
  it('formResetCallback is a no-op by default', () => {
    const el = document.createElement('test-form-base') as TestFormBase
    document.body.appendChild(el)
    // Should not throw
    el.formResetCallback()
    el.remove()
  })

  it('formStateRestoreCallback is a no-op by default', () => {
    const el = document.createElement('test-form-base') as TestFormBase
    document.body.appendChild(el)
    el.formStateRestoreCallback('value', 'restore')
    el.remove()
  })

  it('formDisabledCallback is a no-op by default', () => {
    const el = document.createElement('test-form-base') as TestFormBase
    document.body.appendChild(el)
    el.formDisabledCallback(true)
    el.remove()
  })
})
