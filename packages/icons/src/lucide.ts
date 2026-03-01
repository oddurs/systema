import { svg, type SVGTemplateResult } from 'lit'
import { unsafeSVG } from 'lit/directives/unsafe-svg.js'
import { registerIcons } from './registry.js'

/**
 * Defines an icon from raw Lucide SVG inner content.
 *
 * Used to create icon factory functions compatible with the
 * `@systema/icons` registry from raw SVG path/shape data.
 */
export interface LucideIconDefinition {
  /** The kebab-case registry name (e.g. 'arrow-left'). */
  name: string
  /**
   * The inner SVG content (paths, circles, etc.) — everything
   * between the opening and closing `<svg>` tags.
   */
  svgContent: string
}

const LUCIDE_SVG_ATTRS =
  'xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'

/**
 * Create an icon factory function from raw SVG inner content.
 *
 * The returned function produces a Lit `SVGTemplateResult` wrapped
 * in the standard Lucide SVG attributes (24×24 viewBox, stroke style).
 *
 * @example
 * ```ts
 * import { createLucideIcon, registerLucideIcon } from '@systema/icons/lucide'
 *
 * // Create a single icon factory
 * const myIcon = createLucideIcon('<path d="M20 6 9 17l-5-5" />')
 *
 * // Or register it in the global icon registry
 * registerLucideIcon('my-icon', '<path d="M20 6 9 17l-5-5" />')
 * ```
 */
export function createLucideIcon(svgContent: string): () => SVGTemplateResult {
  // Build the full SVG string once, then return a factory that renders it.
  const fullSvg = `<svg ${LUCIDE_SVG_ATTRS}>${svgContent}</svg>`
  return () => svg`${unsafeSVG(fullSvg)}`
}

/**
 * Register a single Lucide icon in the global icon registry.
 *
 * This is a convenience wrapper around `createLucideIcon` + `registerIcons`
 * for users who want to add Lucide icons beyond the curated set shipped
 * with `@systema/icons`.
 *
 * @param name - The kebab-case registry name (e.g. `'arrow-left'`).
 * @param svgContent - The inner SVG content (paths, circles, etc.).
 *
 * @example
 * ```ts
 * import { registerLucideIcon } from '@systema/icons/lucide'
 *
 * // Get SVG content from lucide-static or copy from lucide.dev
 * registerLucideIcon('ship', '<path d="M2 21c.6.5 ... " />')
 * ```
 */
export function registerLucideIcon(name: string, svgContent: string): void {
  registerIcons({ [name]: createLucideIcon(svgContent) })
}

/**
 * Batch-register multiple Lucide icons at once.
 *
 * @param icons - Array of icon definitions with name and SVG content.
 *
 * @example
 * ```ts
 * import { registerLucideIcons } from '@systema/icons/lucide'
 *
 * registerLucideIcons([
 *   { name: 'ship', svgContent: '<path d="..." />' },
 *   { name: 'anchor', svgContent: '<circle cx="12" .../><path d="..." />' },
 * ])
 * ```
 */
export function registerLucideIcons(icons: LucideIconDefinition[]): void {
  const entries: Record<string, () => SVGTemplateResult> = {}
  for (const { name, svgContent } of icons) {
    entries[name] = createLucideIcon(svgContent)
  }
  registerIcons(entries)
}
