import { property } from 'lit/decorators.js'
import type { LitElement, PropertyValues } from 'lit'
import type { Constructor } from '../types.js'

/**
 * Adds a `loading` boolean property with host attribute reflection and ARIA support.
 *
 * When loading:
 * - Sets `aria-busy="true"` on the host element.
 * - Suppresses click events to prevent user interaction.
 *
 * @example
 * ```ts
 * class MyComponent extends LoadingMixin(SysBaseElement) {
 *   // this.loading is available
 * }
 * ```
 */
export function LoadingMixin<T extends Constructor<LitElement>>(Base: T) {
  class LoadingElement extends Base {
    /** Whether the component is in a loading state. */
    @property({ type: Boolean, reflect: true })
    accessor loading = false

    override connectedCallback(): void {
      super.connectedCallback()
      this.addEventListener('click', this.#suppressClick, true)
    }

    override disconnectedCallback(): void {
      this.removeEventListener('click', this.#suppressClick, true)
      super.disconnectedCallback()
    }

    override updated(changed: PropertyValues): void {
      super.updated(changed)

      if (changed.has('loading')) {
        this.setAttribute('aria-busy', String(this.loading))
      }
    }

    #suppressClick = (e: Event): void => {
      if (this.loading) {
        e.preventDefault()
        e.stopImmediatePropagation()
      }
    }
  }

  return LoadingElement as Constructor<{ loading: boolean }> & T
}
