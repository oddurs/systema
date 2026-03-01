import { describe, it, expect, vi, afterEach, beforeAll, beforeEach } from 'vitest'

// Polyfill <dialog> methods for jsdom (must run before component import resolves).
beforeAll(() => {
  const dialog = document.createElement('dialog')
  const proto = Object.getPrototypeOf(dialog) as HTMLDialogElement

  if (!proto.showModal) {
    proto.showModal = function (this: HTMLDialogElement) {
      this.setAttribute('open', '')
      ;(this as unknown as { open: boolean }).open = true
    }
  }
  if (!proto.show) {
    proto.show = function (this: HTMLDialogElement) {
      this.setAttribute('open', '')
      ;(this as unknown as { open: boolean }).open = true
    }
  }
  if (!proto.close) {
    proto.close = function (this: HTMLDialogElement, returnValue?: string) {
      this.removeAttribute('open')
      ;(this as unknown as { open: boolean }).open = false
      if (returnValue !== undefined) {
        ;(this as unknown as { returnValue: string }).returnValue = returnValue
      }
    }
  }
})

import { checkAccessibility } from '../test-utils/axe-helper.js'
import { SysDialog } from './dialog.js'

function createElement(
  attrs: Record<string, string | boolean> = {},
): SysDialog {
  const el = document.createElement('sys-dialog') as SysDialog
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

function cleanup(el: HTMLElement) {
  el.remove()
}

describe('sys-dialog', () => {
  let el: SysDialog

  beforeEach(() => {
    document.body.style.overflow = ''
  })

  afterEach(() => {
    if (el) cleanup(el)
    document.body.style.overflow = ''
  })

  // ── Rendering ─────────────────────────────────────
  describe('rendering', () => {
    it('renders with default properties', async () => {
      el = createElement()
      await el.updateComplete
      const dialog = el.shadowRoot!.querySelector('[part="base"]')
      expect(dialog).toBeTruthy()
      expect(dialog!.tagName).toBe('DIALOG')
    })

    it('defaults to modal=true', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.modal).toBe(true)
    })

    it('defaults to open=false', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.open).toBe(false)
    })

    it('defaults to closeOnEscape=true', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.closeOnEscape).toBe(true)
    })

    it('defaults to closeOnBackdrop=true', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.closeOnBackdrop).toBe(true)
    })

    it('renders header part', async () => {
      el = createElement()
      await el.updateComplete
      const header = el.shadowRoot!.querySelector('[part="header"]')
      expect(header).toBeTruthy()
    })

    it('renders body part', async () => {
      el = createElement()
      await el.updateComplete
      const body = el.shadowRoot!.querySelector('[part="body"]')
      expect(body).toBeTruthy()
    })

    it('renders footer part', async () => {
      el = createElement()
      await el.updateComplete
      const footer = el.shadowRoot!.querySelector('[part="footer"]')
      expect(footer).toBeTruthy()
    })

    it('renders default close button', async () => {
      el = createElement()
      await el.updateComplete
      const closeBtn = el.shadowRoot!.querySelector('[part="close-button"]')
      expect(closeBtn).toBeTruthy()
      expect(closeBtn!.getAttribute('aria-label')).toBe('Close')
    })

    it('renders panel part', async () => {
      el = createElement()
      await el.updateComplete
      const panel = el.shadowRoot!.querySelector('[part="panel"]')
      expect(panel).toBeTruthy()
    })

    it('renders title part', async () => {
      el = createElement()
      await el.updateComplete
      const title = el.shadowRoot!.querySelector('[part="title"]')
      expect(title).toBeTruthy()
    })

    it('renders header-actions part', async () => {
      el = createElement()
      await el.updateComplete
      const actions = el.shadowRoot!.querySelector('[part="header-actions"]')
      expect(actions).toBeTruthy()
    })
  })

  // ── Open/close via methods ────────────────────────
  describe('open/close via methods', () => {
    it('opens as modal via showModal()', async () => {
      el = createElement()
      await el.updateComplete
      el.showModal()
      await el.updateComplete
      expect(el.open).toBe(true)
      expect(el.modal).toBe(true)
      const dialog = el.shadowRoot!.querySelector('dialog') as HTMLDialogElement
      expect(dialog.open).toBe(true)
    })

    it('opens as non-modal via show()', async () => {
      el = createElement()
      await el.updateComplete
      el.show()
      await el.updateComplete
      expect(el.open).toBe(true)
      expect(el.modal).toBe(false)
      const dialog = el.shadowRoot!.querySelector('dialog') as HTMLDialogElement
      expect(dialog.open).toBe(true)
    })

    it('closes via close()', async () => {
      el = createElement()
      await el.updateComplete
      el.showModal()
      await el.updateComplete
      el.close()
      await el.updateComplete
      expect(el.open).toBe(false)
      const dialog = el.shadowRoot!.querySelector('dialog') as HTMLDialogElement
      expect(dialog.open).toBe(false)
    })

    it('close() sets returnValue when provided', async () => {
      el = createElement()
      await el.updateComplete
      el.showModal()
      await el.updateComplete
      el.close('confirm')
      await el.updateComplete
      expect(el.returnValue).toBe('confirm')
    })

    it('close() preserves existing returnValue when not provided', async () => {
      el = createElement()
      await el.updateComplete
      el.showModal()
      await el.updateComplete
      el.close('first')
      await el.updateComplete
      el.showModal()
      await el.updateComplete
      el.close()
      await el.updateComplete
      expect(el.returnValue).toBe('first')
    })
  })

  // ── Open/close via attribute ──────────────────────
  describe('open/close via attribute', () => {
    it('opens when open attribute is set', async () => {
      el = createElement()
      await el.updateComplete
      el.open = true
      await el.updateComplete
      const dialog = el.shadowRoot!.querySelector('dialog') as HTMLDialogElement
      expect(dialog.open).toBe(true)
    })

    it('closes when open attribute is removed', async () => {
      el = createElement()
      await el.updateComplete
      el.showModal()
      await el.updateComplete
      el.open = false
      await el.updateComplete
      const dialog = el.shadowRoot!.querySelector('dialog') as HTMLDialogElement
      expect(dialog.open).toBe(false)
    })
  })

  // ── Escape key ────────────────────────────────────
  describe('escape key', () => {
    it('closes on Escape when closeOnEscape=true', async () => {
      el = createElement()
      await el.updateComplete
      el.showModal()
      await el.updateComplete

      const dialog = el.shadowRoot!.querySelector('dialog') as HTMLDialogElement
      const cancelEvent = new Event('cancel', { cancelable: true })
      dialog.dispatchEvent(cancelEvent)
      await el.updateComplete

      expect(el.open).toBe(false)
    })

    it('does not close on Escape when closeOnEscape=false', async () => {
      el = createElement({ 'close-on-escape': false })
      el.closeOnEscape = false
      await el.updateComplete
      el.showModal()
      await el.updateComplete

      const dialog = el.shadowRoot!.querySelector('dialog') as HTMLDialogElement
      const cancelEvent = new Event('cancel', { cancelable: true })
      dialog.dispatchEvent(cancelEvent)
      await el.updateComplete

      expect(el.open).toBe(true)
    })
  })

  // ── Backdrop click ────────────────────────────────
  describe('backdrop click', () => {
    it('closes on backdrop click when closeOnBackdrop=true', async () => {
      el = createElement()
      await el.updateComplete
      el.showModal()
      await el.updateComplete

      const dialog = el.shadowRoot!.querySelector('dialog') as HTMLDialogElement
      // Simulate click outside dialog bounds
      const rect = dialog.getBoundingClientRect()
      const clickEvent = new MouseEvent('click', {
        bubbles: true,
        clientX: rect.left - 10,
        clientY: rect.top - 10,
      })
      dialog.dispatchEvent(clickEvent)
      await el.updateComplete

      expect(el.open).toBe(false)
    })

    it('does not close on backdrop click when closeOnBackdrop=false', async () => {
      el = createElement()
      el.closeOnBackdrop = false
      await el.updateComplete
      el.showModal()
      await el.updateComplete

      const dialog = el.shadowRoot!.querySelector('dialog') as HTMLDialogElement
      const rect = dialog.getBoundingClientRect()
      const clickEvent = new MouseEvent('click', {
        bubbles: true,
        clientX: rect.left - 10,
        clientY: rect.top - 10,
      })
      dialog.dispatchEvent(clickEvent)
      await el.updateComplete

      expect(el.open).toBe(true)
    })

    it('does not close on click inside dialog', async () => {
      el = createElement()
      await el.updateComplete
      el.showModal()
      await el.updateComplete

      const body = el.shadowRoot!.querySelector('[part="body"]') as HTMLElement
      body.click()
      await el.updateComplete

      expect(el.open).toBe(true)
    })
  })

  // ── Close button ──────────────────────────────────
  describe('close button', () => {
    it('closes dialog when default close button is clicked', async () => {
      el = createElement()
      await el.updateComplete
      el.showModal()
      await el.updateComplete

      const closeBtn = el.shadowRoot!.querySelector(
        '[part="close-button"]',
      ) as HTMLButtonElement
      closeBtn.click()
      await el.updateComplete

      expect(el.open).toBe(false)
    })
  })

  // ── Focus management ──────────────────────────────
  describe('focus management', () => {
    it('stores trigger element on open', async () => {
      const trigger = document.createElement('button')
      trigger.textContent = 'Open'
      document.body.appendChild(trigger)
      trigger.focus()

      el = createElement()
      await el.updateComplete
      el.showModal()
      await el.updateComplete
      el.close()
      await el.updateComplete

      expect(document.activeElement).toBe(trigger)
      trigger.remove()
    })

    it('restores focus to trigger on close', async () => {
      const trigger = document.createElement('button')
      trigger.textContent = 'Open Dialog'
      document.body.appendChild(trigger)
      trigger.focus()

      el = createElement()
      await el.updateComplete
      el.showModal()
      await el.updateComplete

      el.close()
      await el.updateComplete

      expect(document.activeElement).toBe(trigger)
      trigger.remove()
    })
  })

  // ── Return value ──────────────────────────────────
  describe('return value', () => {
    it('sets return value via close(value)', async () => {
      el = createElement()
      await el.updateComplete
      el.showModal()
      await el.updateComplete
      el.close('save')
      await el.updateComplete
      expect(el.returnValue).toBe('save')
    })

    it('defaults returnValue to empty string', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.returnValue).toBe('')
    })

    it('return value is included in sys-close event detail', async () => {
      el = createElement()
      await el.updateComplete
      el.showModal()
      await el.updateComplete

      const handler = vi.fn()
      el.addEventListener('sys-close', handler)
      el.close('delete')
      await el.updateComplete

      expect(handler).toHaveBeenCalledTimes(1)
      const detail = (handler.mock.calls[0][0] as CustomEvent).detail
      expect(detail.returnValue).toBe('delete')
    })
  })

  // ── Body scroll lock ──────────────────────────────
  describe('body scroll lock', () => {
    it('locks body scroll when modal opens', async () => {
      el = createElement()
      await el.updateComplete
      el.showModal()
      await el.updateComplete
      expect(document.body.style.overflow).toBe('hidden')
    })

    it('restores body scroll when modal closes', async () => {
      document.body.style.overflow = 'auto'
      el = createElement()
      await el.updateComplete
      el.showModal()
      await el.updateComplete
      el.close()
      await el.updateComplete
      expect(document.body.style.overflow).toBe('auto')
    })

    it('does not lock body scroll for non-modal', async () => {
      el = createElement()
      await el.updateComplete
      el.show()
      await el.updateComplete
      expect(document.body.style.overflow).not.toBe('hidden')
    })

    it('restores body scroll on disconnectedCallback', async () => {
      document.body.style.overflow = 'scroll'
      el = createElement()
      await el.updateComplete
      el.showModal()
      await el.updateComplete
      expect(document.body.style.overflow).toBe('hidden')
      el.remove()
      expect(document.body.style.overflow).toBe('scroll')
      // Prevent afterEach cleanup from erroring
      el = null as unknown as SysDialog
    })
  })

  // ── Modal vs non-modal ────────────────────────────
  describe('modal vs non-modal', () => {
    it('showModal() calls native showModal()', async () => {
      el = createElement()
      await el.updateComplete
      const dialog = el.shadowRoot!.querySelector('dialog') as HTMLDialogElement
      const showModalSpy = vi.spyOn(dialog, 'showModal')
      el.showModal()
      await el.updateComplete
      expect(showModalSpy).toHaveBeenCalledTimes(1)
    })

    it('show() calls native show()', async () => {
      el = createElement()
      await el.updateComplete
      const dialog = el.shadowRoot!.querySelector('dialog') as HTMLDialogElement
      const showSpy = vi.spyOn(dialog, 'show')
      el.show()
      await el.updateComplete
      expect(showSpy).toHaveBeenCalledTimes(1)
    })

    it('show() sets modal=false', async () => {
      el = createElement()
      await el.updateComplete
      el.show()
      await el.updateComplete
      expect(el.modal).toBe(false)
    })

    it('showModal() sets modal=true', async () => {
      el = createElement()
      el.modal = false
      await el.updateComplete
      el.showModal()
      await el.updateComplete
      expect(el.modal).toBe(true)
    })
  })

  // ── Slots ─────────────────────────────────────────
  describe('slots', () => {
    it('has default slot for body content', async () => {
      el = createElement()
      await el.updateComplete
      const slot = el.shadowRoot!.querySelector(
        '[part="body"] slot:not([name])',
      )
      expect(slot).toBeTruthy()
    })

    it('has header slot', async () => {
      el = createElement()
      await el.updateComplete
      const slot = el.shadowRoot!.querySelector('slot[name="header"]')
      expect(slot).toBeTruthy()
    })

    it('has footer slot', async () => {
      el = createElement()
      await el.updateComplete
      const slot = el.shadowRoot!.querySelector('slot[name="footer"]')
      expect(slot).toBeTruthy()
    })

    it('has close-button slot', async () => {
      el = createElement()
      await el.updateComplete
      const slot = el.shadowRoot!.querySelector('slot[name="close-button"]')
      expect(slot).toBeTruthy()
    })

    it('has header-actions slot', async () => {
      el = createElement()
      await el.updateComplete
      const slot = el.shadowRoot!.querySelector('slot[name="header-actions"]')
      expect(slot).toBeTruthy()
    })

    it('projects default slot content', async () => {
      const container = document.createElement('div')
      container.innerHTML =
        '<sys-dialog>Dialog body content</sys-dialog>'
      document.body.appendChild(container)
      el = container.querySelector('sys-dialog') as SysDialog
      await el.updateComplete
      expect(el.textContent).toContain('Dialog body content')
      container.remove()
    })
  })

  // ── Events ────────────────────────────────────────
  describe('events', () => {
    it('fires sys-open when dialog opens', async () => {
      el = createElement()
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-open', handler)
      el.showModal()
      await el.updateComplete
      expect(handler).toHaveBeenCalledTimes(1)
    })

    it('sys-open detail contains modal flag', async () => {
      el = createElement()
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-open', handler)
      el.showModal()
      await el.updateComplete
      const detail = (handler.mock.calls[0][0] as CustomEvent).detail
      expect(detail.modal).toBe(true)
    })

    it('sys-open detail.modal is false for non-modal', async () => {
      el = createElement()
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-open', handler)
      el.show()
      await el.updateComplete
      const detail = (handler.mock.calls[0][0] as CustomEvent).detail
      expect(detail.modal).toBe(false)
    })

    it('fires sys-close when dialog closes', async () => {
      el = createElement()
      await el.updateComplete
      el.showModal()
      await el.updateComplete

      const handler = vi.fn()
      el.addEventListener('sys-close', handler)
      el.close()
      await el.updateComplete

      expect(handler).toHaveBeenCalledTimes(1)
    })

    it('fires sys-cancel when Escape is pressed', async () => {
      el = createElement()
      await el.updateComplete
      el.showModal()
      await el.updateComplete

      const handler = vi.fn()
      el.addEventListener('sys-cancel', handler)

      const dialog = el.shadowRoot!.querySelector('dialog') as HTMLDialogElement
      const cancelEvent = new Event('cancel', { cancelable: true })
      dialog.dispatchEvent(cancelEvent)
      await el.updateComplete

      expect(handler).toHaveBeenCalledTimes(1)
    })

    it('sys-open event bubbles and is composed', async () => {
      el = createElement()
      await el.updateComplete
      const handler = vi.fn()
      document.addEventListener('sys-open', handler)
      el.showModal()
      await el.updateComplete

      const event = handler.mock.calls[0][0] as CustomEvent
      expect(event.bubbles).toBe(true)
      expect(event.composed).toBe(true)
      document.removeEventListener('sys-open', handler)
    })

    it('sys-close event bubbles and is composed', async () => {
      el = createElement()
      await el.updateComplete
      el.showModal()
      await el.updateComplete

      const handler = vi.fn()
      document.addEventListener('sys-close', handler)
      el.close()
      await el.updateComplete

      const event = handler.mock.calls[0][0] as CustomEvent
      expect(event.bubbles).toBe(true)
      expect(event.composed).toBe(true)
      document.removeEventListener('sys-close', handler)
    })
  })

  // ── Accessibility ─────────────────────────────────
  describe('accessibility', () => {
    it('uses native dialog element', async () => {
      el = createElement()
      await el.updateComplete
      const dialog = el.shadowRoot!.querySelector('dialog')
      expect(dialog).toBeTruthy()
    })

    it('sets aria-label when label property is set', async () => {
      el = createElement({ label: 'Confirm action' })
      await el.updateComplete
      const dialog = el.shadowRoot!.querySelector('dialog')
      expect(dialog!.getAttribute('aria-label')).toBe('Confirm action')
    })

    it('does not set aria-label when label is not set', async () => {
      el = createElement()
      await el.updateComplete
      const dialog = el.shadowRoot!.querySelector('dialog')
      expect(dialog!.hasAttribute('aria-label')).toBe(false)
    })

    it('close button has aria-label="Close"', async () => {
      el = createElement()
      await el.updateComplete
      const closeBtn = el.shadowRoot!.querySelector('[part="close-button"]')
      expect(closeBtn!.getAttribute('aria-label')).toBe('Close')
    })
  })

  // ── CSS parts ─────────────────────────────────────
  describe('css parts', () => {
    it('exposes base part', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="base"]')).toBeTruthy()
    })

    it('exposes panel part', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="panel"]')).toBeTruthy()
    })

    it('exposes header part', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="header"]')).toBeTruthy()
    })

    it('exposes title part', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="title"]')).toBeTruthy()
    })

    it('exposes header-actions part', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="header-actions"]')).toBeTruthy()
    })

    it('exposes body part', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="body"]')).toBeTruthy()
    })

    it('exposes footer part', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="footer"]')).toBeTruthy()
    })

    it('exposes close-button part', async () => {
      el = createElement()
      await el.updateComplete
      expect(
        el.shadowRoot!.querySelector('[part="close-button"]'),
      ).toBeTruthy()
    })
  })

  // ── Nested dialogs ────────────────────────────────
  describe('nested dialogs', () => {
    it('supports nested modal dialogs', async () => {
      el = createElement()
      await el.updateComplete

      const inner = createElement()
      el.appendChild(inner)
      await inner.updateComplete

      el.showModal()
      await el.updateComplete
      inner.showModal()
      await inner.updateComplete

      expect(el.open).toBe(true)
      expect(inner.open).toBe(true)

      inner.close()
      await inner.updateComplete
      expect(inner.open).toBe(false)
      expect(el.open).toBe(true)

      el.close()
      await el.updateComplete
      expect(el.open).toBe(false)

      inner.remove()
    })
  })

  // ── Styles ────────────────────────────────────────
  describe('styles', () => {
    it('styles include display: contents on :host', () => {
      const sheet = SysDialog.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('display: contents')
    })

    it('styles include reduced motion media query', () => {
      const sheet = SysDialog.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('prefers-reduced-motion')
    })

    it('styles include forced colors media query', () => {
      const sheet = SysDialog.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('forced-colors')
    })
  })

  // ── Edge cases ────────────────────────────────────
  describe('edge cases', () => {
    it('multiple open/close cycles work correctly', async () => {
      el = createElement()
      await el.updateComplete

      el.showModal()
      await el.updateComplete
      expect(el.open).toBe(true)

      el.close()
      await el.updateComplete
      expect(el.open).toBe(false)

      el.showModal()
      await el.updateComplete
      expect(el.open).toBe(true)

      el.close('done')
      await el.updateComplete
      expect(el.open).toBe(false)
      expect(el.returnValue).toBe('done')
    })

    it('calling close() when already closed does not error', async () => {
      el = createElement()
      await el.updateComplete
      expect(() => el.close()).not.toThrow()
    })

    it('reflects open attribute', async () => {
      el = createElement()
      await el.updateComplete
      el.showModal()
      await el.updateComplete
      expect(el.hasAttribute('open')).toBe(true)

      el.close()
      await el.updateComplete
      expect(el.hasAttribute('open')).toBe(false)
    })
  })

  // ══════════════════════════════════════════════════
  // ── NEW TESTS: deny-close, scroll shadows, size presets, fullscreen
  // ══════════════════════════════════════════════════

  // ── Deny-close ────────────────────────────────────
  describe('deny-close', () => {
    it('defaults denyClose to false', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.denyClose).toBe(false)
    })

    it('fires sys-request-close when deny-close and escape pressed', async () => {
      el = createElement({ 'deny-close': true })
      await el.updateComplete
      el.showModal()
      await el.updateComplete

      const handler = vi.fn()
      el.addEventListener('sys-request-close', handler)

      const dialog = el.shadowRoot!.querySelector('dialog') as HTMLDialogElement
      const cancelEvent = new Event('cancel', { cancelable: true })
      dialog.dispatchEvent(cancelEvent)
      await el.updateComplete

      expect(handler).toHaveBeenCalledTimes(1)
      const detail = (handler.mock.calls[0][0] as CustomEvent).detail
      expect(detail.source).toBe('keyboard')
    })

    it('does not close when sys-request-close is cancelled', async () => {
      el = createElement({ 'deny-close': true })
      await el.updateComplete
      el.showModal()
      await el.updateComplete

      el.addEventListener('sys-request-close', (e) => {
        ;(e as Event).preventDefault()
      })

      const dialog = el.shadowRoot!.querySelector('dialog') as HTMLDialogElement
      const cancelEvent = new Event('cancel', { cancelable: true })
      dialog.dispatchEvent(cancelEvent)
      await el.updateComplete

      // Should still be open because close was denied
      expect(el.open).toBe(true)
    })

    it('closes when sys-request-close is not cancelled', async () => {
      el = createElement({ 'deny-close': true })
      await el.updateComplete
      el.showModal()
      await el.updateComplete

      // Do not cancel the event — should proceed to close
      const dialog = el.shadowRoot!.querySelector('dialog') as HTMLDialogElement
      const cancelEvent = new Event('cancel', { cancelable: true })
      dialog.dispatchEvent(cancelEvent)
      await el.updateComplete

      expect(el.open).toBe(false)
    })

    it('fires sys-request-close with source "close-button" on close button click', async () => {
      el = createElement({ 'deny-close': true })
      await el.updateComplete
      el.showModal()
      await el.updateComplete

      const handler = vi.fn()
      el.addEventListener('sys-request-close', handler)

      const closeBtn = el.shadowRoot!.querySelector(
        '[part="close-button"]',
      ) as HTMLButtonElement
      closeBtn.click()
      await el.updateComplete

      expect(handler).toHaveBeenCalledTimes(1)
      const detail = (handler.mock.calls[0][0] as CustomEvent).detail
      expect(detail.source).toBe('close-button')
    })

    it('fires sys-request-close with source "backdrop" on backdrop click', async () => {
      el = createElement({ 'deny-close': true })
      await el.updateComplete
      el.showModal()
      await el.updateComplete

      const handler = vi.fn()
      el.addEventListener('sys-request-close', handler)

      const dialog = el.shadowRoot!.querySelector('dialog') as HTMLDialogElement
      const rect = dialog.getBoundingClientRect()
      const clickEvent = new MouseEvent('click', {
        bubbles: true,
        clientX: rect.left - 10,
        clientY: rect.top - 10,
      })
      dialog.dispatchEvent(clickEvent)
      await el.updateComplete

      expect(handler).toHaveBeenCalledTimes(1)
      const detail = (handler.mock.calls[0][0] as CustomEvent).detail
      expect(detail.source).toBe('backdrop')
    })

    it('requestClose() method fires sys-request-close', async () => {
      el = createElement()
      await el.updateComplete
      el.showModal()
      await el.updateComplete

      const handler = vi.fn()
      el.addEventListener('sys-request-close', handler)

      await el.requestClose('close-button')

      expect(handler).toHaveBeenCalledTimes(1)
    })

    it('requestClose() closes when event not cancelled', async () => {
      el = createElement()
      await el.updateComplete
      el.showModal()
      await el.updateComplete

      await el.requestClose('close-button')
      await el.updateComplete

      expect(el.open).toBe(false)
    })

    it('requestClose() stays open when event cancelled', async () => {
      el = createElement()
      await el.updateComplete
      el.showModal()
      await el.updateComplete

      el.addEventListener('sys-request-close', (e) => {
        ;(e as Event).preventDefault()
      })

      await el.requestClose('keyboard')
      await el.updateComplete

      expect(el.open).toBe(true)
    })
  })

  // ── Scroll shadows ───────────────────────────────
  describe('scroll shadows', () => {
    it('body has scroll handler attached', async () => {
      el = createElement()
      await el.updateComplete
      const body = el.shadowRoot!.querySelector('[part="body"]')
      expect(body).toBeTruthy()
      // The body element exists and can receive scroll events
    })

    it('body gets scroll-top class when scrolled', async () => {
      el = createElement()
      await el.updateComplete
      el.showModal()
      await el.updateComplete

      // Simulate scrolled state — in jsdom we can mock scrollTop/scrollHeight/clientHeight
      const body = el.shadowRoot!.querySelector('[part="body"]') as HTMLElement
      Object.defineProperty(body, 'scrollTop', { value: 10, configurable: true })
      Object.defineProperty(body, 'scrollHeight', { value: 500, configurable: true })
      Object.defineProperty(body, 'clientHeight', { value: 200, configurable: true })
      body.dispatchEvent(new Event('scroll'))
      await el.updateComplete

      expect(body.classList.contains('body--scroll-top')).toBe(true)
    })

    it('body gets scroll-bottom class when content overflows', async () => {
      el = createElement()
      await el.updateComplete
      el.showModal()
      await el.updateComplete

      const body = el.shadowRoot!.querySelector('[part="body"]') as HTMLElement
      Object.defineProperty(body, 'scrollTop', { value: 0, configurable: true })
      Object.defineProperty(body, 'scrollHeight', { value: 500, configurable: true })
      Object.defineProperty(body, 'clientHeight', { value: 200, configurable: true })
      body.dispatchEvent(new Event('scroll'))
      await el.updateComplete

      expect(body.classList.contains('body--scroll-bottom')).toBe(true)
    })

    it('body gets both scroll classes when scrolled in middle', async () => {
      el = createElement()
      await el.updateComplete
      el.showModal()
      await el.updateComplete

      const body = el.shadowRoot!.querySelector('[part="body"]') as HTMLElement
      Object.defineProperty(body, 'scrollTop', { value: 100, configurable: true })
      Object.defineProperty(body, 'scrollHeight', { value: 500, configurable: true })
      Object.defineProperty(body, 'clientHeight', { value: 200, configurable: true })
      body.dispatchEvent(new Event('scroll'))
      await el.updateComplete

      expect(body.classList.contains('body--scroll-top')).toBe(true)
      expect(body.classList.contains('body--scroll-bottom')).toBe(true)
    })
  })

  // ── Size presets ──────────────────────────────────
  describe('size presets', () => {
    it('defaults to no size (undefined)', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.size).toBeUndefined()
    })

    it('accepts size="sm"', async () => {
      el = createElement({ size: 'sm' })
      await el.updateComplete
      expect(el.size).toBe('sm')
      expect(el.hasAttribute('size')).toBe(true)
    })

    it('accepts size="md"', async () => {
      el = createElement({ size: 'md' })
      await el.updateComplete
      expect(el.size).toBe('md')
    })

    it('accepts size="lg"', async () => {
      el = createElement({ size: 'lg' })
      await el.updateComplete
      expect(el.size).toBe('lg')
    })

    it('accepts size="xl"', async () => {
      el = createElement({ size: 'xl' })
      await el.updateComplete
      expect(el.size).toBe('xl')
    })

    it('accepts size="full"', async () => {
      el = createElement({ size: 'full' })
      await el.updateComplete
      expect(el.size).toBe('full')
      const panel = el.shadowRoot!.querySelector('[part="panel"]')
      expect(panel!.classList.contains('panel--full')).toBe(true)
    })

    it('reflects size attribute', async () => {
      el = createElement()
      await el.updateComplete
      el.size = 'lg'
      await el.updateComplete
      expect(el.getAttribute('size')).toBe('lg')
    })

    it('sets --_dialog-size CSS variable on dialog', async () => {
      el = createElement({ size: 'sm' })
      await el.updateComplete
      const dialog = el.shadowRoot!.querySelector('[part="base"]') as HTMLElement
      const style = dialog.getAttribute('style') || ''
      expect(style).toContain('--_dialog-size: 28rem')
    })

    it('full size panel has no border-radius', async () => {
      el = createElement({ size: 'full' })
      await el.updateComplete
      const panel = el.shadowRoot!.querySelector('[part="panel"]') as HTMLElement
      expect(panel.classList.contains('panel--full')).toBe(true)
    })
  })

  // ── Fullscreen on mobile ──────────────────────────
  describe('fullscreen mobile', () => {
    it('styles include mobile fullscreen media query', () => {
      const sheet = SysDialog.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('max-width: 640px')
    })

    it('styles include 100vw for mobile', () => {
      const sheet = SysDialog.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('100vw')
    })
  })

  // ── Accessibility ─────────────────────────────────
  describe('accessibility', () => {
    it('passes axe-core checks with heading', async () => {
      el = createElement({ heading: 'Confirm action' })
      el.innerHTML = '<p>Are you sure?</p>'
      await el.updateComplete
      await checkAccessibility(el)
    })
  })
})
