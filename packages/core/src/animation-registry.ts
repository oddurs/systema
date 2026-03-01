import type { LitElement } from 'lit'

/** Configuration for a named animation. */
export interface AnimationConfig {
  keyframes: Keyframe[]
  options: KeyframeAnimationOptions
  /** Optional keyframes for RTL direction. */
  rtlKeyframes?: Keyframe[]
}

/** Internal map: component tag → animation name → config */
const defaultAnimations = new Map<string, Map<string, AnimationConfig>>()

/** Instance-level overrides: element → animation name → config */
const instanceAnimations = new WeakMap<Element, Map<string, AnimationConfig>>()

/** Returns true when the user prefers reduced motion. */
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Sets the default animation for a component tag. All instances of the
 * component will use this animation unless overridden per-instance.
 *
 * @param componentTag - The custom element tag name (e.g. `'sys-dialog'`).
 * @param animationName - The animation name (e.g. `'dialog.show'`).
 * @param config - The keyframes and options for the animation.
 */
export function setDefaultAnimation(
  componentTag: string,
  animationName: string,
  config: AnimationConfig,
): void {
  let tagMap = defaultAnimations.get(componentTag)
  if (!tagMap) {
    tagMap = new Map()
    defaultAnimations.set(componentTag, tagMap)
  }
  tagMap.set(animationName, config)
}

/**
 * Sets an animation override for a specific element instance.
 *
 * @param element - The target element.
 * @param animationName - The animation name.
 * @param config - The keyframes and options.
 */
export function setAnimation(
  element: Element,
  animationName: string,
  config: AnimationConfig,
): void {
  let elMap = instanceAnimations.get(element)
  if (!elMap) {
    elMap = new Map()
    instanceAnimations.set(element, elMap)
  }
  elMap.set(animationName, config)
}

/**
 * Resolves the animation config for an element and animation name.
 *
 * Lookup order:
 * 1. Instance override (setAnimation)
 * 2. Default for the component tag (setDefaultAnimation)
 * 3. null if not found
 *
 * When `prefers-reduced-motion: reduce` is active, returns a zero-duration
 * animation so the element still transitions state without visible motion.
 *
 * When the element has `dir="rtl"` (or inherits it), `rtlKeyframes` will
 * be used instead of `keyframes` when available.
 */
export function getAnimation(
  element: Element,
  animationName: string,
): AnimationConfig | null {
  // Instance override first
  const instanceConfig = instanceAnimations.get(element)?.get(animationName)
  const tagConfig = defaultAnimations.get(element.tagName.toLowerCase())?.get(animationName)
  const config = instanceConfig ?? tagConfig ?? null

  if (!config) return null

  // Determine direction
  const isRtl = getComputedDirection(element) === 'rtl'
  const keyframes = isRtl && config.rtlKeyframes ? config.rtlKeyframes : config.keyframes

  // Reduced motion: collapse to zero-duration with no visual keyframes
  if (prefersReducedMotion()) {
    return {
      keyframes: [keyframes[keyframes.length - 1] ?? {}],
      options: { ...config.options, duration: 0 },
    }
  }

  return { keyframes, options: config.options }
}

/** Gets the computed direction of an element. */
function getComputedDirection(element: Element): string {
  // Check closest dir attribute up the tree
  const closest = element.closest('[dir]')
  if (closest) {
    return closest.getAttribute('dir') ?? 'ltr'
  }
  return document.documentElement.dir || 'ltr'
}

/**
 * Runs a named animation on an element. Returns a promise that resolves
 * when the animation finishes.
 *
 * If no animation is registered or motion is reduced, resolves immediately.
 */
export function runAnimation(
  element: Element,
  animationName: string,
): Promise<void> {
  const config = getAnimation(element, animationName)
  if (!config) return Promise.resolve()

  const animation = element.animate(config.keyframes, config.options)
  return animation.finished.then(() => undefined)
}

/**
 * Clears the instance-level animation override for a specific element.
 */
export function clearAnimation(
  element: Element,
  animationName: string,
): void {
  instanceAnimations.get(element)?.delete(animationName)
}

/**
 * Clears all instance-level animation overrides for an element.
 */
export function clearAnimations(element: Element): void {
  instanceAnimations.delete(element)
}

/**
 * Clears all default animations for a component tag.
 */
export function clearDefaultAnimations(componentTag: string): void {
  defaultAnimations.delete(componentTag)
}
