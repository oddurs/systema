/**
 * Rule: no-deprecated
 *
 * Warns when using deprecated Systema patterns in HTML template literals.
 */

const DEPRECATED_PATTERNS = [
  {
    pattern: /<sys-icon\b/g,
    message: 'sys-icon is deprecated. Use @systema/icons directly or slot an SVG into the icon-start/icon-end slots.',
    suggestion: 'Use <slot name="icon-start"> or <slot name="icon-end"> on sys-button, or import icons from @systema/icons.',
  },
  {
    pattern: /\bvariant="secondary"/g,
    message: 'variant="secondary" on interactive components is deprecated. Use variant="default" for a secondary button style.',
    suggestion: 'Replace variant="secondary" with variant="default".',
  },
]

export default {
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Warn when using deprecated Systema component patterns.',
      url: 'https://github.com/systema/systema/blob/main/tools/eslint-plugin/README.md',
    },
    schema: [],
    messages: {
      deprecated: '{{message}} {{suggestion}}',
    },
  },

  create(context) {
    return {
      TaggedTemplateExpression(node) {
        const tag = node.tag
        const isHtmlTag =
          (tag.type === 'Identifier' && tag.name === 'html') ||
          (tag.type === 'MemberExpression' && tag.property.name === 'html')

        if (!isHtmlTag) return

        const quasis = node.quasi.quasis
        for (const quasi of quasis) {
          const raw = quasi.value.raw

          for (const deprecated of DEPRECATED_PATTERNS) {
            // Reset lastIndex before testing
            deprecated.pattern.lastIndex = 0
            if (deprecated.pattern.test(raw)) {
              context.report({
                node,
                messageId: 'deprecated',
                data: {
                  message: deprecated.message,
                  suggestion: deprecated.suggestion,
                },
              })
            }
          }
        }
      },
    }
  },
}
