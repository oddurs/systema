import { describe, it, expect, vi } from 'vitest'
import { html } from 'lit'
import { customElement } from 'lit/decorators.js'
import { SysBaseElement } from '../sys-base-element.js'
import { LoadingMixin } from '../mixins/loading-mixin.js'

@customElement('test-loading')
class TestLoading extends LoadingMixin(SysBaseElement) {
  override render() {
    return html`<button>test</button>`
  }
}

describe('LoadingMixin', () => {
  function createElement(): TestLoading {
    const el = document.createElement('test-loading') as TestLoading
    document.body.appendChild(el)
    return el
  }

  it('defaults to false', () => {
    const el = createElement()
    expect(el.loading).toBe(false)
    el.remove()
  })

  it('reflects loading to attribute', async () => {
    const el = createElement()
    await el.updateComplete

    el.loading = true
    await el.updateComplete
    expect(el.hasAttribute('loading')).toBe(true)

    el.loading = false
    await el.updateComplete
    expect(el.hasAttribute('loading')).toBe(false)

    el.remove()
  })

  it('sets aria-busy when loading', async () => {
    const el = createElement()
    await el.updateComplete

    el.loading = true
    await el.updateComplete
    expect(el.getAttribute('aria-busy')).toBe('true')

    el.loading = false
    await el.updateComplete
    expect(el.getAttribute('aria-busy')).toBe('false')

    el.remove()
  })

  it('suppresses click events when loading', async () => {
    const el = createElement()
    await el.updateComplete

    const handler = vi.fn()
    el.addEventListener('click', handler)

    el.loading = true
    await el.updateComplete

    el.click()
    expect(handler).not.toHaveBeenCalled()

    el.remove()
  })

  it('allows click events when not loading', async () => {
    const el = createElement()
    await el.updateComplete

    const handler = vi.fn()
    el.addEventListener('click', handler)

    el.click()
    expect(handler).toHaveBeenCalledOnce()

    el.remove()
  })

  it('re-allows clicks after loading completes', async () => {
    const el = createElement()
    await el.updateComplete

    const handler = vi.fn()
    el.addEventListener('click', handler)

    el.loading = true
    await el.updateComplete
    el.click()
    expect(handler).not.toHaveBeenCalled()

    el.loading = false
    await el.updateComplete
    el.click()
    expect(handler).toHaveBeenCalledOnce()

    el.remove()
  })
})
