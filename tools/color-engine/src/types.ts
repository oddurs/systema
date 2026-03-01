/**
 * Core types for the OKLCH color engine.
 */

/** A color in the OKLCH color space. */
export interface OklchColor {
  /** Lightness: 0 (black) to 1 (white) */
  l: number;
  /** Chroma: 0 (gray) to ~0.37 (max saturation) */
  c: number;
  /** Hue: 0-360 degrees on the color wheel */
  h: number;
  /** Alpha/opacity: 0 (transparent) to 1 (opaque). Defaults to 1. */
  alpha?: number;
}

/** A color in the sRGB color space with channels in [0, 1]. */
export interface SrgbColor {
  r: number;
  g: number;
  b: number;
  alpha?: number;
}

/** A color in the Display P3 color space with channels in [0, 1]. */
export interface P3Color {
  r: number;
  g: number;
  b: number;
  alpha?: number;
}

/** Valid palette step identifiers. */
export type PaletteStep =
  | 50
  | 100
  | 200
  | 300
  | 400
  | 500
  | 600
  | 700
  | 800
  | 900
  | 950;

/** A complete 11-step palette keyed by step number. */
export type Palette = Record<PaletteStep, OklchColor>;

/** Supported color harmony types. */
export type HarmonyType =
  | 'complementary'
  | 'analogous'
  | 'triadic'
  | 'split-complementary';

/** Configuration for a single palette step. */
export interface ScaleStep {
  step: PaletteStep;
  l: number;
  cFactor: number;
}
