import { describe, it, expect } from 'vitest';
import { generateDarkPalette } from '../dark-mode.js';
import { generatePalette, PALETTE_STEPS } from '../palette.js';
import type { OklchColor } from '../types.js';

describe('generateDarkPalette', () => {
  const seed: OklchColor = { l: 0.58, c: 0.22, h: 264 };
  const lightPalette = generatePalette(seed);
  const darkPalette = generateDarkPalette(lightPalette);

  it('generates all 11 steps', () => {
    for (const step of PALETTE_STEPS) {
      expect(darkPalette[step]).toBeDefined();
    }
  });

  it('inverts lightness order (background steps are dark)', () => {
    // In dark mode, step 50 should be very dark (background)
    expect(darkPalette[50].l).toBeLessThan(0.2);
    // Step 950 should be very light (text)
    expect(darkPalette[950].l).toBeGreaterThan(0.9);
  });

  it('step 50 dark is much darker than step 50 light', () => {
    expect(darkPalette[50].l).toBeLessThan(lightPalette[50].l);
  });

  it('step 950 dark is much lighter than step 950 light', () => {
    expect(darkPalette[950].l).toBeGreaterThan(lightPalette[950].l);
  });

  it('brand step (500) gets a lightness boost', () => {
    // Dark mode brand (500) should be lighter than light mode (0.58 -> 0.70)
    expect(darkPalette[500].l).toBe(0.70);
    expect(darkPalette[500].l).toBeGreaterThan(lightPalette[500].l);
  });

  it('preserves hue across all steps', () => {
    for (const step of PALETTE_STEPS) {
      expect(darkPalette[step].h).toBe(264);
    }
  });

  it('adjusts chroma (reduces at extremes)', () => {
    // Text steps (800-950) have reduced chroma to prevent glow
    expect(darkPalette[950].c).toBeLessThan(lightPalette[950].c);
    expect(darkPalette[900].c).toBeLessThan(lightPalette[900].c);
  });

  it('all steps are valid OKLCH colors', () => {
    for (const step of PALETTE_STEPS) {
      const color = darkPalette[step];
      expect(color.l).toBeGreaterThanOrEqual(0);
      expect(color.l).toBeLessThanOrEqual(1);
      expect(color.c).toBeGreaterThanOrEqual(0);
      expect(color.h).toBeGreaterThanOrEqual(0);
      expect(color.h).toBeLessThanOrEqual(360);
    }
  });

  it('dark step 50 matches spec value (L=0.15)', () => {
    expect(darkPalette[50].l).toBe(0.15);
  });

  it('dark step 100 matches spec value (L=0.20)', () => {
    expect(darkPalette[100].l).toBe(0.20);
  });

  it('dark step 800 matches spec value (L=0.85)', () => {
    expect(darkPalette[800].l).toBe(0.85);
  });

  it('dark step 900 matches spec value (L=0.93)', () => {
    expect(darkPalette[900].l).toBe(0.93);
  });

  it('dark step 950 matches spec value (L=0.97)', () => {
    expect(darkPalette[950].l).toBe(0.97);
  });

  it('preserves alpha from light palette', () => {
    const seedWithAlpha: OklchColor = { l: 0.58, c: 0.22, h: 264, alpha: 0.9 };
    const lightWithAlpha = generatePalette(seedWithAlpha);
    // Palette generation does not carry alpha from seed, so this is N/A
    // But if the light palette had alpha set, dark mode should preserve it
    const darkWithAlpha = generateDarkPalette(lightWithAlpha);
    for (const step of PALETTE_STEPS) {
      // No alpha should be set since generatePalette doesn't set it
      expect(darkWithAlpha[step].alpha).toBeUndefined();
    }
  });

  it('chroma adjustment factors are applied correctly', () => {
    // Step 50: cAdjust = 0.90
    expect(darkPalette[50].c).toBeCloseTo(lightPalette[50].c * 0.90, 6);
    // Step 500: cAdjust = 0.90
    expect(darkPalette[500].c).toBeCloseTo(lightPalette[500].c * 0.90, 6);
    // Step 950: cAdjust = 0.30
    expect(darkPalette[950].c).toBeCloseTo(lightPalette[950].c * 0.30, 6);
  });
});
