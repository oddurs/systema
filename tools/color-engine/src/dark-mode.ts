/**
 * Dark mode palette generation.
 *
 * Transforms a light-mode palette into a dark-mode palette by:
 * - Remapping lightness values (not a simple inversion)
 * - Adjusting chroma to maintain vibrancy on dark backgrounds
 * - Preserving hue
 */

import type { OklchColor, Palette, PaletteStep } from './types.js';
import { PALETTE_STEPS } from './palette.js';

/**
 * Dark mode configuration for each step.
 * Based on the spec: backgrounds go dark, text goes light,
 * brand colors get a lightness boost.
 */
interface DarkStepConfig {
  step: PaletteStep;
  l: number;
  cAdjust: number;
}

const DARK_MODE_CONFIG: DarkStepConfig[] = [
  { step: 50, l: 0.15, cAdjust: 0.90 },
  { step: 100, l: 0.20, cAdjust: 0.90 },
  { step: 200, l: 0.25, cAdjust: 0.95 },
  { step: 300, l: 0.30, cAdjust: 0.95 },
  { step: 400, l: 0.40, cAdjust: 1.00 },
  { step: 500, l: 0.70, cAdjust: 0.90 },
  { step: 600, l: 0.62, cAdjust: 0.90 },
  { step: 700, l: 0.55, cAdjust: 0.85 },
  { step: 800, l: 0.85, cAdjust: 0.70 },
  { step: 900, l: 0.93, cAdjust: 0.50 },
  { step: 950, l: 0.97, cAdjust: 0.30 },
];

/**
 * Generate a dark mode palette from a light mode palette.
 *
 * The transformation is NOT a simple lightness inversion. Instead, it uses
 * a carefully designed mapping that:
 * - Makes background steps (50-100) very dark (L: 0.15-0.20)
 * - Boosts the brand step (500) lightness from 0.58 to 0.70
 * - Makes text steps (800-950) very light (L: 0.85-0.97)
 * - Adjusts chroma: reduces at high lightness to prevent glow
 *
 * @param lightPalette - The light mode palette to transform
 * @returns A dark mode palette
 */
export function generateDarkPalette(lightPalette: Palette): Palette {
  const darkPalette = {} as Palette;

  for (let i = 0; i < PALETTE_STEPS.length; i++) {
    const step = PALETTE_STEPS[i];
    const lightColor = lightPalette[step];
    const darkConfig = DARK_MODE_CONFIG[i];

    const darkColor: OklchColor = {
      l: darkConfig.l,
      c: lightColor.c * darkConfig.cAdjust,
      h: lightColor.h,
    };

    if (lightColor.alpha !== undefined) {
      darkColor.alpha = lightColor.alpha;
    }

    darkPalette[step] = darkColor;
  }

  return darkPalette;
}
