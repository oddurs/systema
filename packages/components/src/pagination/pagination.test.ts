import { describe, it, expect, afterEach, vi } from 'vitest'
import { checkAccessibility } from '../test-utils/axe-helper.js'
import { SysPagination } from './pagination.js'

function createElement(
  attrs: Record<string, string | boolean> = {},
): SysPagination {
  const el = document.createElement('sys-pagination') as SysPagination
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

function getPageButtons(el: SysPagination): HTMLButtonElement[] {
  return Array.from(
    el.shadowRoot!.querySelectorAll<HTMLButtonElement>('[part="page-button"]'),
  )
}

function getPrevButton(el: SysPagination): HTMLButtonElement {
  return el.shadowRoot!.querySelector('[part="prev-button"]') as HTMLButtonElement
}

function getNextButton(el: SysPagination): HTMLButtonElement {
  return el.shadowRoot!.querySelector('[part="next-button"]') as HTMLButtonElement
}

function getFirstButton(el: SysPagination): HTMLButtonElement | null {
  return el.shadowRoot!.querySelector('[part="first-button"]')
}

function getLastButton(el: SysPagination): HTMLButtonElement | null {
  return el.shadowRoot!.querySelector('[part="last-button"]')
}

function getEllipses(el: SysPagination): HTMLElement[] {
  return Array.from(
    el.shadowRoot!.querySelectorAll<HTMLElement>('[part="ellipsis"]'),
  )
}

function getPageInfo(el: SysPagination): HTMLElement | null {
  return el.shadowRoot!.querySelector('[part="page-info"]')
}

describe('sys-pagination', () => {
  let el: SysPagination

  afterEach(() => {
    if (el) cleanup(el)
  })

  // -- Rendering ------------------------------------------
  describe('rendering', () => {
    it('renders with default properties', async () => {
      el = createElement()
      await el.updateComplete
      const nav = el.shadowRoot!.querySelector('[part="base"]')
      expect(nav).toBeTruthy()
    })

    it('renders nav with aria-label="Pagination"', async () => {
      el = createElement()
      await el.updateComplete
      const nav = el.shadowRoot!.querySelector('nav')
      expect(nav!.getAttribute('aria-label')).toBe('Pagination')
    })

    it('renders prev and next buttons', async () => {
      el = createElement({ 'total-pages': '5', 'current-page': '3' })
      await el.updateComplete
      expect(getPrevButton(el)).toBeTruthy()
      expect(getNextButton(el)).toBeTruthy()
    })

    it('renders page buttons for a small number of pages', async () => {
      el = createElement({ 'total-pages': '3', 'current-page': '1' })
      await el.updateComplete
      const buttons = getPageButtons(el)
      expect(buttons.length).toBe(3)
      expect(buttons[0].textContent!.trim()).toBe('1')
      expect(buttons[1].textContent!.trim()).toBe('2')
      expect(buttons[2].textContent!.trim()).toBe('3')
    })
  })

  // -- Page range algorithm --------------------------------
  describe('page range', () => {
    it('shows all pages when totalPages <= 2*siblings + 3', async () => {
      el = createElement({ 'total-pages': '5', 'current-page': '3', siblings: '1' })
      await el.updateComplete
      const buttons = getPageButtons(el)
      expect(buttons.length).toBe(5)
      expect(getEllipses(el).length).toBe(0)
    })

    it('shows ellipsis after first page when current is far from start', async () => {
      el = createElement({ 'total-pages': '10', 'current-page': '8', siblings: '1' })
      await el.updateComplete
      const ellipses = getEllipses(el)
      expect(ellipses.length).toBe(1)
      // Pages should be: 1 ... 7 8 9 10
      const buttons = getPageButtons(el)
      expect(buttons[0].textContent!.trim()).toBe('1')
      expect(buttons[1].textContent!.trim()).toBe('7')
    })

    it('shows ellipsis before last page when current is far from end', async () => {
      el = createElement({ 'total-pages': '10', 'current-page': '3', siblings: '1' })
      await el.updateComplete
      const ellipses = getEllipses(el)
      expect(ellipses.length).toBe(1)
      // Pages should be: 1 2 3 4 ... 10
      const buttons = getPageButtons(el)
      const last = buttons[buttons.length - 1]
      expect(last.textContent!.trim()).toBe('10')
    })

    it('shows two ellipses when current is in the middle', async () => {
      el = createElement({ 'total-pages': '20', 'current-page': '10', siblings: '1' })
      await el.updateComplete
      const ellipses = getEllipses(el)
      expect(ellipses.length).toBe(2)
      // Pages should be: 1 ... 9 10 11 ... 20
      const buttons = getPageButtons(el)
      expect(buttons[0].textContent!.trim()).toBe('1')
      expect(buttons[1].textContent!.trim()).toBe('9')
      expect(buttons[2].textContent!.trim()).toBe('10')
      expect(buttons[3].textContent!.trim()).toBe('11')
      expect(buttons[4].textContent!.trim()).toBe('20')
    })

    it('renders correctly with custom siblings=2', async () => {
      el = createElement({ 'total-pages': '20', 'current-page': '10', siblings: '2' })
      await el.updateComplete
      const buttons = getPageButtons(el)
      // Pages: 1 ... 8 9 10 11 12 ... 20
      expect(buttons.length).toBe(7)
      expect(buttons[1].textContent!.trim()).toBe('8')
      expect(buttons[5].textContent!.trim()).toBe('12')
    })

    it('renders correctly with siblings=0', async () => {
      el = createElement({ 'total-pages': '10', 'current-page': '5', siblings: '0' })
      await el.updateComplete
      const buttons = getPageButtons(el)
      // Pages: 1 ... 5 ... 10
      expect(buttons.length).toBe(3)
      expect(buttons[0].textContent!.trim()).toBe('1')
      expect(buttons[1].textContent!.trim()).toBe('5')
      expect(buttons[2].textContent!.trim()).toBe('10')
    })
  })

  // -- Active page ----------------------------------------
  describe('active page', () => {
    it('sets aria-current="page" on active button', async () => {
      el = createElement({ 'total-pages': '5', 'current-page': '3' })
      await el.updateComplete
      const buttons = getPageButtons(el)
      const active = buttons.find((b) => b.getAttribute('aria-current') === 'page')
      expect(active).toBeTruthy()
      expect(active!.textContent!.trim()).toBe('3')
    })

    it('only one page has aria-current', async () => {
      el = createElement({ 'total-pages': '5', 'current-page': '2' })
      await el.updateComplete
      const buttons = getPageButtons(el)
      const currentButtons = buttons.filter(
        (b) => b.getAttribute('aria-current') === 'page',
      )
      expect(currentButtons.length).toBe(1)
    })
  })

  // -- Navigation buttons ---------------------------------
  describe('navigation buttons', () => {
    it('disables prev button on first page', async () => {
      el = createElement({ 'total-pages': '5', 'current-page': '1' })
      await el.updateComplete
      expect(getPrevButton(el).disabled).toBe(true)
    })

    it('enables prev button when not on first page', async () => {
      el = createElement({ 'total-pages': '5', 'current-page': '3' })
      await el.updateComplete
      expect(getPrevButton(el).disabled).toBe(false)
    })

    it('disables next button on last page', async () => {
      el = createElement({ 'total-pages': '5', 'current-page': '5' })
      await el.updateComplete
      expect(getNextButton(el).disabled).toBe(true)
    })

    it('enables next button when not on last page', async () => {
      el = createElement({ 'total-pages': '5', 'current-page': '3' })
      await el.updateComplete
      expect(getNextButton(el).disabled).toBe(false)
    })
  })

  // -- First/Last buttons ---------------------------------
  describe('first/last buttons', () => {
    it('does not render first/last buttons by default', async () => {
      el = createElement({ 'total-pages': '5', 'current-page': '3' })
      await el.updateComplete
      expect(getFirstButton(el)).toBeNull()
      expect(getLastButton(el)).toBeNull()
    })

    it('renders first/last buttons when showFirstLast is true', async () => {
      el = createElement({
        'total-pages': '5',
        'current-page': '3',
        'show-first-last': true,
      })
      await el.updateComplete
      expect(getFirstButton(el)).toBeTruthy()
      expect(getLastButton(el)).toBeTruthy()
    })

    it('disables first button on first page', async () => {
      el = createElement({
        'total-pages': '5',
        'current-page': '1',
        'show-first-last': true,
      })
      await el.updateComplete
      expect(getFirstButton(el)!.disabled).toBe(true)
    })

    it('disables last button on last page', async () => {
      el = createElement({
        'total-pages': '5',
        'current-page': '5',
        'show-first-last': true,
      })
      await el.updateComplete
      expect(getLastButton(el)!.disabled).toBe(true)
    })
  })

  // -- Compact mode ---------------------------------------
  describe('compact mode', () => {
    it('does not render page buttons in compact mode', async () => {
      el = createElement({ 'total-pages': '10', 'current-page': '5', compact: true })
      await el.updateComplete
      const buttons = getPageButtons(el)
      expect(buttons.length).toBe(0)
    })

    it('does not render ellipsis in compact mode', async () => {
      el = createElement({ 'total-pages': '10', 'current-page': '5', compact: true })
      await el.updateComplete
      expect(getEllipses(el).length).toBe(0)
    })

    it('still renders prev/next buttons in compact mode', async () => {
      el = createElement({ 'total-pages': '10', 'current-page': '5', compact: true })
      await el.updateComplete
      expect(getPrevButton(el)).toBeTruthy()
      expect(getNextButton(el)).toBeTruthy()
    })

    it('renders "Page X of Y" text in compact mode', async () => {
      el = createElement({ 'total-pages': '10', 'current-page': '5', compact: true })
      await el.updateComplete
      const info = getPageInfo(el)
      expect(info).not.toBeNull()
      expect(info!.textContent).toContain('Page 5 of 10')
    })

    it('page info has aria-live="polite" for screen readers', async () => {
      el = createElement({ 'total-pages': '10', 'current-page': '5', compact: true })
      await el.updateComplete
      const info = getPageInfo(el)
      expect(info!.getAttribute('aria-live')).toBe('polite')
    })

    it('does not render page info in normal mode', async () => {
      el = createElement({ 'total-pages': '10', 'current-page': '5' })
      await el.updateComplete
      expect(getPageInfo(el)).toBeNull()
    })

    it('compact mode updates text when current page changes', async () => {
      el = createElement({ 'total-pages': '10', 'current-page': '3', compact: true })
      await el.updateComplete
      let info = getPageInfo(el)
      expect(info!.textContent).toContain('Page 3 of 10')

      el.setAttribute('current-page', '7')
      await el.updateComplete
      info = getPageInfo(el)
      expect(info!.textContent).toContain('Page 7 of 10')
    })
  })

  // -- Events ---------------------------------------------
  describe('events', () => {
    it('emits sys-change with page detail on page click', async () => {
      el = createElement({ 'total-pages': '5', 'current-page': '3' })
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-change', handler)
      const buttons = getPageButtons(el)
      const page4 = buttons.find((b) => b.textContent!.trim() === '4')
      page4!.click()
      expect(handler).toHaveBeenCalledOnce()
      expect(handler.mock.calls[0][0].detail).toEqual({ page: 4 })
    })

    it('emits sys-change on prev click', async () => {
      el = createElement({ 'total-pages': '5', 'current-page': '3' })
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-change', handler)
      getPrevButton(el).click()
      expect(handler).toHaveBeenCalledOnce()
      expect(handler.mock.calls[0][0].detail).toEqual({ page: 2 })
    })

    it('emits sys-change on next click', async () => {
      el = createElement({ 'total-pages': '5', 'current-page': '3' })
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-change', handler)
      getNextButton(el).click()
      expect(handler).toHaveBeenCalledOnce()
      expect(handler.mock.calls[0][0].detail).toEqual({ page: 4 })
    })

    it('does not emit sys-change on active page click', async () => {
      el = createElement({ 'total-pages': '5', 'current-page': '3' })
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-change', handler)
      const buttons = getPageButtons(el)
      const page3 = buttons.find((b) => b.textContent!.trim() === '3')
      page3!.click()
      expect(handler).not.toHaveBeenCalled()
    })

    it('does not emit sys-change when prev is disabled', async () => {
      el = createElement({ 'total-pages': '5', 'current-page': '1' })
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-change', handler)
      getPrevButton(el).click()
      expect(handler).not.toHaveBeenCalled()
    })

    it('does not emit sys-change when next is disabled', async () => {
      el = createElement({ 'total-pages': '5', 'current-page': '5' })
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-change', handler)
      getNextButton(el).click()
      expect(handler).not.toHaveBeenCalled()
    })

    it('emits sys-change on first button click', async () => {
      el = createElement({
        'total-pages': '10',
        'current-page': '5',
        'show-first-last': true,
      })
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-change', handler)
      getFirstButton(el)!.click()
      expect(handler).toHaveBeenCalledOnce()
      expect(handler.mock.calls[0][0].detail).toEqual({ page: 1 })
    })

    it('emits sys-change on last button click', async () => {
      el = createElement({
        'total-pages': '10',
        'current-page': '5',
        'show-first-last': true,
      })
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-change', handler)
      getLastButton(el)!.click()
      expect(handler).toHaveBeenCalledOnce()
      expect(handler.mock.calls[0][0].detail).toEqual({ page: 10 })
    })
  })

  // -- Accessibility --------------------------------------
  describe('accessibility', () => {
    it('has nav element with aria-label', async () => {
      el = createElement({ 'total-pages': '5' })
      await el.updateComplete
      const nav = el.shadowRoot!.querySelector('nav[aria-label="Pagination"]')
      expect(nav).toBeTruthy()
    })

    it('prev button has aria-label', async () => {
      el = createElement({ 'total-pages': '5' })
      await el.updateComplete
      expect(getPrevButton(el).getAttribute('aria-label')).toBe('Previous page')
    })

    it('next button has aria-label', async () => {
      el = createElement({ 'total-pages': '5' })
      await el.updateComplete
      expect(getNextButton(el).getAttribute('aria-label')).toBe('Next page')
    })

    it('page buttons have aria-label', async () => {
      el = createElement({ 'total-pages': '3', 'current-page': '1' })
      await el.updateComplete
      const buttons = getPageButtons(el)
      expect(buttons[0].getAttribute('aria-label')).toBe('Page 1')
      expect(buttons[1].getAttribute('aria-label')).toBe('Page 2')
      expect(buttons[2].getAttribute('aria-label')).toBe('Page 3')
    })

    it('ellipsis has aria-hidden', async () => {
      el = createElement({ 'total-pages': '20', 'current-page': '10', siblings: '1' })
      await el.updateComplete
      const ellipses = getEllipses(el)
      for (const dot of ellipses) {
        expect(dot.getAttribute('aria-hidden')).toBe('true')
      }
    })
  })

  // -- Parts ----------------------------------------------
  describe('parts', () => {
    it('has part="nav"', async () => {
      el = createElement({ 'total-pages': '5' })
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="base"]')).toBeTruthy()
    })

    it('has part="page-button"', async () => {
      el = createElement({ 'total-pages': '5', 'current-page': '3' })
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="page-button"]')).toBeTruthy()
    })

    it('has part="prev-button"', async () => {
      el = createElement({ 'total-pages': '5' })
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="prev-button"]')).toBeTruthy()
    })

    it('has part="next-button"', async () => {
      el = createElement({ 'total-pages': '5' })
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="next-button"]')).toBeTruthy()
    })

    it('has part="ellipsis"', async () => {
      el = createElement({ 'total-pages': '20', 'current-page': '10', siblings: '1' })
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="ellipsis"]')).toBeTruthy()
    })

    it('has part="first-button" when showFirstLast', async () => {
      el = createElement({
        'total-pages': '5',
        'current-page': '3',
        'show-first-last': true,
      })
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="first-button"]')).toBeTruthy()
    })

    it('has part="last-button" when showFirstLast', async () => {
      el = createElement({
        'total-pages': '5',
        'current-page': '3',
        'show-first-last': true,
      })
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="last-button"]')).toBeTruthy()
    })

    it('has part="page-info" in compact mode', async () => {
      el = createElement({ 'total-pages': '10', 'current-page': '5', compact: true })
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="page-info"]')).toBeTruthy()
    })
  })

  // -- Boundary / edge cases ------------------------------
  describe('boundary cases', () => {
    it('handles totalPages=1 (single page)', async () => {
      el = createElement({ 'total-pages': '1', 'current-page': '1' })
      await el.updateComplete
      const buttons = getPageButtons(el)
      expect(buttons.length).toBe(1)
      expect(getPrevButton(el).disabled).toBe(true)
      expect(getNextButton(el).disabled).toBe(true)
    })

    it('handles currentPage on first page', async () => {
      el = createElement({ 'total-pages': '10', 'current-page': '1' })
      await el.updateComplete
      const buttons = getPageButtons(el)
      expect(buttons[0].getAttribute('aria-current')).toBe('page')
      expect(getPrevButton(el).disabled).toBe(true)
    })

    it('handles currentPage on last page', async () => {
      el = createElement({ 'total-pages': '10', 'current-page': '10' })
      await el.updateComplete
      const buttons = getPageButtons(el)
      const last = buttons[buttons.length - 1]
      expect(last.getAttribute('aria-current')).toBe('page')
      expect(getNextButton(el).disabled).toBe(true)
    })

    it('clamps currentPage above totalPages', async () => {
      el = createElement({ 'total-pages': '5', 'current-page': '99' })
      await el.updateComplete
      const buttons = getPageButtons(el)
      const active = buttons.find((b) => b.getAttribute('aria-current') === 'page')
      expect(active!.textContent!.trim()).toBe('5')
    })

    it('clamps currentPage below 1', async () => {
      el = createElement({ 'total-pages': '5', 'current-page': '0' })
      await el.updateComplete
      const buttons = getPageButtons(el)
      const active = buttons.find((b) => b.getAttribute('aria-current') === 'page')
      expect(active!.textContent!.trim()).toBe('1')
    })
  })

  // -- CSS ------------------------------------------------
  describe('styles', () => {
    it('styles include display: block on :host', () => {
      const sheet = SysPagination.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('display: block')
    })

    it('styles include transition for button', () => {
      const sheet = SysPagination.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('transition')
    })
  })

  // ── Accessibility ─────────────────────────────────
  describe('accessibility', () => {
    it('passes axe-core checks', async () => {
      el = createElement({ total: '100', 'page-size': '10' })
      await el.updateComplete
      await checkAccessibility(el)
    })
  })
})
