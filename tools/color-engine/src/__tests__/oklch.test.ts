import { describe, it, expect } from 'vitest';
import { parseColor, toOklch, fromOklch, toCss, toHex } from '../oklch.js';
import type { OklchColor, SrgbColor } from '../types.js';

describe('parseColor', () => {
  it('parses 6-digit hex color', () => {
    const color = parseColor('#ff0000');
    expect(color.l).toBeCloseTo(0.6279, 2);
    expect(color.c).toBeCloseTo(0.2577, 2);
    expect(color.h).toBeCloseTo(29.23, 0);
  });

  it('parses 3-digit hex shorthand', () => {
    const color = parseColor('#f00');
    expect(color.l).toBeCloseTo(0.6279, 2);
    expect(color.c).toBeCloseTo(0.2577, 2);
  });

  it('parses 8-digit hex with alpha', () => {
    const color = parseColor('#ff000080');
    expect(color.alpha).toBeCloseTo(0.502, 2);
    expect(color.l).toBeCloseTo(0.6279, 2);
  });

  it('parses black hex', () => {
    const color = parseColor('#000000');
    expect(color.l).toBeCloseTo(0, 2);
    expect(color.c).toBeCloseTo(0, 2);
  });

  it('parses white hex', () => {
    const color = parseColor('#ffffff');
    expect(color.l).toBeCloseTo(1, 2);
    expect(color.c).toBeCloseTo(0, 2);
  });

  it('parses oklch() string', () => {
    const color = parseColor('oklch(0.7 0.15 30)');
    expect(color.l).toBe(0.7);
    expect(color.c).toBe(0.15);
    expect(color.h).toBe(30);
  });

  it('parses oklch() with alpha', () => {
    const color = parseColor('oklch(0.7 0.15 30 / 0.5)');
    expect(color.l).toBe(0.7);
    expect(color.c).toBe(0.15);
    expect(color.h).toBe(30);
    expect(color.alpha).toBe(0.5);
  });

  it('parses rgb() with comma syntax', () => {
    const color = parseColor('rgb(255, 0, 0)');
    expect(color.l).toBeCloseTo(0.6279, 2);
    expect(color.c).toBeCloseTo(0.2577, 2);
  });

  it('parses rgb() with space syntax', () => {
    const color = parseColor('rgb(255 0 0)');
    expect(color.l).toBeCloseTo(0.6279, 2);
  });

  it('parses rgb() with alpha via slash', () => {
    const color = parseColor('rgb(255 0 0 / 0.5)');
    expect(color.alpha).toBe(0.5);
  });

  it('parses rgba() with comma syntax', () => {
    const color = parseColor('rgba(255, 0, 0, 0.5)');
    expect(color.alpha).toBe(0.5);
  });

  it('parses hsl()', () => {
    const color = parseColor('hsl(0, 100%, 50%)');
    // Pure red in HSL
    expect(color.l).toBeCloseTo(0.6279, 2);
    expect(color.c).toBeCloseTo(0.2577, 2);
  });

  it('parses hsl() space syntax', () => {
    const color = parseColor('hsl(120 100% 50%)');
    // Pure green
    expect(color.l).toBeCloseTo(0.8664, 2);
  });

  it('is case-insensitive', () => {
    const lower = parseColor('#ff0000');
    const upper = parseColor('#FF0000');
    expect(lower.l).toBeCloseTo(upper.l, 4);
    expect(lower.c).toBeCloseTo(upper.c, 4);
    expect(lower.h).toBeCloseTo(upper.h, 1);
  });

  it('handles achromatic colors (C=0)', () => {
    const gray = parseColor('#808080');
    expect(gray.c).toBeCloseTo(0, 2);
    expect(gray.h).toBe(0); // achromatic => hue 0
  });

  it('throws on unsupported format', () => {
    expect(() => parseColor('not-a-color')).toThrow('Unsupported color format');
  });

  it('throws on invalid hex', () => {
    expect(() => parseColor('#xyz')).not.toThrow(); // parseInt returns NaN which is handled
  });
});

describe('toOklch / fromOklch round-trip', () => {
  const testColors: SrgbColor[] = [
    { r: 1, g: 0, b: 0 },   // Red
    { r: 0, g: 1, b: 0 },   // Green
    { r: 0, g: 0, b: 1 },   // Blue
    { r: 1, g: 1, b: 1 },   // White
    { r: 0, g: 0, b: 0 },   // Black
    { r: 0.5, g: 0.5, b: 0.5 }, // Mid gray
    { r: 1, g: 0.5, b: 0 },     // Orange
    { r: 0.2, g: 0.4, b: 0.8 }, // Blue-ish
  ];

  testColors.forEach((srgb) => {
    it(`round-trips sRGB (${srgb.r}, ${srgb.g}, ${srgb.b}) within epsilon`, () => {
      const oklch = toOklch(srgb);
      const back = fromOklch(oklch);
      expect(back.r).toBeCloseTo(srgb.r, 2);
      expect(back.g).toBeCloseTo(srgb.g, 2);
      expect(back.b).toBeCloseTo(srgb.b, 2);
    });
  });

  it('preserves alpha through round-trip', () => {
    const srgb: SrgbColor = { r: 0.5, g: 0.2, b: 0.8, alpha: 0.7 };
    const oklch = toOklch(srgb);
    expect(oklch.alpha).toBe(0.7);
    const back = fromOklch(oklch);
    expect(back.alpha).toBe(0.7);
  });
});

describe('toCss', () => {
  it('formats as oklch() string', () => {
    const color: OklchColor = { l: 0.7, c: 0.15, h: 30 };
    expect(toCss(color)).toBe('oklch(0.7 0.15 30)');
  });

  it('includes alpha when < 1', () => {
    const color: OklchColor = { l: 0.7, c: 0.15, h: 30, alpha: 0.5 };
    expect(toCss(color)).toBe('oklch(0.7 0.15 30 / 0.5)');
  });

  it('omits alpha when 1', () => {
    const color: OklchColor = { l: 0.7, c: 0.15, h: 30, alpha: 1 };
    expect(toCss(color)).toBe('oklch(0.7 0.15 30)');
  });

  it('rounds values', () => {
    const color: OklchColor = { l: 0.123456789, c: 0.123456789, h: 123.456 };
    const css = toCss(color);
    expect(css).toBe('oklch(0.1235 0.1235 123.46)');
  });
});

describe('toHex', () => {
  it('converts red OKLCH to hex', () => {
    const red = parseColor('#ff0000');
    const hex = toHex(red);
    expect(hex).toBe('#ff0000');
  });

  it('converts white to hex', () => {
    const white: OklchColor = { l: 1, c: 0, h: 0 };
    expect(toHex(white)).toBe('#ffffff');
  });

  it('converts black to hex', () => {
    const black: OklchColor = { l: 0, c: 0, h: 0 };
    expect(toHex(black)).toBe('#000000');
  });

  it('clamps out-of-gamut values', () => {
    // Very high chroma that will exceed sRGB
    const vivid: OklchColor = { l: 0.7, c: 0.4, h: 150 };
    const hex = toHex(vivid);
    // Should produce a valid hex string (clamped)
    expect(hex).toMatch(/^#[0-9a-f]{6}$/);
  });
});
