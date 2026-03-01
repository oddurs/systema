/**
 * Dispatches a custom event from the given element with `bubbles` and `composed`
 * set to `true` so the event crosses shadow DOM boundaries.
 *
 * @param el - The element to dispatch the event from.
 * @param name - The event name (e.g. `'sys-change'`).
 * @param detail - Optional detail payload attached to the event.
 * @param options - Optional overrides. Set `cancelable` to allow `preventDefault()`.
 * @returns `true` if the event was not cancelled, `false` otherwise.
 */
export function emit(
  el: HTMLElement,
  name: string,
  detail?: unknown,
  options?: { cancelable?: boolean },
): boolean {
  const event = new CustomEvent(name, {
    bubbles: true,
    composed: true,
    cancelable: options?.cancelable ?? false,
    detail,
  })
  return el.dispatchEvent(event)
}
