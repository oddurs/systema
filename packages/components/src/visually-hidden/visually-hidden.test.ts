import { describe, it, expect, afterEach } from 'vitest'
import { html, render } from 'lit'
import { checkAccessibility } from '../test-utils/axe-helper.js'
import './visually-hidden.js'
import type { SysVisuallyHidden } from './visually-hidden.js'

describe('sys-visually-hidden', () => {
  let el: SysVisuallyHidden

  function createElement(
    template = html`<sys-visually-hidden>Hidden text</sys-visually-hidden>`,
  ): SysVisuallyHidden {
    const container = document.createElement('div')
    document.body.appendChild(container)
    render(template, container)
    el = container.querySelector('sys-visually-hidden') as SysVisuallyHidden
    return el
  }

  afterEach(() => {
    el?.closest('div')?.remove()
  })

  it('renders slot content in shadow DOM', async () => {
    createElement()
    await el.updateComplete
    const slot = el.shadowRoot!.querySelector('slot')
    expect(slot).toBeTruthy()
  })

  it('has a base part wrapping the slot', async () => {
    createElement()
    await el.updateComplete
    const container = el.shadowRoot!.querySelector('[part="base"]')
    expect(container).toBeTruthy()
    expect(container!.tagName.toLowerCase()).toBe('span')
  })

  it('container has visually-hidden CSS properties in stylesheet', async () => {
    createElement()
    await el.updateComplete
    // jsdom doesn't compute Shadow DOM styles, so inspect the static styles
    const { SysVisuallyHidden } = await import('./visually-hidden.js')
    const styles = SysVisuallyHidden.styles
    const cssText = Array.isArray(styles)
      ? styles.map((s) => s.cssText).join(' ')
      : styles.cssText
    expect(cssText).toContain('position: absolute')
    expect(cssText).toContain('width: 1px')
    expect(cssText).toContain('height: 1px')
    expect(cssText).toContain('overflow: hidden')
    expect(cssText).toContain('white-space: nowrap')
    expect(cssText).toContain('clip:')
  })

  it('content is present in DOM (not display: none or visibility: hidden)', async () => {
    createElement()
    await el.updateComplete
    const hostStyles = getComputedStyle(el)
    expect(hostStyles.display).not.toBe('none')
    const container = el.shadowRoot!.querySelector(
      '[part="base"]',
    ) as HTMLElement
    const containerStyles = getComputedStyle(container)
    expect(containerStyles.display).not.toBe('none')
    expect(containerStyles.visibility).not.toBe('hidden')
  })

  it('focusable defaults to false', async () => {
    createElement()
    await el.updateComplete
    expect(el.focusable).toBe(false)
    expect(el.hasAttribute('focusable')).toBe(false)
  })

  it('focusable attribute reflects to property', async () => {
    createElement(
      html`<sys-visually-hidden focusable>Skip link</sys-visually-hidden>`,
    )
    await el.updateComplete
    expect(el.focusable).toBe(true)
    expect(el.hasAttribute('focusable')).toBe(true)
  })

  it('focusable property reflects to attribute', async () => {
    createElement()
    await el.updateComplete
    el.focusable = true
    await el.updateComplete
    expect(el.hasAttribute('focusable')).toBe(true)
  })

  it('does not set aria-hidden on host or base', async () => {
    createElement()
    await el.updateComplete
    expect(el.getAttribute('aria-hidden')).toBeNull()
    const container = el.shadowRoot!.querySelector('[part="base"]')
    expect(container!.getAttribute('aria-hidden')).toBeNull()
  })

  it('does not set role="presentation" on host or base', async () => {
    createElement()
    await el.updateComplete
    expect(el.getAttribute('role')).toBeNull()
    const container = el.shadowRoot!.querySelector('[part="base"]')
    expect(container!.getAttribute('role')).toBeNull()
  })

  it('slot content is accessible (present in the a11y tree)', async () => {
    createElement(
      html`<sys-visually-hidden
        ><a href="#main">Skip to content</a></sys-visually-hidden
      >`,
    )
    await el.updateComplete
    // The slotted content should be in the light DOM and thus in the a11y tree
    const link = el.querySelector('a')
    expect(link).toBeTruthy()
    expect(link!.textContent).toBe('Skip to content')
    // Verify it's not hidden from a11y
    expect(el.getAttribute('aria-hidden')).toBeNull()
    expect(el.hidden).toBe(false)
  })

  it('custom CSS properties can be overridden', async () => {
    createElement(
      html`<sys-visually-hidden
        focusable
        style="--sys-visually-hidden-focus-z-index: 42"
        ><button>Skip</button></sys-visually-hidden
      >`,
    )
    await el.updateComplete
    // Verify the custom property is set on the element
    const value = el.style.getPropertyValue(
      '--sys-visually-hidden-focus-z-index',
    )
    expect(value).toBe('42')
  })

  it('extends SysBaseElement', async () => {
    const { SysBaseElement } = await import('@systema/core')
    createElement()
    await el.updateComplete
    expect(el).toBeInstanceOf(SysBaseElement)
  })

  it('is defined as a custom element', () => {
    const ctor = customElements.get('sys-visually-hidden')
    expect(ctor).toBeTruthy()
  })

  // ── Accessibility ─────────────────────────────────
  describe('accessibility', () => {
    it('passes axe-core checks', async () => {
      const el = document.createElement('sys-visually-hidden')
      el.textContent = 'Hidden text for screen readers'
      document.body.appendChild(el)
      await (el as any).updateComplete
      await checkAccessibility(el)
      el.remove()
    })
  })
})
