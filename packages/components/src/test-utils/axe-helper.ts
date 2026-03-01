import axe, { type AxeResults, type RunOptions, type Spec } from 'axe-core'
import { expect } from 'vitest'

/**
 * Default rules to disable in component-level tests.
 * These rules are either irrelevant for shadow DOM components tested in isolation
 * or produce false positives in jsdom.
 */
const DEFAULT_DISABLED_RULES: string[] = [
  // Page-level rules not applicable to individual components
  'page-has-heading-one',
  'landmark-one-main',
  'region',
  'document-title',
  'html-has-lang',
  // jsdom does not compute styles, so color-contrast checks are unreliable
  'color-contrast',
]

export interface CheckAccessibilityOptions {
  /** Additional rule IDs to disable beyond the defaults. */
  disableRules?: string[]
  /** axe-core run options to merge in. */
  runOptions?: RunOptions
}

/**
 * Run axe-core accessibility checks on an element and assert zero violations.
 *
 * Usage:
 * ```ts
 * await checkAccessibility(el)
 * ```
 */
export async function checkAccessibility(
  element: HTMLElement,
  options: CheckAccessibilityOptions = {},
): Promise<AxeResults> {
  const disabledRules = [
    ...DEFAULT_DISABLED_RULES,
    ...(options.disableRules ?? []),
  ]

  const spec: Spec = {
    rules: disabledRules.map((id) => ({ id, enabled: false })),
  }

  axe.configure(spec)

  const results = await axe.run(element, {
    resultTypes: ['violations'],
    ...options.runOptions,
  })

  // Format violations for readable assertion output
  const violationMessages = results.violations.map((v) => {
    const nodes = v.nodes.map((n) => `  - ${n.html}`).join('\n')
    return `[${v.id}] ${v.help} (${v.impact})\n${nodes}`
  })

  expect(
    results.violations,
    `Accessibility violations found:\n${violationMessages.join('\n\n')}`,
  ).toHaveLength(0)

  return results
}
