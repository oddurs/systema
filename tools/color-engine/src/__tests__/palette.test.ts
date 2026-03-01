import { describe, it, expect } from 'vitest';
import { generatePalette, PALETTE_STEPS, SCALE_CONFIG } from '../palette.js';
import type { OklchColor } from '../types.js';

describe('generatePalette', () => {
  const blueSeed: OklchColor = { l: 0.58, c: 0.22, h: 264 };
  const palette = generatePalette(blueSeed);

  it('generates all 11 steps', () => {
    for (const step of PALETTE_STEPS) {
      expect(palette[step]).toBeDefined();
      expect(palette[step].l).toBeGreaterThan(0);
      expect(palette[step].h).toBe(264);
    }
  });

  it('step 50 is the lightest', () => {
    expect(palette[50].l).toBeGreaterThan(0.9);
    expect(palette[50].l).toBe(0.97);
  });

  it('step 950 is the darkest', () => {
    expect(palette[950].l).toBeLessThan(0.2);
    expect(palette[950].l).toBe(0.17);
  });

  it('lightness decreases from step 50 to step 950', () => {
    let prevL = 1;
    for (const step of PALETTE_STEPS) {
      expect(palette[step].l).toBeLessThan(prevL);
      prevL = palette[step].l;
    }
  });

  it('step 500 has the maximum chroma (cFactor = 1.0)', () => {
    expect(palette[500].c).toBeCloseTo(blueSeed.c, 4);
  });

  it('chroma peaks at mid-range', () => {
    // Step 500 should have the highest chroma
    for (const step of PALETTE_STEPS) {
      expect(palette[step].c).toBeLessThanOrEqual(palette[500].c + 0.0001);
    }
  });

  it('chroma is reduced at extremes', () => {
    // Step 50 and 950 should have less chroma than step 500
    expect(palette[50].c).toBeLessThan(palette[500].c);
    expect(palette[950].c).toBeLessThan(palette[500].c);
  });

  it('all steps are valid OKLCH colors', () => {
    for (const step of PALETTE_STEPS) {
      const color = palette[step];
      expect(color.l).toBeGreaterThanOrEqual(0);
      expect(color.l).toBeLessThanOrEqual(1);
      expect(color.c).toBeGreaterThanOrEqual(0);
      expect(color.h).toBeGreaterThanOrEqual(0);
      expect(color.h).toBeLessThan(360);
    }
  });

  it('preserves the seed hue across all steps', () => {
    for (const step of PALETTE_STEPS) {
      expect(palette[step].h).toBe(264);
    }
  });

  it('chroma at each step matches seed.c * cFactor', () => {
    for (const config of SCALE_CONFIG) {
      const expected = blueSeed.c * config.cFactor;
      expect(palette[config.step].c).toBeCloseTo(expected, 6);
    }
  });

  it('works with low-chroma seed (near-neutral)', () => {
    const neutralSeed: OklchColor = { l: 0.5, c: 0.02, h: 200 };
    const neutralPalette = generatePalette(neutralSeed);
    for (const step of PALETTE_STEPS) {
      expect(neutralPalette[step].c).toBeLessThanOrEqual(0.02);
    }
  });

  it('works with zero-chroma seed (achromatic)', () => {
    const graySeed: OklchColor = { l: 0.5, c: 0, h: 0 };
    const grayPalette = generatePalette(graySeed);
    for (const step of PALETTE_STEPS) {
      expect(grayPalette[step].c).toBe(0);
    }
  });
});

describe('SCALE_CONFIG', () => {
  it('has 11 steps', () => {
    expect(SCALE_CONFIG).toHaveLength(11);
  });

  it('steps are in the correct order', () => {
    const expectedSteps = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
    expect(SCALE_CONFIG.map((s) => s.step)).toEqual(expectedSteps);
  });

  it('cFactor is 1.0 at step 500', () => {
    const step500 = SCALE_CONFIG.find((s) => s.step === 500);
    expect(step500?.cFactor).toBe(1.0);
  });

  it('all cFactors are between 0 and 1', () => {
    for (const step of SCALE_CONFIG) {
      expect(step.cFactor).toBeGreaterThan(0);
      expect(step.cFactor).toBeLessThanOrEqual(1);
    }
  });
});
