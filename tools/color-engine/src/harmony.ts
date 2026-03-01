/**
 * Color harmony generation.
 *
 * Produces sets of harmonious colors by rotating the hue
 * of a seed color on the OKLCH color wheel.
 */

import type { HarmonyType, OklchColor } from './types.js';

/**
 * Normalize a hue angle to [0, 360).
 */
function normalizeHue(h: number): number {
  return ((h % 360) + 360) % 360;
}

/**
 * Generate a color harmony from a seed color.
 *
 * - **complementary**: seed + 180 degrees (2 colors)
 * - **analogous**: seed - 30, seed, seed + 30 (3 colors)
 * - **triadic**: seed, seed + 120, seed + 240 (3 colors)
 * - **split-complementary**: seed + 150, seed + 210 (2 colors)
 *
 * All returned colors preserve the seed's lightness and chroma.
 *
 * @param seed - The seed OKLCH color
 * @param type - The harmony type to generate
 * @returns Array of harmonious OKLCH colors
 */
export function generateHarmony(
  seed: OklchColor,
  type: HarmonyType,
): OklchColor[] {
  const offsets = HARMONY_OFFSETS[type];
  return offsets.map((offset) => ({
    l: seed.l,
    c: seed.c,
    h: normalizeHue(seed.h + offset),
    ...(seed.alpha !== undefined ? { alpha: seed.alpha } : {}),
  }));
}

/** Hue rotation offsets for each harmony type. */
const HARMONY_OFFSETS: Record<HarmonyType, number[]> = {
  complementary: [0, 180],
  analogous: [-30, 0, 30],
  triadic: [0, 120, 240],
  'split-complementary': [0, 150, 210],
};
