import { describe, it, expect } from 'vitest'
import { queryAssignedElements, getTextContent } from '../utilities/dom.js'

describe('queryAssignedElements', () => {
  it('returns assigned elements from a slot', () => {
    // Create a host with shadow DOM and a slot
    const host = document.createElement('div')
    const shadow = host.attachShadow({ mode: 'open' })
    const slot = document.createElement('slot')
    shadow.appendChild(slot)

    const child1 = document.createElement('span')
    child1.className = 'item'
    const child2 = document.createElement('div')
    child2.className = 'other'
    host.appendChild(child1)
    host.appendChild(child2)

    document.body.appendChild(host)

    const elements = queryAssignedElements(slot)
    expect(elements.length).toBe(2)

    host.remove()
  })

  it('filters by selector', () => {
    const host = document.createElement('div')
    const shadow = host.attachShadow({ mode: 'open' })
    const slot = document.createElement('slot')
    shadow.appendChild(slot)

    const child1 = document.createElement('span')
    child1.className = 'item'
    const child2 = document.createElement('div')
    child2.className = 'other'
    host.appendChild(child1)
    host.appendChild(child2)

    document.body.appendChild(host)

    const filtered = queryAssignedElements(slot, '.item')
    expect(filtered.length).toBe(1)
    expect(filtered[0]).toBe(child1)

    host.remove()
  })

  it('returns empty array when no elements assigned', () => {
    const host = document.createElement('div')
    const shadow = host.attachShadow({ mode: 'open' })
    const slot = document.createElement('slot')
    shadow.appendChild(slot)

    document.body.appendChild(host)

    const elements = queryAssignedElements(slot)
    expect(elements).toEqual([])

    host.remove()
  })
})

describe('getTextContent', () => {
  it('returns text content of element', () => {
    const el = document.createElement('div')
    el.textContent = 'Hello World'
    expect(getTextContent(el)).toBe('Hello World')
  })

  it('returns nested text content', () => {
    const el = document.createElement('div')
    const span = document.createElement('span')
    span.textContent = 'nested'
    el.appendChild(document.createTextNode('before '))
    el.appendChild(span)
    el.appendChild(document.createTextNode(' after'))
    expect(getTextContent(el)).toBe('before nested after')
  })

  it('returns empty string for empty element', () => {
    const el = document.createElement('div')
    expect(getTextContent(el)).toBe('')
  })

  it('extracts text from slotted content', () => {
    const host = document.createElement('div')
    const shadow = host.attachShadow({ mode: 'open' })
    const slot = document.createElement('slot')
    shadow.appendChild(slot)

    const child = document.createElement('span')
    child.textContent = 'slotted text'
    host.appendChild(child)

    document.body.appendChild(host)

    // getTextContent on the shadow DOM (containing the slot)
    const text = getTextContent(shadow as unknown as HTMLElement)
    // The slot element should be found and its assigned nodes read
    expect(text).toContain('slotted text')

    host.remove()
  })
})
