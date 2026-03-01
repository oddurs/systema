# Color Engine & Token Build Pipeline Specification

This specification defines the complete color engine algorithm, the Style Dictionary build pipeline, and the CSS architecture for Systema's design token system.

---

## 1. Color Engine Specification

The color engine is a build-time utility that accepts 1-3 seed colors and generates a full, perceptually uniform, wide-gamut color palette using OKLCH math. It runs in Node.js using Culori for color science.

### 1.1 Input Format

```typescript
interface ColorEngineInput {
  seeds: {
    primary: string;     // hex color, e.g. "#2563eb"
    secondary?: string;  // optional hex; auto-derived as primary hue + 30° if omitted
    tertiary?: string;   // optional hex; auto-derived as primary hue + 60° if omitted
  };
  neutralHue?: number;   // hue for neutral scale; defaults to primary hue
  dangerHue?: number;    // hue for danger/error scale; default: 25
  warningHue?: number;   // hue for warning scale; default: 85
  successHue?: number;   // hue for success scale; default: 145
  contrastLevel?: 'AA' | 'AAA'; // WCAG target; default: 'AA'
  p3?: boolean;          // generate P3-enhanced variants; default: false
}
```

All seed values are hex strings (`#RRGGBB` or `#RGB`). The engine normalizes them to six-digit hex before parsing.

### 1.2 Algorithm

#### Step 1: Seed Parsing

Convert each hex seed to OKLCH using Culori:

```typescript
import { converter } from 'culori';

const toOklch = converter('oklch');

function parseSeed(hex: string): { l: number; c: number; h: number } {
  const oklch = toOklch(hex);
  return { l: oklch.l, c: oklch.c, h: oklch.h ?? 0 };
}
```

For the example seed `#2563eb`:
- L = ~0.546
- C = ~0.228
- H = ~264

The engine stores the raw parsed values. The seed's chroma (`maxChroma`) becomes the reference maximum for the palette. The seed's hue (`seedHue`) anchors the entire harmony system.

#### Step 2: Harmony Generation

From the primary seed hue, derive all role hues:

| Role        | Hue Derivation               | Default Hue  | Max Chroma Source       |
|-------------|------------------------------|-------------|-------------------------|
| Primary     | `seedHue`                    | from seed   | seed chroma             |
| Secondary   | `seedHue + 30°` (mod 360)   | auto        | seed chroma * 0.85      |
| Tertiary    | `seedHue + 60°` (mod 360)   | auto        | seed chroma * 0.75      |
| Neutral     | `seedHue`                    | from seed   | clamped to max 0.02     |
| Danger      | `dangerHue` (default 25)     | 25          | 0.22                    |
| Warning     | `warningHue` (default 85)    | 85          | 0.18                    |
| Success     | `successHue` (default 145)   | 145         | 0.20                    |

If `secondary` or `tertiary` seeds are provided explicitly, their parsed hue and chroma override the auto-derived values.

Neutral chroma is always clamped: `neutralChroma = Math.min(seedChroma, 0.02)`. This produces near-gray tones that carry a subtle tint from the brand hue, creating visual cohesion without introducing unwanted color.

For danger, warning, and success, the max chroma values are fixed defaults chosen to stay within sRGB gamut at mid-lightness. They are not derived from the seed.

#### Step 3: Scale Generation

Each hue role produces an 11-step lightness/chroma scale. The steps, their lightness values, and their chroma factors are:

```
Step    Lightness (L)   Chroma Factor (cFactor)   Typical Use
---------------------------------------------------------------
50      0.97            0.15                       Subtle backgrounds
100     0.93            0.30                       Backgrounds
200     0.87            0.60                       Hover backgrounds
300     0.78            0.80                       Active backgrounds, light borders
400     0.68            0.90                       Strong borders
500     0.58            1.00                       Brand color, solid fills
600     0.48            0.95                       Hover on solid fills
700     0.39            0.85                       Active on solid fills
800     0.31            0.70                       High-contrast text
900     0.24            0.55                       Heading text
950     0.17            0.35                       Maximum contrast text
```

The chroma at each step is computed as:

```
C_step = maxChroma * cFactor
```

Where `maxChroma` is the reference chroma for that hue role (see table in Step 2).

**Chroma easing rationale.** The cFactor values approximate a sine curve: `cFactor ≈ sin(L * pi)`. At L=0 and L=1, chroma naturally drops to zero (black and white have no chroma). At mid-lightness (L ≈ 0.5), chroma peaks. This mirrors the natural shape of the sRGB gamut boundary in OKLCH space, minimizing gamut-mapping clipping.

The explicit cFactor table is used rather than the raw sine formula to give precise control over each step. The relationship is:

```
chromaEase(L) = sin(L * Math.PI)

// Verification:
// L=0.97 → sin(0.97*π) ≈ 0.094  (table: 0.15, slightly boosted for visible tint)
// L=0.58 → sin(0.58*π) ≈ 0.951  (table: 1.00, boosted to full chroma at brand step)
// L=0.17 → sin(0.17*π) ≈ 0.500  (table: 0.35, reduced for dark text legibility)
```

The table values are hand-tuned deviations from the pure sine curve to optimize for real-world UI use cases.

**Implementation:**

```typescript
interface ScaleStep {
  name: string;
  l: number;
  cFactor: number;
}

const SCALE_CONFIG: ScaleStep[] = [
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

function generateScale(hue: number, maxChroma: number): Array<{ name: string; l: number; c: number; h: number }> {
  return SCALE_CONFIG.map(({ name, l, cFactor }) => ({
    name,
    l,
    c: maxChroma * cFactor,
    h: hue,
  }));
}
```

#### Step 4: Gamut Mapping

After computing the raw OKLCH values, each color must be verified as representable in the target color space (sRGB by default, or Display P3 if `p3=true`).

**Algorithm: Binary search chroma reduction.**

For a given OKLCH color `{L, C, H}`:

1. Convert to the target space (sRGB) using Culori's `toGamut` or manual conversion.
2. Check if all channels are within [0, 1].
3. If out of gamut, perform binary search on chroma:
   - Set `low = 0`, `high = C`.
   - While `high - low > 0.001`:
     - `mid = (low + high) / 2`
     - Convert `{L, mid, H}` to sRGB.
     - If in gamut: `low = mid`. Else: `high = mid`.
   - Result chroma = `low`.
4. Verify the mapped color with `deltaEOK < 0.02` from the original to ensure perceptual fidelity.

**Implementation:**

```typescript
import { converter, displayable } from 'culori';

const toSrgb = converter('rgb');
const toOklch = converter('oklch');

function gamutMap(
  color: { l: number; c: number; h: number },
  space: 'rgb' | 'p3' = 'rgb'
): { l: number; c: number; h: number } {
  // Check if already in gamut
  const srgb = toSrgb({ mode: 'oklch', ...color });
  if (displayable(srgb)) return color;

  let low = 0;
  let high = color.c;
  const EPSILON = 0.001;

  while (high - low > EPSILON) {
    const mid = (low + high) / 2;
    const test = toSrgb({ mode: 'oklch', l: color.l, c: mid, h: color.h });
    if (displayable(test)) {
      low = mid;
    } else {
      high = mid;
    }
  }

  return { l: color.l, c: low, h: color.h };
}
```

The key properties of this approach:
- **Hue is preserved exactly.** No hue shift during gamut mapping.
- **Lightness is preserved exactly.** Perceived brightness does not change.
- **Only chroma is reduced.** The color becomes less vivid but stays perceptually the same hue and lightness.
- **Threshold: deltaEOK < 0.02.** If the perceptual distance between the original and the mapped color exceeds 0.02 (using the OKLCH-based deltaEOK metric), a warning is logged. This threshold is well below perceptible difference for most viewers.

#### Step 5: Dark Mode Generation

Dark mode does not simply invert all colors. The lightness mapping is redesigned for dark backgrounds:

**Full lightness mapping table:**

```
Step    Light L    Dark L     Dark Chroma Adjustment
-------------------------------------------------------
50      0.97       0.15       chroma * 0.90  (reduce to avoid glow)
100     0.93       0.20       chroma * 0.90
200     0.87       0.25       chroma * 0.95
300     0.78       0.30       chroma * 0.95
400     0.68       0.40       chroma * 1.00
500     0.58       0.70       chroma * 0.90  (boost L, reduce C for vibrance)
600     0.48       0.62       chroma * 0.90
700     0.39       0.55       chroma * 0.85
800     0.31       0.85       chroma * 0.70  (very light text on dark bg)
900     0.24       0.93       chroma * 0.50  (near-white text)
950     0.17       0.97       chroma * 0.30  (brightest text)
```

