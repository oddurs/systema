// @systema/core — Lit base class, mixins, and utilities for Systema
export { SysBaseElement } from './sys-base-element.js'
export { FormMixin } from './mixins/form-mixin.js'
export type { FormMixinInterface } from './mixins/form-mixin.js'
export { SizeMixin } from './mixins/size-mixin.js'
export { DisabledMixin } from './mixins/disabled-mixin.js'
export { LoadingMixin } from './mixins/loading-mixin.js'
export { emit } from './utilities/events.js'
export { queryAssignedElements, getTextContent } from './utilities/dom.js'
export { applyDsd } from './dsd-ponyfill.js'
export type { Size, Variant, ColorVariant, Status, Constructor } from './types.js'

// Testing utilities are available via '@systema/core/testing' import path.
// See packages/core/src/testing/index.ts for exports.
