# Color System

## OKLCH: The Color Space

Systema uses OKLCH as its authoring and runtime color space. OKLCH has three channels:

| Channel | Range | Description |
|---------|-------|-------------|
| **L** (Lightness) | 0–1 | Perceptually uniform. 0 = black, 1 = white |
| **C** (Chroma) | 0–~0.37 | Saturation intensity. sRGB maxes ~0.32; P3 reaches ~0.37 |
| **H** (Hue) | 0–360 | Color wheel angle |

### Why OKLCH

In HSL, `50%` lightness yellow appears nearly white while `50%` lightness blue appears nearly black. OKLCH fixes this: two colors at `L=0.7` have the same perceived brightness regardless of hue. This makes it possible to generate palettes algorithmically with guaranteed visual consistency.

OKLCH also improves on CIE LCH by fixing the blue-purple hue shift problem.

**Browser support**: 93%+ global (Chrome 111+, Firefox 113+, Safari 15.4+, Edge 111+). Baseline Widely Available.

## Palette Generation

### The Algorithm

From 1-3 seed colors, the color engine generates a complete palette:

1. **Extract**: Parse seed color to OKLCH, get its L, C, H values
2. **Scale**: Generate an 11-step lightness sweep (50–950) with chroma easing
3. **Harmonize**: Derive complementary, analogous, and neutral hues
4. **Verify**: Check every pairing against WCAG 2.2 AA contrast requirements
5. **Output**: Write to `.tokens.json` in W3C DTCG format

### Lightness Scale

Each hue gets 11 stops. Chroma follows a sine curve — peaking at mid-lightness, tapering at extremes (matching the natural sRGB gamut boundary):

```
Step    L       C (relative)    Use
──────────────────────────────────────────
50      0.97    0.15×           Subtle backgrounds
100     0.93    0.30×           Backgrounds
200     0.87    0.60×           Hover backgrounds
300     0.78    0.80×           Active backgrounds
400     0.68    0.90×           Borders (strong)
500     0.58    1.00×           Brand color / solid fills
600     0.48    0.95×           Hover on solid fills
700     0.39    0.85×           Active on solid fills
800     0.31    0.70×           High-contrast text
900     0.24    0.55×           Heading text
950     0.17    0.35×           Maximum contrast text
```

The `×` value is relative to the seed color's chroma. A seed with C=0.22 at step 500 would have C=0.22×0.60 = 0.132 at step 200.

### Code

```javascript
import { converter, formatCss } from 'culori';

const toOklch = converter('oklch');

function generateScale(seedHex, steps = 11) {
  const seed = toOklch(seedHex);
  const hue = seed.h;
  const maxChroma = seed.c;

  const config = [
    { name: '50',  l: 0.97, cFactor: 0.15 },
    { name: '100', l: 0.93, cFactor: 0.30 },
    { name: '200', l: 0.87, cFactor: 0.60 },
    { name: '300', l: 0.78, cFactor: 0.80 },
    { name: '400', l: 0.68, cFactor: 0.90 },
    { name: '500', l: 0.58, cFactor: 1.00 },
    { name: '600', l: 0.48, cFactor: 0.95 },
    { name: '700', l: 0.39, cFactor: 0.85 },
    { name: '800', l: 0.31, cFactor: 0.70 },
    { name: '900', l: 0.24, cFactor: 0.55 },
    { name: '950', l: 0.17, cFactor: 0.35 },
  ];

  return config.map(({ name, l, cFactor }) => ({
    name,
    value: formatCss({ mode: 'oklch', l, c: maxChroma * cFactor, h: hue }),
  }));
}
```

### Harmony Generation

From a single seed hue, derive the full system:

| Role | Hue Relationship | Purpose |
|------|-----------------|---------|
| Primary | Seed hue | Brand, CTAs, focus indicators |
| Secondary | Seed + 30° (analogous) | Supporting UI, secondary actions |
| Tertiary | Seed + 60° (analogous) | Accents, badges, highlights |
| Complementary | Seed + 180° | Alerts, contrast elements |
| Neutral | Seed hue, C ≤ 0.02 | Backgrounds, text, borders |
| Danger | ~25° (red) | Errors, destructive actions |
| Warning | ~85° (yellow/amber) | Warnings |
| Success | ~145° (green) | Confirmations, valid states |

## Dark Mode

Dark mode inverts the lightness mapping while preserving hue and adjusting chroma:

```
                Light Mode          Dark Mode
Step 50:        L=0.97 (bg)    →    L=0.15 (bg)
Step 500:       L=0.58 (brand) →    L=0.70 (brand, boosted)
Step 900:       L=0.24 (text)  →    L=0.93 (text)
```

Key dark mode adjustments:
- **Boost mid-range lightness** by ~0.10–0.15 to maintain vibrancy on dark backgrounds
- **Reduce chroma** slightly at high lightness to prevent over-saturation
- **Flip surface/text** mappings in semantic tokens (not primitive tokens)

