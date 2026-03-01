import { describe, it, expect, vi, afterEach } from 'vitest'
import { html } from 'lit'
import { customElement } from 'lit/decorators.js'
import { SysBaseElement } from '../sys-base-element.js'
import { OverlayMixin } from '../mixins/overlay-mixin.js'
import { setDefaultAnimation, clearDefaultAnimations } from '../animation-registry.js'

@customElement('test-overlay')
class TestOverlay extends OverlayMixin(SysBaseElement) {
  override render() {
    return html`<div part="panel">content</div>`
  }
}

function createElement(): TestOverlay {
  const el = document.createElement('test-overlay') as TestOverlay
  document.body.appendChild(el)
  return el
}

describe('OverlayMixin', () => {
  afterEach(() => {
    clearDefaultAnimations('test-overlay')
    document.querySelectorAll('test-overlay').forEach((el) => el.remove())
  })

  // --- Properties ---

  it('defaults to closed', () => {
    const el = createElement()
    expect(el.open).toBe(false)
    el.remove()
  })

  it('reflects open property to attribute', async () => {
    const el = createElement()
    await el.updateComplete

    await el.show()
    await el.updateComplete
    expect(el.hasAttribute('open')).toBe(true)

    await el.hide()
    await el.updateComplete
    expect(el.hasAttribute('open')).toBe(false)

    el.remove()
  })

  // --- show() ---

  it('show() sets open to true', async () => {
    const el = createElement()
    await el.updateComplete

    await el.show()
    expect(el.open).toBe(true)
    el.remove()
  })

  it('show() does nothing if already open', async () => {
    const el = createElement()
    await el.updateComplete

    await el.show()
    const handler = vi.fn()
    el.addEventListener('sys-show', handler)

    await el.show() // should be a no-op
    expect(handler).not.toHaveBeenCalled()
    el.remove()
  })

  it('show() fires sys-show before opening', async () => {
    const el = createElement()
    await el.updateComplete

    const events: string[] = []
    el.addEventListener('sys-show', () => events.push('sys-show'))

    await el.show()
    expect(events).toContain('sys-show')
    el.remove()
  })

  it('show() fires sys-after-show after opening', async () => {
    const el = createElement()
    await el.updateComplete

    const events: string[] = []
    el.addEventListener('sys-show', () => events.push('sys-show'))
    el.addEventListener('sys-after-show', () => events.push('sys-after-show'))

    await el.show()
    expect(events).toEqual(['sys-show', 'sys-after-show'])
    el.remove()
  })

  it('cancelling sys-show prevents opening', async () => {
    const el = createElement()
    await el.updateComplete

    el.addEventListener('sys-show', (e) => e.preventDefault())

    await el.show()
    expect(el.open).toBe(false)
    el.remove()
  })

  it('cancelling sys-show does not fire sys-after-show', async () => {
    const el = createElement()
    await el.updateComplete

    el.addEventListener('sys-show', (e) => e.preventDefault())
    const afterShow = vi.fn()
    el.addEventListener('sys-after-show', afterShow)

    await el.show()
    expect(afterShow).not.toHaveBeenCalled()
    el.remove()
  })

  // --- hide() ---

  it('hide() sets open to false', async () => {
    const el = createElement()
    await el.updateComplete

    await el.show()
    expect(el.open).toBe(true)

    await el.hide()
    expect(el.open).toBe(false)
    el.remove()
  })

  it('hide() does nothing if already closed', async () => {
    const el = createElement()
    await el.updateComplete

    const handler = vi.fn()
    el.addEventListener('sys-hide', handler)

    await el.hide() // should be a no-op
    expect(handler).not.toHaveBeenCalled()
    el.remove()
  })

  it('hide() fires sys-hide and sys-after-hide in order', async () => {
    const el = createElement()
    await el.updateComplete

    await el.show()

    const events: string[] = []
    el.addEventListener('sys-hide', () => events.push('sys-hide'))
    el.addEventListener('sys-after-hide', () => events.push('sys-after-hide'))

    await el.hide()
    expect(events).toEqual(['sys-hide', 'sys-after-hide'])
    el.remove()
  })

  it('cancelling sys-hide prevents closing', async () => {
    const el = createElement()
    await el.updateComplete

    await el.show()

    el.addEventListener('sys-hide', (e) => e.preventDefault())

    await el.hide()
    expect(el.open).toBe(true)
    el.remove()
  })

  it('cancelling sys-hide does not fire sys-after-hide', async () => {
    const el = createElement()
    await el.updateComplete

    await el.show()

    el.addEventListener('sys-hide', (e) => e.preventDefault())
    const afterHide = vi.fn()
    el.addEventListener('sys-after-hide', afterHide)

    await el.hide()
    expect(afterHide).not.toHaveBeenCalled()
    el.remove()
  })

  // --- toggle() ---

  it('toggle() opens when closed', async () => {
    const el = createElement()
    await el.updateComplete

    await el.toggle()
    expect(el.open).toBe(true)
    el.remove()
  })

  it('toggle() closes when open', async () => {
    const el = createElement()
    await el.updateComplete

    await el.show()
    await el.toggle()
    expect(el.open).toBe(false)
    el.remove()
  })

  // --- requestClose() ---

  it('requestClose() fires sys-request-close with source', async () => {
    const el = createElement()
    await el.updateComplete

    await el.show()

    const handler = vi.fn()
    el.addEventListener('sys-request-close', handler)

    await el.requestClose('close-button')
    expect(handler).toHaveBeenCalledOnce()

    const event = handler.mock.calls[0][0] as CustomEvent
    expect(event.detail.source).toBe('close-button')
    el.remove()
  })

  it('requestClose() with keyboard source', async () => {
    const el = createElement()
    await el.updateComplete

    await el.show()

    const handler = vi.fn()
    el.addEventListener('sys-request-close', handler)

    await el.requestClose('keyboard')
    const event = handler.mock.calls[0][0] as CustomEvent
    expect(event.detail.source).toBe('keyboard')
    el.remove()
  })

  it('requestClose() with backdrop source', async () => {
    const el = createElement()
    await el.updateComplete

    await el.show()

    const handler = vi.fn()
    el.addEventListener('sys-request-close', handler)

    await el.requestClose('backdrop')
    const event = handler.mock.calls[0][0] as CustomEvent
    expect(event.detail.source).toBe('backdrop')
    el.remove()
  })

  it('requestClose() closes the overlay when not cancelled', async () => {
    const el = createElement()
    await el.updateComplete

    await el.show()
    await el.requestClose('close-button')
    expect(el.open).toBe(false)
    el.remove()
  })

  it('cancelling sys-request-close prevents closing', async () => {
    const el = createElement()
    await el.updateComplete

    await el.show()
    el.addEventListener('sys-request-close', (e) => e.preventDefault())

    await el.requestClose('close-button')
    expect(el.open).toBe(true)
    el.remove()
  })

  // --- Animation Integration ---

  it('runs show animation from registry', async () => {
    setDefaultAnimation('test-overlay', 'overlay.show', {
      keyframes: [{ opacity: 0 }, { opacity: 1 }],
      options: { duration: 1, fill: 'both' },
    })

    const el = createElement()
    await el.updateComplete

    const mockAnimation = { finished: Promise.resolve() } as unknown as Animation
    const nativeAnimate = Element.prototype.animate
    Element.prototype.animate = vi.fn().mockReturnValue(mockAnimation)

    await el.show()

    expect(Element.prototype.animate).toHaveBeenCalledWith(
      [{ opacity: 0 }, { opacity: 1 }],
      expect.objectContaining({ duration: 1 }),
    )

    Element.prototype.animate = nativeAnimate
    el.remove()
  })

  it('runs hide animation from registry', async () => {
    setDefaultAnimation('test-overlay', 'overlay.hide', {
      keyframes: [{ opacity: 1 }, { opacity: 0 }],
      options: { duration: 1, fill: 'both' },
    })

    const el = createElement()
    await el.updateComplete

    await el.show()

    const mockAnimation = { finished: Promise.resolve() } as unknown as Animation
    const nativeAnimate = Element.prototype.animate
    Element.prototype.animate = vi.fn().mockReturnValue(mockAnimation)

    await el.hide()

    expect(Element.prototype.animate).toHaveBeenCalledWith(
      [{ opacity: 1 }, { opacity: 0 }],
      expect.objectContaining({ duration: 1 }),
    )

    Element.prototype.animate = nativeAnimate
    el.remove()
  })

  it('runs deny-close animation when close is cancelled', async () => {
    setDefaultAnimation('test-overlay', 'overlay.deny-close', {
      keyframes: [
        { transform: 'scale(1)' },
        { transform: 'scale(1.01)' },
        { transform: 'scale(1)' },
      ],
      options: { duration: 1, fill: 'both' },
    })

    const el = createElement()
    await el.updateComplete

    await el.show()
    el.addEventListener('sys-request-close', (e) => e.preventDefault())

    const mockAnimation = { finished: Promise.resolve() } as unknown as Animation
    const nativeAnimate = Element.prototype.animate
    Element.prototype.animate = vi.fn().mockReturnValue(mockAnimation)

    await el.requestClose('close-button')

    expect(Element.prototype.animate).toHaveBeenCalledWith(
      expect.arrayContaining([expect.objectContaining({ transform: 'scale(1.01)' })]),
      expect.objectContaining({ duration: 1 }),
    )

    Element.prototype.animate = nativeAnimate
    el.remove()
  })

  // --- Event ordering ---

  it('fires all events in correct order for open/close cycle', async () => {
    const el = createElement()
    await el.updateComplete

    const events: string[] = []
    el.addEventListener('sys-show', () => events.push('sys-show'))
    el.addEventListener('sys-after-show', () => events.push('sys-after-show'))
    el.addEventListener('sys-request-close', () => events.push('sys-request-close'))
    el.addEventListener('sys-hide', () => events.push('sys-hide'))
    el.addEventListener('sys-after-hide', () => events.push('sys-after-hide'))

    await el.show()
    await el.requestClose('close-button')

    expect(events).toEqual([
      'sys-show',
      'sys-after-show',
      'sys-request-close',
      'sys-hide',
      'sys-after-hide',
    ])
    el.remove()
  })

  // --- sys-show event properties ---

  it('sys-show event is cancelable', async () => {
    const el = createElement()
    await el.updateComplete

    let eventObj: Event | null = null
    el.addEventListener('sys-show', (e) => {
      eventObj = e
    })

    await el.show()
    expect(eventObj).not.toBeNull()
    expect((eventObj as unknown as Event).cancelable).toBe(true)
    el.remove()
  })

  it('sys-hide event is cancelable', async () => {
    const el = createElement()
    await el.updateComplete

    await el.show()

    let eventObj: Event | null = null
    el.addEventListener('sys-hide', (e) => {
      eventObj = e
    })

    await el.hide()
    expect(eventObj).not.toBeNull()
    expect((eventObj as unknown as Event).cancelable).toBe(true)
    el.remove()
  })

  it('sys-request-close event is cancelable', async () => {
    const el = createElement()
    await el.updateComplete

    await el.show()

    let eventObj: Event | null = null
    el.addEventListener('sys-request-close', (e) => {
      eventObj = e
    })

    await el.requestClose('keyboard')
    expect(eventObj).not.toBeNull()
    expect((eventObj as unknown as Event).cancelable).toBe(true)
    el.remove()
  })

  it('sys-after-show is not cancelable', async () => {
    const el = createElement()
    await el.updateComplete

    let eventObj: Event | null = null
    el.addEventListener('sys-after-show', (e) => {
      eventObj = e
    })

    await el.show()
    expect(eventObj).not.toBeNull()
    expect((eventObj as unknown as Event).cancelable).toBe(false)
    el.remove()
  })

  it('sys-after-hide is not cancelable', async () => {
    const el = createElement()
    await el.updateComplete

    await el.show()

    let eventObj: Event | null = null
    el.addEventListener('sys-after-hide', (e) => {
      eventObj = e
    })

    await el.hide()
    expect(eventObj).not.toBeNull()
    expect((eventObj as unknown as Event).cancelable).toBe(false)
    el.remove()
  })
})
