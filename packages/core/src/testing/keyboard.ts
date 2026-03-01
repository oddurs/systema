/**
 * Keyboard event simulation helpers for component testing.
 *
 * Dispatches synthetic keyboard events on elements for testing
 * keyboard navigation and interaction patterns.
 */

interface KeyOptions {
  /** Whether the Shift key is held */
  shiftKey?: boolean
  /** Whether the Ctrl key is held */
  ctrlKey?: boolean
  /** Whether the Alt key is held */
  altKey?: boolean
  /** Whether the Meta key is held */
  metaKey?: boolean
}

function createKeyboardEvent(
  type: string,
  key: string,
  options?: KeyOptions,
): KeyboardEvent {
  return new KeyboardEvent(type, {
    key,
    code: keyToCode(key),
    bubbles: true,
    cancelable: true,
    composed: true,
    shiftKey: options?.shiftKey ?? false,
    ctrlKey: options?.ctrlKey ?? false,
    altKey: options?.altKey ?? false,
    metaKey: options?.metaKey ?? false,
  })
}

function keyToCode(key: string): string {
  const map: Record<string, string> = {
    Enter: 'Enter',
    ' ': 'Space',
    Tab: 'Tab',
    Escape: 'Escape',
    ArrowUp: 'ArrowUp',
    ArrowDown: 'ArrowDown',
    ArrowLeft: 'ArrowLeft',
    ArrowRight: 'ArrowRight',
    Backspace: 'Backspace',
    Delete: 'Delete',
    Home: 'Home',
    End: 'End',
  }
  if (map[key]) return map[key]
  if (key.length === 1) return `Key${key.toUpperCase()}`
  return key
}

/**
 * Dispatches keydown and keyup events for the given key on the element.
 */
export function pressKey(
  el: HTMLElement,
  key: string,
  options?: KeyOptions,
): void {
  el.dispatchEvent(createKeyboardEvent('keydown', key, options))
  el.dispatchEvent(createKeyboardEvent('keyup', key, options))
}

/**
 * Dispatches Enter key events on the element.
 */
export function pressEnter(el: HTMLElement, options?: KeyOptions): void {
  pressKey(el, 'Enter', options)
}

/**
 * Dispatches Space key events on the element.
 */
export function pressSpace(el: HTMLElement, options?: KeyOptions): void {
  pressKey(el, ' ', options)
}

/**
 * Dispatches Tab key events on the element.
 */
export function pressTab(el: HTMLElement, options?: KeyOptions): void {
  pressKey(el, 'Tab', options)
}

/**
 * Dispatches Escape key events on the element.
 */
export function pressEscape(el: HTMLElement, options?: KeyOptions): void {
  pressKey(el, 'Escape', options)
}

/**
 * Simulates typing text by dispatching keydown, keypress, and keyup
 * events for each character sequentially.
 */
export function type(el: HTMLElement, text: string): void {
  for (const char of text) {
    el.dispatchEvent(createKeyboardEvent('keydown', char))
    el.dispatchEvent(
      new KeyboardEvent('keypress', {
        key: char,
        code: keyToCode(char),
        bubbles: true,
        cancelable: true,
        composed: true,
      }),
    )
    el.dispatchEvent(createKeyboardEvent('keyup', char))
  }
}
