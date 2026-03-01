/**
 * @systema/color-engine
 *
 * OKLCH palette generator, contrast verification, gamut mapping.
 * Zero runtime dependencies — all color math implemented from scratch.
 */

// Types
export type {
  OklchColor,
  SrgbColor,
  P3Color,
  PaletteStep,
  Palette,
  HarmonyType,
  ScaleStep,
} from './types.js';

// OKLCH conversions and parsing
export { parseColor, toOklch, fromOklch, toCss, toHex } from './oklch.js';

// Palette generation
export { generatePalette, SCALE_CONFIG, PALETTE_STEPS } from './palette.js';

// Color harmonies
export { generateHarmony } from './harmony.js';

// Contrast calculations
export {
  wcagContrast,
  apcaContrast,
  meetsWcagAA,
  meetsWcagAAA,
  relativeLuminance,
} from './contrast.js';

// Gamut mapping
export {
  isInSrgbGamut,
  isInP3Gamut,
  mapToSrgb,
  mapToP3,
  toP3Css,
} from './gamut.js';

// Dark mode
export { generateDarkPalette } from './dark-mode.js';
