// @systema/core/testing — Reusable test utilities for component testing
export { fixture, fixtureCleanup, waitForUpdate, aTimeout } from './fixture.js'
export { checkA11y, expectAccessible } from './a11y.js'
export type { CheckA11yOptions } from './a11y.js'
export {
  pressKey,
  pressEnter,
  pressSpace,
  pressTab,
  pressEscape,
  type,
} from './keyboard.js'
export { createForm, submitForm, getFormData, resetForm } from './form.js'
