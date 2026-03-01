/**
 * Rule: require-button-type
 *
 * Warns when <sys-button> is used in an HTML template literal without a `type` attribute.
 * Without type, sys-button defaults to type="submit" which can cause unexpected form submissions.
 */

const VALID_TYPES = new Set(['button', 'submit', 'reset'])

export default {
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Require a type attribute on sys-button to prevent unintended form submissions.',
      url: 'https://github.com/systema/systema/blob/main/tools/eslint-plugin/README.md',
    },
    schema: [],
    messages: {
      missingType: 'sys-button is missing a type attribute. Add type="button", type="submit", or type="reset".',
      invalidType: 'sys-button has an invalid type "{{type}}". Use "button", "submit", or "reset".',
    },
  },

  create(context) {
    return {
      TaggedTemplateExpression(node) {
        // Match html`...` tagged template literals
        const tag = node.tag
        const isHtmlTag =
          (tag.type === 'Identifier' && tag.name === 'html') ||
          (tag.type === 'MemberExpression' && tag.property.name === 'html')

        if (!isHtmlTag) return

        const quasis = node.quasi.quasis
        for (let i = 0; i < quasis.length; i++) {
          const raw = quasis[i].value.raw
          const sysButtonPattern = /<sys-button([^>]*)>/g
          let match

          while ((match = sysButtonPattern.exec(raw)) !== null) {
            const attrs = match[1]

            // Check for type attribute
            const typeMatch = /\btype\s*=\s*["']([^"']*)["']/.exec(attrs)
            if (!typeMatch) {
              context.report({
                node,
                messageId: 'missingType',
              })
            } else if (!VALID_TYPES.has(typeMatch[1])) {
              context.report({
                node,
                messageId: 'invalidType',
                data: { type: typeMatch[1] },
              })
            }
          }
        }
      },
    }
  },
}