### CSS Implementation

Using `light-dark()` for single-declaration theming:

```css
:root {
  color-scheme: light dark;

  --sys-color-surface:    light-dark(oklch(0.98 0.005 260), oklch(0.15 0.02 260));
  --sys-color-on-surface: light-dark(oklch(0.15 0.02 260),  oklch(0.93 0.01 260));
  --sys-color-primary:    light-dark(oklch(0.58 0.22 260),  oklch(0.70 0.18 260));
  --sys-color-border:     light-dark(oklch(0.87 0.02 260),  oklch(0.30 0.03 260));
}
```

Per-component overrides:

```css
.dark-section { color-scheme: dark; }
.light-card   { color-scheme: light; }
```

## Runtime Color Manipulation

### color-mix() — Tints, Shades, and Opacity

```css
.button:hover {
  /* Darken by mixing with black */
  background: color-mix(in oklch, var(--sys-color-primary) 85%, black);
}

.button:active {
  /* Lighten by mixing with white */
  background: color-mix(in oklch, var(--sys-color-primary) 80%, white);
}

.overlay {
  /* Semi-transparent */
  background: color-mix(in oklch, var(--sys-color-primary) 15%, transparent);
}
```

### Relative Color Syntax — Precise Channel Manipulation

```css
:root {
  --base: oklch(0.65 0.2 260);

  /* Adjust individual channels */
  --lighter:     oklch(from var(--base) calc(l + 0.15) c h);
  --darker:      oklch(from var(--base) calc(l - 0.15) c h);
  --desaturated: oklch(from var(--base) l calc(c * 0.5) h);
  --hue-shifted: oklch(from var(--base) l c calc(h + 30));
  --transparent: oklch(from var(--base) l c h / 0.5);
}
```

## Wide Gamut (Display P3)

OKLCH supports chroma values beyond the sRGB gamut. Browsers automatically gamut-map for the device:

- **P3 display**: Renders the full vivid color
- **sRGB display**: Reduces chroma to the closest in-gamut color, preserving hue and lightness

This means you can safely use high-chroma values — no feature detection needed:

```css
/* Safe everywhere. Vivid on P3, gracefully reduced on sRGB */
--brand: oklch(0.58 0.30 260);
```

For intentional P3 enhancement:

```css
@media (color-gamut: p3) {
  :root {
    --sys-color-primary: oklch(0.58 0.30 260); /* higher chroma */
  }
}
```

## Contrast Guarantees

### WCAG 2.2 (Current Standard)

| Criterion | Level | Normal Text | Large Text |
|-----------|-------|-------------|------------|
| 1.4.3 Minimum | AA | 4.5:1 | 3:1 |
| 1.4.6 Enhanced | AAA | 7:1 | 4.5:1 |
| 1.4.11 Non-text | AA | 3:1 | — |

### OKLCH Lightness Heuristic

OKLCH lightness gives a useful approximation for contrast:

| L delta | Approximate WCAG ratio | Use case |
|---------|----------------------|----------|
| ~0.40 | ~3:1 | Large text AA |
| ~0.50 | ~4.5:1 | Normal text AA |
| ~0.58 | ~7:1 | Normal text AAA |

### Build-Time Verification

The color engine verifies every token pairing at build time using both:
- **WCAG 2.x** (sRGB relative luminance formula) for compliance
- **APCA** (Advanced Perceptual Contrast Algorithm) for design accuracy, especially in dark mode

```javascript
import { apcach, crToBg, maxChroma, apcachToCss } from 'apcach';

// Generate the most vivid color that meets APCA Lc 60 on white
const accessibleBrand = apcach(crToBg('#ffffff', 60), maxChroma(), 260);
```

## Typed Color Properties

All color tokens are registered with `@property` for type safety and animatability:

```css
@property --sys-color-primary {
  syntax: '<color>';
  inherits: true;
  initial-value: oklch(0.58 0.22 260);
}
```

This enables:
- **Type checking**: The browser rejects invalid color values
- **Smooth transitions**: Colors can be animated between states
- **Gradient animation**: Individual gradient stops can transition

```css
.card {
  background: linear-gradient(var(--sys-color-primary), var(--sys-color-secondary));
  transition: --sys-color-primary 0.3s, --sys-color-secondary 0.3s;
}
```

## Key Libraries

| Library | Purpose | Size |
|---------|---------|------|
| [Culori](https://culorijs.org/) | Color conversion, interpolation, gamut mapping | ~12 KB |
| [apcach](https://github.com/antiflasher/apcach) | APCA contrast-safe color generation in OKLCH | ~5 KB |
| [Color.js](https://colorjs.io/) | Comprehensive color science (by Lea Verou) | ~30 KB |
