/**
 * Tests for the require-input-label rule.
 */
import { RuleTester } from 'eslint'
import rule from '../src/rules/require-input-label.js'

const tester = new RuleTester({
  languageOptions: {
    ecmaVersion: 2022,
    sourceType: 'module',
  },
})

tester.run('require-input-label', rule, {
  valid: [
    // Wrapped in sys-field
    {
      code: `const t = html\`
        <sys-field>
          <span slot="label">Email</span>
          <sys-input type="email" name="email"></sys-input>
        </sys-field>
      \``,
    },
    // Has aria-label
    {
      code: 'const t = html`<sys-input type="search" name="q" aria-label="Search"></sys-input>`',
    },
    // Textarea in sys-field
    {
      code: `const t = html\`
        <sys-field>
          <span slot="label">Message</span>
          <sys-textarea name="message"></sys-textarea>
        </sys-field>
      \``,
    },
    // Select with aria-label
    {
      code: 'const t = html`<sys-select name="country" aria-label="Select country"></sys-select>`',
    },
    // No form components
    {
      code: 'const t = html`<sys-button type="button">Click</sys-button>`',
    },
    // Not an html tag
    {
      code: 'const t = css`<sys-input />`',
    },
  ],

  invalid: [
    // Missing label — no sys-field, no aria-label
    {
      code: 'const t = html`<sys-input type="text" name="username"></sys-input>`',
      errors: [{ messageId: 'missingLabel', data: { component: 'sys-input' } }],
    },
    // Textarea missing label
    {
      code: 'const t = html`<sys-textarea name="bio"></sys-textarea>`',
      errors: [{ messageId: 'missingLabel', data: { component: 'sys-textarea' } }],
    },
    // Select missing label
    {
      code: 'const t = html`<sys-select name="role"></sys-select>`',
      errors: [{ messageId: 'missingLabel', data: { component: 'sys-select' } }],
    },
    // Checkbox missing label
    {
      code: 'const t = html`<sys-checkbox name="agree"></sys-checkbox>`',
      errors: [{ messageId: 'missingLabel', data: { component: 'sys-checkbox' } }],
    },
    // Combobox missing label
    {
      code: 'const t = html`<sys-combobox name="tags"></sys-combobox>`',
      errors: [{ messageId: 'missingLabel', data: { component: 'sys-combobox' } }],
    },
  ],
})

console.log('require-input-label: all tests passed')
