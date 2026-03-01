/**
 * Rule: no-invalid-attributes
 *
 * Warns when an invalid attribute is used on a sys-* element in an HTML template literal.
 * Valid attributes are derived from the known component attribute lists.
 */

// Known valid attributes for each sys-* element.
// Attributes common to all elements (global HTML + ARIA) are listed in GLOBAL_ATTRS.
const GLOBAL_ATTRS = new Set([
  'id', 'class', 'style', 'slot', 'tabindex', 'hidden',
  'aria-label', 'aria-labelledby', 'aria-describedby', 'aria-description',
  'aria-hidden', 'aria-live', 'aria-atomic', 'aria-busy', 'aria-relevant',
  'aria-controls', 'aria-expanded', 'aria-haspopup', 'aria-pressed',
  'aria-selected', 'aria-checked', 'aria-disabled', 'aria-readonly',
  'aria-required', 'aria-invalid', 'aria-errormessage', 'aria-autocomplete',
  'aria-activedescendant', 'aria-orientation', 'aria-multiselectable',
  'aria-valuemin', 'aria-valuemax', 'aria-valuenow', 'aria-valuetext',
  'aria-level', 'aria-posinset', 'aria-setsize', 'aria-sort',
  'role', 'data-*',
  // Event handlers (allow any @event or .prop binding from Lit)
])

const COMPONENT_ATTRS = {
  'sys-button': new Set([
    'variant', 'size', 'type', 'href', 'target', 'rel',
    'disabled', 'loading', 'pressed', 'expanded', 'controls', 'name', 'value',
  ]),
  'sys-input': new Set([
    'type', 'value', 'placeholder', 'name', 'autocomplete',
    'required', 'disabled', 'readonly', 'error', 'minlength', 'maxlength', 'pattern', 'size',
  ]),
  'sys-textarea': new Set([
    'value', 'placeholder', 'name', 'rows', 'minlength', 'maxlength',
    'required', 'disabled', 'readonly', 'error', 'resize', 'size',
  ]),
  'sys-select': new Set([
    'name', 'value', 'placeholder', 'multiple', 'searchable',
    'required', 'disabled', 'open', 'size',
  ]),
  'sys-option': new Set(['value', 'disabled', 'selected']),
  'sys-checkbox': new Set([
    'checked', 'indeterminate', 'value', 'name', 'required', 'disabled', 'size',
  ]),
  'sys-radio-group': new Set([
    'value', 'name', 'required', 'disabled', 'orientation',
  ]),
  'sys-radio': new Set(['value', 'checked', 'disabled', 'size']),
  'sys-switch': new Set(['checked', 'name', 'value', 'required', 'disabled', 'size']),
  'sys-slider': new Set([
    'value', 'min', 'max', 'step', 'name', 'show-value', 'disabled', 'size',
  ]),
  'sys-field': new Set(['label-position', 'required', 'error', 'description']),
  'sys-dialog': new Set([
    'open', 'modal', 'label', 'close-on-escape', 'close-on-backdrop', 'return-value',
  ]),
  'sys-popover': new Set([
    'placement', 'trigger', 'open', 'offset', 'anchor-id',
  ]),
  'sys-tooltip': new Set([
    'placement', 'content', 'open', 'show-delay', 'hide-delay', 'for',
  ]),
  'sys-menu': new Set([]),
  'sys-menu-item': new Set(['value', 'disabled', 'checked', 'type']),
  'sys-tabs': new Set(['activation', 'orientation', 'selected-index']),
  'sys-tab': new Set(['disabled', 'closable', 'selected']),
  'sys-tab-panel': new Set([]),
  'sys-accordion': new Set(['multiple']),
  'sys-accordion-item': new Set(['open', 'disabled', 'summary']),
  'sys-toast': new Set([
    'variant', 'message', 'duration', 'dismissible', 'action-text',
  ]),
  'sys-toast-provider': new Set(['position', 'max']),
  'sys-avatar': new Set(['src', 'name', 'size', 'shape', 'status']),
  'sys-avatar-group': new Set(['max', 'size']),
  'sys-badge': new Set(['variant', 'size', 'pill', 'dot', 'max', 'removable']),
  'sys-card': new Set(['variant', 'href', 'target', 'rel']),
  'sys-progress': new Set(['value', 'min', 'max', 'label', 'show-label', 'variant', 'size']),
  'sys-separator': new Set(['orientation']),
  'sys-skeleton': new Set(['variant', 'width', 'height']),
  'sys-alert': new Set(['variant', 'dismissible', 'open']),
  'sys-breadcrumb': new Set(['separator']),
  'sys-breadcrumb-item': new Set(['href', 'target', 'rel']),
  'sys-combobox': new Set([
    'name', 'value', 'placeholder', 'multiple', 'allow-create',
    'loading', 'debounce', 'open', 'required', 'disabled', 'size',
  ]),
  'sys-pagination': new Set(['page', 'total', 'sibling-count', 'show-edges', 'disabled']),
  'sys-tag': new Set(['variant', 'size', 'removable', 'selected', 'disabled']),
  'sys-tag-group': new Set([]),
  'sys-toggle-group': new Set(['type', 'value', 'disabled', 'size']),
  'sys-toggle-item': new Set(['value', 'disabled', 'pressed']),
  'sys-visually-hidden': new Set([]),
  'sys-stack': new Set(['gap', 'align', 'separator']),
  'sys-cluster': new Set(['gap', 'align', 'justify']),
  'sys-grid': new Set(['columns', 'gap', 'min-item-size']),
  'sys-container': new Set(['size', 'padding']),
  'sys-center': new Set(['max-inline-size', 'gutters', 'intrinsic']),
  'sys-sidebar': new Set(['side', 'side-width', 'content-min', 'gap', 'no-stretch']),
  'sys-switcher': new Set(['threshold', 'gap', 'limit']),
  'sys-cover': new Set(['centered', 'min-block-size', 'padding', 'no-pad']),
  'sys-frame': new Set(['ratio', 'fit']),
}

