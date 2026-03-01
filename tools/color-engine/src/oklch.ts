/**
 * OKLCH color space conversions and parsing.
 *
 * Implements the full OKLab/OKLCH color math from scratch — no runtime dependencies.
 * Based on Bjorn Ottosson's OKLab: https://bottosson.github.io/posts/oklab/
 */

import type { OklchColor, SrgbColor } from './types.js';

// --- Matrix constants ---

/**
 * M1: Linear sRGB to LMS (cone response) matrix.
 * From the OKLab specification.
 */
const M1: [number, number, number][] = [
  [0.4122214708, 0.5363325363, 0.0514459929],
  [0.2119034982, 0.6806995451, 0.1073969566],
  [0.0883024619, 0.2817188376, 0.6299787005],
];

/**
 * M2: Cube-rooted LMS to OKLab matrix.
 */
const M2: [number, number, number][] = [
  [0.2104542553, 0.7936177850, -0.0040720468],
  [1.9779984951, -2.4285922050, 0.4505937099],
  [0.0259040371, 0.7827717662, -0.8086757660],
];

/**
 * Inverse of M2: OKLab to cube-rooted LMS.
 */
const M2_INV: [number, number, number][] = [
  [1.0, 0.3963377774, 0.2158037573],
  [1.0, -0.1055613458, -0.0638541728],
  [1.0, -0.0894841775, -1.2914855480],
];

/**
 * Inverse of M1: LMS to linear sRGB.
 */
const M1_INV: [number, number, number][] = [
  [4.0767416621, -3.3077115913, 0.2309699292],
  [-1.2684380046, 2.6097574011, -0.3413193965],
  [-0.0041960863, -0.7034186147, 1.7076147010],
];

// --- sRGB gamma ---

/** Apply sRGB gamma (linear -> sRGB). */
function gammaEncode(c: number): number {
  if (c <= 0.0031308) {
    return 12.92 * c;
  }
  return 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
}

/** Remove sRGB gamma (sRGB -> linear). */
function gammaDecode(c: number): number {
  if (c <= 0.04045) {
    return c / 12.92;
  }
  return Math.pow((c + 0.055) / 1.055, 2.4);
}

// --- Core conversions ---

/** Convert sRGB [0-1] to OKLab [L, a, b]. */
function srgbToOklab(r: number, g: number, b: number): [number, number, number] {
  // Linearize sRGB
  const lr = gammaDecode(r);
  const lg = gammaDecode(g);
  const lb = gammaDecode(b);

  // sRGB -> LMS
  const l = M1[0][0] * lr + M1[0][1] * lg + M1[0][2] * lb;
  const m = M1[1][0] * lr + M1[1][1] * lg + M1[1][2] * lb;
  const s = M1[2][0] * lr + M1[2][1] * lg + M1[2][2] * lb;

  // Cube root
  const l_ = Math.cbrt(l);
  const m_ = Math.cbrt(m);
  const s_ = Math.cbrt(s);

  // LMS_ -> OKLab
  const L = M2[0][0] * l_ + M2[0][1] * m_ + M2[0][2] * s_;
  const a = M2[1][0] * l_ + M2[1][1] * m_ + M2[1][2] * s_;
  const bVal = M2[2][0] * l_ + M2[2][1] * m_ + M2[2][2] * s_;

  return [L, a, bVal];
}

/** Convert OKLab [L, a, b] to sRGB [0-1]. Values may exceed [0,1] if out of gamut. */
function oklabToSrgb(L: number, a: number, b: number): [number, number, number] {
  // OKLab -> LMS_ (cube-rooted)
  const l_ = M2_INV[0][0] * L + M2_INV[0][1] * a + M2_INV[0][2] * b;
  const m_ = M2_INV[1][0] * L + M2_INV[1][1] * a + M2_INV[1][2] * b;
  const s_ = M2_INV[2][0] * L + M2_INV[2][1] * a + M2_INV[2][2] * b;

  // Cube
  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;

  // LMS -> linear sRGB
  const lr = M1_INV[0][0] * l + M1_INV[0][1] * m + M1_INV[0][2] * s;
  const lg = M1_INV[1][0] * l + M1_INV[1][1] * m + M1_INV[1][2] * s;
  const lb = M1_INV[2][0] * l + M1_INV[2][1] * m + M1_INV[2][2] * s;

  // Apply gamma
  return [gammaEncode(lr), gammaEncode(lg), gammaEncode(lb)];
}

