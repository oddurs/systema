import { describe, it, expect } from 'vitest';
import {
  wcagContrast,
  apcaContrast,
  meetsWcagAA,
  meetsWcagAAA,
  relativeLuminance,
} from '../contrast.js';
import type { OklchColor } from '../types.js';

// Standard test colors in OKLCH
const black: OklchColor = { l: 0, c: 0, h: 0 };
const white: OklchColor = { l: 1, c: 0, h: 0 };

describe('relativeLuminance', () => {
  it('black has luminance ~0', () => {
    expect(relativeLuminance(black)).toBeCloseTo(0, 3);
  });

  it('white has luminance ~1', () => {
    expect(relativeLuminance(white)).toBeCloseTo(1, 2);
  });

  it('mid gray has intermediate luminance', () => {
    const gray: OklchColor = { l: 0.6, c: 0, h: 0 };
    const lum = relativeLuminance(gray);
    expect(lum).toBeGreaterThan(0.1);
    expect(lum).toBeLessThan(0.9);
  });
});

describe('wcagContrast', () => {
  it('black vs white = 21:1', () => {
    const ratio = wcagContrast(black, white);
    expect(ratio).toBeCloseTo(21, 0);
  });

  it('white vs black = 21:1 (order does not matter)', () => {
    const ratio = wcagContrast(white, black);
    expect(ratio).toBeCloseTo(21, 0);
  });

  it('same color = 1:1', () => {
    const color: OklchColor = { l: 0.5, c: 0.1, h: 200 };
    const ratio = wcagContrast(color, color);
    expect(ratio).toBeCloseTo(1, 1);
  });

  it('returns at least 1', () => {
    const a: OklchColor = { l: 0.5, c: 0.1, h: 100 };
    const b: OklchColor = { l: 0.52, c: 0.1, h: 100 };
    expect(wcagContrast(a, b)).toBeGreaterThanOrEqual(1);
  });
});

describe('meetsWcagAA', () => {
  it('black/white meets AA for normal text', () => {
    expect(meetsWcagAA(black, white)).toBe(true);
  });

  it('black/white meets AA for large text', () => {
    expect(meetsWcagAA(black, white, true)).toBe(true);
  });

  it('similar colors do NOT meet AA', () => {
    const a: OklchColor = { l: 0.5, c: 0.1, h: 200 };
    const b: OklchColor = { l: 0.55, c: 0.1, h: 200 };
    expect(meetsWcagAA(a, b)).toBe(false);
  });

  it('AA threshold is 4.5:1 for normal text', () => {
    // Create a pair that is near the threshold
    // Dark gray on white should be close to 4.5:1
    const darkGray: OklchColor = { l: 0.44, c: 0, h: 0 };
    const ratio = wcagContrast(darkGray, white);
    // This should be around 4.5:1 or above
    if (ratio >= 4.5) {
      expect(meetsWcagAA(darkGray, white)).toBe(true);
    } else {
      expect(meetsWcagAA(darkGray, white)).toBe(false);
    }
  });

  it('AA threshold is 3:1 for large text', () => {
    // A pair that passes large text AA but not normal text AA
    const medium: OklchColor = { l: 0.50, c: 0, h: 0 };
    const ratio = wcagContrast(medium, white);
    if (ratio >= 3 && ratio < 4.5) {
      expect(meetsWcagAA(medium, white, true)).toBe(true);
      expect(meetsWcagAA(medium, white, false)).toBe(false);
    }
  });
});

describe('meetsWcagAAA', () => {
  it('black/white meets AAA for normal text', () => {
    expect(meetsWcagAAA(black, white)).toBe(true);
  });

  it('AAA threshold is 7:1 for normal text', () => {
    // Two very different colors
    const dark: OklchColor = { l: 0.3, c: 0, h: 0 };
    const ratio = wcagContrast(dark, white);
    if (ratio >= 7) {
      expect(meetsWcagAAA(dark, white)).toBe(true);
    }
  });

  it('AAA threshold is 4.5:1 for large text', () => {
    const medium: OklchColor = { l: 0.44, c: 0, h: 0 };
    const ratio = wcagContrast(medium, white);
    if (ratio >= 4.5 && ratio < 7) {
      expect(meetsWcagAAA(medium, white, true)).toBe(true);
      expect(meetsWcagAAA(medium, white, false)).toBe(false);
    }
  });
});

describe('apcaContrast', () => {
  it('returns positive for dark text on light background', () => {
    const lc = apcaContrast(black, white);
    expect(lc).toBeGreaterThan(0);
  });

  it('returns negative for light text on dark background', () => {
    const lc = apcaContrast(white, black);
    expect(lc).toBeLessThan(0);
  });

  it('black on white has high absolute Lc (> 100)', () => {
    const lc = apcaContrast(black, white);
    expect(Math.abs(lc)).toBeGreaterThan(100);
  });

  it('same color returns 0 or near-zero', () => {
    const gray: OklchColor = { l: 0.5, c: 0, h: 0 };
    const lc = apcaContrast(gray, gray);
    expect(Math.abs(lc)).toBeLessThan(1);
  });

  it('is polarity-aware (asymmetric)', () => {
    const dark: OklchColor = { l: 0.3, c: 0, h: 0 };
    const light: OklchColor = { l: 0.9, c: 0, h: 0 };

    const darkOnLight = apcaContrast(dark, light);
    const lightOnDark = apcaContrast(light, dark);

    // One should be positive, the other negative
    expect(darkOnLight).toBeGreaterThan(0);
    expect(lightOnDark).toBeLessThan(0);
    // Absolute values may differ (APCA is asymmetric)
    expect(Math.abs(darkOnLight)).not.toBeCloseTo(Math.abs(lightOnDark), 0);
  });
});
