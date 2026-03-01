/**
 * Tests for the no-deprecated rule.
 */
import { RuleTester } from 'eslint'
import rule from '../src/rules/no-deprecated.js'

const tester = new RuleTester({
  languageOptions: {
    ecmaVersion: 2022,
    sourceType: 'module',
  },
})

tester.run('no-deprecated', rule, {
  valid: [
    // Valid button usage
    {
      code: 'const t = html`<sys-button type="button" variant="primary">OK</sys-button>`',
    },
    // Valid default variant
    {
      code: 'const t = html`<sys-button type="button" variant="default">Secondary</sys-button>`',
    },
    // Not an html tag
    {
      code: 'const t = css`<sys-icon>icon</sys-icon>`',
    },
    // No sys-* elements
    {
      code: 'const t = html`<div class="container"><p>Hello</p></div>`',
    },
  ],

  invalid: [
    // Deprecated sys-icon
    {
      code: 'const t = html`<sys-icon name="check"></sys-icon>`',
      errors: [{ messageId: 'deprecated' }],
    },
    // Deprecated variant="secondary"
    {
      code: 'const t = html`<sys-button type="button" variant="secondary">Click</sys-button>`',
      errors: [{ messageId: 'deprecated' }],
    },
  ],
})

console.log('no-deprecated: all tests passed')
