import { describe, it, expect, vi } from 'vitest'
import { emit } from '../utilities/events.js'

describe('emit()', () => {
  function createElement(): HTMLElement {
    const el = document.createElement('div')
    document.body.appendChild(el)
    return el
  }

  it('creates CustomEvent with bubbles and composed', () => {
    const el = createElement()
    const handler = vi.fn()
    document.body.addEventListener('sys-test', handler)

    emit(el, 'sys-test')

    expect(handler).toHaveBeenCalledOnce()
    const event = handler.mock.calls[0][0] as CustomEvent
    expect(event.bubbles).toBe(true)
    expect(event.composed).toBe(true)

    document.body.removeEventListener('sys-test', handler)
    el.remove()
  })

  it('includes detail payload', () => {
    const el = createElement()
    const handler = vi.fn()
    el.addEventListener('sys-data', handler)

    emit(el, 'sys-data', { name: 'test', count: 3 })

    const event = handler.mock.calls[0][0] as CustomEvent
    expect(event.detail).toEqual({ name: 'test', count: 3 })
    el.remove()
  })

  it('defaults to not cancelable', () => {
    const el = createElement()
    el.addEventListener('sys-default', (e) => e.preventDefault())

    const result = emit(el, 'sys-default')
    expect(result).toBe(true)
    el.remove()
  })

  it('supports cancelable option', () => {
    const el = createElement()
    el.addEventListener('sys-cancelable', (e) => e.preventDefault())

    const result = emit(el, 'sys-cancelable', undefined, { cancelable: true })
    expect(result).toBe(false)
    el.remove()
  })

  it('returns true when cancelable event is not cancelled', () => {
    const el = createElement()
    const result = emit(el, 'sys-ok', undefined, { cancelable: true })
    expect(result).toBe(true)
    el.remove()
  })

  it('detail is undefined by default', () => {
    const el = createElement()
    const handler = vi.fn()
    el.addEventListener('sys-no-detail', handler)

    emit(el, 'sys-no-detail')

    const event = handler.mock.calls[0][0] as CustomEvent
    expect(event.detail).toBeNull()
    el.remove()
  })
})