// Pattern to extract attributes from a tag's attribute string.
// Matches: attr, attr="val", attr='val', attr=${...} (Lit bindings), .prop=${}, @event=${}
// Uses a lookahead for the trailing boundary so whitespace between attrs is not consumed.
const ATTR_NAME_PATTERN = /(?:^|\s)([\w-]+)(?=\s*=|\s|$)/g

function isAllowedAttr(attrName, componentAttrs) {
  if (GLOBAL_ATTRS.has(attrName)) return true
  if (attrName.startsWith('data-')) return true
  // Lit-specific bindings: .property, @event, ?boolean — these are not raw HTML attrs
  // They appear in template strings as-is only when not dynamically bound, so skip
  if (componentAttrs.has(attrName)) return true
  return false
}

export default {
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Warn when using invalid attributes on sys-* elements in html`` template literals.',
      url: 'https://github.com/systema/systema/blob/main/tools/eslint-plugin/README.md',
    },
    schema: [],
    messages: {
      invalidAttr:
        '"{{attr}}" is not a known attribute of {{element}}. Check the Systema docs for valid attributes.',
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

          // Find opening tags for known sys-* components
          for (const [componentName, validAttrs] of Object.entries(COMPONENT_ATTRS)) {
            const tagPattern = new RegExp(`<${componentName}((?:\\s[^>]*)?)>`, 'g')
            let tagMatch

            while ((tagMatch = tagPattern.exec(raw)) !== null) {
              const attrString = tagMatch[1]
              if (!attrString.trim()) continue

              // Extract all attribute names from the attribute string.
              // Strip quoted values first to avoid matching words inside values,
              // then replace Lit binding prefixes: ., @, ?
              const cleanAttrString = attrString
                .replace(/"[^"]*"/g, '="x"')
                .replace(/'[^']*'/g, "='x'")
                .replace(/[.@?]/g, ' ')
              ATTR_NAME_PATTERN.lastIndex = 0
              let attrMatch

              while ((attrMatch = ATTR_NAME_PATTERN.exec(cleanAttrString)) !== null) {
                const attrName = attrMatch[1].toLowerCase()
                // Skip template expression placeholders and empty matches
                if (!attrName || attrName === '__expr__') continue

                if (!isAllowedAttr(attrName, validAttrs)) {
                  context.report({
                    node,
                    messageId: 'invalidAttr',
                    data: { attr: attrName, element: componentName },
                  })
                }
              }
            }
          }
        }
      },
    }
  },
}
