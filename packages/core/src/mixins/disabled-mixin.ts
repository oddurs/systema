import { property } from 'lit/decorators.js'
import type { LitElement, PropertyValues } from 'lit'
import type { Constructor } from '../types.js'

/**
 * Adds a `disabled` boolean property with host attribute reflection and ARIA support.
 *
 * When disabled:
 * - Sets `aria-disabled="true"` on the host element.
 * - The host attribute `[disabled]` is reflected for CSS styling
 *   (`:host([disabled]) { pointer-events: none; }`).
 * - Removes the element from the tab order by setting `tabindex="-1"`.
 *
 * @example
 * ```ts
 * class MyComponent extends DisabledMixin(SysBaseElement) {
 *   // this.disabled is available
 * }
 * ```
 */
export function DisabledMixin<T extends Constructor<LitElement>>(Base: T) {
  class DisabledElement extends Base {
    /** Whether the component is disabled. */
    @property({ type: Boolean, reflect: true })
    accessor disabled = false

    override updated(changed: PropertyValues): void {
      super.updated(changed)

      if (changed.has('disabled')) {
        this.setAttribute('aria-disabled', String(this.disabled))

        // Only manipulate tabindex when disabled actually transitions,
        // not on the initial render (where the old value is undefined).
        const wasDisabled = changed.get('disabled')
        if (wasDisabled === undefined && !this.disabled) return

        if (this.disabled) {
          this.#cachedTabIndex = this.getAttribute('tabindex')
          this.setAttribute('tabindex', '-1')
        } else if (this.#cachedTabIndex !== null) {
          this.setAttribute('tabindex', this.#cachedTabIndex)
        } else {
          this.removeAttribute('tabindex')
        }
      }
    }

    #cachedTabIndex: string | null = null
  }

  return DisabledElement as Constructor<{ disabled: boolean }> & T
}
