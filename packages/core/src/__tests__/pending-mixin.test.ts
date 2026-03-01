import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { html } from 'lit'
import { customElement } from 'lit/decorators.js'
import { SysBaseElement } from '../sys-base-element.js'
import { PendingMixin } from '../mixins/pending-mixin.js'

@customElement('test-pending')
class TestPending extends PendingMixin(SysBaseElement) {
  override render() {
    return html`
      ${this.showSpinner ? html`<span class="spinner">spinner</span>` : html``}
      <button>test</button>
    `
  }
}

describe('PendingMixin', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  function createElement(): TestPending {
    const el = document.createElement('test-pending') as TestPending
    document.body.appendChild(el)
    return el
  }

  it('defaults pending to false', () => {
    const el = createElement()
    expect(el.pending).toBe(false)
    el.remove()
  })

  it('defaults showSpinner to false', () => {
    const el = createElement()
    expect(el.showSpinner).toBe(false)
    el.remove()
  })

  it('reflects pending to attribute', async () => {
    const el = createElement()
    await el.updateComplete

    el.pending = true
    await el.updateComplete
    expect(el.hasAttribute('pending')).toBe(true)

    el.pending = false
    await el.updateComplete
    expect(el.hasAttribute('pending')).toBe(false)

    el.remove()
  })

  it('sets aria-busy when pending', async () => {
    const el = createElement()
    await el.updateComplete

    el.pending = true
    await el.updateComplete
    expect(el.getAttribute('aria-busy')).toBe('true')

    el.pending = false
    await el.updateComplete
    expect(el.getAttribute('aria-busy')).toBe('false')

    el.remove()
  })

  it('does not show spinner immediately when pending is set', async () => {
    const el = createElement()
    await el.updateComplete

    el.pending = true
    await el.updateComplete

    expect(el.showSpinner).toBe(false)
    el.remove()
  })

  it('shows spinner after delay elapses', async () => {
    const el = createElement()
    await el.updateComplete

    el.pending = true
    await el.updateComplete

    // Default delay is 1000ms
    vi.advanceTimersByTime(1000)
    await el.updateComplete

    expect(el.showSpinner).toBe(true)
    el.remove()
  })

  it('does not show spinner if pending is cleared before delay', async () => {
    const el = createElement()
    await el.updateComplete

    el.pending = true
    await el.updateComplete

    // Advance only 500ms (less than default 1000ms delay)
    vi.advanceTimersByTime(500)

    el.pending = false
    await el.updateComplete

    // Advance past the original delay
    vi.advanceTimersByTime(600)
    await el.updateComplete

    expect(el.showSpinner).toBe(false)
    el.remove()
  })

  it('reads delay from --sys-pending-delay CSS custom property', async () => {
    const el = createElement()
    el.style.setProperty('--sys-pending-delay', '200')
    await el.updateComplete

    el.pending = true
    await el.updateComplete

    vi.advanceTimersByTime(150)
    await el.updateComplete
    expect(el.showSpinner).toBe(false)

    vi.advanceTimersByTime(60)
    await el.updateComplete
    expect(el.showSpinner).toBe(true)

    el.remove()
  })

  it('preserves element width when pending starts', async () => {
    const el = createElement()
    await el.updateComplete

    // jsdom doesn't compute real layout, but we can verify style is set
    el.pending = true
    await el.updateComplete

    expect(el.style.minWidth).toBe('0px')
    el.remove()
  })

  it('clears captured width when pending ends', async () => {
    const el = createElement()
    await el.updateComplete

    el.pending = true
    await el.updateComplete

    el.pending = false
    await el.updateComplete

    expect(el.style.minWidth).toBe('')
    el.remove()
  })

  it('emits sys-pending-change when pending is set to true', async () => {
    const el = createElement()
    await el.updateComplete

    const handler = vi.fn()
    el.addEventListener('sys-pending-change', handler)

    el.pending = true
    await el.updateComplete

    expect(handler).toHaveBeenCalledOnce()
    const event = handler.mock.calls[0][0] as CustomEvent
    expect(event.detail).toEqual({ pending: true })

    el.remove()
  })

  it('emits sys-pending-change when pending is set to false', async () => {
    const el = createElement()
    await el.updateComplete

    el.pending = true
    await el.updateComplete

    const handler = vi.fn()
    el.addEventListener('sys-pending-change', handler)

    el.pending = false
    await el.updateComplete

    expect(handler).toHaveBeenCalledOnce()
    const event = handler.mock.calls[0][0] as CustomEvent
    expect(event.detail).toEqual({ pending: false })

    el.remove()
  })

  it('creates a live region for screen reader announcement', async () => {
    const el = createElement()
    await el.updateComplete

    el.pending = true
    await el.updateComplete

    vi.advanceTimersByTime(1000)
    await el.updateComplete

    const region = el.querySelector('[data-sys-pending-live]')
    expect(region).not.toBeNull()
    expect(region?.getAttribute('role')).toBe('status')
    expect(region?.getAttribute('aria-live')).toBe('polite')
    expect(region?.textContent).toBe('Loading')

    el.remove()
  })

  it('uses custom pending-label for announcement', async () => {
    const el = createElement()
    el.pendingLabel = 'Saving...'
    await el.updateComplete

    el.pending = true
    await el.updateComplete

    vi.advanceTimersByTime(1000)
    await el.updateComplete

    const region = el.querySelector('[data-sys-pending-live]')
    expect(region?.textContent).toBe('Saving...')

    el.remove()
  })

  it('handles rapid toggle without showing spinner', async () => {
    const el = createElement()
    await el.updateComplete

    // Rapidly toggle pending on and off
    el.pending = true
    await el.updateComplete
    vi.advanceTimersByTime(100)

    el.pending = false
    await el.updateComplete
    vi.advanceTimersByTime(100)

    el.pending = true
    await el.updateComplete
    vi.advanceTimersByTime(100)

    el.pending = false
    await el.updateComplete

    // Advance well past any potential timer
    vi.advanceTimersByTime(2000)
    await el.updateComplete

    expect(el.showSpinner).toBe(false)
    expect(el.getAttribute('aria-busy')).toBe('false')

    el.remove()
  })

  it('clears timer on disconnect', async () => {
    const el = createElement()
    await el.updateComplete

    el.pending = true
    await el.updateComplete

    // Remove from DOM before delay elapses
    el.remove()

    // Advance past delay
    vi.advanceTimersByTime(2000)

    // showSpinner should not be set
    expect(el.showSpinner).toBe(false)
  })

  it('defaults to 1000ms when --sys-pending-delay is not set', async () => {
    const el = createElement()
    await el.updateComplete

    el.pending = true
    await el.updateComplete

    vi.advanceTimersByTime(999)
    await el.updateComplete
    expect(el.showSpinner).toBe(false)

    vi.advanceTimersByTime(2)
    await el.updateComplete
    expect(el.showSpinner).toBe(true)

    el.remove()
  })
})
