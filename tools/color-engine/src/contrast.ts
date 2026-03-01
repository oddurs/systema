/**
 * Contrast ratio calculations: WCAG 2.2 and APCA.
 *
 * WCAG 2.x uses relative luminance from sRGB.
 * APCA uses a perceptual lightness model (Lc value).
 */

import type { OklchColor } from './types.js';
import { fromOklch } from './oklch.js';

// --- sRGB linearization ---

/** Linearize an sRGB channel value (gamma decode). */
function linearize(channel: number): number {
  const c = Math.max(0, Math.min(1, channel));
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

// --- WCAG 2.x ---

/**
 * Calculate the WCAG 2.x relative luminance of an OKLCH color.
 * Uses the sRGB relative luminance formula (clamped to gamut).
 * @param color - OKLCH color
 * @returns Relative luminance in [0, 1]
 */
export function relativeLuminance(color: OklchColor): number {
  const srgb = fromOklch(color);
  const R = linearize(srgb.r);
  const G = linearize(srgb.g);
  const B = linearize(srgb.b);
  return 0.2126 * R + 0.7152 * G + 0.0722 * B;
}

/**
 * Calculate the WCAG 2.2 contrast ratio between two colors.
 * Returns a value from 1 (no contrast) to 21 (maximum, black vs white).
 * @param color1 - First OKLCH color
 * @param color2 - Second OKLCH color
 * @returns Contrast ratio (e.g. 4.5 for 4.5:1)
 */
export function wcagContrast(color1: OklchColor, color2: OklchColor): number {
  const L1 = relativeLuminance(color1);
  const L2 = relativeLuminance(color2);
  const lighter = Math.max(L1, L2);
  const darker = Math.min(L1, L2);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Check if two colors meet WCAG 2.2 AA contrast requirements.
 * @param color1 - First OKLCH color
 * @param color2 - Second OKLCH color
 * @param largeText - Whether the text is large (>= 18pt or >= 14pt bold). Default: false.
 * @returns true if the pair meets AA
 */
export function meetsWcagAA(
  color1: OklchColor,
  color2: OklchColor,
  largeText = false,
): boolean {
  const ratio = wcagContrast(color1, color2);
  return ratio >= (largeText ? 3 : 4.5);
}

/**
 * Check if two colors meet WCAG 2.2 AAA contrast requirements.
 * @param color1 - First OKLCH color
 * @param color2 - Second OKLCH color
 * @param largeText - Whether the text is large (>= 18pt or >= 14pt bold). Default: false.
 * @returns true if the pair meets AAA
 */
export function meetsWcagAAA(
  color1: OklchColor,
  color2: OklchColor,
  largeText = false,
): boolean {
  const ratio = wcagContrast(color1, color2);
  return ratio >= (largeText ? 4.5 : 7);
}

// --- APCA (Advanced Perceptual Contrast Algorithm) ---

/**
 * APCA constants.
 * Based on APCA-W3 0.0.98G-4g specification.
 */
const APCA = {
  // Exponents for sRGB TRC (estimated piecewise)
  mainTRC: 2.4,

  // Soft clamp for low luminance (black level)
  blkThrs: 0.022,
  blkClmp: 1.414,

  // Scale clamp
  scaleBoW: 1.14, // scale for dark text on light background
  scaleWoB: 1.14, // scale for light text on dark background

  // Normalization constants
  normBG: 0.56,
  normTXT: 0.57,
  revTXT: 0.62,
  revBG: 0.65,

  // Output clamp
  loClip: 0.1,
  deltaYmin: 0.0005,

  // Power curve
  loBoWoffset: 0.027,
  loWoBoffset: 0.027,
} as const;

/**
 * Compute APCA luminance (Ys) from an sRGB channel value.
 * Uses a simple power curve model.
 */
function apcaLuminance(r: number, g: number, b: number): number {
  // Clamp and linearize using simple power TRC
  const rLin = Math.pow(Math.max(0, Math.min(1, r)), APCA.mainTRC);
  const gLin = Math.pow(Math.max(0, Math.min(1, g)), APCA.mainTRC);
  const bLin = Math.pow(Math.max(0, Math.min(1, b)), APCA.mainTRC);

  // sRGB coefficients (slightly different from WCAG for APCA)
  return 0.2126729 * rLin + 0.7151522 * gLin + 0.0721750 * bLin;
}

/**
 * Apply APCA soft clamp to luminance.
 */
function softClamp(Y: number): number {
  if (Y >= APCA.blkThrs) {
    return Y;
  }
  return Y + Math.pow(APCA.blkThrs - Y, APCA.blkClmp);
}

/**
 * Calculate the APCA Lc (lightness contrast) value.
 *
 * APCA is polarity-aware: it distinguishes between light text on dark
 * backgrounds vs dark text on light backgrounds.
 *
 * @param text - The text/foreground OKLCH color
 * @param background - The background OKLCH color
 * @returns APCA Lc value. Positive = dark text on light bg. Negative = light text on dark bg.
 *          Typical readable body text needs |Lc| >= 60.
 */
export function apcaContrast(text: OklchColor, background: OklchColor): number {
  const textSrgb = fromOklch(text);
  const bgSrgb = fromOklch(background);

  // Compute APCA luminances
  let Ytxt = apcaLuminance(textSrgb.r, textSrgb.g, textSrgb.b);
  let Ybg = apcaLuminance(bgSrgb.r, bgSrgb.g, bgSrgb.b);

  // Check for insignificant difference
  if (Math.abs(Ybg - Ytxt) < APCA.deltaYmin) {
    return 0;
  }

  // Soft clamp
  Ytxt = softClamp(Ytxt);
  Ybg = softClamp(Ybg);

  // SAPC (S-Luv Accessible Perceptual Contrast)
  let SAPC: number;

  if (Ybg > Ytxt) {
    // Dark text on light background (positive polarity / "normal")
    SAPC = (Math.pow(Ybg, APCA.normBG) - Math.pow(Ytxt, APCA.normTXT)) * APCA.scaleBoW;
  } else {
    // Light text on dark background (negative polarity / "reverse")
    SAPC = (Math.pow(Ybg, APCA.revBG) - Math.pow(Ytxt, APCA.revTXT)) * APCA.scaleWoB;
  }

  // Output clamp and offset
  if (Math.abs(SAPC) < APCA.loClip) {
    return 0;
  }

  if (SAPC > 0) {
    return (SAPC - APCA.loBoWoffset) * 100;
  }
  return (SAPC + APCA.loWoBoffset) * 100;
}
