/**
 * Tests for the no-invalid-attributes rule.
 */
import { RuleTester } from 'eslint'
import rule from '../src/rules/no-invalid-attributes.js'

const tester = new RuleTester({
  languageOptions: {
    ecmaVersion: 2022,
    sourceType: 'module',
  },
})

tester.run('no-invalid-attributes', rule, {
  valid: [
    // Valid sys-button attributes
    {
      code: 'const t = html`<sys-button type="button" variant="primary" disabled>Click</sys-button>`',
    },
    // Valid sys-input attributes
    {
      code: 'const t = html`<sys-input type="email" name="email" required placeholder="Enter email"></sys-input>`',
    },
    // Global attributes are always allowed
    {
      code: 'const t = html`<sys-button type="button" id="btn" class="my-btn" aria-label="Close">X</sys-button>`',
    },
    // data-* attributes are allowed
    {
      code: 'const t = html`<sys-button type="button" data-testid="submit-btn">Submit</sys-button>`',
    },
    // Valid sys-dialog attributes
    {
      code: 'const t = html`<sys-dialog open label="Confirm Action"></sys-dialog>`',
    },
    // Valid sys-tabs attributes
    {
      code: 'const t = html`<sys-tabs activation="manual" orientation="vertical"></sys-tabs>`',
    },
    // Not an html tag — no validation
    {
      code: 'const t = css`<sys-button badattr="x"></sys-button>`',
    },
    // No sys-* elements
    {
      code: 'const t = html`<div class="wrapper"><p>Text</p></div>`',
    },
    // Valid sys-select attributes
    {
      code: 'const t = html`<sys-select name="role" multiple searchable placeholder="Pick a role"></sys-select>`',
    },
  ],

  invalid: [
    // Unknown attribute on sys-button
    {
      code: 'const t = html`<sys-button type="button" color="red">Click</sys-button>`',
      errors: [{ messageId: 'invalidAttr', data: { attr: 'color', element: 'sys-button' } }],
    },
    // Unknown attribute on sys-input
    {
      code: 'const t = html`<sys-input type="text" label="Name"></sys-input>`',
      errors: [{ messageId: 'invalidAttr', data: { attr: 'label', element: 'sys-input' } }],
    },
    // Unknown attribute on sys-dialog
    {
      code: 'const t = html`<sys-dialog open size="large"></sys-dialog>`',
      errors: [{ messageId: 'invalidAttr', data: { attr: 'size', element: 'sys-dialog' } }],
    },
    // Typo in attribute name
    {
      code: 'const t = html`<sys-button type="button" varient="primary">Click</sys-button>`',
      errors: [{ messageId: 'invalidAttr', data: { attr: 'varient', element: 'sys-button' } }],
    },
  ],
})

console.log('no-invalid-attributes: all tests passed')
