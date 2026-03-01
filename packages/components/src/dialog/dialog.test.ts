import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest'

// jsdom does not implement <dialog> methods. Polyfill them.
if (!HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute('open', '')
    ;(this as unknown as { open: boolean }).open = true
  }
}
if (!HTMLDialogElement.prototype.show) {
  HTMLDialogElement.prototype.show = function () {
    this.setAttribute('open', '')
    ;(this as unknown as { open: boolean }).open = true
  }
}
if (!HTMLDialogElement.prototype.close) {
  HTMLDialogElement.prototype.close = function (returnValue?: string) {
    this.removeAttribute('open')
    ;(this as unknown as { open: boolean }).open = false
    if (returnValue !== undefined) {
      ;(this as unknown as { returnValue: string }).returnValue = returnValue
    }
  }
}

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
      const dialog = el.shadowRoot!.querySelector('[part="dialog"]')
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
    it('exposes dialog part', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="dialog"]')).toBeTruthy()
    })

    it('exposes header part', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="header"]')).toBeTruthy()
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
})
