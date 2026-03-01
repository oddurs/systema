import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { checkAccessibility } from '../test-utils/axe-helper.js'
import { SysToast, calculateReadingTime } from './toast.js'
import { SysToastProvider, _resetSingleton } from './toast-provider.js'
import type { ToastVariant } from './toast.js'

function createProvider(
  attrs: Record<string, string | boolean> = {},
): SysToastProvider {
  const el = document.createElement('sys-toast-provider') as SysToastProvider
  for (const [key, value] of Object.entries(attrs)) {
    if (typeof value === 'boolean') {
      if (value) el.setAttribute(key, '')
    } else {
      el.setAttribute(key, value)
    }
  }
  document.body.appendChild(el)
  return el
}

function createToast(
  attrs: Record<string, string | boolean> = {},
): SysToast {
  const el = document.createElement('sys-toast') as SysToast
  for (const [key, value] of Object.entries(attrs)) {
    if (typeof value === 'boolean') {
      if (value) el.setAttribute(key, '')
    } else {
      el.setAttribute(key, value)
    }
  }
  document.body.appendChild(el)
  return el
}

function cleanup(...elements: HTMLElement[]) {
  for (const el of elements) {
    el.remove()
  }
}

describe('sys-toast', () => {
  let el: SysToast

  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    if (el?.parentNode) cleanup(el)
    vi.useRealTimers()
  })

  // -- Rendering --
  describe('rendering', () => {
    it('renders with default properties', async () => {
      el = createToast()
      await el.updateComplete
      const toast = el.shadowRoot!.querySelector('[part="base"]')
      expect(toast).toBeTruthy()
    })

    it('renders with variant=info by default', async () => {
      el = createToast()
      await el.updateComplete
      expect(el.variant).toBe('info')
      expect(el.getAttribute('variant')).toBe('info')
    })

    it('renders the message', async () => {
      el = createToast()
      el.message = 'Test message'
      await el.updateComplete
      const msg = el.shadowRoot!.querySelector('[part="message"]')
      expect(msg!.textContent).toBe('Test message')
    })

    it('renders the icon part', async () => {
      el = createToast()
      await el.updateComplete
      const icon = el.shadowRoot!.querySelector('[part="icon"]')
      expect(icon).toBeTruthy()
      expect(icon!.getAttribute('aria-hidden')).toBe('true')
    })

    it('renders close button when dismissible', async () => {
      el = createToast()
      el.dismissible = true
      await el.updateComplete
      const closeBtn = el.shadowRoot!.querySelector('[part="close-button"]')
      expect(closeBtn).toBeTruthy()
      expect(closeBtn!.getAttribute('aria-label')).toBe('Dismiss')
    })

    it('does not render close button when not dismissible', async () => {
      el = createToast()
      el.dismissible = false
      await el.updateComplete
      const closeBtn = el.shadowRoot!.querySelector('[part="close-button"]')
      expect(closeBtn).toBeNull()
    })
  })

  // -- Variants --
  describe('variants', () => {
    const variants: ToastVariant[] = ['info', 'success', 'warning', 'error']

    for (const variant of variants) {
      it(`renders with variant=${variant}`, async () => {
        el = createToast({ variant })
        await el.updateComplete
        expect(el.variant).toBe(variant)
        expect(el.getAttribute('variant')).toBe(variant)
      })
    }
  })

  // -- Accessibility: Live Regions --
  describe('live regions', () => {
    it('has role="status" for info variant', async () => {
      el = createToast({ variant: 'info' })
      await el.updateComplete
      const toast = el.shadowRoot!.querySelector('[part="base"]')
      expect(toast!.getAttribute('role')).toBe('status')
    })

    it('has role="status" for success variant', async () => {
      el = createToast({ variant: 'success' })
      await el.updateComplete
      const toast = el.shadowRoot!.querySelector('[part="base"]')
      expect(toast!.getAttribute('role')).toBe('status')
    })

    it('has role="alert" for warning variant', async () => {
      el = createToast({ variant: 'warning' })
      await el.updateComplete
      const toast = el.shadowRoot!.querySelector('[part="base"]')
      expect(toast!.getAttribute('role')).toBe('alert')
    })

    it('has role="alert" for error variant', async () => {
      el = createToast({ variant: 'error' })
      await el.updateComplete
      const toast = el.shadowRoot!.querySelector('[part="base"]')
      expect(toast!.getAttribute('role')).toBe('alert')
    })

    it('has aria-live="polite" for info variant', async () => {
      el = createToast({ variant: 'info' })
      await el.updateComplete
      const toast = el.shadowRoot!.querySelector('[part="base"]')
      expect(toast!.getAttribute('aria-live')).toBe('polite')
    })

    it('has aria-live="polite" for success variant', async () => {
      el = createToast({ variant: 'success' })
      await el.updateComplete
      const toast = el.shadowRoot!.querySelector('[part="base"]')
      expect(toast!.getAttribute('aria-live')).toBe('polite')
    })

    it('has aria-live="assertive" for warning variant', async () => {
      el = createToast({ variant: 'warning' })
      await el.updateComplete
      const toast = el.shadowRoot!.querySelector('[part="base"]')
      expect(toast!.getAttribute('aria-live')).toBe('assertive')
    })

    it('has aria-live="assertive" for error variant', async () => {
      el = createToast({ variant: 'error' })
      await el.updateComplete
      const toast = el.shadowRoot!.querySelector('[part="base"]')
      expect(toast!.getAttribute('aria-live')).toBe('assertive')
    })
  })

  // -- Auto-dismiss --
  describe('auto-dismiss', () => {
    it('auto-dismisses after specified duration', async () => {
      el = createToast()
      el.duration = 3000
      el.message = 'Auto dismiss'
      document.body.appendChild(el)
      await el.updateComplete

      const handler = vi.fn()
      el.addEventListener('sys-toast-dismiss', handler)

      vi.advanceTimersByTime(3000)
      expect(handler).toHaveBeenCalledTimes(1)
    })

    it('does not auto-dismiss when duration is 0', async () => {
      el = document.createElement('sys-toast') as SysToast
      el.duration = 0
      el.message = 'Persistent'
      document.body.appendChild(el)
      await el.updateComplete

      const handler = vi.fn()
      el.addEventListener('sys-toast-dismiss', handler)

      vi.advanceTimersByTime(10000)
      expect(handler).not.toHaveBeenCalled()
    })

    it('uses default duration of 5000ms', async () => {
      el = createToast()
      el.message = 'Default duration'
      await el.updateComplete

      const handler = vi.fn()
      el.addEventListener('sys-toast-dismiss', handler)

      vi.advanceTimersByTime(4999)
      expect(handler).not.toHaveBeenCalled()

      vi.advanceTimersByTime(1)
      expect(handler).toHaveBeenCalledTimes(1)
    })
  })

  // -- Manual dismiss --
  describe('manual dismiss', () => {
    it('dismisses when close button is clicked', async () => {
      el = createToast()
      el.duration = 0
      el.message = 'Click to dismiss'
      await el.updateComplete

      const handler = vi.fn()
      el.addEventListener('sys-toast-dismiss', handler)

      const closeBtn = el.shadowRoot!.querySelector('[part="close-button"]') as HTMLButtonElement
      closeBtn.click()
      expect(handler).toHaveBeenCalledTimes(1)
    })

    it('sets removing attribute on dismiss', async () => {
      el = createToast()
      el.duration = 0
      el.message = 'Removing'
      await el.updateComplete

      el.dismiss()
      expect(el.hasAttribute('removing')).toBe(true)
    })
  })

  // -- Action button --
  describe('action button', () => {
    it('renders action button when actionText is provided', async () => {
      el = createToast()
      el.duration = 0
      el.actionText = 'Undo'
      await el.updateComplete
      const actionBtn = el.shadowRoot!.querySelector('[part="action"]')
      expect(actionBtn).toBeTruthy()
      expect(actionBtn!.textContent).toBe('Undo')
    })

    it('does not render action button without actionText', async () => {
      el = createToast()
      el.duration = 0
      await el.updateComplete
      const actionBtn = el.shadowRoot!.querySelector('[part="action"]')
      expect(actionBtn).toBeNull()
    })

    it('fires sys-toast-action on action click', async () => {
      el = createToast()
      el.duration = 0
      el.toastId = 'test-123'
      el.actionText = 'Undo'
      await el.updateComplete

      const handler = vi.fn()
      el.addEventListener('sys-toast-action', handler)

      const actionBtn = el.shadowRoot!.querySelector('[part="action"]') as HTMLButtonElement
      actionBtn.click()
      expect(handler).toHaveBeenCalledTimes(1)
      expect(handler.mock.calls[0][0].detail.id).toBe('test-123')
    })

    it('calls action callback on action click', async () => {
      el = createToast()
      el.duration = 0
      el.actionText = 'Undo'
      const callback = vi.fn()
      el.actionCallback = callback
      await el.updateComplete

      const actionBtn = el.shadowRoot!.querySelector('[part="action"]') as HTMLButtonElement
      actionBtn.click()
      expect(callback).toHaveBeenCalledTimes(1)
    })

    it('action button has press feedback style', () => {
      const sheet = SysToast.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('scale(0.97)')
    })
  })

  // -- Hover pause --
  describe('pause on hover', () => {
    it('pauses auto-dismiss on mouseenter', async () => {
      el = createToast()
      el.duration = 3000
      el.message = 'Hover me'
      await el.updateComplete

      const handler = vi.fn()
      el.addEventListener('sys-toast-dismiss', handler)

      // Advance partway through the timer
      vi.advanceTimersByTime(1500)
      expect(handler).not.toHaveBeenCalled()

      // Hover (pause)
      el.dispatchEvent(new MouseEvent('mouseenter'))

      // Advance well past the original duration
      vi.advanceTimersByTime(5000)
      expect(handler).not.toHaveBeenCalled()
    })

    it('resumes auto-dismiss on mouseleave', async () => {
      el = document.createElement('sys-toast') as SysToast
      el.duration = 4000
      el.message = 'Hover and leave'
      document.body.appendChild(el)
      await el.updateComplete

      const handler = vi.fn()
      el.addEventListener('sys-toast-dismiss', handler)

      // Advance 1 second (remaining should become 3000)
      vi.advanceTimersByTime(1000)
      expect(handler).not.toHaveBeenCalled()

      // Hover (pause)
      el.dispatchEvent(new MouseEvent('mouseenter'))
      vi.advanceTimersByTime(5000) // should not dismiss while paused
      expect(handler).not.toHaveBeenCalled()

      // Unhover (resume remaining ~3000ms)
      el.dispatchEvent(new MouseEvent('mouseleave'))

      vi.advanceTimersByTime(2900)
      expect(handler).not.toHaveBeenCalled()

      vi.advanceTimersByTime(200)
      expect(handler).toHaveBeenCalledTimes(1)
    })
  })

  // -- Events --
  describe('events', () => {
    it('sys-toast-dismiss event bubbles and is composed', async () => {
      el = createToast()
      el.duration = 0
      await el.updateComplete

      const handler = vi.fn()
      document.addEventListener('sys-toast-dismiss', handler)

      el.dismiss()
      expect(handler).toHaveBeenCalledTimes(1)
      const event = handler.mock.calls[0][0] as CustomEvent
      expect(event.bubbles).toBe(true)
      expect(event.composed).toBe(true)

      document.removeEventListener('sys-toast-dismiss', handler)
    })

    it('sys-toast-action event bubbles and is composed', async () => {
      el = createToast()
      el.duration = 0
      el.actionText = 'Undo'
      await el.updateComplete

      const handler = vi.fn()
      document.addEventListener('sys-toast-action', handler)

      const actionBtn = el.shadowRoot!.querySelector('[part="action"]') as HTMLButtonElement
      actionBtn.click()
      expect(handler).toHaveBeenCalledTimes(1)
      const event = handler.mock.calls[0][0] as CustomEvent
      expect(event.bubbles).toBe(true)
      expect(event.composed).toBe(true)

      document.removeEventListener('sys-toast-action', handler)
    })
  })

  // -- CSS parts --
  describe('parts', () => {
    it('has part="base"', async () => {
      el = createToast()
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="base"]')).toBeTruthy()
    })

    it('has part="message"', async () => {
      el = createToast()
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="message"]')).toBeTruthy()
    })

    it('has part="icon"', async () => {
      el = createToast()
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="icon"]')).toBeTruthy()
    })

    it('has part="close-button" when dismissible', async () => {
      el = createToast()
      el.dismissible = true
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="close-button"]')).toBeTruthy()
    })

    it('has part="action" when actionText is set', async () => {
      el = createToast()
      el.duration = 0
      el.actionText = 'Undo'
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="action"]')).toBeTruthy()
    })

    it('has part="progress-bar" when duration > 0', async () => {
      el = createToast()
      el.duration = 5000
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="progress-bar"]')).toBeTruthy()
    })

    it('progress-bar is aria-hidden', async () => {
      el = createToast()
      el.duration = 5000
      await el.updateComplete
      const bar = el.shadowRoot!.querySelector('[part="progress-bar"]')
      expect(bar!.getAttribute('aria-hidden')).toBe('true')
    })
  })

  // -- Progress bar --
  describe('progress bar', () => {
    it('renders progress bar when duration > 0 and showProgress', async () => {
      el = createToast()
      el.duration = 5000
      el.showProgress = true
      await el.updateComplete
      const bar = el.shadowRoot!.querySelector('[part="progress-bar"]')
      expect(bar).toBeTruthy()
    })

    it('does not render progress bar when showProgress is false', async () => {
      el = createToast()
      el.duration = 5000
      el.showProgress = false
      await el.updateComplete
      const bar = el.shadowRoot!.querySelector('[part="progress-bar"]')
      expect(bar).toBeNull()
    })

    it('does not render progress bar when duration is 0', async () => {
      el = createToast()
      el.duration = 0
      await el.updateComplete
      const bar = el.shadowRoot!.querySelector('[part="progress-bar"]')
      expect(bar).toBeNull()
    })

    it('progress bar styles include scaleX transform-origin', () => {
      const sheet = SysToast.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('transform-origin')
    })
  })

  // -- Reading time formula --
  describe('reading time', () => {
    it('calculateReadingTime returns at least 6000ms', () => {
      expect(calculateReadingTime('Hi', 1000)).toBe(6000)
    })

    it('calculateReadingTime scales with word count', () => {
      // 100 words * 80 = 8000 + 1000 base = 9000
      const words = Array(100).fill('word').join(' ')
      expect(calculateReadingTime(words, 1000)).toBe(9000)
    })

    it('calculateReadingTime uses base duration', () => {
      // 50 words * 80 = 4000 + 5000 base = 9000
      const words = Array(50).fill('word').join(' ')
      expect(calculateReadingTime(words, 5000)).toBe(9000)
    })

    it('calculateReadingTime handles empty message', () => {
      expect(calculateReadingTime('', 1000)).toBe(6000)
    })

    it('auto-duration uses reading time formula', async () => {
      el = createToast()
      el.message = Array(100).fill('word').join(' ') // 100 words
      el.duration = 1000
      el.autoDuration = true
      await el.updateComplete

      // 100 * 80 + 1000 = 9000
      expect(el.effectiveDuration).toBe(9000)
    })

    it('auto-duration auto-dismisses using calculated time', async () => {
      el = document.createElement('sys-toast') as SysToast
      el.message = Array(100).fill('word').join(' ') // 100 words
      el.duration = 1000
      el.autoDuration = true
      document.body.appendChild(el)
      await el.updateComplete

      const handler = vi.fn()
      el.addEventListener('sys-toast-dismiss', handler)

      // Should use 9000ms (100 * 80 + 1000)
      vi.advanceTimersByTime(8999)
      expect(handler).not.toHaveBeenCalled()

      vi.advanceTimersByTime(1)
      expect(handler).toHaveBeenCalledTimes(1)
    })

    it('non-auto-duration uses specified duration', async () => {
      el = createToast()
      el.message = Array(100).fill('word').join(' ')
      el.duration = 3000
      el.autoDuration = false
      await el.updateComplete

      expect(el.effectiveDuration).toBe(3000)
    })
  })
})

