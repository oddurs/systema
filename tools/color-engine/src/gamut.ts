/**
 * Gamut mapping for sRGB and Display P3 color spaces.
 *
 * Uses binary search chroma reduction to find the maximum chroma
 * that fits within the target gamut while preserving hue and lightness.
 */

import type { OklchColor, P3Color } from './types.js';
import { fromOklch } from './oklch.js';

/** Threshold for binary search convergence. */
const EPSILON = 0.001;

// --- P3 conversion matrices ---

/**
 * XYZ D65 to linear Display P3 matrix.
 */
const XYZ_TO_P3: [number, number, number][] = [
  [2.4934969119, -0.9313836179, -0.4027107845],
  [-0.8294889696, 1.7626640603, 0.0236246858],
  [0.0358458302, -0.0761723893, 0.9568845240],
];

/**
 * Linear sRGB to XYZ D65 matrix.
 */
const SRGB_TO_XYZ: [number, number, number][] = [
  [0.4123907993, 0.3575843394, 0.1804807884],
  [0.2126390059, 0.7151686788, 0.0721923154],
  [0.0193308187, 0.1191947798, 0.9505321522],
];

// --- sRGB gamma ---

function gammaDecode(c: number): number {
  if (c <= 0.04045) return c / 12.92;
  return Math.pow((c + 0.055) / 1.055, 2.4);
}

function gammaEncode(c: number): number {
  if (c <= 0.0031308) return 12.92 * c;
  return 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
}

// --- P3 gamma (same as sRGB for the standard P3 transfer function) ---
// Display P3 uses the sRGB transfer function.

/**
 * Convert an OKLCH color to Display P3 values.
 * Goes through: OKLCH -> sRGB linear -> XYZ -> P3 linear -> P3 gamma.
 */
function oklchToP3(color: OklchColor): P3Color {
  // First get linear sRGB
  const srgb = fromOklch(color);
  const lr = gammaDecode(srgb.r);
  const lg = gammaDecode(srgb.g);
  const lb = gammaDecode(srgb.b);

  // Linear sRGB to XYZ
  const x = SRGB_TO_XYZ[0][0] * lr + SRGB_TO_XYZ[0][1] * lg + SRGB_TO_XYZ[0][2] * lb;
  const y = SRGB_TO_XYZ[1][0] * lr + SRGB_TO_XYZ[1][1] * lg + SRGB_TO_XYZ[1][2] * lb;
  const z = SRGB_TO_XYZ[2][0] * lr + SRGB_TO_XYZ[2][1] * lg + SRGB_TO_XYZ[2][2] * lb;

  // XYZ to linear P3
  const rLin = XYZ_TO_P3[0][0] * x + XYZ_TO_P3[0][1] * y + XYZ_TO_P3[0][2] * z;
  const gLin = XYZ_TO_P3[1][0] * x + XYZ_TO_P3[1][1] * y + XYZ_TO_P3[1][2] * z;
  const bLin = XYZ_TO_P3[2][0] * x + XYZ_TO_P3[2][1] * y + XYZ_TO_P3[2][2] * z;

  // Apply P3 gamma (same as sRGB gamma)
  return {
    r: gammaEncode(rLin),
    g: gammaEncode(gLin),
    b: gammaEncode(bLin),
    ...(color.alpha !== undefined ? { alpha: color.alpha } : {}),
  };
}

/**
 * Check if all channels of an sRGB color are within [0, 1].
 */
function isSrgbInRange(r: number, g: number, b: number): boolean {
  const tolerance = 0.002;
  return (
    r >= -tolerance && r <= 1 + tolerance &&
    g >= -tolerance && g <= 1 + tolerance &&
    b >= -tolerance && b <= 1 + tolerance
  );
}

/**
 * Check if all channels of a P3 color are within [0, 1].
 */
function isP3InRange(r: number, g: number, b: number): boolean {
  const tolerance = 0.0005;
  return (
    r >= -tolerance && r <= 1 + tolerance &&
    g >= -tolerance && g <= 1 + tolerance &&
    b >= -tolerance && b <= 1 + tolerance
  );
}

/**
 * Check if an OKLCH color is representable in the sRGB gamut.
 * @param color - OKLCH color to test
 * @returns true if the color can be displayed in sRGB
 */
export function isInSrgbGamut(color: OklchColor): boolean {
  const srgb = fromOklch(color);
  return isSrgbInRange(srgb.r, srgb.g, srgb.b);
}

/**
 * Check if an OKLCH color is representable in the Display P3 gamut.
 * @param color - OKLCH color to test
 * @returns true if the color can be displayed in P3
 */
export function isInP3Gamut(color: OklchColor): boolean {
  const p3 = oklchToP3(color);
  return isP3InRange(p3.r, p3.g, p3.b);
}

/**
 * Map an OKLCH color to the sRGB gamut by reducing chroma.
 * Uses binary search to find the maximum chroma that fits.
 * Preserves hue and lightness exactly.
 * @param color - OKLCH color (may be out of sRGB gamut)
 * @returns OKLCH color within sRGB gamut
 */
export function mapToSrgb(color: OklchColor): OklchColor {
  if (isInSrgbGamut(color)) {
    return { ...color };
  }

  let low = 0;
  let high = color.c;

  while (high - low > EPSILON) {
    const mid = (low + high) / 2;
    const test: OklchColor = { l: color.l, c: mid, h: color.h };
    if (isInSrgbGamut(test)) {
      low = mid;
    } else {
      high = mid;
    }
  }

  return {
    l: color.l,
    c: low,
    h: color.h,
    ...(color.alpha !== undefined ? { alpha: color.alpha } : {}),
  };
}

/**
 * Map an OKLCH color to the Display P3 gamut by reducing chroma.
 * Uses binary search to find the maximum chroma that fits.
 * Preserves hue and lightness exactly.
 * @param color - OKLCH color (may be out of P3 gamut)
 * @returns OKLCH color within P3 gamut
 */
export function mapToP3(color: OklchColor): OklchColor {
  if (isInP3Gamut(color)) {
    return { ...color };
  }

  let low = 0;
  let high = color.c;

  while (high - low > EPSILON) {
    const mid = (low + high) / 2;
    const test: OklchColor = { l: color.l, c: mid, h: color.h };
    if (isInP3Gamut(test)) {
      low = mid;
    } else {
      high = mid;
    }
  }

  return {
    l: color.l,
    c: low,
    h: color.h,
    ...(color.alpha !== undefined ? { alpha: color.alpha } : {}),
  };
}

/**
 * Format an OKLCH color as a CSS `color(display-p3 r g b)` string.
 * @param color - OKLCH color
 * @returns CSS string like `color(display-p3 0.8 0.2 0.1)`
 */
export function toP3Css(color: OklchColor): string {
  const p3 = oklchToP3(color);
  const r = roundTo(Math.max(0, Math.min(1, p3.r)), 4);
  const g = roundTo(Math.max(0, Math.min(1, p3.g)), 4);
  const b = roundTo(Math.max(0, Math.min(1, p3.b)), 4);
  if (color.alpha !== undefined && color.alpha < 1) {
    return `color(display-p3 ${r} ${g} ${b} / ${roundTo(color.alpha, 3)})`;
  }
  return `color(display-p3 ${r} ${g} ${b})`;
}

function roundTo(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}
