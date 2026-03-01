// @systema/core — Lit base class, mixins, and utilities for Systema
export { SysBaseElement } from './sys-base-element.js'
export { FormMixin } from './mixins/form-mixin.js'
export type { FormMixinInterface } from './mixins/form-mixin.js'
export { SizeMixin } from './mixins/size-mixin.js'
export { DisabledMixin } from './mixins/disabled-mixin.js'
export { LoadingMixin } from './mixins/loading-mixin.js'
export { PendingMixin } from './mixins/pending-mixin.js'
export type { PendingMixinInterface } from './mixins/pending-mixin.js'
export { AnimatableMixin } from './mixins/animatable-mixin.js'
export type { AnimatableMixinInterface } from './mixins/animatable-mixin.js'
export { OverlayMixin } from './mixins/overlay-mixin.js'
export type { OverlayMixinInterface, CloseSource } from './mixins/overlay-mixin.js'
export {
  setDefaultAnimation,
  setAnimation,
  getAnimation,
  runAnimation,
  clearAnimation,
  clearAnimations,
  clearDefaultAnimations,
  prefersReducedMotion,
} from './animation-registry.js'
export type { AnimationConfig } from './animation-registry.js'
export { presets, durations, easings } from './animation-presets.js'
export { RovingTabindexController } from './controllers/roving-tabindex-controller.js'
export type { RovingTabindexOptions, NavigationMode } from './controllers/roving-tabindex-controller.js'
export { emit } from './utilities/events.js'
export { queryAssignedElements, getTextContent } from './utilities/dom.js'
export { applyDsd } from './dsd-ponyfill.js'
export type { Size, Variant, ColorVariant, Status, Constructor } from './types.js'

// Testing utilities are available via '@systema/core/testing' import path.
// See packages/core/src/testing/index.ts for exports.
