// @systema/icons — SVG icon library as Lit components
export { SysIcon, type IconSize } from './icon.js'
export { registerIcons, getIcon, hasIcon } from './registry.js'
export { registerAllIcons } from './icons/all.js'
export {
  createLucideIcon,
  registerLucideIcon,
  registerLucideIcons,
  type LucideIconDefinition,
} from './lucide.js'

// Icon category re-exports
export * from './icons/navigation.js'
export * from './icons/action.js'
export * from './icons/status.js'
export * from './icons/media.js'
export * from './icons/general.js'
export * from './icons/formatting.js'
