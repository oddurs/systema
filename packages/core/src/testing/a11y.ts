/**
 * Accessibility testing helpers using axe-core.
 *
 * Provides functions for running automated WCAG 2.2 AA audits
 * on DOM elements within component tests.
 */

import axe, { type AxeResults, type Result, type RunOptions } from 'axe-core'

/** Options for checkA11y */
export interface CheckA11yOptions {
  /** axe-core run options */
  runOptions?: RunOptions
  /** Rules to disable by ID */
  disableRules?: string[]
}

/**
 * Runs axe-core accessibility audit on the given element.
 *
 * @param el - The element to audit
 * @param options - Optional configuration
 * @returns The list of violations found
 */
export async function checkA11y(
  el: HTMLElement,
  options?: CheckA11yOptions,
): Promise<Result[]> {
  const runOptions: RunOptions = {
    ...options?.runOptions,
    rules: {
      // Exclude common false positives in test environments:
      // - color-contrast: jsdom doesn't compute styles
      // - page-has-heading-one: test fixtures are fragments, not full pages
      // - region: test fixtures don't have landmark regions
      // - landmark-one-main: test fixtures don't have <main>
      'color-contrast': { enabled: false },
      'page-has-heading-one': { enabled: false },
      region: { enabled: false },
      'landmark-one-main': { enabled: false },
      ...options?.runOptions?.rules,
    },
  }

  if (options?.disableRules) {
    for (const rule of options.disableRules) {
      runOptions.rules![rule] = { enabled: false }
    }
  }

  const results: AxeResults = await axe.run(el, runOptions)
  return results.violations
}

/**
 * Asserts that the given element has no axe-core accessibility violations.
 * Throws with detailed violation information if any are found.
 *
 * @param el - The element to audit
 * @param options - Optional configuration
 */
export async function expectAccessible(
  el: HTMLElement,
  options?: CheckA11yOptions,
): Promise<void> {
  const violations = await checkA11y(el, options)

  if (violations.length > 0) {
    const messages = violations.map((v) => {
      const nodes = v.nodes
        .map((n) => `    - ${n.html}\n      ${n.failureSummary}`)
        .join('\n')
      return `  [${v.impact}] ${v.id}: ${v.description}\n${nodes}`
    })

    throw new Error(
      `Expected element to be accessible, but found ${violations.length} violation(s):\n${messages.join('\n\n')}`,
    )
  }
}
