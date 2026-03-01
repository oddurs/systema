/**
 * Rule: require-input-label
 *
 * Warns when sys-input (or sys-textarea, sys-select, sys-checkbox) is used in an HTML
 * template literal without being wrapped in a sys-field or having an aria-label.
 */

const LABELLED_COMPONENTS = ['sys-input', 'sys-textarea', 'sys-select', 'sys-checkbox', 'sys-combobox']

/**
 * Check if a string contains an opening tag for a given component.
 */
function containsOpeningTag(str, tagName) {
  const pattern = new RegExp(`<${tagName}\\b`)
  return pattern.test(str)
}

/**
 * Check if a raw template segment has an aria-label attribute near the component tag.
 */
function hasAriaLabel(raw, tagName) {
  const tagPattern = new RegExp(`<${tagName}[^>]*aria-label\\s*=`, 'g')
  return tagPattern.test(raw)
}

/**
 * Collect all raw quasi strings from a tagged template into a single string.
 * This lets us check whether the component is wrapped in a sys-field.
 */
function getFullTemplate(quasis) {
  return quasis.map((q) => q.value.raw).join('__EXPR__')
}

export default {
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Require sys-input (and related form controls) to have a visible label via sys-field or aria-label.',
      url: 'https://github.com/systema/systema/blob/main/tools/eslint-plugin/README.md',
    },
    schema: [],
    messages: {
      missingLabel:
        '{{component}} should have a label. Wrap it in <sys-field> with a <span slot="label"> child, or add an aria-label attribute.',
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

        const fullTemplate = getFullTemplate(node.quasi.quasis)

        for (const component of LABELLED_COMPONENTS) {
          if (!containsOpeningTag(fullTemplate, component)) continue

          // Check if wrapped in sys-field
          const wrappedInField = /<sys-field[\s\S]*?<\/sys-field>/g.test(fullTemplate)

          // Check individual quasis for aria-label on this component
          const hasLabel = node.quasi.quasis.some((q) =>
            hasAriaLabel(q.value.raw, component),
          )

          if (!wrappedInField && !hasLabel) {
            context.report({
              node,
              messageId: 'missingLabel',
              data: { component },
            })
          }
        }
      },
    }
  },
}