**Key dark mode principles:**

1. **Background steps (50-100) map to very dark values (L: 0.15-0.20).** These become the dark surfaces.
2. **Brand step (500) gets a lightness boost from 0.58 to 0.70.** This maintains vibrancy and readability against dark backgrounds. The chroma is reduced by 10% to prevent over-saturation at higher lightness.
3. **Text steps (800-950) map to very light values (L: 0.85-0.97).** These become readable light-on-dark text. Their chroma is significantly reduced to prevent colored text from appearing to glow on dark backgrounds.
4. **Mid-range steps (300-400) provide subtle differentiation** for borders, dividers, and secondary surfaces in dark mode.

**Implementation:**

```typescript
const DARK_MODE_MAP: Array<{ name: string; l: number; cAdjust: number }> = [
  { name: '50',  l: 0.15, cAdjust: 0.90 },
  { name: '100', l: 0.20, cAdjust: 0.90 },
  { name: '200', l: 0.25, cAdjust: 0.95 },
  { name: '300', l: 0.30, cAdjust: 0.95 },
  { name: '400', l: 0.40, cAdjust: 1.00 },
  { name: '500', l: 0.70, cAdjust: 0.90 },
  { name: '600', l: 0.62, cAdjust: 0.90 },
  { name: '700', l: 0.55, cAdjust: 0.85 },
  { name: '800', l: 0.85, cAdjust: 0.70 },
  { name: '900', l: 0.93, cAdjust: 0.50 },
  { name: '950', l: 0.97, cAdjust: 0.30 },
];

function generateDarkScale(
  hue: number,
  maxChroma: number
): Array<{ name: string; l: number; c: number; h: number }> {
  const lightScale = generateScale(hue, maxChroma);

  return DARK_MODE_MAP.map((dark, i) => {
    const lightStep = lightScale[i];
    return {
      name: dark.name,
      l: dark.l,
      c: lightStep.c * dark.cAdjust,
      h: hue,
    };
  });
}
```

Dark mode primitives are written to a separate token file (`tokens/themes/dark.tokens.json`). Semantic tokens reference different primitives per theme.

#### Step 6: Contrast Verification

The color engine verifies contrast for every semantic token pairing at build time.

**Pairs to verify:**

| Foreground Token        | Background Token       | Min Ratio (AA) | Min Ratio (AAA) |
|------------------------|------------------------|-----------------|------------------|
| `on-surface`           | `surface`              | 4.5:1           | 7:1              |
| `on-surface-variant`   | `surface-variant`      | 4.5:1           | 7:1              |
| `on-primary`           | `primary`              | 4.5:1           | 7:1              |
| `on-secondary`         | `secondary`            | 4.5:1           | 7:1              |
| `on-tertiary`          | `tertiary`             | 4.5:1           | 7:1              |
| `on-danger`            | `danger`               | 4.5:1           | 7:1              |
| `on-warning`           | `warning`              | 4.5:1           | 7:1              |
| `on-success`           | `success`              | 4.5:1           | 7:1              |
| `primary`              | `surface`              | 3:1             | 4.5:1            |
| `danger`               | `surface`              | 3:1             | 4.5:1            |
| `border`               | `surface`              | 3:1             | 4.5:1            |
| `muted`                | `surface`              | 3:1             | N/A              |

Non-text contrast (borders, icons, UI controls) uses a 3:1 minimum per WCAG 2.2 SC 1.4.11.

**WCAG 2.x contrast ratio calculation:**

```typescript
import { converter } from 'culori';

const toSrgb = converter('rgb');

function relativeLuminance(oklch: { l: number; c: number; h: number }): number {
  const rgb = toSrgb({ mode: 'oklch', ...oklch });

  function linearize(channel: number): number {
    return channel <= 0.04045
      ? channel / 12.92
      : Math.pow((channel + 0.055) / 1.055, 2.4);
  }

  const R = linearize(rgb.r);
  const G = linearize(rgb.g);
  const B = linearize(rgb.b);

  return 0.2126 * R + 0.7152 * G + 0.0722 * B;
}

function contrastRatio(fg: { l: number; c: number; h: number }, bg: { l: number; c: number; h: number }): number {
  const L1 = relativeLuminance(fg);
  const L2 = relativeLuminance(bg);
  const lighter = Math.max(L1, L2);
  const darker = Math.min(L1, L2);
  return (lighter + 0.05) / (darker + 0.05);
}
```

**APCA Lc calculation:**

In addition to WCAG 2.x, the engine also calculates APCA (Advanced Perceptual Contrast Algorithm) Lc values. APCA is more accurate for dark mode contrast and better accounts for polarity (light text on dark vs dark text on light).

```typescript
import { apcach, crToBg, crToFg } from 'apcach';

// Verify: text on background meets APCA Lc threshold
// For body text: |Lc| >= 60
// For large text / non-text: |Lc| >= 45
// For spot / decorative: |Lc| >= 30
```

APCA results are advisory. The engine uses WCAG 2.x ratios as the hard pass/fail gate. APCA values are included in the build report for design review.

**Auto-adjustment when contrast fails:**

If a pairing fails the target contrast level, the engine adjusts the foreground color's lightness:

1. If the foreground is lighter than the background: decrease L in steps of 0.01 until the ratio is met.
2. If the foreground is darker than the background: increase L in steps of 0.01 until the ratio is met.
3. After adjustment, re-run gamut mapping (Step 4) on the adjusted color.
4. Log the adjustment: `"Adjusted primary from L=0.58 to L=0.54 to meet AA contrast on surface (4.5:1). Achieved: 4.62:1"`.

If contrast cannot be met without exceeding L=0 or L=1, the engine emits a hard error and halts the build.

#### Step 7: P3 Enhancement

When `p3=true`, the engine generates a second set of primitive tokens with higher chroma values that exploit the wider Display P3 gamut.

**Process:**

1. For each color in the palette, compute the maximum chroma achievable in P3 at the same lightness and hue:
   - Use the same binary search gamut mapping (Step 4) but against the P3 gamut boundary instead of sRGB.
2. Boost the chroma: `p3Chroma = Math.min(srgbChroma * 1.25, p3MaxChroma)`.
   - The 1.25 factor provides a noticeable but tasteful improvement. Designers can tune this factor per brand.
3. Write the P3 values to a separate section in the token output, keyed by gamut.

**CSS Output pattern:**

```css
/* sRGB base (all devices) */
:root {
  --prim-color-blue-500: oklch(0.58 0.22 264);
}

/* P3 enhancement (wide-gamut displays) */
@media (color-gamut: p3) {
  :root {
    --prim-color-blue-500: oklch(0.58 0.275 264);
  }
}
```

The progressive enhancement is safe: browsers on sRGB displays ignore the `@media (color-gamut: p3)` block. Browsers on P3 displays apply the higher-chroma values, producing richer colors without any change to the component CSS.

### 1.3 Output Format

The color engine writes W3C DTCG `.tokens.json` files. All colors use the OKLCH color space as defined in the W3C Design Tokens specification.

#### File Structure

```
tokens/
  primitive/
    colors.tokens.json      <- generated by color engine
  themes/
    light.tokens.json       <- generated (semantic -> primitive mappings for light)
    dark.tokens.json        <- generated (semantic -> primitive mappings for dark)
```

#### Example Output: Seed `#2563eb` (Blue)

**`tokens/primitive/colors.tokens.json`:**

