import { LitElement } from 'lit'
import { emit } from './utilities/events.js'

/**
 * Base class for all Systema components.
 *
 * Extends `LitElement` with shared behavior:
 * - `emit()` helper to dispatch `CustomEvent`s with `bubbles` and `composed`.
 * - Common lifecycle hooks that subclasses can rely on.
 *
 * Every `sys-*` component should extend this class instead of `LitElement` directly.
 *
 * @example
 * ```ts
 * import { SysBaseElement } from '@systema/core'
 * import { customElement } from 'lit/decorators.js'
 *
 * @customElement('sys-example')
 * export class SysExample extends SysBaseElement {
 *   override render() { ... }
 * }
 * ```
 */
export class SysBaseElement extends LitElement {
  /**
   * Returns `true` when the component's resolved direction is left-to-right.
   * Useful for JS-level direction checks (e.g. reversing slider drag direction in RTL).
   */
  get isLTR(): boolean {
    return this.matches(':dir(ltr)')
  }

  /**
   * Dispatches a custom event with `bubbles: true` and `composed: true`.
   *
   * @param name - The event name (e.g. `'sys-change'`).
   * @param detail - Optional detail payload.
   * @param options - Optional overrides (e.g. `{ cancelable: true }`).
   * @returns `true` if the event was not cancelled.
   */
  protected emit(
    name: string,
    detail?: unknown,
    options?: { cancelable?: boolean },
  ): boolean {
    return emit(this, name, detail, options)
  }
}
