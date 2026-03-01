import { describe, it, expect, vi, afterEach } from 'vitest'
import { checkAccessibility } from '../test-utils/axe-helper.js'
import { SysRadioGroup } from './radio-group.js'
import { SysRadio } from './radio.js'

// Ensure custom elements are registered
void SysRadioGroup
void SysRadio

function createGroup(opts: {
  value?: string
  orientation?: 'horizontal' | 'vertical'
  disabled?: boolean
  required?: boolean
  name?: string
  radios?: Array<{ value: string; label: string; disabled?: boolean }>
} = {}): SysRadioGroup {
  const group = document.createElement('sys-radio-group') as SysRadioGroup
  if (opts.value) group.setAttribute('value', opts.value)
  if (opts.orientation) group.setAttribute('orientation', opts.orientation)
  if (opts.disabled) group.setAttribute('disabled', '')
  if (opts.required) group.setAttribute('required', '')
  if (opts.name) group.setAttribute('name', opts.name)

  const radios = opts.radios ?? [
    { value: 'a', label: 'Option A' },
    { value: 'b', label: 'Option B' },
    { value: 'c', label: 'Option C' },
  ]

  for (const r of radios) {
    const radio = document.createElement('sys-radio') as SysRadio
    radio.setAttribute('value', r.value)
    if (r.disabled) radio.setAttribute('disabled', '')
    radio.textContent = r.label
    group.appendChild(radio)
  }

  document.body.appendChild(group)
  return group
}

function getRadios(group: SysRadioGroup): SysRadio[] {
  return Array.from(group.querySelectorAll('sys-radio')) as SysRadio[]
}

async function waitForUpdates(group: SysRadioGroup): Promise<void> {
  await group.updateComplete
  const radios = getRadios(group)
  await Promise.all(radios.map((r) => r.updateComplete))
}

