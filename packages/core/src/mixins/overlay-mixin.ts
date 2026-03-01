import { property } from 'lit/decorators.js'
import type { LitElement } from 'lit'
import type { Constructor } from '../types.js'
import { getAnimation } from '../animation-registry.js'
import { emit } from '../utilities/events.js'

/** Source that triggered a close request. */
export type CloseSource = 'close-button' | 'keyboard' | 'backdrop'

export interface OverlayMixinInterface {
  /** Whether the overlay is open. */
  open: boolean
  /** Show the overlay with lifecycle events and animations. */
  show(): Promise<void>
  /** Hide the overlay with lifecycle events and animations. */
  hide(): Promise<void>
  /** Toggle the overlay open/closed. */
  toggle(): Promise<void>
  /** Request to close with a source. Can be cancelled for deny-close. */
  requestClose(source: CloseSource): Promise<void>
}

/**
 * Adds standardized overlay lifecycle to a component.
 *
 * Events fired in order:
 * 1. `sys-show` (cancelable) — before open animation starts
 * 2. `sys-after-show` — after open animation completes
 * 3. `sys-request-close` (cancelable, detail: { source }) — close requested
 * 4. `sys-hide` (cancelable) — before close animation starts
 * 5. `sys-after-hide` — after close animation completes
 *
 * If `sys-request-close` is cancelled, a deny-close animation plays.
 * If `sys-show` is cancelled, the overlay does not open.
 * If `sys-hide` is cancelled, the overlay does not close.
 *
 * Animation names looked up from the registry:
 * - `overlay.show` — open animation
 * - `overlay.hide` — close animation
 * - `overlay.deny-close` — deny-close animation
 *
 * @example
 * ```ts
 * class SysDialog extends OverlayMixin(AnimatableMixin(SysBaseElement)) {
 *   // this.open, this.show(), this.hide(), this.toggle(), this.requestClose()
 * }
 * ```
 */
export function OverlayMixin<T extends Constructor<LitElement>>(Base: T) {
  class OverlayElement extends Base {
    /** Whether the overlay is currently open. */
    @property({ type: Boolean, reflect: true })
    accessor open = false

    /**
     * Show the overlay. Fires `sys-show` (cancelable) before the animation,
     * and `sys-after-show` after the animation completes.
     */
    async show(): Promise<void> {
      if (this.open) return

      // Fire cancelable sys-show
      const allowed = emit(this, 'sys-show', undefined, { cancelable: true })
      if (!allowed) return

      this.open = true

      // Run show animation
      await this.#runOverlayAnimation('overlay.show')

      emit(this, 'sys-after-show')
    }

    /**
     * Hide the overlay. Fires `sys-hide` (cancelable) before the animation,
     * and `sys-after-hide` after the animation completes.
     */
    async hide(): Promise<void> {
      if (!this.open) return

      // Fire cancelable sys-hide
      const allowed = emit(this, 'sys-hide', undefined, { cancelable: true })
      if (!allowed) return

      // Run hide animation
      await this.#runOverlayAnimation('overlay.hide')

      this.open = false

      emit(this, 'sys-after-hide')
    }

    /** Toggle the overlay open/closed. */
    async toggle(): Promise<void> {
      if (this.open) {
        await this.hide()
      } else {
        await this.show()
      }
    }

    /**
     * Request to close the overlay from a specific source. Fires
     * `sys-request-close` (cancelable) with the source in the detail.
     *
     * If cancelled, plays the deny-close animation.
     * If not cancelled, proceeds to `hide()`.
     */
    async requestClose(source: CloseSource): Promise<void> {
      const allowed = emit(this, 'sys-request-close', { source }, { cancelable: true })
      if (!allowed) {
        // Denied — play deny-close animation
        await this.#runOverlayAnimation('overlay.deny-close')
        return
      }
      await this.hide()
    }

    /**
     * Run a named animation from the registry on this element.
     * Resolves immediately if no animation registered or reduced motion.
     */
    async #runOverlayAnimation(name: string): Promise<void> {
      const config = getAnimation(this, name)
      if (!config) return

      if (typeof Element.prototype.animate !== 'function') return

      const animation = Element.prototype.animate.call(this, config.keyframes, config.options)
      await animation.finished
    }
  }

  return OverlayElement as Constructor<OverlayMixinInterface> & T
}
