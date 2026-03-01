/**
 * Returns the elements assigned to a `<slot>`, optionally filtered by a CSS selector.
 *
 * @param slot - The `<slot>` element to query.
 * @param selector - An optional CSS selector to filter assigned elements.
 * @returns An array of matching elements.
 */
export function queryAssignedElements(
  slot: HTMLSlotElement,
  selector?: string,
): Element[] {
  const elements = slot.assignedElements({ flatten: true })
  if (!selector) return elements
  return elements.filter((el) => el.matches(selector))
}

/**
 * Returns the flattened text content of an element, including text from
 * slotted children (traverses assigned nodes of any `<slot>` elements).
 *
 * @param el - The element whose text content to extract.
 * @returns The concatenated text content.
 */
export function getTextContent(el: HTMLElement): string {
  const parts: string[] = []

  for (const node of el.childNodes) {
    if (node.nodeType === Node.TEXT_NODE) {
      parts.push(node.textContent ?? '')
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      const child = node as HTMLElement
      if (child.localName === 'slot') {
        const assigned = (child as HTMLSlotElement).assignedNodes({ flatten: true })
        for (const assignedNode of assigned) {
          parts.push(assignedNode.textContent ?? '')
        }
      } else {
        parts.push(getTextContent(child))
      }
    }
  }

  return parts.join('')
}
