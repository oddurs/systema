import requireButtonType from './rules/require-button-type.js'
import noDeprecated from './rules/no-deprecated.js'
import requireInputLabel from './rules/require-input-label.js'
import noInvalidAttributes from './rules/no-invalid-attributes.js'

const plugin = {
  meta: {
    name: 'eslint-plugin-systema',
    version: '0.0.1',
  },

  rules: {
    'require-button-type': requireButtonType,
    'no-deprecated': noDeprecated,
    'require-input-label': requireInputLabel,
    'no-invalid-attributes': noInvalidAttributes,
  },
}

plugin.configs = {
  recommended: {
    plugins: {
      systema: plugin,
    },
    rules: {
      'systema/require-button-type': 'warn',
      'systema/no-deprecated': 'warn',
      'systema/require-input-label': 'warn',
      'systema/no-invalid-attributes': 'warn',
    },
  },
}

export default plugin