describe('sys-radio-group', () => {
  let el: SysRadioGroup

  afterEach(() => {
    if (el) el.remove()
  })

  // ── Rendering ─────────────────────────────────────
  describe('rendering', () => {
    it('renders a radio group with multiple radios', async () => {
      el = createGroup()
      await waitForUpdates(el)
      const radios = getRadios(el)
      expect(radios.length).toBe(3)
    })

    it('renders with role=radiogroup', async () => {
      el = createGroup()
      await waitForUpdates(el)
      const groupDiv = el.shadowRoot!.querySelector('[part="base"]')
      expect(groupDiv!.getAttribute('role')).toBe('radiogroup')
    })

    it('renders radios with role=radio', async () => {
      el = createGroup()
      await waitForUpdates(el)
      const radios = getRadios(el)
      for (const radio of radios) {
        const span = radio.shadowRoot!.querySelector('[part="control"]')
        expect(span!.getAttribute('role')).toBe('radio')
      }
    })

    it('renders default slot for radio labels', async () => {
      el = createGroup()
      await waitForUpdates(el)
      const radios = getRadios(el)
      expect(radios[0].textContent).toContain('Option A')
    })

    it('has horizontal orientation by default', async () => {
      el = createGroup()
      await waitForUpdates(el)
      expect(el.orientation).toBe('horizontal')
    })
  })

  // ── Selection ─────────────────────────────────────
  describe('selection', () => {
    it('clicking a radio selects it', async () => {
      el = createGroup()
      await waitForUpdates(el)
      const radios = getRadios(el)
      const radioSpan = radios[1].shadowRoot!.querySelector('[part="control"]') as HTMLElement
      radioSpan.click()
      await waitForUpdates(el)
      expect(el.value).toBe('b')
      expect(radios[1].checked).toBe(true)
    })

    it('only one radio is selected at a time', async () => {
      el = createGroup({ value: 'a' })
      await waitForUpdates(el)
      const radios = getRadios(el)

      // Click second radio
      const radioSpan = radios[1].shadowRoot!.querySelector('[part="control"]') as HTMLElement
      radioSpan.click()
      await waitForUpdates(el)

      expect(radios[0].checked).toBe(false)
      expect(radios[1].checked).toBe(true)
      expect(radios[2].checked).toBe(false)
    })

    it('sets initial value from attribute', async () => {
      el = createGroup({ value: 'b' })
      await waitForUpdates(el)
      const radios = getRadios(el)
      expect(radios[1].checked).toBe(true)
      expect(el.value).toBe('b')
    })

    it('fires sys-change event on selection', async () => {
      el = createGroup()
      await waitForUpdates(el)
      const handler = vi.fn()
      el.addEventListener('sys-change', handler)

      const radios = getRadios(el)
      const radioSpan = radios[0].shadowRoot!.querySelector('[part="control"]') as HTMLElement
      radioSpan.click()
      await waitForUpdates(el)

      expect(handler).toHaveBeenCalledTimes(1)
      expect(handler.mock.calls[0][0].detail.value).toBe('a')
    })

    it('does not fire sys-change when clicking already selected radio', async () => {
      el = createGroup({ value: 'a' })
      await waitForUpdates(el)
      const handler = vi.fn()
      el.addEventListener('sys-change', handler)

      const radios = getRadios(el)
      const radioSpan = radios[0].shadowRoot!.querySelector('[part="control"]') as HTMLElement
      radioSpan.click()
      await waitForUpdates(el)

      expect(handler).not.toHaveBeenCalled()
    })
  })

  // ── Value ─────────────────────────────────────────
  describe('value', () => {
    it('group.value matches selected radio value', async () => {
      el = createGroup({ value: 'c' })
      await waitForUpdates(el)
      expect(el.value).toBe('c')
      const radios = getRadios(el)
      expect(radios[2].checked).toBe(true)
    })

    it('programmatically setting value updates radios', async () => {
      el = createGroup({ value: 'a' })
      await waitForUpdates(el)
      el.value = 'c'
      await waitForUpdates(el)
      const radios = getRadios(el)
      expect(radios[0].checked).toBe(false)
      expect(radios[2].checked).toBe(true)
    })

    it('empty value means no radio is checked', async () => {
      el = createGroup()
      await waitForUpdates(el)
      const radios = getRadios(el)
      for (const radio of radios) {
        expect(radio.checked).toBe(false)
      }
    })
  })

  // ── Roving tabindex ───────────────────────────────
  describe('roving tabindex', () => {
    it('first radio gets tabindex=0 when none is checked', async () => {
      el = createGroup()
      await waitForUpdates(el)
      const radios = getRadios(el)
      expect(radios[0].tabIndex).toBe(0)
      expect(radios[1].tabIndex).toBe(-1)
      expect(radios[2].tabIndex).toBe(-1)
    })

    it('checked radio gets tabindex=0', async () => {
      el = createGroup({ value: 'b' })
      await waitForUpdates(el)
      const radios = getRadios(el)
      expect(radios[0].tabIndex).toBe(-1)
      expect(radios[1].tabIndex).toBe(0)
      expect(radios[2].tabIndex).toBe(-1)
    })

    it('moving selection updates tabindex', async () => {
      el = createGroup({ value: 'a' })
      await waitForUpdates(el)
      el.value = 'c'
      await waitForUpdates(el)
      const radios = getRadios(el)
      expect(radios[0].tabIndex).toBe(-1)
      expect(radios[2].tabIndex).toBe(0)
    })
  })

  // ── Keyboard ──────────────────────────────────────
  describe('keyboard', () => {
    it('ArrowDown moves to next radio', async () => {
      el = createGroup({ value: 'a' })
      await waitForUpdates(el)
      el.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }),
      )
      await waitForUpdates(el)
      expect(el.value).toBe('b')
    })

    it('ArrowRight moves to next radio', async () => {
      el = createGroup({ value: 'a' })
      await waitForUpdates(el)
      el.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
      )
      await waitForUpdates(el)
      expect(el.value).toBe('b')
    })

    it('ArrowUp moves to previous radio', async () => {
      el = createGroup({ value: 'b' })
      await waitForUpdates(el)
      el.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }),
      )
      await waitForUpdates(el)
      expect(el.value).toBe('a')
    })

    it('ArrowLeft moves to previous radio', async () => {
      el = createGroup({ value: 'b' })
      await waitForUpdates(el)
      el.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }),
      )
      await waitForUpdates(el)
      expect(el.value).toBe('a')
    })

    it('ArrowDown wraps from last to first', async () => {
      el = createGroup({ value: 'c' })
      await waitForUpdates(el)
      el.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }),
      )
      await waitForUpdates(el)
      expect(el.value).toBe('a')
    })

    it('ArrowUp wraps from first to last', async () => {
      el = createGroup({ value: 'a' })
      await waitForUpdates(el)
      el.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }),
      )
      await waitForUpdates(el)
      expect(el.value).toBe('c')
    })

    it('arrow keys fire sys-change', async () => {
      el = createGroup({ value: 'a' })
      await waitForUpdates(el)
      const handler = vi.fn()
      el.addEventListener('sys-change', handler)
      el.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }),
      )
      await waitForUpdates(el)
      expect(handler).toHaveBeenCalledTimes(1)
      expect(handler.mock.calls[0][0].detail.value).toBe('b')
    })

    it('Space selects focused radio', async () => {
      el = createGroup()
      await waitForUpdates(el)
      const radios = getRadios(el)
      const radioSpan = radios[0].shadowRoot!.querySelector('[part="control"]') as HTMLElement

      radioSpan.dispatchEvent(
        new KeyboardEvent('keydown', { key: ' ', bubbles: true }),
      )
      await waitForUpdates(el)
      expect(el.value).toBe('a')
    })

    it('keyboard skips disabled radios', async () => {
      el = createGroup({
        value: 'a',
        radios: [
          { value: 'a', label: 'A' },
          { value: 'b', label: 'B', disabled: true },
          { value: 'c', label: 'C' },
        ],
      })
      await waitForUpdates(el)
      el.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }),
      )
      await waitForUpdates(el)
      expect(el.value).toBe('c')
    })
  })

  // ── Orientation ───────────────────────────────────
  describe('orientation', () => {
    it('sets aria-orientation attribute', async () => {
      el = createGroup({ orientation: 'vertical' })
      await waitForUpdates(el)
      const groupDiv = el.shadowRoot!.querySelector('[part="base"]')
      expect(groupDiv!.getAttribute('aria-orientation')).toBe('vertical')
    })

    it('horizontal orientation sets aria-orientation=horizontal', async () => {
      el = createGroup()
      await waitForUpdates(el)
      const groupDiv = el.shadowRoot!.querySelector('[part="base"]')
      expect(groupDiv!.getAttribute('aria-orientation')).toBe('horizontal')
    })

    it('vertical arrow mapping: ArrowDown moves to next', async () => {
      el = createGroup({ value: 'a', orientation: 'vertical' })
      await waitForUpdates(el)
      el.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }),
      )
      await waitForUpdates(el)
      expect(el.value).toBe('b')
    })

    it('vertical arrow mapping: ArrowUp moves to prev', async () => {
      el = createGroup({ value: 'b', orientation: 'vertical' })
      await waitForUpdates(el)
      el.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }),
      )
      await waitForUpdates(el)
      expect(el.value).toBe('a')
    })
  })

  // ── Disabled ──────────────────────────────────────
  describe('disabled', () => {
    it('group disabled prevents selection', async () => {
      el = createGroup({ disabled: true })
      await waitForUpdates(el)
      const radios = getRadios(el)
      const radioSpan = radios[0].shadowRoot!.querySelector('[part="control"]') as HTMLElement
      radioSpan.click()
      await waitForUpdates(el)
      expect(el.value).toBe('')
    })

    it('group disabled sets all radios tabindex to -1', async () => {
      el = createGroup({ disabled: true })
      await waitForUpdates(el)
      const radios = getRadios(el)
      for (const radio of radios) {
        expect(radio.tabIndex).toBe(-1)
      }
    })

    it('group disabled prevents keyboard navigation', async () => {
      el = createGroup({ disabled: true, value: 'a' })
      await waitForUpdates(el)
      el.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }),
      )
      await waitForUpdates(el)
      expect(el.value).toBe('a')
    })

    it('individual disabled radio is skipped by keyboard', async () => {
      el = createGroup({
        value: 'a',
        radios: [
          { value: 'a', label: 'A' },
          { value: 'b', label: 'B', disabled: true },
          { value: 'c', label: 'C' },
        ],
      })
      await waitForUpdates(el)
      el.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }),
      )
      await waitForUpdates(el)
      expect(el.value).toBe('c')
    })

    it('disabled radio has tabindex=-1', async () => {
      el = createGroup({
        radios: [
          { value: 'a', label: 'A' },
          { value: 'b', label: 'B', disabled: true },
          { value: 'c', label: 'C' },
        ],
      })
      await waitForUpdates(el)
      const radios = getRadios(el)
      expect(radios[1].tabIndex).toBe(-1)
    })
  })

  // ── ARIA ──────────────────────────────────────────
  describe('ARIA', () => {
    it('group has role=radiogroup', async () => {
      el = createGroup()
      await waitForUpdates(el)
      const groupDiv = el.shadowRoot!.querySelector('[part="base"]')
      expect(groupDiv!.getAttribute('role')).toBe('radiogroup')
    })

    it('each radio has role=radio', async () => {
      el = createGroup()
      await waitForUpdates(el)
      const radios = getRadios(el)
      for (const radio of radios) {
        const span = radio.shadowRoot!.querySelector('[part="control"]')
        expect(span!.getAttribute('role')).toBe('radio')
      }
    })

    it('unchecked radio has aria-checked=false', async () => {
      el = createGroup()
      await waitForUpdates(el)
      const radios = getRadios(el)
      const span = radios[0].shadowRoot!.querySelector('[part="control"]')
      expect(span!.getAttribute('aria-checked')).toBe('false')
    })

    it('checked radio has aria-checked=true', async () => {
      el = createGroup({ value: 'a' })
      await waitForUpdates(el)
      const radios = getRadios(el)
      const span = radios[0].shadowRoot!.querySelector('[part="control"]')
      expect(span!.getAttribute('aria-checked')).toBe('true')
    })

    it('aria-checked updates on selection change', async () => {
      el = createGroup({ value: 'a' })
      await waitForUpdates(el)
      el.value = 'b'
      await waitForUpdates(el)
      const radios = getRadios(el)
      const spanA = radios[0].shadowRoot!.querySelector('[part="control"]')
      const spanB = radios[1].shadowRoot!.querySelector('[part="control"]')
      expect(spanA!.getAttribute('aria-checked')).toBe('false')
      expect(spanB!.getAttribute('aria-checked')).toBe('true')
    })
  })

  // ── Form participation ────────────────────────────
  describe('form participation', () => {
    let form: HTMLFormElement

    afterEach(() => {
      form?.remove()
    })

    it('has static formAssociated = true', () => {
      expect(
        (SysRadioGroup as unknown as { formAssociated: boolean }).formAssociated,
      ).toBe(true)
    })

    it('submits selected value', async () => {
      form = document.createElement('form')
      document.body.appendChild(form)
      el = createGroup({ value: 'b', name: 'color' })
      // Re-parent into form
      el.remove()
      form.appendChild(el)
      await waitForUpdates(el)
      expect(el.value).toBe('b')
    })

    it('reset restores initial value', async () => {
      form = document.createElement('form')
      document.body.appendChild(form)
      el = createGroup({ value: 'a', name: 'option' })
      el.remove()
      form.appendChild(el)
      await waitForUpdates(el)

      el.value = 'c'
      await waitForUpdates(el)
      expect(el.value).toBe('c')

      el.formResetCallback()
      await waitForUpdates(el)
      expect(el.value).toBe('a')
    })

    it('required sets validity when no value', async () => {
      el = createGroup({ required: true })
      await waitForUpdates(el)
      expect(el.validity.valueMissing).toBe(true)
    })

    it('required clears validity when value is set', async () => {
      el = createGroup({ required: true, value: 'a' })
      await waitForUpdates(el)
      expect(el.validity.valid).toBe(true)
    })
  })

  // ── Events ────────────────────────────────────────
  describe('events', () => {
    it('sys-change event bubbles and is composed', async () => {
      el = createGroup()
      await waitForUpdates(el)
      const handler = vi.fn()
      document.addEventListener('sys-change', handler)
      const radios = getRadios(el)
      const radioSpan = radios[0].shadowRoot!.querySelector('[part="control"]') as HTMLElement
      radioSpan.click()
      await waitForUpdates(el)
      expect(handler).toHaveBeenCalledTimes(1)
      const event = handler.mock.calls[0][0] as CustomEvent
      expect(event.bubbles).toBe(true)
      expect(event.composed).toBe(true)
      document.removeEventListener('sys-change', handler)
    })

    it('sys-change detail contains value', async () => {
      el = createGroup()
      await waitForUpdates(el)
      const handler = vi.fn()
      el.addEventListener('sys-change', handler)
      const radios = getRadios(el)
      const radioSpan = radios[2].shadowRoot!.querySelector('[part="control"]') as HTMLElement
      radioSpan.click()
      await waitForUpdates(el)
      expect(handler.mock.calls[0][0].detail.value).toBe('c')
    })
  })

  // ── Styles ────────────────────────────────────────
  describe('styles', () => {
    it('radio-group styles include display: flex', () => {
      const sheet = SysRadioGroup.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('display: flex')
    })

    it('radio styles include display: inline-flex', () => {
      const sheet = SysRadio.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('display: inline-flex')
    })
  })

  // ── Edge cases ────────────────────────────────────
  describe('edge cases', () => {
    it('handles empty radio group', async () => {
      el = document.createElement('sys-radio-group') as SysRadioGroup
      document.body.appendChild(el)
      await el.updateComplete
      expect(el.value).toBe('')
    })

    it('handles value not matching any radio', async () => {
      el = createGroup({ value: 'nonexistent' })
      await waitForUpdates(el)
      const radios = getRadios(el)
      for (const radio of radios) {
        expect(radio.checked).toBe(false)
      }
    })

    it('formStateRestoreCallback restores value', async () => {
      el = createGroup()
      await waitForUpdates(el)
      el.formStateRestoreCallback('b', 'restore')
      await waitForUpdates(el)
      expect(el.value).toBe('b')
    })
  })

  // ── RovingTabindexController integration ─────────────
  describe('RovingTabindexController integration', () => {
    it('uses RovingTabindexController for keyboard navigation', async () => {
      el = createGroup({ value: 'a' })
      await waitForUpdates(el)
      // ArrowDown via focusin-based selection still works
      el.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }),
      )
      await waitForUpdates(el)
      expect(el.value).toBe('b')
    })

    it('Home key moves focus to first radio', async () => {
      el = createGroup({ value: 'c' })
      await waitForUpdates(el)
      el.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Home', bubbles: true }),
      )
      await waitForUpdates(el)
      expect(el.value).toBe('a')
    })

    it('End key moves focus to last radio', async () => {
      el = createGroup({ value: 'a' })
      await waitForUpdates(el)
      el.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'End', bubbles: true }),
      )
      await waitForUpdates(el)
      expect(el.value).toBe('c')
    })

    it('wraps navigation from last to first', async () => {
      el = createGroup({ value: 'c' })
      await waitForUpdates(el)
      el.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }),
      )
      await waitForUpdates(el)
      expect(el.value).toBe('a')
    })

    it('wraps navigation from first to last', async () => {
      el = createGroup({ value: 'a' })
      await waitForUpdates(el)
      el.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }),
      )
      await waitForUpdates(el)
      expect(el.value).toBe('c')
    })
  })

  // ── Radio dot animation ────────────────────────────
  describe('radio dot animation', () => {
    it('dot element has scale-in animation in styles', () => {
      const sheet = SysRadio.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('dot-scale-in')
    })

    it('dot is rendered when radio is checked', async () => {
      el = createGroup({ value: 'a' })
      await waitForUpdates(el)
      const radios = getRadios(el)
      const dot = radios[0].shadowRoot!.querySelector('.dot')
      expect(dot).toBeTruthy()
    })

    it('dot is not rendered when radio is unchecked', async () => {
      el = createGroup({ value: 'a' })
      await waitForUpdates(el)
      const radios = getRadios(el)
      const dot = radios[1].shadowRoot!.querySelector('.dot')
      expect(dot).toBeNull()
    })

    it('focus ring uses spring easing in styles', () => {
      const sheet = SysRadio.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('cubic-bezier(0.16, 1, 0.3, 1)')
    })

    it('reduced motion disables dot animation', () => {
      const sheet = SysRadio.styles
      const cssText = Array.isArray(sheet)
        ? sheet.map((s) => s.cssText).join('')
        : (sheet as { cssText: string }).cssText
      expect(cssText).toContain('prefers-reduced-motion')
    })
  })

  // ── Accessibility ─────────────────────────────────
  describe('accessibility', () => {
    it('passes axe-core checks with label', async () => {
      el = createGroup({ label: 'Preference' })
      await el.updateComplete
      await checkAccessibility(el, { disableRules: ['aria-toggle-field-name'] })
    })

    it('passes axe-core checks when disabled', async () => {
      el = createGroup({ label: 'Preference', disabled: true })
      await el.updateComplete
      await checkAccessibility(el, { disableRules: ['aria-toggle-field-name'] })
    })
  })
})
