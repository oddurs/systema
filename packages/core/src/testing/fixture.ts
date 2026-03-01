/**
 * DOM fixture helpers for component testing.
 *
 * Creates elements from templates, appends them to the DOM,
 * and provides cleanup utilities.
 */

const fixtureElements: HTMLElement[] = []

/**
 * Creates an element from an HTML string, appends it to the document body,
 * and waits for it to complete any Lit update cycle.
 *
 * @param html - HTML string to create the element from
 * @returns The first element child of the rendered template
 */
export async function fixture<T extends HTMLElement>(html: string): Promise<T> {
  const container = document.createElement('div')
  container.innerHTML = html
  const el = container.firstElementChild as T
  if (!el) {
    throw new Error('fixture(): template did not produce an element')
  }
  document.body.appendChild(el)
  fixtureElements.push(el)

  // Wait for Lit updateComplete if available
  if ('updateComplete' in el) {
    await (el as unknown as { updateComplete: Promise<boolean> }).updateComplete
  }

  return el
}

/**
 * Removes all fixture elements from the DOM.
 * Call this in afterEach() to prevent test pollution.
 */
export function fixtureCleanup(): void {
  for (const el of fixtureElements) {
    el.remove()
  }
  fixtureElements.length = 0
}

/**
 * Waits for a Lit element's updateComplete promise to resolve.
 */
export async function waitForUpdate(el: HTMLElement): Promise<void> {
  if ('updateComplete' in el) {
    await (el as unknown as { updateComplete: Promise<boolean> }).updateComplete
  }
}

/**
 * Returns a promise that resolves after the given number of milliseconds.
 */
export function aTimeout(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