```json
{
  "primitive": {
    "color": {
      "$type": "color",

      "blue-50":  { "$value": { "colorSpace": "oklch", "components": [0.97, 0.034, 264] } },
      "blue-100": { "$value": { "colorSpace": "oklch", "components": [0.93, 0.068, 264] } },
      "blue-200": { "$value": { "colorSpace": "oklch", "components": [0.87, 0.137, 264] } },
      "blue-300": { "$value": { "colorSpace": "oklch", "components": [0.78, 0.182, 264] } },
      "blue-400": { "$value": { "colorSpace": "oklch", "components": [0.68, 0.205, 264] } },
      "blue-500": { "$value": { "colorSpace": "oklch", "components": [0.58, 0.228, 264] } },
      "blue-600": { "$value": { "colorSpace": "oklch", "components": [0.48, 0.217, 264] } },
      "blue-700": { "$value": { "colorSpace": "oklch", "components": [0.39, 0.194, 264] } },
      "blue-800": { "$value": { "colorSpace": "oklch", "components": [0.31, 0.160, 264] } },
      "blue-900": { "$value": { "colorSpace": "oklch", "components": [0.24, 0.125, 264] } },
      "blue-950": { "$value": { "colorSpace": "oklch", "components": [0.17, 0.080, 264] } },

      "secondary-50":  { "$value": { "colorSpace": "oklch", "components": [0.97, 0.029, 294] } },
      "secondary-100": { "$value": { "colorSpace": "oklch", "components": [0.93, 0.058, 294] } },
      "secondary-200": { "$value": { "colorSpace": "oklch", "components": [0.87, 0.116, 294] } },
      "secondary-300": { "$value": { "colorSpace": "oklch", "components": [0.78, 0.155, 294] } },
      "secondary-400": { "$value": { "colorSpace": "oklch", "components": [0.68, 0.174, 294] } },
      "secondary-500": { "$value": { "colorSpace": "oklch", "components": [0.58, 0.194, 294] } },
      "secondary-600": { "$value": { "colorSpace": "oklch", "components": [0.48, 0.184, 294] } },
      "secondary-700": { "$value": { "colorSpace": "oklch", "components": [0.39, 0.165, 294] } },
      "secondary-800": { "$value": { "colorSpace": "oklch", "components": [0.31, 0.136, 294] } },
      "secondary-900": { "$value": { "colorSpace": "oklch", "components": [0.24, 0.107, 294] } },
      "secondary-950": { "$value": { "colorSpace": "oklch", "components": [0.17, 0.068, 294] } },

      "tertiary-50":  { "$value": { "colorSpace": "oklch", "components": [0.97, 0.026, 324] } },
      "tertiary-100": { "$value": { "colorSpace": "oklch", "components": [0.93, 0.051, 324] } },
      "tertiary-200": { "$value": { "colorSpace": "oklch", "components": [0.87, 0.103, 324] } },
      "tertiary-300": { "$value": { "colorSpace": "oklch", "components": [0.78, 0.137, 324] } },
      "tertiary-400": { "$value": { "colorSpace": "oklch", "components": [0.68, 0.154, 324] } },
      "tertiary-500": { "$value": { "colorSpace": "oklch", "components": [0.58, 0.171, 324] } },
      "tertiary-600": { "$value": { "colorSpace": "oklch", "components": [0.48, 0.162, 324] } },
      "tertiary-700": { "$value": { "colorSpace": "oklch", "components": [0.39, 0.145, 324] } },
      "tertiary-800": { "$value": { "colorSpace": "oklch", "components": [0.31, 0.120, 324] } },
      "tertiary-900": { "$value": { "colorSpace": "oklch", "components": [0.24, 0.094, 324] } },
      "tertiary-950": { "$value": { "colorSpace": "oklch", "components": [0.17, 0.060, 324] } },

      "gray-50":  { "$value": { "colorSpace": "oklch", "components": [0.97, 0.003, 264] } },
      "gray-100": { "$value": { "colorSpace": "oklch", "components": [0.93, 0.006, 264] } },
      "gray-200": { "$value": { "colorSpace": "oklch", "components": [0.87, 0.012, 264] } },
      "gray-300": { "$value": { "colorSpace": "oklch", "components": [0.78, 0.016, 264] } },
      "gray-400": { "$value": { "colorSpace": "oklch", "components": [0.68, 0.018, 264] } },
      "gray-500": { "$value": { "colorSpace": "oklch", "components": [0.58, 0.020, 264] } },
      "gray-600": { "$value": { "colorSpace": "oklch", "components": [0.48, 0.019, 264] } },
      "gray-700": { "$value": { "colorSpace": "oklch", "components": [0.39, 0.017, 264] } },
      "gray-800": { "$value": { "colorSpace": "oklch", "components": [0.31, 0.014, 264] } },
      "gray-900": { "$value": { "colorSpace": "oklch", "components": [0.24, 0.011, 264] } },
      "gray-950": { "$value": { "colorSpace": "oklch", "components": [0.17, 0.007, 264] } },

      "red-50":  { "$value": { "colorSpace": "oklch", "components": [0.97, 0.033, 25] } },
      "red-100": { "$value": { "colorSpace": "oklch", "components": [0.93, 0.066, 25] } },
      "red-200": { "$value": { "colorSpace": "oklch", "components": [0.87, 0.132, 25] } },
      "red-300": { "$value": { "colorSpace": "oklch", "components": [0.78, 0.176, 25] } },
      "red-400": { "$value": { "colorSpace": "oklch", "components": [0.68, 0.198, 25] } },
      "red-500": { "$value": { "colorSpace": "oklch", "components": [0.58, 0.220, 25] } },
      "red-600": { "$value": { "colorSpace": "oklch", "components": [0.48, 0.209, 25] } },
      "red-700": { "$value": { "colorSpace": "oklch", "components": [0.39, 0.187, 25] } },
      "red-800": { "$value": { "colorSpace": "oklch", "components": [0.31, 0.154, 25] } },
      "red-900": { "$value": { "colorSpace": "oklch", "components": [0.24, 0.121, 25] } },
      "red-950": { "$value": { "colorSpace": "oklch", "components": [0.17, 0.077, 25] } },

      "amber-50":  { "$value": { "colorSpace": "oklch", "components": [0.97, 0.027, 85] } },
      "amber-100": { "$value": { "colorSpace": "oklch", "components": [0.93, 0.054, 85] } },
      "amber-200": { "$value": { "colorSpace": "oklch", "components": [0.87, 0.108, 85] } },
      "amber-300": { "$value": { "colorSpace": "oklch", "components": [0.78, 0.144, 85] } },
      "amber-400": { "$value": { "colorSpace": "oklch", "components": [0.68, 0.162, 85] } },
      "amber-500": { "$value": { "colorSpace": "oklch", "components": [0.58, 0.180, 85] } },
      "amber-600": { "$value": { "colorSpace": "oklch", "components": [0.48, 0.171, 85] } },
      "amber-700": { "$value": { "colorSpace": "oklch", "components": [0.39, 0.153, 85] } },
      "amber-800": { "$value": { "colorSpace": "oklch", "components": [0.31, 0.126, 85] } },
      "amber-900": { "$value": { "colorSpace": "oklch", "components": [0.24, 0.099, 85] } },
      "amber-950": { "$value": { "colorSpace": "oklch", "components": [0.17, 0.063, 85] } },

      "green-50":  { "$value": { "colorSpace": "oklch", "components": [0.97, 0.030, 145] } },
      "green-100": { "$value": { "colorSpace": "oklch", "components": [0.93, 0.060, 145] } },
      "green-200": { "$value": { "colorSpace": "oklch", "components": [0.87, 0.120, 145] } },
      "green-300": { "$value": { "colorSpace": "oklch", "components": [0.78, 0.160, 145] } },
      "green-400": { "$value": { "colorSpace": "oklch", "components": [0.68, 0.180, 145] } },
      "green-500": { "$value": { "colorSpace": "oklch", "components": [0.58, 0.200, 145] } },
      "green-600": { "$value": { "colorSpace": "oklch", "components": [0.48, 0.190, 145] } },
      "green-700": { "$value": { "colorSpace": "oklch", "components": [0.39, 0.170, 145] } },
      "green-800": { "$value": { "colorSpace": "oklch", "components": [0.31, 0.140, 145] } },
      "green-900": { "$value": { "colorSpace": "oklch", "components": [0.24, 0.110, 145] } },
      "green-950": { "$value": { "colorSpace": "oklch", "components": [0.17, 0.070, 145] } },

      "white": { "$value": { "colorSpace": "oklch", "components": [1.0, 0, 0] } },
      "black": { "$value": { "colorSpace": "oklch", "components": [0.0, 0, 0] } }
    }
  }
}
```

**`tokens/themes/light.tokens.json`:**

