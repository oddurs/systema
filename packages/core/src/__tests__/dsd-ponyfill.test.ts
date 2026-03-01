import { describe, it, expect } from 'vitest'
import { applyDsd } from '../dsd-ponyfill.js'

describe('applyDsd', () => {
  it('attaches shadow root from template[shadowrootmode]', () => {
    const host = document.createElement('div')
    host.innerHTML = '<template shadowrootmode="open"><p>shadow content</p></template>'
    document.body.appendChild(host)

    applyDsd()

    expect(host.shadowRoot).toBeTruthy()
    expect(host.shadowRoot!.innerHTML).toBe('<p>shadow content</p>')
    // Template should be removed after ponyfill
    expect(host.querySelector('template')).toBeNull()

    host.remove()
  })

  it('supports closed shadow roots', () => {
    const host = document.createElement('div')
    host.innerHTML = '<template shadowrootmode="closed"><p>closed</p></template>'
    document.body.appendChild(host)

    applyDsd()

    // Closed shadow root is not accessible via host.shadowRoot
    expect(host.shadowRoot).toBeNull()
    // But the template should still be removed
    expect(host.querySelector('template')).toBeNull()

    host.remove()
  })

  it('works on a specific root', () => {
    const container = document.createElement('div')
    const shadow = container.attachShadow({ mode: 'open' })
    const host = document.createElement('div')
    host.innerHTML = '<template shadowrootmode="open"><span>nested</span></template>'
    shadow.appendChild(host)

    document.body.appendChild(container)

    applyDsd(shadow)

    expect(host.shadowRoot).toBeTruthy()
    expect(host.shadowRoot!.innerHTML).toBe('<span>nested</span>')

    container.remove()
  })

  it('does nothing when no templates exist', () => {
    const el = document.createElement('div')
    el.textContent = 'no templates here'
    document.body.appendChild(el)

    // Should not throw
    applyDsd()

    el.remove()
  })
})
