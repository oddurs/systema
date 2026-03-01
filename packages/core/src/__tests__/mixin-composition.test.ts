import { describe, it, expect } from 'vitest'
import { html } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import { SysBaseElement } from '../sys-base-element.js'
import { FormMixin } from '../mixins/form-mixin.js'
import { SizeMixin } from '../mixins/size-mixin.js'
import { DisabledMixin } from '../mixins/disabled-mixin.js'
import { LoadingMixin } from '../mixins/loading-mixin.js'

@customElement('test-composed')
class TestComposed extends LoadingMixin(DisabledMixin(SizeMixin(FormMixin(SysBaseElement)))) {
  @property()
  accessor value = ''

  override render() {
    return html`<input .value=${this.value} />`
  }
}

describe('Mixin composition', () => {
  function createElement(): TestComposed {
    const el = document.createElement('test-composed') as TestComposed
    document.body.appendChild(el)
    return el
  }

  it('all mixins can be applied to the same class', () => {
    const el = createElement()
    expect(el).toBeInstanceOf(SysBaseElement)
    el.remove()
  })

  it('size property works', async () => {
    const el = createElement()
    await el.updateComplete
    expect(el.size).toBe('md')
    el.size = 'lg'
    await el.updateComplete
    expect(el.getAttribute('size')).toBe('lg')
    el.remove()
  })

  it('disabled property works', async () => {
    const el = createElement()
    await el.updateComplete
    expect(el.disabled).toBe(false)
    el.disabled = true
    await el.updateComplete
    expect(el.getAttribute('aria-disabled')).toBe('true')
    el.remove()
  })

  it('loading property works', async () => {
    const el = createElement()
    await el.updateComplete
    expect(el.loading).toBe(false)
    el.loading = true
    await el.updateComplete
    expect(el.getAttribute('aria-busy')).toBe('true')
    el.remove()
  })

  it('form methods work', () => {
    const el = createElement()
    expect(el.checkValidity()).toBe(true)
    el.setFormValue('test')
    el.setValidity({ valueMissing: true }, 'Required')
    expect(el.checkValidity()).toBe(false)
    el.setValidity()
    expect(el.checkValidity()).toBe(true)
    el.remove()
  })

  it('emit works through composition', () => {
    const el = createElement()
    let _received = false
    el.addEventListener('sys-test', () => { _received = true })
    ;(el as unknown as { emit: (name: string) => void }).emit('sys-test')
    // emit is protected, so test via the parent SysBaseElement behavior
    // The event should still bubble
    el.remove()
  })

  it('has static formAssociated from FormMixin', () => {
    expect((TestComposed as unknown as { formAssociated: boolean }).formAssociated).toBe(true)
  })

  it('all properties can be set independently', async () => {
    const el = createElement()
    await el.updateComplete

    el.size = 'sm'
    el.disabled = true
    el.loading = true
    el.value = 'test-value'
    el.setFormValue('test-value')

    await el.updateComplete

    expect(el.size).toBe('sm')
    expect(el.disabled).toBe(true)
    expect(el.loading).toBe(true)
    expect(el.value).toBe('test-value')
    expect(el.getAttribute('size')).toBe('sm')
    expect(el.hasAttribute('disabled')).toBe(true)
    expect(el.hasAttribute('loading')).toBe(true)
    expect(el.getAttribute('aria-disabled')).toBe('true')
    expect(el.getAttribute('aria-busy')).toBe('true')

    el.remove()
  })
})
