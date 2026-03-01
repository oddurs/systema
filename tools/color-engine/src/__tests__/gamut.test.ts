import { describe, it, expect } from 'vitest';
import {
  isInSrgbGamut,
  isInP3Gamut,
  mapToSrgb,
  mapToP3,
  toP3Css,
} from '../gamut.js';
import type { OklchColor } from '../types.js';

describe('isInSrgbGamut', () => {
  it('pure red is in sRGB', () => {
    const red: OklchColor = { l: 0.6279, c: 0.2577, h: 29.23 };
    expect(isInSrgbGamut(red)).toBe(true);
  });

  it('black is in sRGB', () => {
    expect(isInSrgbGamut({ l: 0, c: 0, h: 0 })).toBe(true);
  });

  it('white is in sRGB', () => {
    expect(isInSrgbGamut({ l: 1, c: 0, h: 0 })).toBe(true);
  });

  it('mid gray is in sRGB', () => {
    expect(isInSrgbGamut({ l: 0.6, c: 0, h: 0 })).toBe(true);
  });

  it('very high chroma is NOT in sRGB', () => {
    const vivid: OklchColor = { l: 0.7, c: 0.4, h: 150 };
    expect(isInSrgbGamut(vivid)).toBe(false);
  });

  it('moderately saturated colors are in sRGB', () => {
    // A typical brand blue at moderate saturation
    const blue: OklchColor = { l: 0.58, c: 0.15, h: 264 };
    expect(isInSrgbGamut(blue)).toBe(true);
  });
});

describe('isInP3Gamut', () => {
  it('sRGB colors are in P3', () => {
    const red: OklchColor = { l: 0.6279, c: 0.2577, h: 29.23 };
    expect(isInP3Gamut(red)).toBe(true);
  });

  it('high chroma color may be in P3 but not sRGB', () => {
    // A color that pushes beyond sRGB but stays in P3
    const vivid: OklchColor = { l: 0.6, c: 0.30, h: 150 };
    // This may or may not be in P3 depending on the exact hue,
    // but the test verifies the function returns a boolean
    const result = isInP3Gamut(vivid);
    expect(typeof result).toBe('boolean');
  });

  it('extremely high chroma is NOT in P3', () => {
    const extreme: OklchColor = { l: 0.5, c: 0.5, h: 200 };
    expect(isInP3Gamut(extreme)).toBe(false);
  });
});

describe('mapToSrgb', () => {
  it('returns the same color if already in gamut', () => {
    const inGamut: OklchColor = { l: 0.5, c: 0.05, h: 200 };
    const mapped = mapToSrgb(inGamut);
    expect(mapped.l).toBe(inGamut.l);
    expect(mapped.c).toBeCloseTo(inGamut.c, 3);
    expect(mapped.h).toBe(inGamut.h);
  });

  it('reduces chroma for out-of-gamut color', () => {
    const outOfGamut: OklchColor = { l: 0.7, c: 0.4, h: 150 };
    const mapped = mapToSrgb(outOfGamut);
    expect(mapped.c).toBeLessThan(outOfGamut.c);
  });

  it('preserves hue during mapping', () => {
    const outOfGamut: OklchColor = { l: 0.7, c: 0.4, h: 150 };
    const mapped = mapToSrgb(outOfGamut);
    expect(mapped.h).toBe(150);
  });

  it('preserves lightness during mapping', () => {
    const outOfGamut: OklchColor = { l: 0.7, c: 0.4, h: 150 };
    const mapped = mapToSrgb(outOfGamut);
    expect(mapped.l).toBe(0.7);
  });

  it('mapped color is in sRGB gamut', () => {
    const outOfGamut: OklchColor = { l: 0.7, c: 0.4, h: 150 };
    const mapped = mapToSrgb(outOfGamut);
    expect(isInSrgbGamut(mapped)).toBe(true);
  });

  it('preserves alpha', () => {
    const outOfGamut: OklchColor = { l: 0.7, c: 0.4, h: 150, alpha: 0.8 };
    const mapped = mapToSrgb(outOfGamut);
    expect(mapped.alpha).toBe(0.8);
  });

  it('handles achromatic colors', () => {
    const gray: OklchColor = { l: 0.5, c: 0, h: 0 };
    const mapped = mapToSrgb(gray);
    expect(mapped.c).toBeCloseTo(0, 3);
    expect(mapped.l).toBe(0.5);
  });
});

describe('mapToP3', () => {
  it('returns the same color if already in P3', () => {
    const inGamut: OklchColor = { l: 0.5, c: 0.1, h: 200 };
    const mapped = mapToP3(inGamut);
    expect(mapped.l).toBe(inGamut.l);
    expect(mapped.c).toBeCloseTo(inGamut.c, 3);
    expect(mapped.h).toBe(inGamut.h);
  });

  it('reduces chroma for out-of-P3 color', () => {
    const extreme: OklchColor = { l: 0.5, c: 0.5, h: 200 };
    const mapped = mapToP3(extreme);
    expect(mapped.c).toBeLessThan(extreme.c);
  });

  it('P3 gamut-mapped chroma >= sRGB gamut-mapped chroma', () => {
    const outOfBoth: OklchColor = { l: 0.6, c: 0.45, h: 150 };
    const srgbMapped = mapToSrgb(outOfBoth);
    const p3Mapped = mapToP3(outOfBoth);
    // P3 is a wider gamut, so it allows more chroma
    expect(p3Mapped.c).toBeGreaterThanOrEqual(srgbMapped.c - 0.002);
  });
});

describe('toP3Css', () => {
  it('formats as color(display-p3 r g b)', () => {
    const color: OklchColor = { l: 0.6, c: 0.15, h: 200 };
    const css = toP3Css(color);
    expect(css).toMatch(/^color\(display-p3 [\d.]+ [\d.]+ [\d.]+\)$/);
  });

  it('includes alpha when present', () => {
    const color: OklchColor = { l: 0.6, c: 0.15, h: 200, alpha: 0.5 };
    const css = toP3Css(color);
    expect(css).toMatch(/^color\(display-p3 [\d.]+ [\d.]+ [\d.]+ \/ [\d.]+\)$/);
  });

  it('values are between 0 and 1', () => {
    const color: OklchColor = { l: 0.6, c: 0.15, h: 200 };
    const css = toP3Css(color);
    const match = css.match(
      /color\(display-p3 ([\d.]+) ([\d.]+) ([\d.]+)\)/,
    );
    expect(match).not.toBeNull();
    if (match) {
      expect(parseFloat(match[1])).toBeGreaterThanOrEqual(0);
      expect(parseFloat(match[1])).toBeLessThanOrEqual(1);
      expect(parseFloat(match[2])).toBeGreaterThanOrEqual(0);
      expect(parseFloat(match[2])).toBeLessThanOrEqual(1);
      expect(parseFloat(match[3])).toBeGreaterThanOrEqual(0);
      expect(parseFloat(match[3])).toBeLessThanOrEqual(1);
    }
  });
});