```json
{
  "semantic": {
    "color": {
      "$type": "color",

      "primary":            { "$value": "{primitive.color.blue-500}" },
      "primary-hover":      { "$value": "{primitive.color.blue-600}" },
      "primary-active":     { "$value": "{primitive.color.blue-700}" },
      "on-primary":         { "$value": "{primitive.color.white}" },

      "secondary":          { "$value": "{primitive.color.secondary-500}" },
      "secondary-hover":    { "$value": "{primitive.color.secondary-600}" },
      "secondary-active":   { "$value": "{primitive.color.secondary-700}" },
      "on-secondary":       { "$value": "{primitive.color.white}" },

      "tertiary":           { "$value": "{primitive.color.tertiary-500}" },
      "tertiary-hover":     { "$value": "{primitive.color.tertiary-600}" },
      "tertiary-active":    { "$value": "{primitive.color.tertiary-700}" },
      "on-tertiary":        { "$value": "{primitive.color.white}" },

      "surface":            { "$value": "{primitive.color.gray-50}" },
      "surface-variant":    { "$value": "{primitive.color.gray-100}" },
      "surface-elevated":   { "$value": "{primitive.color.white}" },
      "on-surface":         { "$value": "{primitive.color.gray-900}" },
      "on-surface-variant": { "$value": "{primitive.color.gray-700}" },

      "muted":              { "$value": "{primitive.color.gray-500}" },
      "border":             { "$value": "{primitive.color.gray-200}" },
      "border-strong":      { "$value": "{primitive.color.gray-400}" },
      "outline":            { "$value": "{primitive.color.blue-500}" },

      "danger":             { "$value": "{primitive.color.red-500}" },
      "danger-hover":       { "$value": "{primitive.color.red-600}" },
      "danger-active":      { "$value": "{primitive.color.red-700}" },
      "on-danger":          { "$value": "{primitive.color.white}" },
      "danger-surface":     { "$value": "{primitive.color.red-50}" },

      "warning":            { "$value": "{primitive.color.amber-500}" },
      "warning-hover":      { "$value": "{primitive.color.amber-600}" },
      "on-warning":         { "$value": "{primitive.color.black}" },
      "warning-surface":    { "$value": "{primitive.color.amber-50}" },

      "success":            { "$value": "{primitive.color.green-500}" },
      "success-hover":      { "$value": "{primitive.color.green-600}" },
      "on-success":         { "$value": "{primitive.color.white}" },
      "success-surface":    { "$value": "{primitive.color.green-50}" }
    }
  }
}
```

**`tokens/themes/dark.tokens.json`:**

```json
{
  "semantic": {
    "color": {
      "$type": "color",

      "primary":            { "$value": "{primitive.color.blue-500}" },
      "primary-hover":      { "$value": "{primitive.color.blue-400}" },
      "primary-active":     { "$value": "{primitive.color.blue-300}" },
      "on-primary":         { "$value": "{primitive.color.black}" },

      "secondary":          { "$value": "{primitive.color.secondary-500}" },
      "secondary-hover":    { "$value": "{primitive.color.secondary-400}" },
      "secondary-active":   { "$value": "{primitive.color.secondary-300}" },
      "on-secondary":       { "$value": "{primitive.color.black}" },

      "tertiary":           { "$value": "{primitive.color.tertiary-500}" },
      "tertiary-hover":     { "$value": "{primitive.color.tertiary-400}" },
      "tertiary-active":    { "$value": "{primitive.color.tertiary-300}" },
      "on-tertiary":        { "$value": "{primitive.color.black}" },

      "surface":            { "$value": "{primitive.color.gray-950}" },
      "surface-variant":    { "$value": "{primitive.color.gray-900}" },
      "surface-elevated":   { "$value": "{primitive.color.gray-800}" },
      "on-surface":         { "$value": "{primitive.color.gray-50}" },
      "on-surface-variant": { "$value": "{primitive.color.gray-300}" },

      "muted":              { "$value": "{primitive.color.gray-400}" },
      "border":             { "$value": "{primitive.color.gray-700}" },
      "border-strong":      { "$value": "{primitive.color.gray-500}" },
      "outline":            { "$value": "{primitive.color.blue-400}" },

      "danger":             { "$value": "{primitive.color.red-400}" },
      "danger-hover":       { "$value": "{primitive.color.red-300}" },
      "danger-active":      { "$value": "{primitive.color.red-200}" },
      "on-danger":          { "$value": "{primitive.color.black}" },
      "danger-surface":     { "$value": "{primitive.color.red-950}" },

      "warning":            { "$value": "{primitive.color.amber-400}" },
      "warning-hover":      { "$value": "{primitive.color.amber-300}" },
      "on-warning":         { "$value": "{primitive.color.black}" },
      "warning-surface":    { "$value": "{primitive.color.amber-950}" },

      "success":            { "$value": "{primitive.color.green-400}" },
      "success-hover":      { "$value": "{primitive.color.green-300}" },
      "on-success":         { "$value": "{primitive.color.black}" },
      "success-surface":    { "$value": "{primitive.color.green-950}" }
    }
  }
}
```

Note: In dark mode, the primitive `blue-500` value is already the dark-mode-adjusted value (L=0.70, C reduced). The dark primitives file replaces the light primitives so the same semantic alias `{primitive.color.blue-500}` resolves to different underlying values per theme.

---

## 2. Token Build Pipeline Specification

The build pipeline uses **Style Dictionary 5** with the W3C DTCG parser to transform `.tokens.json` source files into platform-specific outputs.

### 2.1 Naming Conventions

All generated token names follow a strict three-tier prefix system:

| Tier       | CSS Prefix | Pattern                                           | Example                            |
|-----------|-----------|---------------------------------------------------|-------------------------------------|
| Primitive  | `--prim-`  | `--prim-{category}-{name}-{step}`                | `--prim-color-blue-500`            |
| Semantic   | `--sys-`   | `--sys-{category}-{name}`                        | `--sys-color-primary`              |
| Component  | `--sys-`   | `--sys-{component}-{part}-{property}`            | `--sys-button-bg`                  |

Naming rules:
- All names use kebab-case.
- Category groups: `color`, `spacing`, `radius`, `font`, `duration`, `ease`, `shadow`.
- Primitive token names are never exposed to consumers. They are internal implementation details.
- Semantic and component tokens form the public API.

### 2.2 Style Dictionary Configuration

**`sd.config.mjs`:**

