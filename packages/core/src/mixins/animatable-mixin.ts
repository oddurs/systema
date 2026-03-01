import type { LitElement } from 'lit'
import type { Constructor } from '../types.js'
import { getAnimation } from '../animation-registry.js'

/**
 * Adds an `animate(name)` method that plays a named animation from the registry.
 *
 * The animation is resolved from the registry using the element's tag name
 * and the provided animation name. Instance overrides (via `setAnimation`)
 * take priority over default animations (via `setDefaultAnimation`).
 *
 * Handles `prefers-reduced-motion` and RTL direction automatically via
 * the animation registry.
 *
 * @example
 * ```ts
 * class SysDialog extends AnimatableMixin(SysBaseElement) {
 *   async open() {
 *     this.hidden = false
 *     await this.animate('dialog.show')
 *   }
 *
 *   async close() {
 *     await this.animate('dialog.hide')
 *     this.hidden = true
 *   }
 * }
 * ```
 */
export interface AnimatableMixinInterface {
  /** Play a named animation from the registry. Returns a promise that resolves when complete. */
  animate(name: string): Promise<void>
}

export function AnimatableMixin<T extends Constructor<LitElement>>(Base: T) {
  class AnimatableElement extends Base {
    /**
     * Plays a named animation from the registry on this element.
     *
     * Resolves immediately if:
     * - No animation is registered for the given name.
     * - The user prefers reduced motion (the registry returns a 0-duration animation).
     *
     * @param name - The animation name (e.g. `'dialog.show'`).
     * @returns A promise that resolves when the animation finishes.
     */
    override animate(name: string): Promise<void>
    override animate(
      keyframes: Keyframe[] | PropertyIndexedKeyframes | null,
      options?: number | KeyframeAnimationOptions,
    ): Animation
    override animate(
      nameOrKeyframes: string | Keyframe[] | PropertyIndexedKeyframes | null,
      options?: number | KeyframeAnimationOptions,
    ): Promise<void> | Animation {
      // Pass through to native Element.animate when called with keyframes
      if (typeof nameOrKeyframes !== 'string') {
        return super.animate(nameOrKeyframes, options)
      }

      const config = getAnimation(this, nameOrKeyframes)
      if (!config) return Promise.resolve()

      const animation = super.animate(config.keyframes, config.options)
      return animation.finished.then(() => undefined)
    }
  }

  return AnimatableElement as Constructor<AnimatableMixinInterface> & T
}
