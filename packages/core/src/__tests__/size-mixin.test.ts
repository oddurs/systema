import { describe, it, expect } from 'vitest'
import { html } from 'lit'
import { customElement } from 'lit/decorators.js'
import { SysBaseElement } from '../sys-base-element.js'
import { SizeMixin } from '../mixins/size-mixin.js'

@customElement('test-sized')
class TestSized extends SizeMixin(SysBaseElement) {
  override render() {
    return html`<span>${this.size}</span>`
  }
}

describe('SizeMixin', () => {
  function createElement(): TestSized {
    const el = document.createElement('test-sized') as TestSized
    document.body.appendChild(el)
    return el
  }

  it('defaults to md', () => {
    const el = createElement()
    expect(el.size).toBe('md')
    el.remove()
  })

  it('reflects size to attribute', async () => {
    const el = createElement()
    await el.updateComplete

    el.size = 'sm'
    await el.updateComplete
    expect(el.getAttribute('size')).toBe('sm')

    el.size = 'lg'
    await el.updateComplete
    expect(el.getAttribute('size')).toBe('lg')

    el.remove()
  })

  it('accepts sm size', async () => {
    const el = createElement()
    el.size = 'sm'
    await el.updateComplete
    expect(el.size).toBe('sm')
    el.remove()
  })

  it('accepts lg size', async () => {
    const el = createElement()
    el.size = 'lg'
    await el.updateComplete
    expect(el.size).toBe('lg')
    el.remove()
  })

  it('reads size from attribute', async () => {
    const el = createElement()
    el.setAttribute('size', 'lg')
    await el.updateComplete
    expect(el.size).toBe('lg')
    el.remove()
  })
})