/** Convert OKLab [L, a, b] to OKLCH [L, C, H]. */
function oklabToOklch(L: number, a: number, b: number): [number, number, number] {
  const C = Math.sqrt(a * a + b * b);
  let H = (Math.atan2(b, a) * 180) / Math.PI;
  if (H < 0) H += 360;
  // For achromatic colors (near-zero chroma), set hue to 0
  if (C < 0.002) H = 0;
  return [L, C, H];
}

/** Convert OKLCH [L, C, H] to OKLab [L, a, b]. */
function oklchToOklab(L: number, C: number, H: number): [number, number, number] {
  const hRad = (H * Math.PI) / 180;
  const a = C * Math.cos(hRad);
  const b = C * Math.sin(hRad);
  return [L, a, b];
}

// --- Public API ---

/**
 * Convert an sRGB color to OKLCH.
 * @param color - sRGB color with channels in [0, 1]
 * @returns OKLCH color
 */
export function toOklch(color: SrgbColor): OklchColor {
  const [L, a, b] = srgbToOklab(color.r, color.g, color.b);
  const [l, c, h] = oklabToOklch(L, a, b);
  return { l, c, h, ...(color.alpha !== undefined ? { alpha: color.alpha } : {}) };
}

/**
 * Convert an OKLCH color to sRGB.
 * Values may exceed [0,1] if the color is outside the sRGB gamut.
 * @param color - OKLCH color
 * @returns sRGB color with channels that may exceed [0, 1]
 */
export function fromOklch(color: OklchColor): SrgbColor {
  const [L, a, b] = oklchToOklab(color.l, color.c, color.h);
  const [r, g, bVal] = oklabToSrgb(L, a, b);
  return { r, g, b: bVal, ...(color.alpha !== undefined ? { alpha: color.alpha } : {}) };
}

/**
 * Parse a CSS color string to an OKLCH color.
 * Supports: hex (#rgb, #rrggbb, #rrggbbaa), rgb(), hsl(), oklch()
 * @param input - CSS color string
 * @returns Parsed OKLCH color
 */
export function parseColor(input: string): OklchColor {
  const trimmed = input.trim().toLowerCase();

  // Try hex
  if (trimmed.startsWith('#')) {
    return parseHex(trimmed);
  }

  // Try oklch()
  if (trimmed.startsWith('oklch(')) {
    return parseOklchString(trimmed);
  }

  // Try rgb() / rgba()
  if (trimmed.startsWith('rgb')) {
    return parseRgbString(trimmed);
  }

  // Try hsl() / hsla()
  if (trimmed.startsWith('hsl')) {
    return parseHslString(trimmed);
  }

  throw new Error(`Unsupported color format: "${input}"`);
}

/**
 * Format an OKLCH color as a CSS oklch() string.
 * @param color - OKLCH color
 * @returns CSS string like `oklch(0.7 0.15 30)`
 */
export function toCss(color: OklchColor): string {
  const l = roundTo(color.l, 4);
  const c = roundTo(color.c, 4);
  const h = roundTo(color.h, 2);
  if (color.alpha !== undefined && color.alpha < 1) {
    return `oklch(${l} ${c} ${h} / ${roundTo(color.alpha, 3)})`;
  }
  return `oklch(${l} ${c} ${h})`;
}

/**
 * Convert an OKLCH color to a hex string (#rrggbb).
 * Out-of-gamut colors are clamped to sRGB.
 * @param color - OKLCH color
 * @returns Hex string like `#ff0000`
 */
export function toHex(color: OklchColor): string {
  const srgb = fromOklch(color);
  const r = clamp(Math.round(srgb.r * 255), 0, 255);
  const g = clamp(Math.round(srgb.g * 255), 0, 255);
  const b = clamp(Math.round(srgb.b * 255), 0, 255);
  return `#${hex2(r)}${hex2(g)}${hex2(b)}`;
}

// --- Internal parsing helpers ---

