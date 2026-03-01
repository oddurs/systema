import { describe, it, expect } from 'vitest'
import { html } from 'lit'
import { customElement } from 'lit/decorators.js'
import { SysBaseElement } from '../sys-base-element.js'
import { DisabledMixin } from '../mixins/disabled-mixin.js'

@customElement('test-disabled')
class TestDisabled extends DisabledMixin(SysBaseElement) {
  override render() {
    return html`<button>test</button>`
  }
}

describe('DisabledMixin', () => {
  function createElement(): TestDisabled {
    const el = document.createElement('test-disabled') as TestDisabled
    document.body.appendChild(el)
    return el
  }

  it('defaults to false', () => {
    const el = createElement()
    expect(el.disabled).toBe(false)
    el.remove()
  })

  it('reflects disabled to attribute', async () => {
    const el = createElement()
    await el.updateComplete

    el.disabled = true
    await el.updateComplete
    expect(el.hasAttribute('disabled')).toBe(true)

    el.disabled = false
    await el.updateComplete
    expect(el.hasAttribute('disabled')).toBe(false)

    el.remove()
  })

  it('sets aria-disabled when disabled', async () => {
    const el = createElement()
    await el.updateComplete

    el.disabled = true
    await el.updateComplete
    expect(el.getAttribute('aria-disabled')).toBe('true')

    el.disabled = false
    await el.updateComplete
    expect(el.getAttribute('aria-disabled')).toBe('false')

    el.remove()
  })

  it('sets tabindex to -1 when disabled', async () => {
    const el = createElement()
    await el.updateComplete

    el.setAttribute('tabindex', '0')

    el.disabled = true
    await el.updateComplete
    expect(el.getAttribute('tabindex')).toBe('-1')

    el.disabled = false
    await el.updateComplete
    expect(el.getAttribute('tabindex')).toBe('0')

    el.remove()
  })

  it('removes tabindex when re-enabled if no original tabindex', async () => {
    const el = createElement()
    await el.updateComplete

    el.disabled = true
    await el.updateComplete
    expect(el.getAttribute('tabindex')).toBe('-1')

    el.disabled = false
    await el.updateComplete
    expect(el.hasAttribute('tabindex')).toBe(false)

    el.remove()
  })
})
