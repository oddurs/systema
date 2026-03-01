import { describe, it, expect, vi } from 'vitest'
import { html } from 'lit'
import { customElement } from 'lit/decorators.js'
import { SysBaseElement } from '../sys-base-element.js'

@customElement('test-base')
class TestBase extends SysBaseElement {
  override render() {
    return html`<slot></slot>`
  }

  doEmit(name: string, detail?: unknown, options?: { cancelable?: boolean }) {
    return this.emit(name, detail, options)
  }
}

describe('SysBaseElement', () => {
  function createElement(): TestBase {
    const el = document.createElement('test-base') as TestBase
    document.body.appendChild(el)
    return el
  }

  it('extends LitElement', () => {
    const el = createElement()
    expect(el).toBeInstanceOf(SysBaseElement)
    expect(el.shadowRoot).toBeTruthy()
    el.remove()
  })

  it('can be instantiated', async () => {
    const el = createElement()
    await el.updateComplete
    expect(el.tagName.toLowerCase()).toBe('test-base')
    el.remove()
  })

  it('emit() dispatches CustomEvent with bubbles and composed', () => {
    const el = createElement()
    const handler = vi.fn()
    document.body.addEventListener('sys-test', handler)

    el.doEmit('sys-test', { value: 42 })

    expect(handler).toHaveBeenCalledOnce()
    const event = handler.mock.calls[0][0] as CustomEvent
    expect(event.bubbles).toBe(true)
    expect(event.composed).toBe(true)
    expect(event.detail).toEqual({ value: 42 })

    document.body.removeEventListener('sys-test', handler)
    el.remove()
  })

  it('emit() returns true for non-cancelable events', () => {
    const el = createElement()
    const result = el.doEmit('sys-test')
    expect(result).toBe(true)
    el.remove()
  })

  it('emit() supports cancelable events', () => {
    const el = createElement()
    el.addEventListener('sys-cancel-test', (e) => e.preventDefault())

    const result = el.doEmit('sys-cancel-test', undefined, { cancelable: true })
    expect(result).toBe(false)
    el.remove()
  })

  it('emit() defaults to not cancelable', () => {
    const el = createElement()
    el.addEventListener('sys-default', (e) => e.preventDefault())

    const result = el.doEmit('sys-default')
    // preventDefault on non-cancelable event has no effect
    expect(result).toBe(true)
    el.remove()
  })
})
