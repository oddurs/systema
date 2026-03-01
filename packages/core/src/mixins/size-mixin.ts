import { property } from 'lit/decorators.js'
import type { LitElement } from 'lit'
import type { Constructor, Size } from '../types.js'

/**
 * Adds a `size` property with host attribute reflection.
 *
 * Defaults to `'md'`. Reflects to the `size` attribute on the host element
 * so it can be used as a CSS selector: `:host([size="sm"])`.
 *
 * @example
 * ```ts
 * class MyComponent extends SizeMixin(SysBaseElement) {
 *   // this.size is available as 'sm' | 'md' | 'lg'
 * }
 * ```
 */
export function SizeMixin<T extends Constructor<LitElement>>(Base: T) {
  class SizedElement extends Base {
    /** The size variant of the component. */
    @property({ type: String, reflect: true })
    accessor size: Size = 'md'
  }

  return SizedElement as Constructor<{ size: Size }> & T
}