function parseHex(input: string): OklchColor {
  let hex = input.slice(1);

  // Expand shorthand (#rgb -> #rrggbb, #rgba -> #rrggbbaa)
  if (hex.length === 3 || hex.length === 4) {
    hex = hex
      .split('')
      .map((c) => c + c)
      .join('');
  }

  if (hex.length !== 6 && hex.length !== 8) {
    throw new Error(`Invalid hex color: "${input}"`);
  }

  const r = parseInt(hex.slice(0, 2), 16) / 255;
  const g = parseInt(hex.slice(2, 4), 16) / 255;
  const b = parseInt(hex.slice(4, 6), 16) / 255;
  const alpha = hex.length === 8 ? parseInt(hex.slice(6, 8), 16) / 255 : undefined;

  const result = toOklch({ r, g, b });
  if (alpha !== undefined) {
    result.alpha = alpha;
  }
  return result;
}

function parseOklchString(input: string): OklchColor {
  // oklch(L C H) or oklch(L C H / alpha)
  const inner = input.slice(6, -1).trim();
  const [colorPart, alphaPart] = inner.split('/').map((s) => s.trim());
  const parts = colorPart.split(/\s+/);

  if (parts.length !== 3) {
    throw new Error(`Invalid oklch() format: "${input}"`);
  }

  const l = parseFloat(parts[0]);
  const c = parseFloat(parts[1]);
  const h = parseFloat(parts[2]);

  if (isNaN(l) || isNaN(c) || isNaN(h)) {
    throw new Error(`Invalid oklch() values: "${input}"`);
  }

  const result: OklchColor = { l, c, h };
  if (alphaPart !== undefined) {
    result.alpha = parseFloat(alphaPart);
  }
  return result;
}

function parseRgbString(input: string): OklchColor {
  // rgb(r, g, b) or rgb(r g b) or rgba(r, g, b, a) or rgb(r g b / a)
  const inner = input.replace(/^rgba?\(/, '').replace(/\)$/, '').trim();
  const [colorPart, alphaPart] = inner.split('/').map((s) => s.trim());
  const parts = colorPart.split(/[\s,]+/).filter(Boolean);

  if (parts.length < 3) {
    throw new Error(`Invalid rgb() format: "${input}"`);
  }

  const r = parseColorChannel(parts[0], 255);
  const g = parseColorChannel(parts[1], 255);
  const b = parseColorChannel(parts[2], 255);

  const result = toOklch({ r, g, b });

  // Alpha from either the 4th comma-separated value or the / separator
  if (alphaPart !== undefined) {
    result.alpha = parseFloat(alphaPart);
  } else if (parts.length === 4) {
    result.alpha = parseFloat(parts[3]);
  }

  return result;
}

function parseHslString(input: string): OklchColor {
  // hsl(h, s%, l%) or hsl(h s% l%) or hsla(h, s%, l%, a)
  const inner = input.replace(/^hsla?\(/, '').replace(/\)$/, '').trim();
  const [colorPart, alphaPart] = inner.split('/').map((s) => s.trim());
  const parts = colorPart.split(/[\s,]+/).filter(Boolean);

  if (parts.length < 3) {
    throw new Error(`Invalid hsl() format: "${input}"`);
  }

  const h = parseFloat(parts[0]);
  const s = parseFloat(parts[1]) / 100;
  const l = parseFloat(parts[2]) / 100;

  // HSL to sRGB
  const srgb = hslToSrgb(h, s, l);
  const result = toOklch(srgb);

  if (alphaPart !== undefined) {
    result.alpha = parseFloat(alphaPart);
  } else if (parts.length === 4) {
    result.alpha = parseFloat(parts[3]);
  }

  return result;
}

function hslToSrgb(h: number, s: number, l: number): SrgbColor {
  const a = s * Math.min(l, 1 - l);
  function f(n: number): number {
    const k = (n + h / 30) % 12;
    return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  }
  return { r: f(0), g: f(8), b: f(4) };
}

function parseColorChannel(value: string, max: number): number {
  if (value.endsWith('%')) {
    return parseFloat(value) / 100;
  }
  return parseFloat(value) / max;
}

// --- Utility helpers ---

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function roundTo(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

function hex2(n: number): string {
  return n.toString(16).padStart(2, '0');
}
