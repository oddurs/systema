import { describe, it, expect } from 'vitest';
import { generateHarmony } from '../harmony.js';
import type { OklchColor } from '../types.js';

describe('generateHarmony', () => {
  const seed: OklchColor = { l: 0.58, c: 0.22, h: 30 };

  describe('complementary', () => {
    it('produces 2 colors', () => {
      const colors = generateHarmony(seed, 'complementary');
      expect(colors).toHaveLength(2);
    });

    it('first color is the seed', () => {
      const colors = generateHarmony(seed, 'complementary');
      expect(colors[0].h).toBeCloseTo(30, 2);
    });

    it('second color is 180 degrees from seed', () => {
      const colors = generateHarmony(seed, 'complementary');
      expect(colors[1].h).toBeCloseTo(210, 2);
    });

    it('preserves lightness and chroma', () => {
      const colors = generateHarmony(seed, 'complementary');
      for (const color of colors) {
        expect(color.l).toBe(seed.l);
        expect(color.c).toBe(seed.c);
      }
    });
  });

  describe('analogous', () => {
    it('produces 3 colors', () => {
      const colors = generateHarmony(seed, 'analogous');
      expect(colors).toHaveLength(3);
    });

    it('colors are at -30, 0, +30 degrees', () => {
      const colors = generateHarmony(seed, 'analogous');
      expect(colors[0].h).toBeCloseTo(0, 2);
      expect(colors[1].h).toBeCloseTo(30, 2);
      expect(colors[2].h).toBeCloseTo(60, 2);
    });
  });

  describe('triadic', () => {
    it('produces 3 colors', () => {
      const colors = generateHarmony(seed, 'triadic');
      expect(colors).toHaveLength(3);
    });

    it('colors are 120 degrees apart', () => {
      const colors = generateHarmony(seed, 'triadic');
      expect(colors[0].h).toBeCloseTo(30, 2);
      expect(colors[1].h).toBeCloseTo(150, 2);
      expect(colors[2].h).toBeCloseTo(270, 2);
    });
  });

  describe('split-complementary', () => {
    it('produces 3 colors', () => {
      const colors = generateHarmony(seed, 'split-complementary');
      expect(colors).toHaveLength(3);
    });

    it('includes seed and two near-complement colors', () => {
      const colors = generateHarmony(seed, 'split-complementary');
      expect(colors[0].h).toBeCloseTo(30, 2);
      expect(colors[1].h).toBeCloseTo(180, 2);
      expect(colors[2].h).toBeCloseTo(240, 2);
    });
  });

  describe('hue wrapping', () => {
    it('wraps hue at 360 correctly for analogous', () => {
      const highHueSeed: OklchColor = { l: 0.5, c: 0.2, h: 350 };
      const colors = generateHarmony(highHueSeed, 'analogous');
      // -30 from 350 = 320
      expect(colors[0].h).toBeCloseTo(320, 2);
      // 0
      expect(colors[1].h).toBeCloseTo(350, 2);
      // +30 from 350 = 380 -> 20
      expect(colors[2].h).toBeCloseTo(20, 2);
    });

    it('wraps hue at 0 correctly for complementary', () => {
      const lowHueSeed: OklchColor = { l: 0.5, c: 0.2, h: 10 };
      const colors = generateHarmony(lowHueSeed, 'complementary');
      expect(colors[1].h).toBeCloseTo(190, 2);
    });
  });

  describe('alpha preservation', () => {
    it('preserves alpha from seed', () => {
      const alphasSeed: OklchColor = { l: 0.5, c: 0.2, h: 100, alpha: 0.7 };
      const colors = generateHarmony(alphasSeed, 'triadic');
      for (const color of colors) {
        expect(color.alpha).toBe(0.7);
      }
    });

    it('does not add alpha when seed has none', () => {
      const noAlpha: OklchColor = { l: 0.5, c: 0.2, h: 100 };
      const colors = generateHarmony(noAlpha, 'triadic');
      for (const color of colors) {
        expect(color.alpha).toBeUndefined();
      }
    });
  });
});
