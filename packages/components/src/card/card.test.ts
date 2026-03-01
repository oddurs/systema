import { describe, it, expect, afterEach } from 'vitest'
import { checkAccessibility } from '../test-utils/axe-helper.js'
import { SysCard } from './card.js'

function createElement(
  attrs: Record<string, string | boolean> = {},
): SysCard {
  const el = document.createElement('sys-card') as SysCard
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

describe('sys-card', () => {
  let el: SysCard

  afterEach(() => {
    if (el) cleanup(el)
  })

  // ── Rendering ─────────────────────────────────────
  describe('rendering', () => {
    it('renders with default properties', async () => {
      el = createElement()
      await el.updateComplete
      const card = el.shadowRoot!.querySelector('[part="base"]')
      expect(card).toBeTruthy()
    })

    it('renders with variant=elevated by default', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.variant).toBe('elevated')
      expect(el.getAttribute('variant')).toBe('elevated')
    })

    it('renders with variant=outlined', async () => {
      el = createElement({ variant: 'outlined' })
      await el.updateComplete
      expect(el.variant).toBe('outlined')
      expect(el.getAttribute('variant')).toBe('outlined')
    })

    it('renders with variant=filled', async () => {
      el = createElement({ variant: 'filled' })
      await el.updateComplete
      expect(el.variant).toBe('filled')
      expect(el.getAttribute('variant')).toBe('filled')
    })
  })

  // ── Slots ─────────────────────────────────────────
  describe('slots', () => {
    it('has a default slot for body content', async () => {
      el = createElement()
      await el.updateComplete
      const slot = el.shadowRoot!.querySelector(
        '[part="body"] slot:not([name])',
      ) as HTMLSlotElement
      expect(slot).toBeTruthy()
    })

    it('has a header slot', async () => {
      el = createElement()
      await el.updateComplete
      const slot = el.shadowRoot!.querySelector(
        'slot[name="header"]',
      ) as HTMLSlotElement
      expect(slot).toBeTruthy()
    })

    it('has a footer slot', async () => {
      el = createElement()
      await el.updateComplete
      const slot = el.shadowRoot!.querySelector(
        'slot[name="footer"]',
      ) as HTMLSlotElement
      expect(slot).toBeTruthy()
    })

    it('has a media slot', async () => {
      el = createElement()
      await el.updateComplete
      const slot = el.shadowRoot!.querySelector(
        'slot[name="media"]',
      ) as HTMLSlotElement
      expect(slot).toBeTruthy()
    })

    it('projects header slot content', async () => {
      const container = document.createElement('div')
      container.innerHTML =
        '<sys-card><span slot="header">Card Title</span></sys-card>'
      document.body.appendChild(container)
      el = container.querySelector('sys-card') as SysCard
      await el.updateComplete
      const headerContent = el.querySelector('[slot="header"]')
      expect(headerContent).toBeTruthy()
      expect(headerContent!.textContent).toBe('Card Title')
      container.remove()
    })

    it('projects default slot content in body', async () => {
      const container = document.createElement('div')
      container.innerHTML = '<sys-card>Card body text</sys-card>'
      document.body.appendChild(container)
      el = container.querySelector('sys-card') as SysCard
      await el.updateComplete
      expect(el.textContent).toContain('Card body text')
      container.remove()
    })

    it('projects footer slot content', async () => {
      const container = document.createElement('div')
      container.innerHTML =
        '<sys-card><span slot="footer">Footer text</span></sys-card>'
      document.body.appendChild(container)
      el = container.querySelector('sys-card') as SysCard
      await el.updateComplete
      const footerContent = el.querySelector('[slot="footer"]')
      expect(footerContent).toBeTruthy()
      expect(footerContent!.textContent).toBe('Footer text')
      container.remove()
    })
  })

  // ── Parts ─────────────────────────────────────────
  describe('parts', () => {
    it('has part="base"', async () => {
      el = createElement()
      await el.updateComplete
      const card = el.shadowRoot!.querySelector('[part="base"]')
      expect(card).toBeTruthy()
    })

    it('has part="header"', async () => {
      el = createElement()
      await el.updateComplete
      const header = el.shadowRoot!.querySelector('[part="header"]')
      expect(header).toBeTruthy()
    })

    it('has part="body"', async () => {
      el = createElement()
      await el.updateComplete
      const body = el.shadowRoot!.querySelector('[part="body"]')
      expect(body).toBeTruthy()
    })

    it('has part="footer"', async () => {
      el = createElement()
      await el.updateComplete
      const footer = el.shadowRoot!.querySelector('[part="footer"]')
      expect(footer).toBeTruthy()
    })

    it('has part="media"', async () => {
      el = createElement()
      await el.updateComplete
      const media = el.shadowRoot!.querySelector('[part="media"]')
      expect(media).toBeTruthy()
    })
  })

  // ── Linked card ───────────────────────────────────
  describe('linked card', () => {
    it('renders anchor overlay when href is set', async () => {
      el = createElement({ href: 'https://example.com' })
      await el.updateComplete
      const link = el.shadowRoot!.querySelector('.card-link') as HTMLAnchorElement
      expect(link).toBeTruthy()
      expect(link.tagName).toBe('A')
      expect(link.href).toContain('example.com')
    })

    it('does not render anchor overlay when href is not set', async () => {
      el = createElement()
      await el.updateComplete
      const link = el.shadowRoot!.querySelector('.card-link')
      expect(link).toBeNull()
    })

    it('sets target on anchor overlay', async () => {
      el = createElement({
        href: 'https://example.com',
        target: '_blank',
      })
      await el.updateComplete
      const link = el.shadowRoot!.querySelector('.card-link') as HTMLAnchorElement
      expect(link.target).toBe('_blank')
    })

    it('sets rel on anchor overlay', async () => {
      el = createElement({
        href: 'https://example.com',
        rel: 'noopener noreferrer',
      })
      await el.updateComplete
      const link = el.shadowRoot!.querySelector('.card-link') as HTMLAnchorElement
      expect(link.rel).toBe('noopener noreferrer')
    })

    it('reflects href attribute', async () => {
      el = createElement()
      await el.updateComplete
      el.href = 'https://example.com'
      await el.updateComplete
      const link = el.shadowRoot!.querySelector('.card-link') as HTMLAnchorElement
      expect(link).toBeTruthy()
    })

    it('removes anchor overlay when href is cleared', async () => {
      el = createElement({ href: 'https://example.com' })
      await el.updateComplete
      el.href = undefined
      await el.updateComplete
      const link = el.shadowRoot!.querySelector('.card-link')
      expect(link).toBeNull()
    })

    it('adds card--interactive class when href is set', async () => {
      el = createElement({ href: 'https://example.com' })
      await el.updateComplete
      const base = el.shadowRoot!.querySelector('[part="base"]')!
      expect(base.classList.contains('card--interactive')).toBe(true)
    })
  })

  // ── Accessibility ─────────────────────────────────
  describe('accessibility', () => {
    it('linked card gets aria-label from header content', async () => {
      const container = document.createElement('div')
      container.innerHTML =
        '<sys-card href="https://example.com"><h2 slot="header">My Article</h2></sys-card>'
      document.body.appendChild(container)
      el = container.querySelector('sys-card') as SysCard
      await el.updateComplete
      const link = el.shadowRoot!.querySelector('.card-link') as HTMLAnchorElement
      expect(link.getAttribute('aria-label')).toBe('My Article')
      container.remove()
    })

    it('linked card without header has no aria-label', async () => {
      el = createElement({ href: 'https://example.com' })
      await el.updateComplete
      const link = el.shadowRoot!.querySelector('.card-link') as HTMLAnchorElement
      expect(link.hasAttribute('aria-label')).toBe(false)
    })

    it('selectable card has role=option', async () => {
      el = createElement({ selectable: true })
      await el.updateComplete
      const base = el.shadowRoot!.querySelector('[part="base"]')!
      expect(base.getAttribute('role')).toBe('option')
    })

    it('selectable card has aria-selected', async () => {
      el = createElement({ selectable: true })
      await el.updateComplete
      const base = el.shadowRoot!.querySelector('[part="base"]')!
      expect(base.getAttribute('aria-selected')).toBe('false')
    })

    it('selected card has aria-selected=true', async () => {
      el = createElement({ selectable: true, selected: true })
      await el.updateComplete
      const base = el.shadowRoot!.querySelector('[part="base"]')!
      expect(base.getAttribute('aria-selected')).toBe('true')
    })
  })

  // ── Attributes ────────────────────────────────────
  describe('attributes', () => {
    it('reflects variant to attribute', async () => {
      el = createElement()
      await el.updateComplete
      el.variant = 'outlined'
      await el.updateComplete
      expect(el.getAttribute('variant')).toBe('outlined')
    })

    it('changes variant dynamically', async () => {
      el = createElement({ variant: 'elevated' })
      await el.updateComplete
      el.variant = 'filled'
      await el.updateComplete
      expect(el.variant).toBe('filled')
      expect(el.getAttribute('variant')).toBe('filled')
    })
  })

  // ── Quiet variant ─────────────────────────────────
  describe('quiet variant', () => {
    it('renders with variant=quiet', async () => {
      el = createElement({ variant: 'quiet' })
      await el.updateComplete
      expect(el.variant).toBe('quiet')
      expect(el.getAttribute('variant')).toBe('quiet')
    })

    it('quiet variant has no visible border or shadow in styles', () => {
      const sheet = SysCard.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain("variant='quiet'")
    })
  })

  // ── Horizontal layout ─────────────────────────────
  describe('horizontal layout', () => {
    it('reflects horizontal attribute', async () => {
      el = createElement({ horizontal: true })
      await el.updateComplete
      expect(el.horizontal).toBe(true)
      expect(el.hasAttribute('horizontal')).toBe(true)
    })

    it('adds card--horizontal class when horizontal is set', async () => {
      el = createElement({ horizontal: true })
      await el.updateComplete
      const base = el.shadowRoot!.querySelector('[part="base"]')!
      expect(base.classList.contains('card--horizontal')).toBe(true)
    })

    it('does not add card--horizontal class by default', async () => {
      el = createElement()
      await el.updateComplete
      const base = el.shadowRoot!.querySelector('[part="base"]')!
      expect(base.classList.contains('card--horizontal')).toBe(false)
    })

    it('can toggle horizontal dynamically', async () => {
      el = createElement()
      await el.updateComplete
      el.horizontal = true
      await el.updateComplete
      const base = el.shadowRoot!.querySelector('[part="base"]')!
      expect(base.classList.contains('card--horizontal')).toBe(true)
    })
  })

  // ── Selection mode ────────────────────────────────
  describe('selection mode', () => {
    it('renders selection indicator when selectable', async () => {
      el = createElement({ selectable: true })
      await el.updateComplete
      const indicator = el.shadowRoot!.querySelector('.selection-indicator')
      expect(indicator).toBeTruthy()
    })

    it('does not render selection indicator by default', async () => {
      el = createElement()
      await el.updateComplete
      const indicator = el.shadowRoot!.querySelector('.selection-indicator')
      expect(indicator).toBeNull()
    })

    it('toggles selected on click', async () => {
      el = createElement({ selectable: true })
      await el.updateComplete
      expect(el.selected).toBe(false)

      const base = el.shadowRoot!.querySelector('[part="base"]')! as HTMLElement
      base.click()
      await el.updateComplete

      expect(el.selected).toBe(true)
      expect(el.hasAttribute('selected')).toBe(true)
    })

    it('emits sys-select event on selection toggle', async () => {
      el = createElement({ selectable: true })
      await el.updateComplete

      let eventDetail: { selected: boolean } | null = null
      el.addEventListener('sys-select', ((e: CustomEvent) => {
        eventDetail = e.detail
      }) as EventListener)

      const base = el.shadowRoot!.querySelector('[part="base"]')! as HTMLElement
      base.click()
      await el.updateComplete

      expect(eventDetail).toEqual({ selected: true })
    })

    it('toggles selected on Enter key', async () => {
      el = createElement({ selectable: true })
      await el.updateComplete
      expect(el.selected).toBe(false)

      const base = el.shadowRoot!.querySelector('[part="base"]')! as HTMLElement
      base.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
      await el.updateComplete

      expect(el.selected).toBe(true)
    })

    it('toggles selected on Space key', async () => {
      el = createElement({ selectable: true })
      await el.updateComplete
      expect(el.selected).toBe(false)

      const base = el.shadowRoot!.querySelector('[part="base"]')! as HTMLElement
      base.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }))
      await el.updateComplete

      expect(el.selected).toBe(true)
    })

    it('reflects selected attribute', async () => {
      el = createElement({ selectable: true })
      await el.updateComplete
      el.selected = true
      await el.updateComplete
      expect(el.hasAttribute('selected')).toBe(true)
    })

    it('adds card--selected class when selected', async () => {
      el = createElement({ selectable: true, selected: true })
      await el.updateComplete
      const base = el.shadowRoot!.querySelector('[part="base"]')!
      expect(base.classList.contains('card--selected')).toBe(true)
    })

    it('selectable card has tabindex for keyboard access', async () => {
      el = createElement({ selectable: true })
      await el.updateComplete
      const base = el.shadowRoot!.querySelector('[part="base"]')!
      expect(base.getAttribute('tabindex')).toBe('0')
    })

    it('renders checkmark SVG when selected', async () => {
      el = createElement({ selectable: true, selected: true })
      await el.updateComplete
      const svg = el.shadowRoot!.querySelector('.selection-indicator svg')
      expect(svg).toBeTruthy()
      const checkPath = el.shadowRoot!.querySelector('.selection-indicator path')
      expect(checkPath).toBeTruthy()
    })

    it('does not render checkmark path when not selected', async () => {
      el = createElement({ selectable: true })
      await el.updateComplete
      const checkPath = el.shadowRoot!.querySelector('.selection-indicator path')
      expect(checkPath).toBeNull()
    })
  })

  // ── Hover elevation ───────────────────────────────
  describe('hover elevation', () => {
    it('styles include hover shadow CSS custom property', () => {
      const sheet = SysCard.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('--sys-card-hover-shadow')
    })

    it('styles include hover translate CSS custom property', () => {
      const sheet = SysCard.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('--sys-card-hover-translate')
    })

    it('styles include 200ms transition duration', () => {
      const sheet = SysCard.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('200ms')
    })

    it('styles include active press transition', () => {
      const sheet = SysCard.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('100ms')
      expect(cssText).toContain(':active')
    })
  })

  // ── Container queries ─────────────────────────────
  describe('container queries', () => {
    it('host uses container-type: inline-size', () => {
      const sheet = SysCard.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('container-type')
      expect(cssText).toContain('inline-size')
    })

    it('styles contain @container queries', () => {
      const sheet = SysCard.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('@container')
    })
  })

  // ── CSS ───────────────────────────────────────────
  describe('css', () => {
    it('styles include display: block on :host', () => {
      const sheet = SysCard.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('display: block')
    })

    it('styles include grid layout on card part', () => {
      const sheet = SysCard.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('display: grid')
    })

    it('styles include subgrid support', () => {
      const sheet = SysCard.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('subgrid')
    })

    it('styles include reduced motion media query', () => {
      const sheet = SysCard.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('prefers-reduced-motion')
    })

    it('styles include forced-colors media query', () => {
      const sheet = SysCard.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('forced-colors')
    })
  })

  // ── Edge cases ────────────────────────────────────
  describe('edge cases', () => {
    it('renders without any slotted content', async () => {
      el = createElement()
      await el.updateComplete
      const card = el.shadowRoot!.querySelector('[part="base"]')
      expect(card).toBeTruthy()
    })

    it('renders with all slots filled', async () => {
      const container = document.createElement('div')
      container.innerHTML = `
        <sys-card>
          <img slot="media" src="data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=" alt="test">
          <h2 slot="header">Title</h2>
          Body content
          <div slot="footer">Footer</div>
        </sys-card>
      `
      document.body.appendChild(container)
      el = container.querySelector('sys-card') as SysCard
      await el.updateComplete
      expect(el.querySelector('[slot="media"]')).toBeTruthy()
      expect(el.querySelector('[slot="header"]')).toBeTruthy()
      expect(el.querySelector('[slot="footer"]')).toBeTruthy()
      container.remove()
    })

    it('can be both selectable and linked', async () => {
      el = createElement({ selectable: true, href: 'https://example.com' })
      await el.updateComplete
      const base = el.shadowRoot!.querySelector('[part="base"]')!
      expect(base.classList.contains('card--interactive')).toBe(true)
      const indicator = el.shadowRoot!.querySelector('.selection-indicator')
      expect(indicator).toBeTruthy()
      const link = el.shadowRoot!.querySelector('.card-link')
      expect(link).toBeTruthy()
    })

    it('can combine horizontal and selectable', async () => {
      el = createElement({ horizontal: true, selectable: true })
      await el.updateComplete
      const base = el.shadowRoot!.querySelector('[part="base"]')!
      expect(base.classList.contains('card--horizontal')).toBe(true)
      expect(base.classList.contains('card--interactive')).toBe(true)
    })
  })

  // ── Accessibility ─────────────────────────────────
  describe('accessibility', () => {
    it('passes axe-core checks', async () => {
      el = createElement()
      el.innerHTML = '<span slot="header">Title</span><p>Body</p>'
      await el.updateComplete
      await checkAccessibility(el)
    })
  })
})