```javascript
import StyleDictionary from 'style-dictionary';

// ─────────────────────────────────────────────
// Custom Transforms
// ─────────────────────────────────────────────

// Transform OKLCH color values to CSS oklch() syntax
StyleDictionary.registerTransform({
  name: 'color/oklch-css',
  type: 'value',
  transitive: true,
  filter: (token) => token.$type === 'color',
  transform: (token) => {
    const val = token.$value;
    if (typeof val === 'object' && val.colorSpace === 'oklch') {
      const [l, c, h] = val.components;
      return `oklch(${l} ${c} ${h})`;
    }
    return val; // already resolved (alias)
  },
});

// Transform dimension tokens to CSS values
StyleDictionary.registerTransform({
  name: 'dimension/css',
  type: 'value',
  filter: (token) => token.$type === 'dimension',
  transform: (token) => {
    const val = token.$value;
    if (typeof val === 'object') {
      return `${val.value}${val.unit}`;
    }
    return val;
  },
});

// Transform duration tokens to CSS values
StyleDictionary.registerTransform({
  name: 'duration/css',
  type: 'value',
  filter: (token) => token.$type === 'duration',
  transform: (token) => {
    const val = token.$value;
    if (typeof val === 'object') {
      return `${val.value}${val.unit}`;
    }
    return val;
  },
});

// Naming: kebab-case with tier prefix
StyleDictionary.registerTransform({
  name: 'name/kebab-prefix',
  type: 'name',
  transform: (token) => {
    const path = token.path;
    // path[0] is tier: "primitive", "semantic", "component"
    const tier = path[0];
    const prefix = tier === 'primitive' ? 'prim' : 'sys';
    return `${prefix}-${path.slice(1).join('-')}`;
  },
});

// iOS: Convert rem to pt (1rem = 16pt)
StyleDictionary.registerTransform({
  name: 'dimension/remToPt',
  type: 'value',
  filter: (token) => token.$type === 'dimension',
  transform: (token) => {
    const val = token.$value;
    if (typeof val === 'object' && val.unit === 'rem') {
      return `${val.value * 16}`;
    }
    if (typeof val === 'object' && val.unit === 'px') {
      return `${val.value}`;
    }
    return val;
  },
});

// iOS: Convert OKLCH to sRGB hex for UIColor
StyleDictionary.registerTransform({
  name: 'color/oklch-to-uicolor',
  type: 'value',
  filter: (token) => token.$type === 'color',
  transform: (token) => {
    const val = token.$value;
    if (typeof val === 'object' && val.colorSpace === 'oklch') {
      const { converter, formatHex } = await import('culori');
      const toRgb = converter('rgb');
      const rgb = toRgb({ mode: 'oklch', l: val.components[0], c: val.components[1], h: val.components[2] });
      return formatHex(rgb);
    }
    return val;
  },
});

// ─────────────────────────────────────────────
// Custom Formats
// ─────────────────────────────────────────────

// Format: @property registrations
StyleDictionary.registerFormat({
  name: 'css/property-registrations',
  format: ({ dictionary }) => {
    return dictionary.allTokens
      .map((token) => {
        let syntax = "'*'";
        let initialValue = token.value;

        if (token.$type === 'color') {
          syntax = "'<color>'";
        } else if (token.$type === 'dimension') {
          syntax = "'<length>'";
        } else if (token.$type === 'duration') {
          syntax = "'<time>'";
        } else if (token.$type === 'number') {
          syntax = "'<number>'";
        }

        return `@property --${token.name} {\n  syntax: ${syntax};\n  inherits: true;\n  initial-value: ${initialValue};\n}`;
      })
      .join('\n\n');
  },
});

// Format: CSS variables wrapped in @layer tokens
StyleDictionary.registerFormat({
  name: 'css/variables-layered',
  format: ({ dictionary, options }) => {
    const vars = dictionary.allTokens
      .map((token) => `  --${token.name}: ${token.value};`)
      .join('\n');

    return `@layer tokens {\n  :root {\n${vars}\n  }\n}`;
  },
});

// Format: light-dark() combined theme tokens
StyleDictionary.registerFormat({
  name: 'css/light-dark-tokens',
  format: ({ dictionary, options }) => {
    const { lightTokens, darkTokens } = options;
    const lines = [];

    for (const lightToken of lightTokens) {
      const darkToken = darkTokens.find((d) => d.path.join('.') === lightToken.path.join('.'));
      if (darkToken) {
        lines.push(`  --${lightToken.name}: light-dark(${lightToken.value}, ${darkToken.value});`);
      } else {
        lines.push(`  --${lightToken.name}: ${lightToken.value};`);
      }
    }

    return `@layer tokens {\n  :root {\n    color-scheme: light dark;\n${lines.join('\n')}\n  }\n}`;
  },
});

// Format: Tailwind v4 @theme block
StyleDictionary.registerFormat({
  name: 'tailwind/theme',
  format: ({ dictionary }) => {
    const lines = dictionary.allTokens
      .filter((token) => token.path[0] === 'semantic')
      .map((token) => {
        // Map semantic token paths to Tailwind namespace
        const category = token.path[1]; // "color", "spacing", "radius"
        const name = token.path.slice(2).join('-');
        return `  --${category}-${name}: ${token.value};`;
      });

    return `@theme {\n${lines.join('\n')}\n}`;
  },
});

// Format: Android colors.xml
StyleDictionary.registerFormat({
  name: 'android/colors-xml',
  format: ({ dictionary }) => {
    const items = dictionary.allTokens
      .filter((token) => token.$type === 'color')
      .map((token) => {
        const name = token.name.replace(/-/g, '_');
        return `    <color name="${name}">${token.value}</color>`;
      });

    return `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n${items.join('\n')}\n</resources>`;
  },
});

// Format: Android dimens.xml
StyleDictionary.registerFormat({
  name: 'android/dimens-xml',
  format: ({ dictionary }) => {
    const items = dictionary.allTokens
      .filter((token) => token.$type === 'dimension')
      .map((token) => {
        const name = token.name.replace(/-/g, '_');
        // Convert rem to dp (1rem = 16dp)
        const val = token.original.$value;
        let dp = 0;
        if (typeof val === 'object') {
          dp = val.unit === 'rem' ? val.value * 16 : val.value;
        }
        return `    <dimen name="${name}">${dp}dp</dimen>`;
      });

    return `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n${items.join('\n')}\n</resources>`;
  },
});

// Format: Jetpack Compose object
StyleDictionary.registerFormat({
  name: 'compose/object-kt',
  format: ({ dictionary, options }) => {
    const { className = 'SystemaTokens', packageName = 'com.systema.tokens' } = options;
    const lines = [];

    lines.push(`package ${packageName}`);
    lines.push('');
    lines.push('import androidx.compose.ui.graphics.Color');
    lines.push('import androidx.compose.ui.unit.dp');
    lines.push('import androidx.compose.ui.unit.sp');
    lines.push('');
    lines.push(`object ${className} {`);

    for (const token of dictionary.allTokens) {
      const propName = token.path
        .slice(1)
        .map((part, i) => (i === 0 ? part : part.charAt(0).toUpperCase() + part.slice(1)))
        .join('')
        .replace(/-([a-z])/g, (_, c) => c.toUpperCase());

      if (token.$type === 'color') {
        // Convert OKLCH to sRGB hex for Compose
        lines.push(`    val ${propName} = Color(0xFF${token.value.replace('#', '')})`);
      } else if (token.$type === 'dimension') {
        lines.push(`    val ${propName} = ${parseFloat(token.value) || 0}.dp`);
      }
    }

    lines.push('}');
    return lines.join('\n');
  },
});

// ─────────────────────────────────────────────
// Custom Transform Groups
// ─────────────────────────────────────────────

StyleDictionary.registerTransformGroup({
  name: 'systema/css',
  transforms: [
    'name/kebab-prefix',
    'color/oklch-css',
    'dimension/css',
    'duration/css',
  ],
});

StyleDictionary.registerTransformGroup({
  name: 'systema/ios',
  transforms: [
    'name/camel',
    'color/oklch-to-uicolor',
    'dimension/remToPt',
  ],
});

StyleDictionary.registerTransformGroup({
  name: 'systema/android',
  transforms: [
    'name/snake',
    'color/oklch-to-uicolor', // hex works for Android XML too
    'dimension/remToPt',
  ],
});

// ─────────────────────────────────────────────
// Platform Configuration
// ─────────────────────────────────────────────

export default {
  source: ['tokens/**/*.tokens.json'],
  usesDtcg: true,
  platforms: {

    // ── CSS Platform ──
    css: {
      transformGroup: 'systema/css',
      buildPath: 'build/css/',
      files: [
        {
          destination: 'tokens.css',
          format: 'css/variables-layered',
          options: { outputReferences: true },
        },
        {
          destination: 'property-registrations.css',
          format: 'css/property-registrations',
          filter: (token) => ['color', 'dimension', 'duration'].includes(token.$type),
        },
      ],
    },

    // ── Tailwind Platform ──
    tailwind: {
      transformGroup: 'systema/css',
      buildPath: 'build/tailwind/',
      files: [
        {
          destination: 'theme.css',
          format: 'tailwind/theme',
          filter: (token) => token.path[0] === 'semantic',
        },
      ],
    },

    // ── iOS Swift Platform ──
    iosSwift: {
      transformGroup: 'systema/ios',
      buildPath: 'build/ios/',
      files: [
        {
          destination: 'SystemaTokens.swift',
          format: 'ios-swift/enum.swift',
          options: { accessControl: 'public' },
        },
      ],
    },

    // ── Android Platform ──
    android: {
      transformGroup: 'systema/android',
      buildPath: 'build/android/',
      files: [
        {
          destination: 'colors.xml',
          format: 'android/colors-xml',
          filter: (token) => token.$type === 'color',
        },
        {
          destination: 'dimens.xml',
          format: 'android/dimens-xml',
          filter: (token) => token.$type === 'dimension',
        },
      ],
    },

    // ── Jetpack Compose Platform ──
    compose: {
      transformGroup: 'systema/android',
      buildPath: 'build/compose/',
      files: [
        {
          destination: 'SystemaTokens.kt',
          format: 'compose/object-kt',
          options: {
            className: 'SystemaTokens',
            packageName: 'com.systema.tokens',
          },
        },
      ],
    },

    // ── Figma Platform ──
    figma: {
      transformGroup: 'systema/css',
      buildPath: 'build/figma/',
      files: [
        {
          destination: 'figma-variables.json',
          format: 'json/nested',
        },
      ],
    },
  },
};
```

### 2.3 Figma Integration

Tokens map to Figma Variable Collections as follows:

| Token Tier      | Figma Collection    | Modes                  |
|----------------|--------------------|-----------------------|
| Primitive       | `Primitives`       | Single mode (values)  |
| Semantic Color  | `Color`            | `Light`, `Dark`       |
| Semantic Other  | `Dimensions`       | Single mode           |
| Component       | `Components`       | `Light`, `Dark`       |

**Mode handling.** Figma Variables support multiple modes within a collection. The semantic color collection contains two modes — `Light` and `Dark` — each resolving to different primitive aliases. This mirrors the CSS `light-dark()` pattern.

The `build/figma/figma-variables.json` output is consumed by Tokens Studio, which syncs it to Figma Variables via the plugin. Changes can flow bidirectionally:

1. **Code -> Figma**: Run build, Tokens Studio syncs JSON to Figma Variables.
2. **Figma -> Code**: Designer edits Variable, Tokens Studio pushes updated `.tokens.json` back to Git.

### 2.4 Multi-Brand Build

The build matrix generates all platform outputs for each brand/theme combination.

**Build script (`scripts/build-tokens.mjs`):**

```javascript
import StyleDictionary from 'style-dictionary';
import { readdirSync } from 'node:fs';
import path from 'node:path';

// Discover brands
const brandsDir = 'tokens/brands';
const brands = readdirSync(brandsDir)
  .filter((f) => f.endsWith('.tokens.json'))
  .map((f) => f.replace('.tokens.json', ''));

// If no brand files, use default (no brand overrides)
if (brands.length === 0) brands.push('default');

const themes = ['light', 'dark'];

for (const brand of brands) {
  for (const theme of themes) {
    console.log(`Building: ${brand} / ${theme}`);

    // Compose source array: primitives + semantic + theme + brand overrides
    const source = [
      'tokens/primitive/**/*.tokens.json',
      'tokens/semantic/**/*.tokens.json',
      'tokens/component/**/*.tokens.json',
      `tokens/themes/${theme}.tokens.json`,
    ];

    // Add brand overrides if not default
    if (brand !== 'default') {
      source.push(`tokens/brands/${brand}.tokens.json`);
    }

    const sd = new StyleDictionary({
      source,
      usesDtcg: true,
      platforms: {
        css: {
          transformGroup: 'systema/css',
          buildPath: `build/${brand}/${theme}/css/`,
          files: [
            {
              destination: 'tokens.css',
              format: 'css/variables-layered',
              options: { outputReferences: true },
            },
          ],
        },
        tailwind: {
          transformGroup: 'systema/css',
          buildPath: `build/${brand}/${theme}/tailwind/`,
          files: [
            {
              destination: 'theme.css',
              format: 'tailwind/theme',
              filter: (token) => token.path[0] === 'semantic',
            },
          ],
        },
        // iOS, Android, Compose, Figma use the same config per-brand
        iosSwift: {
          transformGroup: 'systema/ios',
          buildPath: `build/${brand}/ios/`,
          files: [
            {
              destination: `${capitalize(theme)}Tokens.swift`,
              format: 'ios-swift/enum.swift',
              options: { accessControl: 'public' },
            },
          ],
        },
        android: {
          transformGroup: 'systema/android',
          buildPath: `build/${brand}/${theme}/android/`,
          files: [
            { destination: 'colors.xml', format: 'android/colors-xml', filter: (t) => t.$type === 'color' },
            { destination: 'dimens.xml', format: 'android/dimens-xml', filter: (t) => t.$type === 'dimension' },
          ],
        },
      },
    });

    await sd.buildAllPlatforms();
  }
}

function capitalize(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
```

**Build output structure:**

```
build/
  default/
    light/
      css/tokens.css
      tailwind/theme.css
      android/colors.xml
      android/dimens.xml
    dark/
      css/tokens.css
      tailwind/theme.css
      android/colors.xml
      android/dimens.xml
    ios/
      LightTokens.swift
      DarkTokens.swift
  acme/
    light/
      css/tokens.css
      ...
    dark/
      css/tokens.css
      ...
  figma/
    figma-variables.json
```

**NPM scripts:**

```json
{
  "scripts": {
    "build:tokens": "node scripts/build-tokens.mjs",
    "build:colors": "node scripts/generate-colors.mjs",
    "build": "npm run build:colors && npm run build:tokens"
  }
}
```

The color engine runs first (`build:colors`) to generate `tokens/primitive/colors.tokens.json`, then Style Dictionary processes all tokens (`build:tokens`).

---

## 3. CSS Architecture Specification

### 3.1 Layer Declaration

Every bundled CSS file begins with the cascade layer ordering declaration:

```css
@layer reset, tokens, base, components, utilities, overrides;
```

This is the first line of the shipped CSS bundle. It establishes a fixed specificity order where later layers always beat earlier layers, and unlayered styles beat all layers.

| Layer        | Purpose                                              | Author       |
|-------------|------------------------------------------------------|-------------|
| `reset`      | Box-sizing, margin removal, basic normalizations    | Systema      |
| `tokens`     | CSS custom properties from design tokens            | Generated    |
| `base`       | Element-level defaults (body, headings, links)      | Systema      |
| `components` | Component-internal styles via ::part()              | Systema theme|
| `utilities`  | Utility classes (visually-hidden, focus-ring, etc.) | Systema      |
| `overrides`  | Consumer overrides — always wins among layers       | Consumer     |

### 3.2 Generated Files

The build produces the following CSS files:

#### `reset.css`

```css
@layer reset {
  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  * {
    margin: 0;
  }

  html {
    -webkit-text-size-adjust: none;
    text-size-adjust: none;
  }

  body {
    line-height: 1.5;
    -webkit-font-smoothing: antialiased;
  }

  img,
  picture,
  video,
  canvas,
  svg {
    display: block;
    max-width: 100%;
  }

  input,
  button,
  textarea,
  select {
    font: inherit;
    color: inherit;
  }

  p,
  h1,
  h2,
  h3,
  h4,
  h5,
  h6 {
    overflow-wrap: break-word;
  }

  h1,
  h2,
  h3,
  h4,
  h5,
  h6 {
    text-wrap: balance;
  }

  p {
    text-wrap: pretty;
  }

  a {
    color: inherit;
    text-decoration: inherit;
  }

  button {
    cursor: pointer;
  }

  ul,
  ol {
    list-style: none;
    padding: 0;
  }

  table {
    border-collapse: collapse;
  }
}
```

#### `tokens.css`

Generated by Style Dictionary. Contains all CSS custom properties and `@property` registrations.

```css
@layer tokens {
  :root {
    color-scheme: light dark;

    /* ── Primitive Color Tokens ── */
    --prim-color-blue-50: oklch(0.97 0.034 264);
    --prim-color-blue-100: oklch(0.93 0.068 264);
    --prim-color-blue-200: oklch(0.87 0.137 264);
    --prim-color-blue-300: oklch(0.78 0.182 264);
    --prim-color-blue-400: oklch(0.68 0.205 264);
    --prim-color-blue-500: oklch(0.58 0.228 264);
    --prim-color-blue-600: oklch(0.48 0.217 264);
    --prim-color-blue-700: oklch(0.39 0.194 264);
    --prim-color-blue-800: oklch(0.31 0.160 264);
    --prim-color-blue-900: oklch(0.24 0.125 264);
    --prim-color-blue-950: oklch(0.17 0.080 264);

    --prim-color-gray-50: oklch(0.97 0.003 264);
    --prim-color-gray-100: oklch(0.93 0.006 264);
    --prim-color-gray-200: oklch(0.87 0.012 264);
    --prim-color-gray-300: oklch(0.78 0.016 264);
    --prim-color-gray-400: oklch(0.68 0.018 264);
    --prim-color-gray-500: oklch(0.58 0.020 264);
    --prim-color-gray-600: oklch(0.48 0.019 264);
    --prim-color-gray-700: oklch(0.39 0.017 264);
    --prim-color-gray-800: oklch(0.31 0.014 264);
    --prim-color-gray-900: oklch(0.24 0.011 264);
    --prim-color-gray-950: oklch(0.17 0.007 264);

    /* ... remaining primitive hues: secondary, tertiary, red, amber, green ... */

    /* ── Semantic Color Tokens (light-dark) ── */
    --sys-color-primary:          light-dark(var(--prim-color-blue-500), var(--prim-color-blue-500));
    --sys-color-primary-hover:    light-dark(var(--prim-color-blue-600), var(--prim-color-blue-400));
    --sys-color-primary-active:   light-dark(var(--prim-color-blue-700), var(--prim-color-blue-300));
    --sys-color-on-primary:       light-dark(oklch(1 0 0), oklch(0 0 0));

    --sys-color-surface:          light-dark(var(--prim-color-gray-50), var(--prim-color-gray-950));
    --sys-color-surface-variant:  light-dark(var(--prim-color-gray-100), var(--prim-color-gray-900));
    --sys-color-surface-elevated: light-dark(oklch(1 0 0), var(--prim-color-gray-800));
    --sys-color-on-surface:       light-dark(var(--prim-color-gray-900), var(--prim-color-gray-50));
    --sys-color-on-surface-variant: light-dark(var(--prim-color-gray-700), var(--prim-color-gray-300));

    --sys-color-muted:            light-dark(var(--prim-color-gray-500), var(--prim-color-gray-400));
    --sys-color-border:           light-dark(var(--prim-color-gray-200), var(--prim-color-gray-700));
    --sys-color-border-strong:    light-dark(var(--prim-color-gray-400), var(--prim-color-gray-500));
    --sys-color-outline:          light-dark(var(--prim-color-blue-500), var(--prim-color-blue-400));

    --sys-color-danger:           light-dark(var(--prim-color-red-500), var(--prim-color-red-400));
    --sys-color-danger-hover:     light-dark(var(--prim-color-red-600), var(--prim-color-red-300));
    --sys-color-on-danger:        light-dark(oklch(1 0 0), oklch(0 0 0));
    --sys-color-danger-surface:   light-dark(var(--prim-color-red-50), var(--prim-color-red-950));

    --sys-color-warning:          light-dark(var(--prim-color-amber-500), var(--prim-color-amber-400));
    --sys-color-on-warning:       light-dark(oklch(0 0 0), oklch(0 0 0));
    --sys-color-warning-surface:  light-dark(var(--prim-color-amber-50), var(--prim-color-amber-950));

    --sys-color-success:          light-dark(var(--prim-color-green-500), var(--prim-color-green-400));
    --sys-color-on-success:       light-dark(oklch(1 0 0), oklch(0 0 0));
    --sys-color-success-surface:  light-dark(var(--prim-color-green-50), var(--prim-color-green-950));

    /* ── Spacing Tokens ── */
    --sys-spacing-xs: var(--prim-spacing-1);
    --sys-spacing-sm: var(--prim-spacing-2);
    --sys-spacing-md: var(--prim-spacing-4);
    --sys-spacing-lg: var(--prim-spacing-8);
    --sys-spacing-xl: var(--prim-spacing-16);

    /* ── Radius Tokens ── */
    --sys-radius-sm: var(--prim-radius-sm);
    --sys-radius-default: var(--prim-radius-md);
    --sys-radius-lg: var(--prim-radius-lg);
    --sys-radius-full: var(--prim-radius-full);

    /* ── Duration Tokens ── */
    --sys-duration-fast: 100ms;
    --sys-duration-normal: 200ms;
    --sys-duration-slow: 400ms;

    /* ── Easing Tokens ── */
    --sys-ease-default: cubic-bezier(0.2, 0, 0, 1);
    --sys-ease-in: cubic-bezier(0.4, 0, 1, 1);
    --sys-ease-out: cubic-bezier(0, 0, 0.2, 1);
    --sys-ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);

    /* ── Component Tokens (Button) ── */
    --sys-button-bg: var(--sys-color-primary);
    --sys-button-text: var(--sys-color-on-primary);
    --sys-button-radius: var(--sys-radius-default);
    --sys-button-padding-x: var(--sys-spacing-md);
    --sys-button-padding-y: var(--sys-spacing-sm);
  }
}
```

#### `@property` Registrations

Generated into a separate file (`property-registrations.css`) or inlined at the top of `tokens.css`, outside the `@layer` block (since `@property` is a global registration and must not be layered):

```css
/* ── Color Properties ── */
@property --sys-color-primary {
  syntax: '<color>';
  inherits: true;
  initial-value: oklch(0.58 0.228 264);
}

@property --sys-color-primary-hover {
  syntax: '<color>';
  inherits: true;
  initial-value: oklch(0.48 0.217 264);
}

@property --sys-color-primary-active {
  syntax: '<color>';
  inherits: true;
  initial-value: oklch(0.39 0.194 264);
}

@property --sys-color-on-primary {
  syntax: '<color>';
  inherits: true;
  initial-value: oklch(1 0 0);
}

@property --sys-color-surface {
  syntax: '<color>';
  inherits: true;
  initial-value: oklch(0.97 0.003 264);
}

@property --sys-color-on-surface {
  syntax: '<color>';
  inherits: true;
  initial-value: oklch(0.24 0.011 264);
}

@property --sys-color-danger {
  syntax: '<color>';
  inherits: true;
  initial-value: oklch(0.58 0.220 25);
}

@property --sys-color-warning {
  syntax: '<color>';
  inherits: true;
  initial-value: oklch(0.58 0.180 85);
}

@property --sys-color-success {
  syntax: '<color>';
  inherits: true;
  initial-value: oklch(0.58 0.200 145);
}

@property --sys-color-border {
  syntax: '<color>';
  inherits: true;
  initial-value: oklch(0.87 0.012 264);
}

@property --sys-color-muted {
  syntax: '<color>';
  inherits: true;
  initial-value: oklch(0.58 0.020 264);
}

/* ── Spacing Properties ── */
@property --sys-spacing-xs {
  syntax: '<length>';
  inherits: true;
  initial-value: 0.25rem;
}

@property --sys-spacing-sm {
  syntax: '<length>';
  inherits: true;
  initial-value: 0.5rem;
}

@property --sys-spacing-md {
  syntax: '<length>';
  inherits: true;
  initial-value: 1rem;
}

@property --sys-spacing-lg {
  syntax: '<length>';
  inherits: true;
  initial-value: 2rem;
}

@property --sys-spacing-xl {
  syntax: '<length>';
  inherits: true;
  initial-value: 4rem;
}

/* ── Radius Properties ── */
@property --sys-radius-sm {
  syntax: '<length>';
  inherits: true;
  initial-value: 0.25rem;
}

@property --sys-radius-default {
  syntax: '<length>';
  inherits: true;
  initial-value: 0.5rem;
}

@property --sys-radius-lg {
  syntax: '<length>';
  inherits: true;
  initial-value: 0.75rem;
}

@property --sys-radius-full {
  syntax: '<length>';
  inherits: true;
  initial-value: 9999px;
}

/* ── Duration Properties ── */
@property --sys-duration-fast {
  syntax: '<time>';
  inherits: true;
  initial-value: 100ms;
}

@property --sys-duration-normal {
  syntax: '<time>';
  inherits: true;
  initial-value: 200ms;
}

@property --sys-duration-slow {
  syntax: '<time>';
  inherits: true;
  initial-value: 400ms;
}
```

**Type and inheritance rules by category:**

| Category  | `syntax`      | `inherits` | Rationale                                                      |
|----------|--------------|-----------|----------------------------------------------------------------|
| Color     | `'<color>'`   | `true`     | Colors cascade through the DOM tree; enables smooth transitions |
| Spacing   | `'<length>'`  | `true`     | Spacing is inherited so components pick up contextual spacing   |
| Radius    | `'<length>'`  | `true`     | Radius follows context (e.g., nested cards inherit radius)      |
| Duration  | `'<time>'`    | `true`     | Duration inherits so reduced-motion override on `:root` propagates |
| Easing    | `'*'`         | `true`     | No CSS syntax for easing functions; registered as universal     |

#### `base.css`

```css
@layer base {
  body {
    font-family: system-ui, -apple-system, sans-serif;
    font-size: 1rem;
    line-height: 1.5;
    color: var(--sys-color-on-surface);
    background-color: var(--sys-color-surface);
  }

  a {
    color: var(--sys-color-primary);
    text-decoration: underline;
    text-underline-offset: 0.15em;
    text-decoration-thickness: 1px;

    &:hover {
      color: var(--sys-color-primary-hover);
    }

    &:active {
      color: var(--sys-color-primary-active);
    }
  }

  h1, h2, h3, h4, h5, h6 {
    color: var(--sys-color-on-surface);
    line-height: 1.2;
  }

  h1 { font-size: 2.25rem; }
  h2 { font-size: 1.875rem; }
  h3 { font-size: 1.5rem; }
  h4 { font-size: 1.25rem; }
  h5 { font-size: 1.125rem; }
  h6 { font-size: 1rem; }

  :focus-visible {
    outline: 2px solid var(--sys-color-outline);
    outline-offset: 2px;
  }

  ::selection {
    background-color: color-mix(in oklch, var(--sys-color-primary) 25%, transparent);
    color: var(--sys-color-on-surface);
  }

  /* ── Forced Colors ── */
  @media (forced-colors: active) {
    a {
      color: LinkText;

      &:hover {
        color: LinkText;
      }
    }

    :focus-visible {
      outline-color: Highlight;
    }

    ::selection {
      background-color: Highlight;
      color: HighlightText;
    }
  }

  /* ── Reduced Motion ── */
  @media (prefers-reduced-motion: reduce) {
    :root {
      --sys-duration-fast: 0ms;
      --sys-duration-normal: 0ms;
      --sys-duration-slow: 0ms;
    }

    *,
    *::before,
    *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
      scroll-behavior: auto !important;
    }
  }
}
```

#### `components.css`

Contains the default theme styles for all web components. Each component's styles target `::part()` selectors and consume design tokens via custom properties.

```css
@layer components {
  /* ── Button ── */
  sys-button::part(button) {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--sys-spacing-xs);
    padding: var(--sys-button-padding-y, var(--sys-spacing-sm))
             var(--sys-button-padding-x, var(--sys-spacing-md));
    background: var(--sys-button-bg, var(--sys-color-primary));
    color: var(--sys-button-text, var(--sys-color-on-primary));
    border: none;
    border-radius: var(--sys-button-radius, var(--sys-radius-default));
    font: inherit;
    font-weight: 500;
    cursor: pointer;
    transition:
      background var(--sys-duration-fast) var(--sys-ease-default),
      color var(--sys-duration-fast) var(--sys-ease-default),
      box-shadow var(--sys-duration-fast) var(--sys-ease-default);

    &:hover {
      background: var(--sys-color-primary-hover);
    }

    &:active {
      background: var(--sys-color-primary-active);
    }

    &:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  }

  /* ── Input ── */
  sys-input::part(input) {
    width: 100%;
    padding: var(--sys-spacing-sm) var(--sys-spacing-md);
    background: var(--sys-color-surface);
    color: var(--sys-color-on-surface);
    border: 1px solid var(--sys-color-border);
    border-radius: var(--sys-radius-default);
    font: inherit;
    transition: border-color var(--sys-duration-fast) var(--sys-ease-default);

    &:hover {
      border-color: var(--sys-color-border-strong);
    }

    &:focus {
      border-color: var(--sys-color-outline);
      outline: 2px solid var(--sys-color-outline);
      outline-offset: -1px;
    }

    &::placeholder {
      color: var(--sys-color-muted);
    }
  }

  /* ... additional component styles follow the same pattern ... */

  /* ── Forced Colors (component-level) ── */
  @media (forced-colors: active) {
    sys-button::part(button) {
      border: 2px solid ButtonText;
      background: ButtonFace;
      color: ButtonText;

      &:hover {
        border-color: Highlight;
        color: Highlight;
      }

      &:disabled {
        border-color: GrayText;
        color: GrayText;
      }
    }

    sys-input::part(input) {
      border: 1px solid ButtonText;
      background: Field;
      color: FieldText;

      &:focus {
        outline-color: Highlight;
        border-color: Highlight;
      }
    }
  }
}
```

#### `utilities.css`

```css
@layer utilities {
  /* ── Visually Hidden ── */
  .visually-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
    border: 0;
  }

  /* ── Focus Ring ── */
  .focus-ring {
    outline: 2px solid var(--sys-color-outline);
    outline-offset: 2px;
  }

  .focus-ring-inset {
    outline: 2px solid var(--sys-color-outline);
    outline-offset: -2px;
  }

  /* ── Color Scheme Utilities ── */
  .scheme-light {
    color-scheme: light;
  }

  .scheme-dark {
    color-scheme: dark;
  }

  /* ── Text Utilities ── */
  .truncate {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .text-balance {
    text-wrap: balance;
  }

  .text-pretty {
    text-wrap: pretty;
  }
}
```

#### `theme-light.css` / `theme-dark.css`

These files provide explicit theme overrides for cases where `light-dark()` is not used or when forcing a specific theme on a subtree.

**`theme-light.css`:**

```css
[data-theme="light"],
.scheme-light {
  color-scheme: light;

  --sys-color-primary: var(--prim-color-blue-500);
  --sys-color-primary-hover: var(--prim-color-blue-600);
  --sys-color-primary-active: var(--prim-color-blue-700);
  --sys-color-on-primary: oklch(1 0 0);

  --sys-color-surface: var(--prim-color-gray-50);
  --sys-color-surface-variant: var(--prim-color-gray-100);
  --sys-color-surface-elevated: oklch(1 0 0);
  --sys-color-on-surface: var(--prim-color-gray-900);
  --sys-color-on-surface-variant: var(--prim-color-gray-700);

  --sys-color-muted: var(--prim-color-gray-500);
  --sys-color-border: var(--prim-color-gray-200);
  --sys-color-border-strong: var(--prim-color-gray-400);

  --sys-color-danger: var(--prim-color-red-500);
  --sys-color-on-danger: oklch(1 0 0);
  --sys-color-danger-surface: var(--prim-color-red-50);

  --sys-color-warning: var(--prim-color-amber-500);
  --sys-color-on-warning: oklch(0 0 0);
  --sys-color-warning-surface: var(--prim-color-amber-50);

  --sys-color-success: var(--prim-color-green-500);
  --sys-color-on-success: oklch(1 0 0);
  --sys-color-success-surface: var(--prim-color-green-50);
}
```

**`theme-dark.css`:**

```css
[data-theme="dark"],
.scheme-dark {
  color-scheme: dark;

  --sys-color-primary: var(--prim-color-blue-500);
  --sys-color-primary-hover: var(--prim-color-blue-400);
  --sys-color-primary-active: var(--prim-color-blue-300);
  --sys-color-on-primary: oklch(0 0 0);

  --sys-color-surface: var(--prim-color-gray-950);
  --sys-color-surface-variant: var(--prim-color-gray-900);
  --sys-color-surface-elevated: var(--prim-color-gray-800);
  --sys-color-on-surface: var(--prim-color-gray-50);
  --sys-color-on-surface-variant: var(--prim-color-gray-300);

  --sys-color-muted: var(--prim-color-gray-400);
  --sys-color-border: var(--prim-color-gray-700);
  --sys-color-border-strong: var(--prim-color-gray-500);

  --sys-color-danger: var(--prim-color-red-400);
  --sys-color-on-danger: oklch(0 0 0);
  --sys-color-danger-surface: var(--prim-color-red-950);

  --sys-color-warning: var(--prim-color-amber-400);
  --sys-color-on-warning: oklch(0 0 0);
  --sys-color-warning-surface: var(--prim-color-amber-950);

  --sys-color-success: var(--prim-color-green-400);
  --sys-color-on-success: oklch(0 0 0);
  --sys-color-success-surface: var(--prim-color-green-950);
}
```

### 3.3 `light-dark()` Pattern

The primary CSS output uses the `light-dark()` function for automatic dark mode. This approach eliminates the need for duplicated `:root` blocks or `@media (prefers-color-scheme)` queries.

**How it works:**

1. `color-scheme: light dark` on `:root` tells the browser the page supports both schemes.
2. `light-dark(lightValue, darkValue)` resolves to the first or second value based on the computed `color-scheme` of the element.
3. Any element can override `color-scheme` to force a specific mode for its subtree.

```css
:root {
  color-scheme: light dark;
  --sys-color-surface: light-dark(var(--prim-color-gray-50), var(--prim-color-gray-950));
  --sys-color-on-surface: light-dark(var(--prim-color-gray-900), var(--prim-color-gray-50));
}

/* Force dark mode on a section */
.dark-section {
  color-scheme: dark;
}

/* Force light mode on a card within the dark section */
.dark-section .light-card {
  color-scheme: light;
}
```

The `light-dark()` values propagate correctly through the DOM because the semantic tokens are defined with `inherits: true` via `@property`.

### 3.4 Forced Colors

The global forced-colors override in `base.css` ensures all Systema output adapts to Windows High Contrast Mode and other forced-color environments:

```css
@media (forced-colors: active) {
  /* System colors replace all custom colors */
  :root {
    --sys-color-primary: LinkText;
    --sys-color-on-primary: Canvas;
    --sys-color-surface: Canvas;
    --sys-color-on-surface: CanvasText;
    --sys-color-border: CanvasText;
    --sys-color-muted: GrayText;
    --sys-color-danger: LinkText;
    --sys-color-outline: Highlight;
  }
}
```

Each component also includes its own forced-colors block in `components.css` (see above) for any overrides that need to use system keywords directly on specific element parts (e.g., `ButtonFace`, `ButtonText`, `Field`, `FieldText`).

### 3.5 Reduced Motion

The global `@media (prefers-reduced-motion: reduce)` block in `base.css` zeros all duration tokens and sets a near-zero fallback for any animation/transition that bypasses tokens:

```css
@media (prefers-reduced-motion: reduce) {
  :root {
    --sys-duration-fast: 0ms;
    --sys-duration-normal: 0ms;
    --sys-duration-slow: 0ms;
  }

  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

Because all component transitions use `var(--sys-duration-*)` tokens, the `:root` override is sufficient for well-behaved components. The `*` selector with `!important` is a safety net for any animation that uses hardcoded durations, ensuring nothing moves for users who have requested reduced motion.

The duration is set to `0.01ms` rather than `0ms` to ensure `transitionend` and `animationend` events still fire, which prevents JavaScript-driven state machines from breaking.

### 3.6 Bundle Order

The final shipped CSS bundle is assembled by Lightning CSS in this order:

```
1. @layer reset, tokens, base, components, utilities, overrides;  (declaration)
2. property-registrations.css  (@property blocks, unlayered)
3. reset.css                   (@layer reset { ... })
4. tokens.css                  (@layer tokens { ... })
5. base.css                    (@layer base { ... })
6. components.css              (@layer components { ... })
7. utilities.css               (@layer utilities { ... })
```

Lightning CSS minifies, nests, and optimizes the output. The final bundle is a single CSS file that consumers import:

```html
<link rel="stylesheet" href="systema/themes/default.css">
```

Or as CSS modules in a build tool:

```javascript
import 'systema/themes/default.css';
```