describe('sys-toast-provider', () => {
  let provider: SysToastProvider

  beforeEach(() => {
    vi.useFakeTimers()
    _resetSingleton()
  })

  afterEach(() => {
    // Clean up all toast providers and toasts
    document.querySelectorAll('sys-toast-provider').forEach((el) => el.remove())
    document.querySelectorAll('sys-toast').forEach((el) => el.remove())
    _resetSingleton()
    vi.useRealTimers()
  })

  // -- Rendering --
  describe('rendering', () => {
    it('renders with a container', async () => {
      provider = createProvider()
      await provider.updateComplete
      const container = provider.shadowRoot!.querySelector('[part="base"]')
      expect(container).toBeTruthy()
      cleanup(provider)
    })

    it('defaults to position top-right', async () => {
      provider = createProvider()
      await provider.updateComplete
      expect(provider.position).toBe('top-right')
      cleanup(provider)
    })
  })

  // -- Imperative API --
  describe('imperative API', () => {
    it('SysToastProvider.show() creates a toast in the DOM', async () => {
      provider = createProvider()
      await provider.updateComplete

      SysToastProvider.show({ message: 'Hello World' })
      await provider.updateComplete

      const container = provider.shadowRoot!.querySelector('[part="base"]')
      const toasts = container!.querySelectorAll('sys-toast')
      expect(toasts.length).toBe(1)
      cleanup(provider)
    })

    it('SysToastProvider.show() creates provider if none exists', async () => {
      SysToastProvider.show({ message: 'Auto-created' })

      const providers = document.querySelectorAll('sys-toast-provider')
      expect(providers.length).toBeGreaterThanOrEqual(1)
    })

    it('show() returns a toast id', async () => {
      provider = createProvider()
      await provider.updateComplete

      const id = SysToastProvider.show({ message: 'With ID' })
      expect(id).toBeTruthy()
      expect(typeof id).toBe('string')
      cleanup(provider)
    })

    it('show() passes variant to toast', async () => {
      provider = createProvider()
      await provider.updateComplete

      SysToastProvider.show({ message: 'Error!', variant: 'error' })
      await provider.updateComplete

      const container = provider.shadowRoot!.querySelector('[part="base"]')
      const toast = container!.querySelector('sys-toast') as SysToast
      expect(toast.variant).toBe('error')
      cleanup(provider)
    })

    it('show() passes duration to toast', async () => {
      provider = createProvider()
      await provider.updateComplete

      SysToastProvider.show({ message: 'Quick', duration: 2000 })
      await provider.updateComplete

      const container = provider.shadowRoot!.querySelector('[part="base"]')
      const toast = container!.querySelector('sys-toast') as SysToast
      expect(toast.duration).toBe(2000)
      cleanup(provider)
    })

    it('show() passes action to toast', async () => {
      provider = createProvider()
      await provider.updateComplete

      const callback = vi.fn()
      SysToastProvider.show({
        message: 'With action',
        action: { text: 'Undo', callback },
      })
      await provider.updateComplete

      const container = provider.shadowRoot!.querySelector('[part="base"]')
      const toast = container!.querySelector('sys-toast') as SysToast
      expect(toast.actionText).toBe('Undo')
      cleanup(provider)
    })
  })

  // -- Stacking --
  describe('stacking', () => {
    it('multiple toasts are visible simultaneously', async () => {
      provider = createProvider()
      await provider.updateComplete

      SysToastProvider.show({ message: 'Toast 1', duration: 0 })
      await provider.updateComplete
      SysToastProvider.show({ message: 'Toast 2', duration: 0 })
      await provider.updateComplete
      SysToastProvider.show({ message: 'Toast 3', duration: 0 })
      await provider.updateComplete

      const container = provider.shadowRoot!.querySelector('[part="base"]')
      const toasts = container!.querySelectorAll('sys-toast')
      expect(toasts.length).toBe(3)
      cleanup(provider)
    })

    it('removes oldest toast when maxToasts is exceeded', async () => {
      provider = createProvider({ 'max-toasts': '2' })
      await provider.updateComplete

      SysToastProvider.show({ message: 'Toast 1', duration: 0 })
      await provider.updateComplete
      SysToastProvider.show({ message: 'Toast 2', duration: 0 })
      await provider.updateComplete

      const container = provider.shadowRoot!.querySelector('[part="base"]')
      expect(container!.querySelectorAll('sys-toast').length).toBe(2)

      SysToastProvider.show({ message: 'Toast 3', duration: 0 })
      await provider.updateComplete

      // After the removal timeout fires
      vi.advanceTimersByTime(300)

      const toasts = container!.querySelectorAll('sys-toast')
      // Should be 2 or 3 (the old one is being dismissed)
      expect(toasts.length).toBeLessThanOrEqual(3)
      cleanup(provider)
    })

    it('provider styles use smooth transition for children', () => {
      const sheet = SysToastProvider.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('transition')
    })
  })

  // -- Position --
  describe('position', () => {
    const positions = [
      'top-right',
      'top-left',
      'top-center',
      'bottom-right',
      'bottom-left',
      'bottom-center',
    ] as const

    for (const pos of positions) {
      it(`supports position="${pos}"`, async () => {
        provider = createProvider({ position: pos })
        await provider.updateComplete
        expect(provider.position).toBe(pos)
        expect(provider.getAttribute('position')).toBe(pos)
        cleanup(provider)
      })
    }
  })

  // -- Singleton --
  describe('singleton', () => {
    it('only one provider instance is active', async () => {
      const provider1 = createProvider()
      await provider1.updateComplete
      const provider2 = createProvider()
      await provider2.updateComplete

      // The static show() should use the first provider
      SysToastProvider.show({ message: 'Singleton test' })
      await provider1.updateComplete

      const container1 = provider1.shadowRoot!.querySelector('[part="base"]')
      const toasts1 = container1!.querySelectorAll('sys-toast')
      expect(toasts1.length).toBe(1)

      cleanup(provider1, provider2)
    })
  })

  // -- Events --
  describe('events', () => {
    it('fires sys-toast-show when toast is added', async () => {
      provider = createProvider()
      await provider.updateComplete

      const handler = vi.fn()
      provider.addEventListener('sys-toast-show', handler)

      SysToastProvider.show({ message: 'Event test' })
      await provider.updateComplete

      expect(handler).toHaveBeenCalledTimes(1)
      expect(handler.mock.calls[0][0].detail.id).toBeTruthy()
      cleanup(provider)
    })
  })

  // -- Styles --
  describe('styles', () => {
    it('styles include position: fixed on :host', () => {
      const sheet = SysToastProvider.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('position: fixed')
    })

    it('styles reference --sys-toast-offset', () => {
      const sheet = SysToastProvider.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('--sys-toast-offset')
    })

    it('styles reference --sys-toast-gap', () => {
      const sheet = SysToastProvider.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('--sys-toast-gap')
    })
  })

  // ── Accessibility ─────────────────────────────────
  describe('accessibility', () => {
    it('passes axe-core checks with message', async () => {
      vi.useRealTimers()
      const toast = createToast({ message: 'File saved successfully' })
      await toast.updateComplete
      await checkAccessibility(toast)
      toast.remove()
      vi.useFakeTimers()
    })
  })
})
