/** Standard size variants used across all Systema components. */
export type Size = 'sm' | 'md' | 'lg'

/** Visual variants for action-oriented components (buttons, cards). */
export type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline'

/** Semantic color variants for status-oriented components (badges, alerts, tags). */
export type ColorVariant = 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info'

/** Component maturity status. */
export type Status = 'stable' | 'beta' | 'experimental' | 'deprecated'

/** Mixin constructor type for composable class mixins. */
export type Constructor<T = object> = new (...args: any[]) => T
