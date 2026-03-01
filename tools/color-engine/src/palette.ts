/**
 * 11-step palette generation from a seed OKLCH color.
 *
 * Uses fixed lightness steps with chroma easing that follows the
 * natural sRGB gamut boundary (approximated by a sine curve).
 */

import type { OklchColor, Palette, PaletteStep, ScaleStep } from './types.js';

/**
 * The 11-step scale configuration.
 * Lightness values are fixed. Chroma factors are relative to the seed's chroma.
 * The cFactor values are hand-tuned from a sin(L * pi) base curve.
 */
export const SCALE_CONFIG: ScaleStep[] = [
  { step: 50, l: 0.97, cFactor: 0.15 },
  { step: 100, l: 0.93, cFactor: 0.30 },
  { step: 200, l: 0.87, cFactor: 0.60 },
  { step: 300, l: 0.78, cFactor: 0.80 },
  { step: 400, l: 0.68, cFactor: 0.90 },
  { step: 500, l: 0.58, cFactor: 1.00 },
  { step: 600, l: 0.48, cFactor: 0.95 },
  { step: 700, l: 0.39, cFactor: 0.85 },
  { step: 800, l: 0.31, cFactor: 0.70 },
  { step: 900, l: 0.24, cFactor: 0.55 },
  { step: 950, l: 0.17, cFactor: 0.35 },
];

/** All palette steps in order. */
export const PALETTE_STEPS: PaletteStep[] = [
  50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950,
];

/**
 * Generate an 11-step palette from a seed OKLCH color.
 *
 * The seed's chroma is used as the maximum (at step 500).
 * The seed's hue is preserved across all steps.
 * Lightness is swept from 0.97 (step 50) to 0.17 (step 950).
 * Chroma is eased: peak at mid-tones, reduced at extremes.
 *
 * @param seed - The seed OKLCH color (step 500 anchor)
 * @returns A complete 11-step palette
 */
export function generatePalette(seed: OklchColor): Palette {
  const maxChroma = seed.c;
  const hue = seed.h;

  const palette = {} as Palette;

  for (const { step, l, cFactor } of SCALE_CONFIG) {
    palette[step] = {
      l,
      c: maxChroma * cFactor,
      h: hue,
    };
  }

  return palette;
}
