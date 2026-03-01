/**
 * Tests for the require-button-type rule.
 *
 * Uses ESLint's RuleTester with flat config format.
 */
import { RuleTester } from 'eslint'
import rule from '../src/rules/require-button-type.js'

const tester = new RuleTester({
  languageOptions: {
    ecmaVersion: 2022,
    sourceType: 'module',
  },
})

tester.run('require-button-type', rule, {
  valid: [
    // Has type="button"
    {
      code: 'const t = html`<sys-button type="button">Click</sys-button>`',
    },
    // Has type="submit"
    {
      code: 'const t = html`<sys-button type="submit">Submit</sys-button>`',
    },
    // Has type="reset"
    {
      code: 'const t = html`<sys-button type="reset">Reset</sys-button>`',
    },
    // Not an html tag
    {
      code: 'const t = css`<sys-button>No type needed in CSS</sys-button>`',
    },
    // Not a sys-button tag
    {
      code: 'const t = html`<button>Native button</button>`',
    },
    // Has other attributes + type
    {
      code: 'const t = html`<sys-button type="button" variant="primary" disabled>Click</sys-button>`',
    },
  ],

  invalid: [
    // Missing type entirely
    {
      code: 'const t = html`<sys-button>Click</sys-button>`',
      errors: [{ messageId: 'missingType' }],
    },
    // Has variant but no type
    {
      code: 'const t = html`<sys-button variant="primary">Click</sys-button>`',
      errors: [{ messageId: 'missingType' }],
    },
    // Invalid type value
    {
      code: 'const t = html`<sys-button type="text">Click</sys-button>`',
      errors: [{ messageId: 'invalidType', data: { type: 'text' } }],
    },
    // Multiple buttons, one missing type
    {
      code: `const t = html\`
        <sys-button type="button">OK</sys-button>
        <sys-button>Cancel</sys-button>
      \``,
      errors: [{ messageId: 'missingType' }],
    },
  ],
})

console.log('require-button-type: all tests passed')
