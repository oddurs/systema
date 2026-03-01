// @systema/icons-react — React icon components
// Re-exports the Lucide-based icon registry and utilities for React consumers.
export {
  SysIcon,
  type IconSize,
  registerIcons,
  getIcon,
  hasIcon,
  registerAllIcons,
  createLucideIcon,
  registerLucideIcon,
  registerLucideIcons,
  type LucideIconDefinition,
} from '@systema/icons'

// Re-export all icon factories by category
export * from '@systema/icons/icons/navigation'
export * from '@systema/icons/icons/action'
export * from '@systema/icons/icons/status'
export * from '@systema/icons/icons/media'
export * from '@systema/icons/icons/general'
export * from '@systema/icons/icons/formatting'
