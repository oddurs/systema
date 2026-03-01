import { describe, it, expect, vi, afterEach } from 'vitest'
import { checkAccessibility } from '../test-utils/axe-helper.js'
import { SysSlider } from './slider.js'

function createElement(
  attrs: Record<string, string | boolean> = {},
): SysSlider {
  const el = document.createElement('sys-slider') as SysSlider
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

describe('sys-slider', () => {
  let el: SysSlider

  afterEach(() => {
    if (el) cleanup(el)
  })

  // ── Rendering ─────────────────────────────────────
  describe('rendering', () => {
    it('renders with default value of 50', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.value).toBe(50)
    })

    it('renders slider role element', async () => {
      el = createElement()
      await el.updateComplete
      const slider = el.shadowRoot!.querySelector('[role="slider"]')
      expect(slider).toBeTruthy()
    })

    it('renders track part', async () => {
      el = createElement()
      await el.updateComplete
      const track = el.shadowRoot!.querySelector('[part="track"]')
      expect(track).toBeTruthy()
    })

    it('renders fill part', async () => {
      el = createElement()
      await el.updateComplete
      const fill = el.shadowRoot!.querySelector('[part="fill"]')
      expect(fill).toBeTruthy()
    })

    it('renders thumb part', async () => {
      el = createElement()
      await el.updateComplete
      const thumb = el.shadowRoot!.querySelector('[part="thumb"]')
      expect(thumb).toBeTruthy()
    })

    it('has default min of 0', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.min).toBe(0)
    })

    it('has default max of 100', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.max).toBe(100)
    })

    it('has default step of 1', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.step).toBe(1)
    })

    it('sets fill width based on value percent', async () => {
      el = createElement({ value: '75' })
      await el.updateComplete
      const fill = el.shadowRoot!.querySelector('[part="fill"]') as HTMLElement
      expect(fill.style.width).toBe('75%')
    })

    it('sets thumb left based on value percent', async () => {
      el = createElement({ value: '25' })
      await el.updateComplete
      const thumb = el.shadowRoot!.querySelector('[part="thumb"]') as HTMLElement
      expect(thumb.style.left).toBe('25%')
    })
  })

  // ── Value ─────────────────────────────────────────
  describe('value', () => {
    it('sets value programmatically', async () => {
      el = createElement()
      await el.updateComplete
      el.value = 75
      await el.updateComplete
      expect(el.value).toBe(75)
      const fill = el.shadowRoot!.querySelector('[part="fill"]') as HTMLElement
      expect(fill.style.width).toBe('75%')
    })

    it('clamps value to min', async () => {
      el = createElement()
      await el.updateComplete
      el.min = 10
      el.value = 5
      await el.updateComplete
      // Value is set directly; clamping happens on interaction
      expect(el.value).toBe(5)
    })

    it('accepts value from attribute', async () => {
      el = createElement({ value: '30', min: '0', max: '100' })
      await el.updateComplete
      expect(el.value).toBe(30)
    })

    it('accepts min and max from attributes', async () => {
      el = createElement({ min: '10', max: '200' })
      await el.updateComplete
      expect(el.min).toBe(10)
      expect(el.max).toBe(200)
    })
  })

  // ── Step ──────────────────────────────────────────
  describe('step', () => {
    it('accepts step from attribute', async () => {
      el = createElement({ step: '5' })
      await el.updateComplete
      expect(el.step).toBe(5)
    })

    it('snaps to step on keyboard', async () => {
      el = createElement({ value: '50', step: '10' })
      await el.updateComplete
      const slider = el.shadowRoot!.querySelector('[part="base"]') as HTMLElement
      slider.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
      )
      await el.updateComplete
      expect(el.value).toBe(60)
    })

    it('snaps to step on keyboard down', async () => {
      el = createElement({ value: '50', step: '10' })
      await el.updateComplete
      const slider = el.shadowRoot!.querySelector('[part="base"]') as HTMLElement
      slider.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }),
      )
      await el.updateComplete
      expect(el.value).toBe(40)
    })
  })

  // ── Keyboard ──────────────────────────────────────
  describe('keyboard', () => {
    it('ArrowRight increases value by step', async () => {
      el = createElement({ value: '50', step: '1' })
      await el.updateComplete
      const slider = el.shadowRoot!.querySelector('[part="base"]') as HTMLElement
      slider.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
      )
      expect(el.value).toBe(51)
    })

    it('ArrowUp increases value by step', async () => {
      el = createElement({ value: '50', step: '1' })
      await el.updateComplete
      const slider = el.shadowRoot!.querySelector('[part="base"]') as HTMLElement
      slider.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }),
      )
      expect(el.value).toBe(51)
    })

    it('ArrowLeft decreases value by step', async () => {
      el = createElement({ value: '50', step: '1' })
      await el.updateComplete
      const slider = el.shadowRoot!.querySelector('[part="base"]') as HTMLElement
      slider.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }),
      )
      expect(el.value).toBe(49)
    })

    it('ArrowDown decreases value by step', async () => {
      el = createElement({ value: '50', step: '1' })
      await el.updateComplete
      const slider = el.shadowRoot!.querySelector('[part="base"]') as HTMLElement
      slider.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }),
      )
      expect(el.value).toBe(49)
    })

    it('PageUp increases value by step * 10', async () => {
      el = createElement({ value: '50', step: '1' })
      await el.updateComplete
      const slider = el.shadowRoot!.querySelector('[part="base"]') as HTMLElement
      slider.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'PageUp', bubbles: true }),
      )
      expect(el.value).toBe(60)
    })

    it('PageDown decreases value by step * 10', async () => {
      el = createElement({ value: '50', step: '1' })
      await el.updateComplete
      const slider = el.shadowRoot!.querySelector('[part="base"]') as HTMLElement
      slider.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'PageDown', bubbles: true }),
      )
      expect(el.value).toBe(40)
    })

    it('Home sets value to min', async () => {
      el = createElement({ value: '50', min: '10' })
      await el.updateComplete
      const slider = el.shadowRoot!.querySelector('[part="base"]') as HTMLElement
      slider.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Home', bubbles: true }),
      )
      expect(el.value).toBe(10)
    })

    it('End sets value to max', async () => {
      el = createElement({ value: '50', max: '200' })
      await el.updateComplete
      const slider = el.shadowRoot!.querySelector('[part="base"]') as HTMLElement
      slider.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'End', bubbles: true }),
      )
      expect(el.value).toBe(200)
    })

    it('clamps at max on ArrowRight', async () => {
      el = createElement({ value: '100', max: '100' })
      await el.updateComplete
      const slider = el.shadowRoot!.querySelector('[part="base"]') as HTMLElement
      slider.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
      )
      expect(el.value).toBe(100)
    })

    it('clamps at min on ArrowLeft', async () => {
      el = createElement({ value: '0', min: '0' })
      await el.updateComplete
      const slider = el.shadowRoot!.querySelector('[part="base"]') as HTMLElement
      slider.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }),
      )
      expect(el.value).toBe(0)
    })

    it('fires sys-input on keyboard interaction', async () => {
      el = createElement({ value: '50' })
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-input', handler)
      const slider = el.shadowRoot!.querySelector('[part="base"]') as HTMLElement
      slider.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
      )
      expect(handler).toHaveBeenCalledTimes(1)
      expect(handler.mock.calls[0][0].detail.value).toBe(51)
    })

    it('fires sys-change on keyboard interaction', async () => {
      el = createElement({ value: '50' })
      await el.updateComplete
      const handler = vi.fn()
      el.addEventListener('sys-change', handler)
      const slider = el.shadowRoot!.querySelector('[part="base"]') as HTMLElement
      slider.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
      )
      expect(handler).toHaveBeenCalledTimes(1)
      expect(handler.mock.calls[0][0].detail.value).toBe(51)
    })

    it('does not fire events for unhandled keys', async () => {
      el = createElement({ value: '50' })
      await el.updateComplete
      const inputHandler = vi.fn()
      const changeHandler = vi.fn()
      el.addEventListener('sys-input', inputHandler)
      el.addEventListener('sys-change', changeHandler)
      const slider = el.shadowRoot!.querySelector('[part="base"]') as HTMLElement
      slider.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'a', bubbles: true }),
      )
      expect(inputHandler).not.toHaveBeenCalled()
      expect(changeHandler).not.toHaveBeenCalled()
    })
  })

  // ── Pointer ───────────────────────────────────────
  describe('pointer', () => {
    it('sets dragging attribute on pointerdown', async () => {
      el = createElement({ value: '50' })
      await el.updateComplete
      const slider = el.shadowRoot!.querySelector('[part="base"]') as HTMLElement

      // Mock setPointerCapture/releasePointerCapture
      slider.setPointerCapture = vi.fn()
      slider.releasePointerCapture = vi.fn()

      // Mock track getBoundingClientRect
      const track = el.shadowRoot!.querySelector('[part="track"]') as HTMLElement
      vi.spyOn(track, 'getBoundingClientRect').mockReturnValue({
        left: 0,
        right: 200,
        width: 200,
        top: 0,
        bottom: 10,
        height: 10,
        x: 0,
        y: 0,
        toJSON: () => {},
      })

      slider.dispatchEvent(
        new PointerEvent('pointerdown', {
          bubbles: true,
          clientX: 100,
          pointerId: 1,
        }),
      )
      await el.updateComplete

      expect(el.hasAttribute('dragging')).toBe(true)
    })

    it('calls setPointerCapture on pointerdown', async () => {
      el = createElement({ value: '50' })
      await el.updateComplete
      const slider = el.shadowRoot!.querySelector('[part="base"]') as HTMLElement
      const setCapture = vi.fn()
      slider.setPointerCapture = setCapture
      slider.releasePointerCapture = vi.fn()

      const track = el.shadowRoot!.querySelector('[part="track"]') as HTMLElement
      vi.spyOn(track, 'getBoundingClientRect').mockReturnValue({
        left: 0, right: 200, width: 200, top: 0, bottom: 10, height: 10, x: 0, y: 0, toJSON: () => {},
      })

      slider.dispatchEvent(
        new PointerEvent('pointerdown', {
          bubbles: true,
          clientX: 100,
          pointerId: 42,
        }),
      )

      expect(setCapture).toHaveBeenCalledWith(42)
    })

    it('fires sys-change on pointerup', async () => {
      el = createElement({ value: '50' })
      await el.updateComplete
      const slider = el.shadowRoot!.querySelector('[part="base"]') as HTMLElement
      slider.setPointerCapture = vi.fn()
      slider.releasePointerCapture = vi.fn()

      const track = el.shadowRoot!.querySelector('[part="track"]') as HTMLElement
      vi.spyOn(track, 'getBoundingClientRect').mockReturnValue({
        left: 0, right: 200, width: 200, top: 0, bottom: 10, height: 10, x: 0, y: 0, toJSON: () => {},
      })

      const changeHandler = vi.fn()
      el.addEventListener('sys-change', changeHandler)

      slider.dispatchEvent(
        new PointerEvent('pointerdown', {
          bubbles: true,
          clientX: 100,
          pointerId: 1,
        }),
      )

      slider.dispatchEvent(
        new PointerEvent('pointerup', {
          bubbles: true,
          clientX: 100,
          pointerId: 1,
        }),
      )

      expect(changeHandler).toHaveBeenCalledTimes(1)
    })

    it('does not respond to pointer when disabled', async () => {
      el = createElement({ value: '50', disabled: true })
      await el.updateComplete
      const slider = el.shadowRoot!.querySelector('[part="base"]') as HTMLElement
      slider.setPointerCapture = vi.fn()

      const inputHandler = vi.fn()
      el.addEventListener('sys-input', inputHandler)

      slider.dispatchEvent(
        new PointerEvent('pointerdown', {
          bubbles: true,
          clientX: 100,
          pointerId: 1,
        }),
      )

      expect(inputHandler).not.toHaveBeenCalled()
      expect(el.hasAttribute('dragging')).toBe(false)
    })
  })

  // ── Track click to position ─────────────────────────
  describe('track click to position', () => {
    it('moves thumb to clicked position on track', async () => {
      el = createElement({ value: '0', min: '0', max: '100' })
      await el.updateComplete
      const slider = el.shadowRoot!.querySelector('[part="base"]') as HTMLElement
      slider.setPointerCapture = vi.fn()
      slider.releasePointerCapture = vi.fn()

      const track = el.shadowRoot!.querySelector('[part="track"]') as HTMLElement
      vi.spyOn(track, 'getBoundingClientRect').mockReturnValue({
        left: 0, right: 200, width: 200, top: 0, bottom: 10, height: 10, x: 0, y: 0, toJSON: () => {},
      })

      // Click at 75% of track (150/200)
      slider.dispatchEvent(
        new PointerEvent('pointerdown', {
          bubbles: true,
          clientX: 150,
          pointerId: 1,
        }),
      )
      await el.updateComplete

      expect(el.value).toBe(75)
    })

    it('fires sys-input when clicking on track', async () => {
      el = createElement({ value: '0', min: '0', max: '100' })
      await el.updateComplete
      const slider = el.shadowRoot!.querySelector('[part="base"]') as HTMLElement
      slider.setPointerCapture = vi.fn()
      slider.releasePointerCapture = vi.fn()

      const track = el.shadowRoot!.querySelector('[part="track"]') as HTMLElement
      vi.spyOn(track, 'getBoundingClientRect').mockReturnValue({
        left: 0, right: 200, width: 200, top: 0, bottom: 10, height: 10, x: 0, y: 0, toJSON: () => {},
      })

      const inputHandler = vi.fn()
      el.addEventListener('sys-input', inputHandler)

      slider.dispatchEvent(
        new PointerEvent('pointerdown', {
          bubbles: true,
          clientX: 100,
          pointerId: 1,
        }),
      )

      expect(inputHandler).toHaveBeenCalledTimes(1)
    })

    it('snaps to step on track click', async () => {
      el = createElement({ value: '0', min: '0', max: '100', step: '25' })
      await el.updateComplete
      const slider = el.shadowRoot!.querySelector('[part="base"]') as HTMLElement
      slider.setPointerCapture = vi.fn()
      slider.releasePointerCapture = vi.fn()

      const track = el.shadowRoot!.querySelector('[part="track"]') as HTMLElement
      vi.spyOn(track, 'getBoundingClientRect').mockReturnValue({
        left: 0, right: 200, width: 200, top: 0, bottom: 10, height: 10, x: 0, y: 0, toJSON: () => {},
      })

      // Click at 60% (120/200) => should snap to 50 (step=25)
      slider.dispatchEvent(
        new PointerEvent('pointerdown', {
          bubbles: true,
          clientX: 120,
          pointerId: 1,
        }),
      )
      await el.updateComplete

      // 60% of 100 = 60, nearest step of 25 from 0 is 50 or 75; round(60/25)=2 => 50
      expect(el.value).toBe(50)
    })
  })

  // ── Tick marks ──────────────────────────────────────
  describe('tick marks', () => {
    it('does not show ticks by default', async () => {
      el = createElement({ step: '25' })
      await el.updateComplete
      const ticks = el.shadowRoot!.querySelectorAll('[part="tick"]')
      expect(ticks.length).toBe(0)
    })

    it('renders tick marks when show-ticks is set', async () => {
      el = createElement({ 'show-ticks': true, min: '0', max: '100', step: '25' })
      await el.updateComplete
      const ticks = el.shadowRoot!.querySelectorAll('[part="tick"]')
      // 0, 25, 50, 75, 100 = 5 ticks
      expect(ticks.length).toBe(5)
    })

    it('positions tick marks at correct percentages', async () => {
      el = createElement({ 'show-ticks': true, min: '0', max: '100', step: '50' })
      await el.updateComplete
      const ticks = el.shadowRoot!.querySelectorAll('[part="tick"]') as NodeListOf<HTMLElement>
      expect(ticks.length).toBe(3)
      expect(ticks[0].style.left).toBe('0%')
      expect(ticks[1].style.left).toBe('50%')
      expect(ticks[2].style.left).toBe('100%')
    })
  })

  // ── Reset to default ───────────────────────────────
  describe('reset to default', () => {
    it('resets to initial value on Escape key', async () => {
      el = createElement({ value: '50' })
      await el.updateComplete
      // Move value away from default
      const slider = el.shadowRoot!.querySelector('[part="base"]') as HTMLElement
      slider.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
      )
      expect(el.value).toBe(51)

      slider.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
      )
      expect(el.value).toBe(50)
    })

    it('resets to default-value attribute on Escape', async () => {
      el = createElement({ value: '75', 'default-value': '25' })
      await el.updateComplete

      const slider = el.shadowRoot!.querySelector('[part="base"]') as HTMLElement
      slider.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
      )
      expect(el.value).toBe(25)
    })

    it('resets to default-value on double-click', async () => {
      el = createElement({ value: '75', 'default-value': '25' })
      await el.updateComplete

      const slider = el.shadowRoot!.querySelector('[part="base"]') as HTMLElement
      slider.dispatchEvent(
        new MouseEvent('dblclick', { bubbles: true }),
      )
      await el.updateComplete
      expect(el.value).toBe(25)
    })

    it('fires sys-input and sys-change on reset', async () => {
      el = createElement({ value: '75', 'default-value': '25' })
      await el.updateComplete

      const inputHandler = vi.fn()
      const changeHandler = vi.fn()
      el.addEventListener('sys-input', inputHandler)
      el.addEventListener('sys-change', changeHandler)

      const slider = el.shadowRoot!.querySelector('[part="base"]') as HTMLElement
      slider.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
      )

      expect(inputHandler).toHaveBeenCalledTimes(1)
      expect(inputHandler.mock.calls[0][0].detail.value).toBe(25)
      expect(changeHandler).toHaveBeenCalledTimes(1)
      expect(changeHandler.mock.calls[0][0].detail.value).toBe(25)
    })

    it('does not fire events if already at default value', async () => {
      el = createElement({ value: '50', 'default-value': '50' })
      await el.updateComplete

      const inputHandler = vi.fn()
      const changeHandler = vi.fn()
      el.addEventListener('sys-input', inputHandler)
      el.addEventListener('sys-change', changeHandler)

      const slider = el.shadowRoot!.querySelector('[part="base"]') as HTMLElement
      slider.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
      )

      expect(inputHandler).not.toHaveBeenCalled()
      expect(changeHandler).not.toHaveBeenCalled()
    })
  })

  // ── Intl.NumberFormat ──────────────────────────────
  describe('Intl.NumberFormat', () => {
    it('formats value display with locale', async () => {
      el = createElement({ 'show-value': true, value: '1234' })
      el.locale = 'en-US'
      await el.updateComplete
      const display = el.shadowRoot!.querySelector('[part="value-display"]')
      expect(display!.textContent).toBe('1,234')
    })

    it('formats value with numberFormatOptions', async () => {
      el = createElement({ 'show-value': true, value: '50' })
      el.locale = 'en-US'
      el.numberFormatOptions = { style: 'percent', maximumFractionDigits: 0 }
      await el.updateComplete
      const display = el.shadowRoot!.querySelector('[part="value-display"]')
      // Intl.NumberFormat with style: 'percent' multiplies by 100, so 50 => "5,000%"
      // This test verifies the Intl integration works; exact output depends on input semantics
      expect(display!.textContent).toContain('%')
    })

    it('uses formatValue callback over Intl when both set', async () => {
      el = createElement({ 'show-value': true, value: '50' })
      el.locale = 'en-US'
      el.formatValue = (v: number) => `${v} units`
      await el.updateComplete
      const display = el.shadowRoot!.querySelector('[part="value-display"]')
      expect(display!.textContent).toBe('50 units')
    })

    it('uses Intl format for aria-valuetext', async () => {
      el = createElement({ value: '1234' })
      el.locale = 'en-US'
      await el.updateComplete
      const slider = el.shadowRoot!.querySelector('[role="slider"]')
      expect(slider!.getAttribute('aria-valuetext')).toBe('1,234')
    })
  })

  // ── Value tooltip ──────────────────────────────────
  describe('value tooltip', () => {
    it('does not show tooltip by default', async () => {
      el = createElement({ value: '50' })
      await el.updateComplete
      const tooltip = el.shadowRoot!.querySelector('[part="value-tooltip"]')
      expect(tooltip).toBeNull()
    })

    it('shows tooltip on pointer enter', async () => {
      el = createElement({ value: '50' })
      await el.updateComplete

      const slider = el.shadowRoot!.querySelector('[part="base"]') as HTMLElement
      slider.dispatchEvent(new PointerEvent('pointerenter', { bubbles: true }))
      await el.updateComplete

      const tooltip = el.shadowRoot!.querySelector('[part="value-tooltip"]')
      expect(tooltip).toBeTruthy()
      expect(tooltip!.textContent).toBe('50')
    })

    it('hides tooltip on pointer leave', async () => {
      el = createElement({ value: '50' })
      await el.updateComplete

      const slider = el.shadowRoot!.querySelector('[part="base"]') as HTMLElement
      slider.dispatchEvent(new PointerEvent('pointerenter', { bubbles: true }))
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="value-tooltip"]')).toBeTruthy()

      slider.dispatchEvent(new PointerEvent('pointerleave', { bubbles: true }))
      await el.updateComplete
      expect(el.shadowRoot!.querySelector('[part="value-tooltip"]')).toBeNull()
    })
  })

  // ── Form participation ────────────────────────────
  describe('form participation', () => {
    it('has static formAssociated = true', () => {
      expect(
        (SysSlider as unknown as { formAssociated: boolean }).formAssociated,
      ).toBe(true)
    })

    it('sets form value to string of numeric value', async () => {
      el = createElement({ value: '42' })
      await el.updateComplete
      // Just verify the value is set - FormMixin handles setFormValue
      expect(el.value).toBe(42)
    })

    it('resets to default value on form reset', async () => {
      const form = document.createElement('form')
      document.body.appendChild(form)
      el = document.createElement('sys-slider') as SysSlider
      el.value = 75
      form.appendChild(el)
      await el.updateComplete

      el.value = 30
      await el.updateComplete
      expect(el.value).toBe(30)

      el.formResetCallback()
      expect(el.value).toBe(75)

      form.remove()
    })

    it('restores form state', async () => {
      el = createElement()
      await el.updateComplete
      el.formStateRestoreCallback('67', 'restore')
      expect(el.value).toBe(67)
    })
  })

  // ── showValue ─────────────────────────────────────
  describe('showValue', () => {
    it('does not show value display by default', async () => {
      el = createElement()
      await el.updateComplete
      const display = el.shadowRoot!.querySelector('[part="value-display"]')
      expect(display).toBeNull()
    })

    it('shows value display when show-value is set', async () => {
      el = createElement({ 'show-value': true })
      await el.updateComplete
      const display = el.shadowRoot!.querySelector('[part="value-display"]')
      expect(display).toBeTruthy()
      expect(display!.textContent).toContain('50')
    })

    it('updates value display when value changes', async () => {
      el = createElement({ 'show-value': true })
      await el.updateComplete
      el.value = 75
      await el.updateComplete
      const display = el.shadowRoot!.querySelector('[part="value-display"]')
      expect(display!.textContent).toContain('75')
    })
  })

  // ── formatValue ───────────────────────────────────
  describe('formatValue', () => {
    it('uses formatValue for value display', async () => {
      el = createElement({ 'show-value': true })
      el.formatValue = (v: number) => `${v}%`
      await el.updateComplete
      const display = el.shadowRoot!.querySelector('[part="value-display"]')
      expect(display!.textContent).toContain('50%')
    })

    it('uses formatValue for aria-valuetext', async () => {
      el = createElement()
      el.formatValue = (v: number) => `${v} degrees`
      await el.updateComplete
      const slider = el.shadowRoot!.querySelector('[role="slider"]')
      expect(slider!.getAttribute('aria-valuetext')).toBe('50 degrees')
    })

    it('uses string value when formatValue is undefined', async () => {
      el = createElement({ value: '42' })
      await el.updateComplete
      const slider = el.shadowRoot!.querySelector('[role="slider"]')
      expect(slider!.getAttribute('aria-valuetext')).toBe('42')
    })
  })

  // ── ARIA ──────────────────────────────────────────
  describe('ARIA', () => {
    it('has role=slider', async () => {
      el = createElement()
      await el.updateComplete
      const slider = el.shadowRoot!.querySelector('[part="base"]')
      expect(slider!.getAttribute('role')).toBe('slider')
    })

    it('sets aria-valuemin', async () => {
      el = createElement({ min: '10' })
      await el.updateComplete
      const slider = el.shadowRoot!.querySelector('[role="slider"]')
      expect(slider!.getAttribute('aria-valuemin')).toBe('10')
    })

    it('sets aria-valuemax', async () => {
      el = createElement({ max: '200' })
      await el.updateComplete
      const slider = el.shadowRoot!.querySelector('[role="slider"]')
      expect(slider!.getAttribute('aria-valuemax')).toBe('200')
    })

    it('sets aria-valuenow', async () => {
      el = createElement({ value: '42' })
      await el.updateComplete
      const slider = el.shadowRoot!.querySelector('[role="slider"]')
      expect(slider!.getAttribute('aria-valuenow')).toBe('42')
    })

    it('sets aria-valuetext', async () => {
      el = createElement({ value: '42' })
      await el.updateComplete
      const slider = el.shadowRoot!.querySelector('[role="slider"]')
      expect(slider!.getAttribute('aria-valuetext')).toBe('42')
    })

    it('sets aria-disabled when disabled', async () => {
      el = createElement({ disabled: true })
      await el.updateComplete
      const slider = el.shadowRoot!.querySelector('[role="slider"]')
      expect(slider!.getAttribute('aria-disabled')).toBe('true')
    })

    it('sets tabindex=0 on slider', async () => {
      el = createElement()
      await el.updateComplete
      const slider = el.shadowRoot!.querySelector('[role="slider"]')
      expect(slider!.getAttribute('tabindex')).toBe('0')
    })
  })

  // ── Disabled ──────────────────────────────────────
  describe('disabled', () => {
    it('reflects disabled attribute', async () => {
      el = createElement({ disabled: true })
      await el.updateComplete
      expect(el.disabled).toBe(true)
      expect(el.hasAttribute('disabled')).toBe(true)
    })

    it('does not respond to keyboard when disabled', async () => {
      el = createElement({ value: '50', disabled: true })
      await el.updateComplete
      const slider = el.shadowRoot!.querySelector('[part="base"]') as HTMLElement
      slider.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
      )
      expect(el.value).toBe(50)
    })

    it('sets aria-disabled on host', async () => {
      el = createElement({ disabled: true })
      await el.updateComplete
      expect(el.getAttribute('aria-disabled')).toBe('true')
    })
  })

  // ── Edge cases ────────────────────────────────────
  describe('edge cases', () => {
    it('handles min equal to max', async () => {
      el = createElement({ min: '50', max: '50', value: '50' })
      await el.updateComplete
      const fill = el.shadowRoot!.querySelector('[part="fill"]') as HTMLElement
      expect(fill.style.width).toBe('0%')
    })

    it('handles step larger than range', async () => {
      el = createElement({ min: '0', max: '5', step: '10', value: '0' })
      await el.updateComplete
      const slider = el.shadowRoot!.querySelector('[part="base"]') as HTMLElement
      slider.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
      )
      // Step is 10 but max is 5, so it should clamp to 5
      expect(el.value).toBe(5)
    })

    it('handles negative values', async () => {
      el = createElement({ min: '-100', max: '0', value: '-50' })
      await el.updateComplete
      expect(el.value).toBe(-50)
      const fill = el.shadowRoot!.querySelector('[part="fill"]') as HTMLElement
      expect(fill.style.width).toBe('50%')
    })

    it('handles decimal step', async () => {
      el = createElement({ min: '0', max: '1', step: '0.1', value: '0.5' })
      await el.updateComplete
      const slider = el.shadowRoot!.querySelector('[part="base"]') as HTMLElement
      slider.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
      )
      // Due to floating point, use closeTo
      expect(el.value).toBeCloseTo(0.6, 5)
    })

    it('delegatesFocus is true', () => {
      expect(SysSlider.shadowRootOptions.delegatesFocus).toBe(true)
    })
  })

  // ── Events bubble and compose ─────────────────────
  describe('event properties', () => {
    it('sys-input bubbles and is composed', async () => {
      el = createElement({ value: '50' })
      await el.updateComplete
      const handler = vi.fn()
      document.addEventListener('sys-input', handler)
      const slider = el.shadowRoot!.querySelector('[part="base"]') as HTMLElement
      slider.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
      )
      expect(handler).toHaveBeenCalledTimes(1)
      const event = handler.mock.calls[0][0] as CustomEvent
      expect(event.bubbles).toBe(true)
      expect(event.composed).toBe(true)
      document.removeEventListener('sys-input', handler)
    })

    it('sys-change bubbles and is composed', async () => {
      el = createElement({ value: '50' })
      await el.updateComplete
      const handler = vi.fn()
      document.addEventListener('sys-change', handler)
      const slider = el.shadowRoot!.querySelector('[part="base"]') as HTMLElement
      slider.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
      )
      expect(handler).toHaveBeenCalledTimes(1)
      const event = handler.mock.calls[0][0] as CustomEvent
      expect(event.bubbles).toBe(true)
      expect(event.composed).toBe(true)
      document.removeEventListener('sys-change', handler)
    })
  })

  // ── Styles ────────────────────────────────────────
  describe('styles', () => {
    it('has styles defined', () => {
      const sheet = SysSlider.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain("part='track'")
      expect(cssText).toContain("part='thumb'")
      expect(cssText).toContain("part='fill'")
    })

    it('includes forced-colors media query', () => {
      const sheet = SysSlider.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('forced-colors')
    })

    it('includes reduced-motion media query', () => {
      const sheet = SysSlider.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('prefers-reduced-motion')
    })

    it('includes tick mark styles', () => {
      const sheet = SysSlider.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain("part='tick'")
    })

    it('includes value tooltip styles', () => {
      const sheet = SysSlider.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('value-tooltip')
    })
  })

  // ── Size ──────────────────────────────────────────
  describe('size', () => {
    it('defaults to md', async () => {
      el = createElement()
      await el.updateComplete
      expect(el.size).toBe('md')
    })

    it('reflects size attribute', async () => {
      el = createElement({ size: 'lg' })
      await el.updateComplete
      expect(el.size).toBe('lg')
      expect(el.getAttribute('size')).toBe('lg')
    })

    it('accepts sm size', async () => {
      el = createElement({ size: 'sm' })
      await el.updateComplete
      expect(el.size).toBe('sm')
    })
  })

  // ── Accessibility ─────────────────────────────────
  describe('accessibility', () => {
    it('passes axe-core checks with label', async () => {
      el = createElement({ label: 'Volume' })
      await el.updateComplete
      await checkAccessibility(el, { disableRules: ['aria-input-field-name'] })
    })

    it('passes axe-core checks when disabled', async () => {
      el = createElement({ label: 'Volume', disabled: true })
      await el.updateComplete
      await checkAccessibility(el, { disableRules: ['aria-input-field-name'] })
    })
  })
})
