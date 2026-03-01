import type { SVGTemplateResult } from 'lit'

const iconRegistry = new Map<string, () => SVGTemplateResult>()

/**
 * Register one or more icons in the global registry.
 *
 * @param icons - A record mapping icon names to SVG template functions.
 *
 * @example
 * ```ts
 * import { registerIcons } from '@systema/icons'
 * import { svg } from 'lit'
 *
 * registerIcons({
 *   check: () => svg`<svg viewBox="0 0 24 24">...</svg>`,
 * })
 * ```
 */
export function registerIcons(
  icons: Record<string, () => SVGTemplateResult>,
): void {
  for (const [name, factory] of Object.entries(icons)) {
    iconRegistry.set(name, factory)
  }
}

/**
 * Look up a registered icon by name.
 *
 * @returns The SVG template function, or `undefined` if not registered.
 */
export function getIcon(name: string): (() => SVGTemplateResult) | undefined {
  return iconRegistry.get(name)
}

/**
 * Check whether an icon is registered.
 */
export function hasIcon(name: string): boolean {
  return iconRegistry.has(name)
}
