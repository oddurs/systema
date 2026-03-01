import { describe, it, expect, vi, afterEach } from 'vitest'
import { html, LitElement } from 'lit'
import { customElement } from 'lit/decorators.js'
import {
  fixture,
  fixtureCleanup,
  waitForUpdate,
  aTimeout,
} from '../fixture.js'
import { pressKey, pressEnter, pressSpace, pressTab, pressEscape, type } from '../keyboard.js'
import { createForm, submitForm, getFormData, resetForm } from '../form.js'

// ── Test component ───────────────────────────────────
@customElement('test-fixture-el')
class TestFixtureEl extends LitElement {
  override render() {
    return html`<span>fixture element</span>`
  }
}

// ── fixture() ────────────────────────────────────────
describe('fixture()', () => {
  afterEach(() => {
    fixtureCleanup()
  })

  it('creates an element from HTML and appends to DOM', async () => {
    const el = await fixture<HTMLDivElement>('<div id="test">hello</div>')
    expect(el).toBeInstanceOf(HTMLDivElement)
    expect(el.id).toBe('test')
    expect(el.textContent).toBe('hello')
    expect(document.body.contains(el)).toBe(true)
  })

  it('waits for Lit updateComplete on custom elements', async () => {
    const el = await fixture<TestFixtureEl>(
      '<test-fixture-el></test-fixture-el>',
    )
    expect(el).toBeInstanceOf(TestFixtureEl)
    expect(el.shadowRoot).toBeTruthy()
    expect(el.shadowRoot!.textContent).toContain('fixture element')
  })

  it('throws when template produces no element', async () => {
    await expect(fixture('')).rejects.toThrow(
      'template did not produce an element',
    )
  })
})

// ── fixtureCleanup() ────────────────────────────────
describe('fixtureCleanup()', () => {
  it('removes all fixture elements from DOM', async () => {
    const el1 = await fixture<HTMLDivElement>('<div>one</div>')
    const el2 = await fixture<HTMLDivElement>('<div>two</div>')
    expect(document.body.contains(el1)).toBe(true)
    expect(document.body.contains(el2)).toBe(true)

    fixtureCleanup()

    expect(document.body.contains(el1)).toBe(false)
    expect(document.body.contains(el2)).toBe(false)
  })
})

// ── waitForUpdate() ──────────────────────────────────
describe('waitForUpdate()', () => {
  afterEach(() => {
    fixtureCleanup()
  })

  it('resolves after Lit updateComplete', async () => {
    const el = await fixture<TestFixtureEl>(
      '<test-fixture-el></test-fixture-el>',
    )
    el.requestUpdate()
    await waitForUpdate(el)
    // If we got here without hanging, the promise resolved
    expect(true).toBe(true)
  })

  it('resolves immediately for non-Lit elements', async () => {
    const el = await fixture<HTMLDivElement>('<div>plain</div>')
    await waitForUpdate(el)
    expect(true).toBe(true)
  })
})

// ── aTimeout() ───────────────────────────────────────
describe('aTimeout()', () => {
  it('resolves after the specified delay', async () => {
    const start = Date.now()
    await aTimeout(50)
    const elapsed = Date.now() - start
    expect(elapsed).toBeGreaterThanOrEqual(40) // allow small timing variance
  })
})

// ── keyboard helpers ─────────────────────────────────
describe('keyboard helpers', () => {
  let el: HTMLDivElement

  afterEach(() => {
    el?.remove()
  })

  it('pressKey dispatches keydown and keyup events', () => {
    el = document.createElement('div')
    document.body.appendChild(el)
    const events: string[] = []
    el.addEventListener('keydown', (e) => events.push(`keydown:${e.key}`))
    el.addEventListener('keyup', (e) => events.push(`keyup:${e.key}`))

    pressKey(el, 'Enter')

    expect(events).toEqual(['keydown:Enter', 'keyup:Enter'])
  })

  it('pressEnter dispatches Enter key events', () => {
    el = document.createElement('div')
    document.body.appendChild(el)
    const handler = vi.fn()
    el.addEventListener('keydown', handler)

    pressEnter(el)

    expect(handler).toHaveBeenCalledTimes(1)
    expect(handler.mock.calls[0][0].key).toBe('Enter')
  })

  it('pressSpace dispatches Space key events', () => {
    el = document.createElement('div')
    document.body.appendChild(el)
    const handler = vi.fn()
    el.addEventListener('keydown', handler)

    pressSpace(el)

    expect(handler).toHaveBeenCalledTimes(1)
    expect(handler.mock.calls[0][0].key).toBe(' ')
  })

  it('pressTab dispatches Tab key events', () => {
    el = document.createElement('div')
    document.body.appendChild(el)
    const handler = vi.fn()
    el.addEventListener('keydown', handler)

    pressTab(el)

    expect(handler).toHaveBeenCalledTimes(1)
    expect(handler.mock.calls[0][0].key).toBe('Tab')
  })

  it('pressEscape dispatches Escape key events', () => {
    el = document.createElement('div')
    document.body.appendChild(el)
    const handler = vi.fn()
    el.addEventListener('keydown', handler)

    pressEscape(el)

    expect(handler).toHaveBeenCalledTimes(1)
    expect(handler.mock.calls[0][0].key).toBe('Escape')
  })

  it('pressKey supports modifier keys', () => {
    el = document.createElement('div')
    document.body.appendChild(el)
    const handler = vi.fn()
    el.addEventListener('keydown', handler)

    pressKey(el, 'Tab', { shiftKey: true })

    const event = handler.mock.calls[0][0] as KeyboardEvent
    expect(event.key).toBe('Tab')
    expect(event.shiftKey).toBe(true)
  })

  it('type dispatches keydown, keypress, keyup for each character', () => {
    el = document.createElement('div')
    document.body.appendChild(el)
    const events: string[] = []
    el.addEventListener('keydown', (e) => events.push(`keydown:${e.key}`))
    el.addEventListener('keypress', (e) => events.push(`keypress:${e.key}`))
    el.addEventListener('keyup', (e) => events.push(`keyup:${e.key}`))

    type(el, 'ab')

    expect(events).toEqual([
      'keydown:a',
      'keypress:a',
      'keyup:a',
      'keydown:b',
      'keypress:b',
      'keyup:b',
    ])
  })
})

// ── form helpers ─────────────────────────────────────
describe('form helpers', () => {
  let form: HTMLFormElement

  afterEach(() => {
    form?.remove()
  })

  it('createForm creates and appends a form with innerHTML', () => {
    form = createForm('<input name="test" value="hello" />')
    expect(form).toBeInstanceOf(HTMLFormElement)
    expect(document.body.contains(form)).toBe(true)
    expect(form.querySelector('input')).toBeTruthy()
  })

  it('getFormData extracts form values', () => {
    form = createForm(
      '<input name="first" value="Alice" /><input name="last" value="Smith" />',
    )
    const data = getFormData(form)
    expect(data.get('first')).toBe('Alice')
    expect(data.get('last')).toBe('Smith')
  })

  it('submitForm triggers submit event and returns it', () => {
    form = createForm('<input name="x" value="1" />')
    const event = submitForm(form)
    expect(event).toBeInstanceOf(Event)
    expect(event.type).toBe('submit')
  })

  it('resetForm triggers reset on the form', () => {
    form = createForm('<input name="field" value="initial" />')
    const input = form.querySelector('input') as HTMLInputElement
    input.value = 'modified'
    expect(input.value).toBe('modified')

    resetForm(form)

    expect(input.value).toBe('initial')
  })
})
