# Design Token Systems Specification

This specification defines every non-color design token in Systema. It covers typography, spacing, elevation, z-index, motion, border radius, opacity, breakpoints, and borders. Together with the [Color Engine & Build Pipeline Specification](./color-engine-and-build-pipeline.md), this document constitutes the complete token reference for the design system.

All tokens follow the [W3C Design Tokens Community Group specification (2025.10)](https://tr.designtokens.org/format/). All files use the `.tokens.json` extension. Naming follows the three-tier hierarchy defined in [Design Tokens](../02-design-tokens.md): primitive (internal, `--prim-` prefix), semantic (public API, `--sys-` prefix), and component (`--sys-` prefix with component name).

---

## 1. Typography System

### 1.1 Design Rationale

Typography is the primary vehicle for hierarchy, readability, and brand expression. Systema's type system is built on three principles:

1. **Modular scale.** Font sizes follow a **major third ratio (1.250)**. This ratio produces clear visual hierarchy without extreme jumps between steps. It is gentler than a perfect fourth (1.333) -- better suited to UI typography where most text is body-sized and headings need differentiation without dominating.

2. **System font stacks.** Default font families use the operating system's native fonts. This eliminates font-loading latency, respects platform conventions, and produces zero-byte font payloads. Brands override these tokens with their own typefaces.

3. **Fluid sizing.** Semantic typography tokens use `clamp()` to fluidly scale between a minimum (mobile) and maximum (desktop) size. No media-query breakpoints are needed. The fluid range maps to viewport widths from `320px` to `1280px`.

### 1.2 Primitive Typography Tokens

#### Font Families

```json
{
  "primitive": {
    "font": {
      "family": {
        "$type": "fontFamily",
        "sans": {
          "$value": ["Inter", "system-ui", "-apple-system", "Segoe UI", "Roboto", "Helvetica Neue", "Arial", "Noto Sans", "sans-serif"]
        },
        "serif": {
          "$value": ["Lora", "Georgia", "Cambria", "Times New Roman", "Times", "serif"]
        },
        "mono": {
          "$value": ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "Menlo", "Monaco", "Consolas", "Liberation Mono", "Courier New", "monospace"]
        }
      }
    }
  }
}
```

The sans stack leads with Inter (a free, open-source typeface designed for screens) followed by every major platform's system UI font. The mono stack leads with JetBrains Mono for its coding ligatures and falls through to platform monospace fonts. Brands replace the first entry in each stack; the system fallbacks remain.

#### Font Sizes (Modular Scale)

Base size: `1rem` (16px). Scale ratio: `1.250` (major third).

| Token | Scale Step | rem Value | px Equivalent | Calculation |
|-------|-----------|-----------|---------------|-------------|
| `xs` | -2 | 0.64rem | 10.24px | 1 / 1.250^2 |
| `sm` | -1 | 0.8rem | 12.8px | 1 / 1.250 |
| `md` | 0 (base) | 1rem | 16px | base |
| `lg` | +1 | 1.25rem | 20px | 1.250^1 |
| `xl` | +2 | 1.563rem | 25px | 1.250^2 |
| `2xl` | +3 | 1.953rem | 31.25px | 1.250^3 |
| `3xl` | +4 | 2.441rem | 39.06px | 1.250^4 |
| `4xl` | +5 | 3.052rem | 48.83px | 1.250^5 |

```json
{
  "primitive": {
    "font": {
      "size": {
        "$type": "dimension",
        "xs":  { "$value": { "value": 0.64,  "unit": "rem" } },
        "sm":  { "$value": { "value": 0.8,   "unit": "rem" } },
        "md":  { "$value": { "value": 1,     "unit": "rem" } },
        "lg":  { "$value": { "value": 1.25,  "unit": "rem" } },
        "xl":  { "$value": { "value": 1.563, "unit": "rem" } },
        "2xl": { "$value": { "value": 1.953, "unit": "rem" } },
        "3xl": { "$value": { "value": 2.441, "unit": "rem" } },
        "4xl": { "$value": { "value": 3.052, "unit": "rem" } }
      }
    }
  }
}
```

#### Font Weights

```json
{
  "primitive": {
    "font": {
      "weight": {
        "$type": "fontWeight",
        "light":    { "$value": 300 },
        "regular":  { "$value": 400 },
        "medium":   { "$value": 500 },
        "semibold": { "$value": 600 },
        "bold":     { "$value": 700 }
      }
    }
  }
}
```

Five weights cover all UI needs. Light is used sparingly for large display text. Regular is the body default. Medium provides subtle emphasis. Semibold marks interactive elements (buttons, links). Bold is reserved for headings.

#### Line Heights

```json
{
  "primitive": {
    "font": {
      "lineHeight": {
        "$type": "number",
        "tight":   { "$value": 1.2 },
        "snug":    { "$value": 1.35 },
        "normal":  { "$value": 1.5 },
        "relaxed": { "$value": 1.625 },
        "loose":   { "$value": 2 }
      }
    }
  }
}
```

Line heights are unitless multipliers of `font-size`. Tight (1.2) is used for headings where leading compresses at large sizes. Normal (1.5) meets WCAG 2.2 SC 1.4.12 requirements for body text. Relaxed (1.625) improves readability for long-form content.

#### Letter Spacing

```json
{
  "primitive": {
    "font": {
      "letterSpacing": {
        "$type": "dimension",
        "tighter": { "$value": { "value": -0.05, "unit": "em" } },
        "tight":   { "$value": { "value": -0.025, "unit": "em" } },
        "normal":  { "$value": { "value": 0, "unit": "em" } },
        "wide":    { "$value": { "value": 0.025, "unit": "em" } },
        "wider":   { "$value": { "value": 0.05, "unit": "em" } },
        "widest":  { "$value": { "value": 0.1, "unit": "em" } }
      }
    }
  }
}
```

Letter spacing uses `em` units so it scales proportionally with font size. Negative tracking (tighter, tight) is used on large headings where the natural spacing becomes visually loose. Positive tracking (wide, wider, widest) is used for overlines, uppercase labels, and small caps.

### 1.3 Semantic Typography Tokens

Semantic tokens compose primitives into purposeful typography roles. These are the public API -- components reference these, never primitives.

```json
{
  "semantic": {
    "typography": {
      "heading": {
        "1": {
          "$type": "typography",
          "$value": {
            "fontFamily": "{primitive.font.family.sans}",
            "fontSize": "{primitive.font.size.4xl}",
            "fontWeight": "{primitive.font.weight.bold}",
            "lineHeight": "{primitive.font.lineHeight.tight}",
            "letterSpacing": "{primitive.font.letterSpacing.tighter}"
          }
        },
        "2": {
          "$type": "typography",
          "$value": {
            "fontFamily": "{primitive.font.family.sans}",
            "fontSize": "{primitive.font.size.3xl}",
            "fontWeight": "{primitive.font.weight.bold}",
            "lineHeight": "{primitive.font.lineHeight.tight}",
            "letterSpacing": "{primitive.font.letterSpacing.tight}"
          }
        },
        "3": {
          "$type": "typography",
          "$value": {
            "fontFamily": "{primitive.font.family.sans}",
            "fontSize": "{primitive.font.size.2xl}",
            "fontWeight": "{primitive.font.weight.semibold}",
            "lineHeight": "{primitive.font.lineHeight.tight}",
            "letterSpacing": "{primitive.font.letterSpacing.tight}"
          }
        },
        "4": {
          "$type": "typography",
          "$value": {
            "fontFamily": "{primitive.font.family.sans}",
            "fontSize": "{primitive.font.size.xl}",
            "fontWeight": "{primitive.font.weight.semibold}",
            "lineHeight": "{primitive.font.lineHeight.snug}",
            "letterSpacing": "{primitive.font.letterSpacing.normal}"
          }
        },
        "5": {
          "$type": "typography",
          "$value": {
            "fontFamily": "{primitive.font.family.sans}",
            "fontSize": "{primitive.font.size.lg}",
            "fontWeight": "{primitive.font.weight.semibold}",
            "lineHeight": "{primitive.font.lineHeight.snug}",
            "letterSpacing": "{primitive.font.letterSpacing.normal}"
          }
        },
        "6": {
          "$type": "typography",
          "$value": {
            "fontFamily": "{primitive.font.family.sans}",
            "fontSize": "{primitive.font.size.md}",
            "fontWeight": "{primitive.font.weight.semibold}",
            "lineHeight": "{primitive.font.lineHeight.normal}",
            "letterSpacing": "{primitive.font.letterSpacing.normal}"
          }
        }
      },

      "body": {
        "sm": {
          "$type": "typography",
          "$value": {
            "fontFamily": "{primitive.font.family.sans}",
            "fontSize": "{primitive.font.size.sm}",
            "fontWeight": "{primitive.font.weight.regular}",
            "lineHeight": "{primitive.font.lineHeight.normal}",
            "letterSpacing": "{primitive.font.letterSpacing.normal}"
          }
        },
        "md": {
          "$type": "typography",
          "$value": {
            "fontFamily": "{primitive.font.family.sans}",
            "fontSize": "{primitive.font.size.md}",
            "fontWeight": "{primitive.font.weight.regular}",
            "lineHeight": "{primitive.font.lineHeight.normal}",
            "letterSpacing": "{primitive.font.letterSpacing.normal}"
          }
        },
        "lg": {
          "$type": "typography",
          "$value": {
            "fontFamily": "{primitive.font.family.sans}",
            "fontSize": "{primitive.font.size.lg}",
            "fontWeight": "{primitive.font.weight.regular}",
            "lineHeight": "{primitive.font.lineHeight.relaxed}",
            "letterSpacing": "{primitive.font.letterSpacing.normal}"
          }
        }
      },

      "label": {
        "sm": {
          "$type": "typography",
          "$value": {
            "fontFamily": "{primitive.font.family.sans}",
            "fontSize": "{primitive.font.size.xs}",
            "fontWeight": "{primitive.font.weight.medium}",
            "lineHeight": "{primitive.font.lineHeight.normal}",
            "letterSpacing": "{primitive.font.letterSpacing.wide}"
          }
        },
        "md": {
          "$type": "typography",
          "$value": {
            "fontFamily": "{primitive.font.family.sans}",
            "fontSize": "{primitive.font.size.sm}",
            "fontWeight": "{primitive.font.weight.medium}",
            "lineHeight": "{primitive.font.lineHeight.normal}",
            "letterSpacing": "{primitive.font.letterSpacing.normal}"
          }
        },
        "lg": {
          "$type": "typography",
          "$value": {
            "fontFamily": "{primitive.font.family.sans}",
            "fontSize": "{primitive.font.size.md}",
            "fontWeight": "{primitive.font.weight.medium}",
            "lineHeight": "{primitive.font.lineHeight.normal}",
            "letterSpacing": "{primitive.font.letterSpacing.normal}"
          }
        }
      },

      "caption": {
        "$type": "typography",
        "$value": {
          "fontFamily": "{primitive.font.family.sans}",
          "fontSize": "{primitive.font.size.xs}",
          "fontWeight": "{primitive.font.weight.regular}",
          "lineHeight": "{primitive.font.lineHeight.normal}",
          "letterSpacing": "{primitive.font.letterSpacing.wide}"
        }
      },

      "overline": {
        "$type": "typography",
        "$value": {
          "fontFamily": "{primitive.font.family.sans}",
          "fontSize": "{primitive.font.size.xs}",
          "fontWeight": "{primitive.font.weight.semibold}",
          "lineHeight": "{primitive.font.lineHeight.normal}",
          "letterSpacing": "{primitive.font.letterSpacing.widest}"
        }
      },

      "code": {
        "$type": "typography",
        "$value": {
          "fontFamily": "{primitive.font.family.mono}",
          "fontSize": "{primitive.font.size.sm}",
          "fontWeight": "{primitive.font.weight.regular}",
          "lineHeight": "{primitive.font.lineHeight.relaxed}",
          "letterSpacing": "{primitive.font.letterSpacing.normal}"
        }
      }
    }
  }
}
```

### 1.4 CSS Output

#### @property Registrations

```css
/* Font sizes -- registered as <length> for animatability */
@property --sys-font-size-xs  { syntax: '<length>'; inherits: true; initial-value: 0.64rem; }
@property --sys-font-size-sm  { syntax: '<length>'; inherits: true; initial-value: 0.8rem; }
@property --sys-font-size-md  { syntax: '<length>'; inherits: true; initial-value: 1rem; }
@property --sys-font-size-lg  { syntax: '<length>'; inherits: true; initial-value: 1.25rem; }
@property --sys-font-size-xl  { syntax: '<length>'; inherits: true; initial-value: 1.563rem; }
@property --sys-font-size-2xl { syntax: '<length>'; inherits: true; initial-value: 1.953rem; }
@property --sys-font-size-3xl { syntax: '<length>'; inherits: true; initial-value: 2.441rem; }
@property --sys-font-size-4xl { syntax: '<length>'; inherits: true; initial-value: 3.052rem; }

/* Font weights -- registered as <number> */
@property --sys-font-weight-light    { syntax: '<number>'; inherits: true; initial-value: 300; }
@property --sys-font-weight-regular  { syntax: '<number>'; inherits: true; initial-value: 400; }
@property --sys-font-weight-medium   { syntax: '<number>'; inherits: true; initial-value: 500; }
@property --sys-font-weight-semibold { syntax: '<number>'; inherits: true; initial-value: 600; }
@property --sys-font-weight-bold     { syntax: '<number>'; inherits: true; initial-value: 700; }

/* Line heights -- registered as <number> */
@property --sys-font-line-height-tight   { syntax: '<number>'; inherits: true; initial-value: 1.2; }
@property --sys-font-line-height-snug    { syntax: '<number>'; inherits: true; initial-value: 1.35; }
@property --sys-font-line-height-normal  { syntax: '<number>'; inherits: true; initial-value: 1.5; }
@property --sys-font-line-height-relaxed { syntax: '<number>'; inherits: true; initial-value: 1.625; }
@property --sys-font-line-height-loose   { syntax: '<number>'; inherits: true; initial-value: 2; }

/* Letter spacing -- registered as <length> */
@property --sys-font-letter-spacing-tighter { syntax: '<length>'; inherits: true; initial-value: -0.05em; }
@property --sys-font-letter-spacing-tight   { syntax: '<length>'; inherits: true; initial-value: -0.025em; }
@property --sys-font-letter-spacing-normal  { syntax: '<length>'; inherits: true; initial-value: 0em; }
@property --sys-font-letter-spacing-wide    { syntax: '<length>'; inherits: true; initial-value: 0.025em; }
@property --sys-font-letter-spacing-wider   { syntax: '<length>'; inherits: true; initial-value: 0.05em; }
@property --sys-font-letter-spacing-widest  { syntax: '<length>'; inherits: true; initial-value: 0.1em; }
```

#### Custom Properties

```css
@layer tokens {
  :root {
    /* -- Font Families -- */
    --sys-font-family-sans:  'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans', sans-serif;
    --sys-font-family-serif: 'Lora', Georgia, Cambria, 'Times New Roman', Times, serif;
    --sys-font-family-mono:  'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace;

    /* -- Font Sizes (primitive scale) -- */
    --sys-font-size-xs:  0.64rem;
    --sys-font-size-sm:  0.8rem;
    --sys-font-size-md:  1rem;
    --sys-font-size-lg:  1.25rem;
    --sys-font-size-xl:  1.563rem;
    --sys-font-size-2xl: 1.953rem;
    --sys-font-size-3xl: 2.441rem;
    --sys-font-size-4xl: 3.052rem;

    /* -- Font Weights -- */
    --sys-font-weight-light:    300;
    --sys-font-weight-regular:  400;
    --sys-font-weight-medium:   500;
    --sys-font-weight-semibold: 600;
    --sys-font-weight-bold:     700;

    /* -- Line Heights -- */
    --sys-font-line-height-tight:   1.2;
    --sys-font-line-height-snug:    1.35;
    --sys-font-line-height-normal:  1.5;
    --sys-font-line-height-relaxed: 1.625;
    --sys-font-line-height-loose:   2;

    /* -- Letter Spacing -- */
    --sys-font-letter-spacing-tighter: -0.05em;
    --sys-font-letter-spacing-tight:   -0.025em;
    --sys-font-letter-spacing-normal:  0em;
    --sys-font-letter-spacing-wide:    0.025em;
    --sys-font-letter-spacing-wider:   0.05em;
    --sys-font-letter-spacing-widest:  0.1em;
  }
}
```

### 1.5 Responsive Typography Strategy

Headings use `clamp()` for fluid scaling between viewport widths `320px` and `1280px`. The formula is:

```
clamp(min, preferred, max)
preferred = min + (max - min) * ((100vw - 320px) / (1280px - 320px))
```

This simplifies to: `clamp(min, calc(min + (max - min) * (100vw - 20rem) / 60rem), max)`

```css
@layer tokens {
  :root {
    /* Fluid heading sizes: scale from mobile min to desktop max */
    --sys-font-size-heading-1: clamp(1.953rem, calc(1.953rem + (3.052 - 1.953) * ((100vw - 20rem) / 60)), 3.052rem);
    --sys-font-size-heading-2: clamp(1.563rem, calc(1.563rem + (2.441 - 1.563) * ((100vw - 20rem) / 60)), 2.441rem);
    --sys-font-size-heading-3: clamp(1.25rem,  calc(1.25rem  + (1.953 - 1.25)  * ((100vw - 20rem) / 60)), 1.953rem);
    --sys-font-size-heading-4: clamp(1.125rem, calc(1.125rem + (1.563 - 1.125) * ((100vw - 20rem) / 60)), 1.563rem);
    --sys-font-size-heading-5: clamp(1rem,     calc(1rem     + (1.25  - 1)     * ((100vw - 20rem) / 60)), 1.25rem);
    --sys-font-size-heading-6: clamp(0.875rem, calc(0.875rem + (1     - 0.875) * ((100vw - 20rem) / 60)), 1rem);
  }
}
```

Body text does not use fluid sizing. It remains at fixed rem values because body copy readability depends on a stable measure (characters per line), which is controlled by container width -- not viewport width.

### 1.6 Usage Examples

```css
/* Heading component */
:host {
  h1 {
    font-family: var(--sys-font-family-sans);
    font-size: var(--sys-font-size-heading-1);
    font-weight: var(--sys-font-weight-bold);
    line-height: var(--sys-font-line-height-tight);
    letter-spacing: var(--sys-font-letter-spacing-tighter);
    color: var(--sys-color-on-surface);
  }
}

/* Body text */
:host {
  p {
    font-family: var(--sys-font-family-sans);
    font-size: var(--sys-font-size-md);
    font-weight: var(--sys-font-weight-regular);
    line-height: var(--sys-font-line-height-normal);
    letter-spacing: var(--sys-font-letter-spacing-normal);
    color: var(--sys-color-on-surface);
  }
}

/* Code block */
:host {
  code {
    font-family: var(--sys-font-family-mono);
    font-size: var(--sys-font-size-sm);
    font-weight: var(--sys-font-weight-regular);
    line-height: var(--sys-font-line-height-relaxed);
  }
}

/* Overline (e.g., section label) */
:host {
  .overline {
    font-family: var(--sys-font-family-sans);
    font-size: var(--sys-font-size-xs);
    font-weight: var(--sys-font-weight-semibold);
    line-height: var(--sys-font-line-height-normal);
    letter-spacing: var(--sys-font-letter-spacing-widest);
    text-transform: uppercase;
    color: var(--sys-color-muted);
  }
}
```

---

## 2. Spacing System

### 2.1 Design Rationale

Spacing follows a **4px base unit** (0.25rem). All spacing values are multiples of this base. A 4px grid produces values divisible by common screen densities (1x, 1.5x, 2x, 3x), which prevents subpixel rendering artifacts. The scale is non-linear: dense at the small end (where 2px differences are perceptible) and increasingly sparse at the large end (where visual distinction requires bigger jumps).

### 2.2 Primitive Spacing Tokens

Base unit: `0.25rem` (4px).

| Token | Multiplier | rem | px |
|-------|-----------|-----|-----|
| `0` | 0x | 0 | 0 |
| `0.5` | 0.5x | 0.125rem | 2px |
| `1` | 1x | 0.25rem | 4px |
| `1.5` | 1.5x | 0.375rem | 6px |
| `2` | 2x | 0.5rem | 8px |
| `3` | 3x | 0.75rem | 12px |
| `4` | 4x | 1rem | 16px |
| `5` | 5x | 1.25rem | 20px |
| `6` | 6x | 1.5rem | 24px |
| `8` | 8x | 2rem | 32px |
| `10` | 10x | 2.5rem | 40px |
| `12` | 12x | 3rem | 48px |
| `16` | 16x | 4rem | 64px |
| `20` | 20x | 5rem | 80px |
| `24` | 24x | 6rem | 96px |

```json
{
  "primitive": {
    "spacing": {
      "$type": "dimension",
      "0":    { "$value": { "value": 0,     "unit": "rem" } },
      "0.5":  { "$value": { "value": 0.125, "unit": "rem" } },
      "1":    { "$value": { "value": 0.25,  "unit": "rem" } },
      "1.5":  { "$value": { "value": 0.375, "unit": "rem" } },
      "2":    { "$value": { "value": 0.5,   "unit": "rem" } },
      "3":    { "$value": { "value": 0.75,  "unit": "rem" } },
      "4":    { "$value": { "value": 1,     "unit": "rem" } },
      "5":    { "$value": { "value": 1.25,  "unit": "rem" } },
      "6":    { "$value": { "value": 1.5,   "unit": "rem" } },
      "8":    { "$value": { "value": 2,     "unit": "rem" } },
      "10":   { "$value": { "value": 2.5,   "unit": "rem" } },
      "12":   { "$value": { "value": 3,     "unit": "rem" } },
      "16":   { "$value": { "value": 4,     "unit": "rem" } },
      "20":   { "$value": { "value": 5,     "unit": "rem" } },
      "24":   { "$value": { "value": 6,     "unit": "rem" } }
    }
  }
}
```

### 2.3 Semantic Spacing Tokens

Semantic spacing tokens map primitives to spatial intent. Four categories:

- **Inset**: Internal padding (all sides or per-axis).
- **Stack**: Vertical gaps between stacked elements (e.g., paragraphs, cards).
- **Inline**: Horizontal gaps between inline elements (e.g., icon + label).
- **Gutter**: Gaps between grid columns or repeated layout items.

```json
{
  "semantic": {
    "spacing": {
      "$type": "dimension",

      "inset": {
        "xs": { "$value": "{primitive.spacing.1}" },
        "sm": { "$value": "{primitive.spacing.2}" },
        "md": { "$value": "{primitive.spacing.4}" },
        "lg": { "$value": "{primitive.spacing.6}" },
        "xl": { "$value": "{primitive.spacing.8}" }
      },

      "stack": {
        "xs": { "$value": "{primitive.spacing.1}" },
        "sm": { "$value": "{primitive.spacing.2}" },
        "md": { "$value": "{primitive.spacing.4}" },
        "lg": { "$value": "{primitive.spacing.8}" },
        "xl": { "$value": "{primitive.spacing.12}" }
      },

      "inline": {
        "xs": { "$value": "{primitive.spacing.0.5}" },
        "sm": { "$value": "{primitive.spacing.1}" },
        "md": { "$value": "{primitive.spacing.2}" },
        "lg": { "$value": "{primitive.spacing.4}" },
        "xl": { "$value": "{primitive.spacing.6}" }
      },

      "gutter": {
        "sm": { "$value": "{primitive.spacing.3}" },
        "md": { "$value": "{primitive.spacing.4}" },
        "lg": { "$value": "{primitive.spacing.6}" },
        "xl": { "$value": "{primitive.spacing.8}" }
      }
    }
  }
}
```

### 2.4 Component Spacing Tokens

```json
{
  "component": {
    "button": {
      "$type": "dimension",
      "padding-x-sm": { "$value": "{primitive.spacing.3}" },
      "padding-y-sm": { "$value": "{primitive.spacing.1.5}" },
      "padding-x-md": { "$value": "{primitive.spacing.4}" },
      "padding-y-md": { "$value": "{primitive.spacing.2}" },
      "padding-x-lg": { "$value": "{primitive.spacing.6}" },
      "padding-y-lg": { "$value": "{primitive.spacing.3}" },
      "gap":          { "$value": "{primitive.spacing.2}" }
    },
    "input": {
      "$type": "dimension",
      "padding-x": { "$value": "{primitive.spacing.3}" },
      "padding-y": { "$value": "{primitive.spacing.2}" }
    },
    "card": {
      "$type": "dimension",
      "padding":    { "$value": "{primitive.spacing.6}" },
      "padding-sm": { "$value": "{primitive.spacing.4}" },
      "gap":        { "$value": "{primitive.spacing.4}" }
    },
    "dialog": {
      "$type": "dimension",
      "padding":    { "$value": "{primitive.spacing.6}" },
      "header-gap": { "$value": "{primitive.spacing.4}" },
      "footer-gap": { "$value": "{primitive.spacing.3}" }
    }
  }
}
```

### 2.5 CSS Output

```css
@layer tokens {
  :root {
    /* -- Primitive Spacing -- */
    --prim-spacing-0:    0rem;
    --prim-spacing-0-5:  0.125rem;
    --prim-spacing-1:    0.25rem;
    --prim-spacing-1-5:  0.375rem;
    --prim-spacing-2:    0.5rem;
    --prim-spacing-3:    0.75rem;
    --prim-spacing-4:    1rem;
    --prim-spacing-5:    1.25rem;
    --prim-spacing-6:    1.5rem;
    --prim-spacing-8:    2rem;
    --prim-spacing-10:   2.5rem;
    --prim-spacing-12:   3rem;
    --prim-spacing-16:   4rem;
    --prim-spacing-20:   5rem;
    --prim-spacing-24:   6rem;

    /* -- Semantic Spacing: Inset (padding) -- */
    --sys-spacing-inset-xs: var(--prim-spacing-1);
    --sys-spacing-inset-sm: var(--prim-spacing-2);
    --sys-spacing-inset-md: var(--prim-spacing-4);
    --sys-spacing-inset-lg: var(--prim-spacing-6);
    --sys-spacing-inset-xl: var(--prim-spacing-8);

    /* -- Semantic Spacing: Stack (vertical gaps) -- */
    --sys-spacing-stack-xs: var(--prim-spacing-1);
    --sys-spacing-stack-sm: var(--prim-spacing-2);
    --sys-spacing-stack-md: var(--prim-spacing-4);
    --sys-spacing-stack-lg: var(--prim-spacing-8);
    --sys-spacing-stack-xl: var(--prim-spacing-12);

    /* -- Semantic Spacing: Inline (horizontal gaps) -- */
    --sys-spacing-inline-xs: var(--prim-spacing-0-5);
    --sys-spacing-inline-sm: var(--prim-spacing-1);
    --sys-spacing-inline-md: var(--prim-spacing-2);
    --sys-spacing-inline-lg: var(--prim-spacing-4);
    --sys-spacing-inline-xl: var(--prim-spacing-6);

    /* -- Semantic Spacing: Gutter (grid/layout gaps) -- */
    --sys-spacing-gutter-sm: var(--prim-spacing-3);
    --sys-spacing-gutter-md: var(--prim-spacing-4);
    --sys-spacing-gutter-lg: var(--prim-spacing-6);
    --sys-spacing-gutter-xl: var(--prim-spacing-8);

    /* -- Component Spacing: Button -- */
    --sys-button-padding-x-sm: var(--prim-spacing-3);
    --sys-button-padding-y-sm: var(--prim-spacing-1-5);
    --sys-button-padding-x-md: var(--prim-spacing-4);
    --sys-button-padding-y-md: var(--prim-spacing-2);
    --sys-button-padding-x-lg: var(--prim-spacing-6);
    --sys-button-padding-y-lg: var(--prim-spacing-3);
    --sys-button-gap:          var(--prim-spacing-2);

    /* -- Component Spacing: Input -- */
    --sys-input-padding-x: var(--prim-spacing-3);
    --sys-input-padding-y: var(--prim-spacing-2);

    /* -- Component Spacing: Card -- */
    --sys-card-padding:    var(--prim-spacing-6);
    --sys-card-padding-sm: var(--prim-spacing-4);
    --sys-card-gap:        var(--prim-spacing-4);

    /* -- Component Spacing: Dialog -- */
    --sys-dialog-padding:    var(--prim-spacing-6);
    --sys-dialog-header-gap: var(--prim-spacing-4);
    --sys-dialog-footer-gap: var(--prim-spacing-3);
  }
}
```

### 2.6 @property Registrations

```css
@property --sys-spacing-inset-xs { syntax: '<length>'; inherits: true; initial-value: 0.25rem; }
@property --sys-spacing-inset-sm { syntax: '<length>'; inherits: true; initial-value: 0.5rem; }
@property --sys-spacing-inset-md { syntax: '<length>'; inherits: true; initial-value: 1rem; }
@property --sys-spacing-inset-lg { syntax: '<length>'; inherits: true; initial-value: 1.5rem; }
@property --sys-spacing-inset-xl { syntax: '<length>'; inherits: true; initial-value: 2rem; }
```

### 2.7 Usage Examples

```css
/* Card with inset padding and stacked content */
:host {
  .card {
    padding: var(--sys-card-padding);

    & > * + * {
      margin-block-start: var(--sys-spacing-stack-md);
    }
  }
}

/* Button with icon + label */
:host {
  button {
    display: inline-flex;
    align-items: center;
    gap: var(--sys-button-gap);
    padding: var(--sys-button-padding-y-md) var(--sys-button-padding-x-md);
  }
}

/* Grid layout with gutters */
.page-grid {
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: var(--sys-spacing-gutter-md);
}
```

---

## 3. Elevation / Shadow System

### 3.1 Design Rationale

Shadows communicate hierarchy and interactivity. Systema uses multi-layered box shadows to simulate realistic light behavior. Each elevation level uses two shadow layers: a larger diffuse shadow for ambient light and a smaller, sharper shadow for the key light (direct overhead illumination). Shadow colors use OKLCH with low chroma and alpha transparency, avoiding the flat, artificial look of pure black shadows.

In dark mode, shadows are darker and more pronounced because the contrast between a dark surface and its shadow is naturally lower than between a light surface and its shadow.

### 3.2 Primitive Shadow Tokens

```json
{
  "primitive": {
    "shadow": {
      "$type": "shadow",

      "0": {
        "$value": {
          "color": { "colorSpace": "oklch", "components": [0, 0, 0], "alpha": 0 },
          "offsetX": { "value": 0, "unit": "px" },
          "offsetY": { "value": 0, "unit": "px" },
          "blur": { "value": 0, "unit": "px" },
          "spread": { "value": 0, "unit": "px" }
        }
      },

      "1": {
        "$value": [
          {
            "color": { "colorSpace": "oklch", "components": [0, 0, 0], "alpha": 0.05 },
            "offsetX": { "value": 0, "unit": "px" },
            "offsetY": { "value": 1, "unit": "px" },
            "blur": { "value": 3, "unit": "px" },
            "spread": { "value": 0, "unit": "px" }
          },
          {
            "color": { "colorSpace": "oklch", "components": [0, 0, 0], "alpha": 0.1 },
            "offsetX": { "value": 0, "unit": "px" },
            "offsetY": { "value": 1, "unit": "px" },
            "blur": { "value": 2, "unit": "px" },
            "spread": { "value": -1, "unit": "px" }
          }
        ]
      },

      "2": {
        "$value": [
          {
            "color": { "colorSpace": "oklch", "components": [0, 0, 0], "alpha": 0.06 },
            "offsetX": { "value": 0, "unit": "px" },
            "offsetY": { "value": 4, "unit": "px" },
            "blur": { "value": 8, "unit": "px" },
            "spread": { "value": -1, "unit": "px" }
          },
          {
            "color": { "colorSpace": "oklch", "components": [0, 0, 0], "alpha": 0.1 },
            "offsetX": { "value": 0, "unit": "px" },
            "offsetY": { "value": 2, "unit": "px" },
            "blur": { "value": 4, "unit": "px" },
            "spread": { "value": -2, "unit": "px" }
          }
        ]
      },

      "3": {
        "$value": [
          {
            "color": { "colorSpace": "oklch", "components": [0, 0, 0], "alpha": 0.07 },
            "offsetX": { "value": 0, "unit": "px" },
            "offsetY": { "value": 10, "unit": "px" },
            "blur": { "value": 20, "unit": "px" },
            "spread": { "value": -3, "unit": "px" }
          },
          {
            "color": { "colorSpace": "oklch", "components": [0, 0, 0], "alpha": 0.1 },
            "offsetX": { "value": 0, "unit": "px" },
            "offsetY": { "value": 4, "unit": "px" },
            "blur": { "value": 8, "unit": "px" },
            "spread": { "value": -3, "unit": "px" }
          }
        ]
      },

      "4": {
        "$value": [
          {
            "color": { "colorSpace": "oklch", "components": [0, 0, 0], "alpha": 0.08 },
            "offsetX": { "value": 0, "unit": "px" },
            "offsetY": { "value": 20, "unit": "px" },
            "blur": { "value": 40, "unit": "px" },
            "spread": { "value": -4, "unit": "px" }
          },
          {
            "color": { "colorSpace": "oklch", "components": [0, 0, 0], "alpha": 0.1 },
            "offsetX": { "value": 0, "unit": "px" },
            "offsetY": { "value": 8, "unit": "px" },
            "blur": { "value": 16, "unit": "px" },
            "spread": { "value": -6, "unit": "px" }
          }
        ]
      },

      "5": {
        "$value": [
          {
            "color": { "colorSpace": "oklch", "components": [0, 0, 0], "alpha": 0.09 },
            "offsetX": { "value": 0, "unit": "px" },
            "offsetY": { "value": 32, "unit": "px" },
            "blur": { "value": 64, "unit": "px" },
            "spread": { "value": -8, "unit": "px" }
          },
          {
            "color": { "colorSpace": "oklch", "components": [0, 0, 0], "alpha": 0.1 },
            "offsetX": { "value": 0, "unit": "px" },
            "offsetY": { "value": 12, "unit": "px" },
            "blur": { "value": 24, "unit": "px" },
            "spread": { "value": -8, "unit": "px" }
          }
        ]
      },

      "inset-sm": {
        "$value": {
          "color": { "colorSpace": "oklch", "components": [0, 0, 0], "alpha": 0.06 },
          "offsetX": { "value": 0, "unit": "px" },
          "offsetY": { "value": 2, "unit": "px" },
          "blur": { "value": 4, "unit": "px" },
          "spread": { "value": 0, "unit": "px" },
          "inset": true
        }
      },

      "inset-md": {
        "$value": {
          "color": { "colorSpace": "oklch", "components": [0, 0, 0], "alpha": 0.08 },
          "offsetX": { "value": 0, "unit": "px" },
          "offsetY": { "value": 4, "unit": "px" },
          "blur": { "value": 8, "unit": "px" },
          "spread": { "value": 0, "unit": "px" },
          "inset": true
        }
      }
    }
  }
}
```

### 3.3 Semantic Shadow Tokens

```json
{
  "semantic": {
    "shadow": {
      "$type": "shadow",
      "none":     { "$value": "{primitive.shadow.0}" },
      "sm":       { "$value": "{primitive.shadow.1}" },
      "md":       { "$value": "{primitive.shadow.2}" },
      "lg":       { "$value": "{primitive.shadow.3}" },
      "xl":       { "$value": "{primitive.shadow.4}" },
      "2xl":      { "$value": "{primitive.shadow.5}" },
      "inset-sm": { "$value": "{primitive.shadow.inset-sm}" },
      "inset-md": { "$value": "{primitive.shadow.inset-md}" }
    }
  }
}
```

### 3.4 CSS Output

```css
@layer tokens {
  :root {
    /* -- Elevation Shadows -- */
    --sys-shadow-none: none;
    --sys-shadow-sm:
      0 1px 3px 0 oklch(0 0 0 / 0.05),
      0 1px 2px -1px oklch(0 0 0 / 0.1);
    --sys-shadow-md:
      0 4px 8px -1px oklch(0 0 0 / 0.06),
      0 2px 4px -2px oklch(0 0 0 / 0.1);
    --sys-shadow-lg:
      0 10px 20px -3px oklch(0 0 0 / 0.07),
      0 4px 8px -3px oklch(0 0 0 / 0.1);
    --sys-shadow-xl:
      0 20px 40px -4px oklch(0 0 0 / 0.08),
      0 8px 16px -6px oklch(0 0 0 / 0.1);
    --sys-shadow-2xl:
      0 32px 64px -8px oklch(0 0 0 / 0.09),
      0 12px 24px -8px oklch(0 0 0 / 0.1);

    /* -- Inset Shadows -- */
    --sys-shadow-inset-sm: inset 0 2px 4px 0 oklch(0 0 0 / 0.06);
    --sys-shadow-inset-md: inset 0 4px 8px 0 oklch(0 0 0 / 0.08);
  }
}
```

### 3.5 Dark Mode Shadow Adjustments

In dark mode, shadows need higher opacity to remain visible against dark surfaces. The ambient light alpha is increased by approximately 3x, and the key light alpha by approximately 2x.

```css
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    --sys-shadow-sm:
      0 1px 3px 0 oklch(0 0 0 / 0.2),
      0 1px 2px -1px oklch(0 0 0 / 0.3);
    --sys-shadow-md:
      0 4px 8px -1px oklch(0 0 0 / 0.25),
      0 2px 4px -2px oklch(0 0 0 / 0.3);
    --sys-shadow-lg:
      0 10px 20px -3px oklch(0 0 0 / 0.3),
      0 4px 8px -3px oklch(0 0 0 / 0.35);
    --sys-shadow-xl:
      0 20px 40px -4px oklch(0 0 0 / 0.35),
      0 8px 16px -6px oklch(0 0 0 / 0.4);
    --sys-shadow-2xl:
      0 32px 64px -8px oklch(0 0 0 / 0.4),
      0 12px 24px -8px oklch(0 0 0 / 0.45);
    --sys-shadow-inset-sm: inset 0 2px 4px 0 oklch(0 0 0 / 0.2);
    --sys-shadow-inset-md: inset 0 4px 8px 0 oklch(0 0 0 / 0.3);
  }
}

[data-theme="dark"] {
  --sys-shadow-sm:
    0 1px 3px 0 oklch(0 0 0 / 0.2),
    0 1px 2px -1px oklch(0 0 0 / 0.3);
  --sys-shadow-md:
    0 4px 8px -1px oklch(0 0 0 / 0.25),
    0 2px 4px -2px oklch(0 0 0 / 0.3);
  --sys-shadow-lg:
    0 10px 20px -3px oklch(0 0 0 / 0.3),
    0 4px 8px -3px oklch(0 0 0 / 0.35);
  --sys-shadow-xl:
    0 20px 40px -4px oklch(0 0 0 / 0.35),
    0 8px 16px -6px oklch(0 0 0 / 0.4);
  --sys-shadow-2xl:
    0 32px 64px -8px oklch(0 0 0 / 0.4),
    0 12px 24px -8px oklch(0 0 0 / 0.45);
  --sys-shadow-inset-sm: inset 0 2px 4px 0 oklch(0 0 0 / 0.2);
  --sys-shadow-inset-md: inset 0 4px 8px 0 oklch(0 0 0 / 0.3);
}
```

### 3.6 Usage Examples

```css
/* Card with default elevation */
:host {
  .card {
    box-shadow: var(--sys-shadow-sm);
    transition: box-shadow var(--sys-duration-normal) var(--sys-ease-default);

    &:hover {
      box-shadow: var(--sys-shadow-md);
    }
  }
}

/* Floating action button */
:host {
  .fab {
    box-shadow: var(--sys-shadow-lg);

    &:active {
      box-shadow: var(--sys-shadow-sm);
    }
  }
}

/* Modal dialog */
:host {
  dialog {
    box-shadow: var(--sys-shadow-2xl);
  }
}

/* Pressed input field */
:host {
  input {
    box-shadow: var(--sys-shadow-inset-sm);
  }
}
```

---

## 4. Z-Index System

### 4.1 Design Rationale

Z-index values use wide gaps between layers to allow insertion of intermediate values without restructuring the entire system. The base layer starts at 0 and each named layer jumps by 100, giving 99 possible intermediate values per layer. Components that create new stacking contexts (via `position`, `transform`, `opacity < 1`, `contain`, `will-change`) isolate their internal z-indexes from the global layer system.

### 4.2 Tokens

```json
{
  "primitive": {
    "zIndex": {
      "$type": "number",
      "base":     { "$value": 0 },
      "dropdown": { "$value": 100 },
      "sticky":   { "$value": 200 },
      "overlay":  { "$value": 300 },
      "modal":    { "$value": 400 },
      "toast":    { "$value": 500 },
      "tooltip":  { "$value": 600 }
    }
  },

  "semantic": {
    "zIndex": {
      "$type": "number",
      "base":     { "$value": "{primitive.zIndex.base}" },
      "dropdown": { "$value": "{primitive.zIndex.dropdown}" },
      "sticky":   { "$value": "{primitive.zIndex.sticky}" },
      "overlay":  { "$value": "{primitive.zIndex.overlay}" },
      "modal":    { "$value": "{primitive.zIndex.modal}" },
      "toast":    { "$value": "{primitive.zIndex.toast}" },
      "tooltip":  { "$value": "{primitive.zIndex.tooltip}" }
    }
  }
}
```

### 4.3 Stacking Context Strategy

Components that contain positioned overlays (dropdowns, tooltips, popovers) should create an isolated stacking context using `isolation: isolate` on the host element. This prevents z-index collisions between components.

With the Popover API and top-layer promotion (used by `<dialog>` and `[popover]`), many overlay patterns no longer require z-index at all. The browser's top layer sits above all z-index stacking contexts.

**Guideline**: Prefer top-layer APIs (`popover`, `dialog`) for overlays. Fall back to z-index tokens only when top-layer is not suitable (e.g., sticky headers, dropdown menus inside scroll containers).

### 4.4 CSS Output

```css
@layer tokens {
  :root {
    --sys-z-index-base:     0;
    --sys-z-index-dropdown: 100;
    --sys-z-index-sticky:   200;
    --sys-z-index-overlay:  300;
    --sys-z-index-modal:    400;
    --sys-z-index-toast:    500;
    --sys-z-index-tooltip:  600;
  }
}
```

### 4.5 Usage Examples

```css
/* Sticky header */
:host {
  header {
    position: sticky;
    top: 0;
    z-index: var(--sys-z-index-sticky);
  }
}

/* Dropdown menu (when not using popover) */
:host {
  .dropdown {
    position: absolute;
    z-index: var(--sys-z-index-dropdown);
  }
}

/* Overlay backdrop */
:host {
  .backdrop {
    position: fixed;
    inset: 0;
    z-index: var(--sys-z-index-overlay);
  }
}

/* Toast notification */
:host {
  .toast-container {
    position: fixed;
    z-index: var(--sys-z-index-toast);
    inset-inline-end: var(--sys-spacing-inset-md);
    inset-block-end: var(--sys-spacing-inset-md);
  }
}
```

---

## 5. Motion / Animation System

### 5.1 Design Rationale

Motion communicates state changes, directs attention, and provides spatial context. Systema's motion system follows three principles:

1. **Purposeful.** Every animation serves a function: indicating state change (hover, active, disabled), providing feedback (success, error), or establishing spatial relationships (slide-in, collapse).

2. **Brief.** UI transitions are fast. The longest standard transition is 500ms. Anything longer feels sluggish. The default transition (200ms) is fast enough to feel responsive but slow enough to be perceived.

3. **Respectful.** Users who set `prefers-reduced-motion: reduce` get instant state changes (0ms duration) with no spatial animation. Only opacity transitions are preserved for reduced-motion users, as they do not cause vestibular discomfort.

### 5.2 Duration Tokens

```json
{
  "primitive": {
    "duration": {
      "$type": "duration",
      "instant": { "$value": { "value": 0,   "unit": "ms" } },
      "fast":    { "$value": { "value": 100, "unit": "ms" } },
      "normal":  { "$value": { "value": 200, "unit": "ms" } },
      "slow":    { "$value": { "value": 300, "unit": "ms" } },
      "slower":  { "$value": { "value": 500, "unit": "ms" } }
    }
  },

  "semantic": {
    "duration": {
      "$type": "duration",
      "instant": { "$value": "{primitive.duration.instant}" },
      "fast":    { "$value": "{primitive.duration.fast}" },
      "normal":  { "$value": "{primitive.duration.normal}" },
      "slow":    { "$value": "{primitive.duration.slow}" },
      "slower":  { "$value": "{primitive.duration.slower}" }
    }
  }
}
```

### 5.3 Easing Tokens

```json
{
  "primitive": {
    "ease": {
      "$type": "cubicBezier",
      "default":  { "$value": [0.2, 0, 0, 1] },
      "in":       { "$value": [0.4, 0, 1, 1] },
      "out":      { "$value": [0, 0, 0.2, 1] },
      "in-out":   { "$value": [0.4, 0, 0.2, 1] },
      "spring":   { "$value": [0.175, 0.885, 0.32, 1.275] },
      "bounce":   { "$value": [0.34, 1.56, 0.64, 1] },
      "linear":   { "$value": [0, 0, 1, 1] }
    }
  },

  "semantic": {
    "ease": {
      "$type": "cubicBezier",
      "default":  { "$value": "{primitive.ease.default}" },
      "in":       { "$value": "{primitive.ease.in}" },
      "out":      { "$value": "{primitive.ease.out}" },
      "in-out":   { "$value": "{primitive.ease.in-out}" },
      "spring":   { "$value": "{primitive.ease.spring}" },
      "bounce":   { "$value": "{primitive.ease.bounce}" },
      "linear":   { "$value": "{primitive.ease.linear}" }
    }
  }
}
```

**Easing rationale:**
- `default` (0.2, 0, 0, 1): Standard Material-style deceleration curve. Elements appear to arrive at their destination naturally. Used for most UI transitions.
- `in` (0.4, 0, 1, 1): Slow start, fast end. Used for elements exiting the viewport.
- `out` (0, 0, 0.2, 1): Fast start, slow end. Used for elements entering the viewport.
- `in-out` (0.4, 0, 0.2, 1): Symmetric curve for elements that move within the viewport.
- `spring` (0.175, 0.885, 0.32, 1.275): Overshoots slightly, then settles. Used for playful micro-interactions (toggle switches, checkboxes).
- `bounce` (0.34, 1.56, 0.64, 1): More pronounced overshoot. Used sparingly for attention-grabbing elements (notifications arriving).
- `linear` (0, 0, 1, 1): Constant speed. Used for continuous animations (progress bars, spinners).

### 5.4 Named Animation Tokens

These are not DTCG tokens (keyframe animations cannot be expressed as token values). They are CSS `@keyframes` defined in the motion stylesheet and referenced by name:

```css
@layer base {
  /* -- Fade -- */
  @keyframes sys-fade-in {
    from { opacity: 0; }
    to   { opacity: 1; }
  }

  @keyframes sys-fade-out {
    from { opacity: 1; }
    to   { opacity: 0; }
  }

  /* -- Scale -- */
  @keyframes sys-scale-in {
    from { opacity: 0; transform: scale(0.95); }
    to   { opacity: 1; transform: scale(1); }
  }

  @keyframes sys-scale-out {
    from { opacity: 1; transform: scale(1); }
    to   { opacity: 0; transform: scale(0.95); }
  }

  /* -- Slide -- */
  @keyframes sys-slide-in-up {
    from { opacity: 0; transform: translateY(8px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  @keyframes sys-slide-in-down {
    from { opacity: 0; transform: translateY(-8px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  @keyframes sys-slide-in-left {
    from { opacity: 0; transform: translateX(16px); }
    to   { opacity: 1; transform: translateX(0); }
  }

  @keyframes sys-slide-in-right {
    from { opacity: 0; transform: translateX(-16px); }
    to   { opacity: 1; transform: translateX(0); }
  }

  @keyframes sys-slide-out-up {
    from { opacity: 1; transform: translateY(0); }
    to   { opacity: 0; transform: translateY(-8px); }
  }

  @keyframes sys-slide-out-down {
    from { opacity: 1; transform: translateY(0); }
    to   { opacity: 0; transform: translateY(8px); }
  }

  @keyframes sys-slide-out-left {
    from { opacity: 1; transform: translateX(0); }
    to   { opacity: 0; transform: translateX(-16px); }
  }

  @keyframes sys-slide-out-right {
    from { opacity: 1; transform: translateX(0); }
    to   { opacity: 0; transform: translateX(16px); }
  }

  /* -- Collapse / Expand (height animation) -- */
  @keyframes sys-collapse {
    from { height: var(--sys-animation-height, auto); opacity: 1; }
    to   { height: 0; opacity: 0; overflow: hidden; }
  }

  @keyframes sys-expand {
    from { height: 0; opacity: 0; overflow: hidden; }
    to   { height: var(--sys-animation-height, auto); opacity: 1; }
  }

  /* -- Spin (loading indicator) -- */
  @keyframes sys-spin {
    to { transform: rotate(360deg); }
  }
}
```

### 5.5 Reduced Motion Strategy

```css
@media (prefers-reduced-motion: reduce) {
  :root {
    --sys-duration-instant: 0ms;
    --sys-duration-fast:    0ms;
    --sys-duration-normal:  0ms;
    --sys-duration-slow:    0ms;
    --sys-duration-slower:  0ms;
  }

  /* Override all keyframe animations to instant opacity-only transitions */
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

Setting durations to 0ms through token override handles all transition-based animations. The universal selector override handles keyframe-based animations that do not use token durations. The `0.01ms` (rather than `0ms`) ensures that `animationend` and `transitionend` events still fire, preventing broken JavaScript that waits for these events.

### 5.6 CSS Output

```css
@layer tokens {
  :root {
    /* -- Durations -- */
    --sys-duration-instant: 0ms;
    --sys-duration-fast:    100ms;
    --sys-duration-normal:  200ms;
    --sys-duration-slow:    300ms;
    --sys-duration-slower:  500ms;

    /* -- Easings -- */
    --sys-ease-default: cubic-bezier(0.2, 0, 0, 1);
    --sys-ease-in:      cubic-bezier(0.4, 0, 1, 1);
    --sys-ease-out:     cubic-bezier(0, 0, 0.2, 1);
    --sys-ease-in-out:  cubic-bezier(0.4, 0, 0.2, 1);
    --sys-ease-spring:  cubic-bezier(0.175, 0.885, 0.32, 1.275);
    --sys-ease-bounce:  cubic-bezier(0.34, 1.56, 0.64, 1);
    --sys-ease-linear:  cubic-bezier(0, 0, 1, 1);
  }
}
```

### 5.7 @property Registrations

```css
@property --sys-duration-instant { syntax: '<time>'; inherits: true; initial-value: 0ms; }
@property --sys-duration-fast    { syntax: '<time>'; inherits: true; initial-value: 100ms; }
@property --sys-duration-normal  { syntax: '<time>'; inherits: true; initial-value: 200ms; }
@property --sys-duration-slow    { syntax: '<time>'; inherits: true; initial-value: 300ms; }
@property --sys-duration-slower  { syntax: '<time>'; inherits: true; initial-value: 500ms; }
```

### 5.8 Usage Examples

```css
/* Standard interactive transition */
:host {
  button {
    transition:
      background var(--sys-duration-normal) var(--sys-ease-default),
      box-shadow var(--sys-duration-normal) var(--sys-ease-default),
      transform var(--sys-duration-fast) var(--sys-ease-default);

    &:active {
      transform: scale(0.98);
    }
  }
}

/* Popover entry/exit using @starting-style */
:host {
  [popover] {
    opacity: 0;
    transform: translateY(8px);
    transition:
      opacity var(--sys-duration-normal) var(--sys-ease-out),
      transform var(--sys-duration-normal) var(--sys-ease-out),
      overlay var(--sys-duration-normal) allow-discrete,
      display var(--sys-duration-normal) allow-discrete;

    &:popover-open {
      opacity: 1;
      transform: translateY(0);

      @starting-style {
        opacity: 0;
        transform: translateY(8px);
      }
    }
  }
}

/* Toggle switch with spring easing */
:host {
  .thumb {
    transition: transform var(--sys-duration-normal) var(--sys-ease-spring);
  }
}

/* Loading spinner (continuous) */
:host {
  .spinner {
    animation: sys-spin var(--sys-duration-slower) var(--sys-ease-linear) infinite;
  }
}
```

---

## 6. Border Radius System

### 6.1 Design Rationale

Border radius controls the visual personality of a design system -- from sharp and geometric to soft and rounded. Systema defaults to moderately rounded corners (`md` = 0.5rem / 8px) as a balanced starting point. Brands override these tokens to shift the entire system's character without touching component CSS.

The `full` value (9999px) produces a pill shape on elements shorter than 19998px (effectively all UI elements). This is preferred over `50%` because `50%` produces an ellipse on non-square elements, while `9999px` always produces a capsule/circle.

### 6.2 Primitive Radius Tokens

```json
{
  "primitive": {
    "radius": {
      "$type": "dimension",
      "none": { "$value": { "value": 0,     "unit": "px" } },
      "sm":   { "$value": { "value": 0.25,  "unit": "rem" } },
      "md":   { "$value": { "value": 0.5,   "unit": "rem" } },
      "lg":   { "$value": { "value": 0.75,  "unit": "rem" } },
      "xl":   { "$value": { "value": 1,     "unit": "rem" } },
      "2xl":  { "$value": { "value": 1.5,   "unit": "rem" } },
      "full": { "$value": { "value": 9999,  "unit": "px" } }
    }
  }
}
```

### 6.3 Semantic Radius Tokens

```json
{
  "semantic": {
    "radius": {
      "$type": "dimension",
      "none":    { "$value": "{primitive.radius.none}" },
      "default": { "$value": "{primitive.radius.md}" },
      "sm":      { "$value": "{primitive.radius.sm}" },
      "lg":      { "$value": "{primitive.radius.lg}" },
      "xl":      { "$value": "{primitive.radius.xl}" },
      "full":    { "$value": "{primitive.radius.full}" }
    }
  }
}
```

### 6.4 Component Radius Tokens

```json
{
  "component": {
    "button": {
      "radius": { "$type": "dimension", "$value": "{semantic.radius.default}" }
    },
    "input": {
      "radius": { "$type": "dimension", "$value": "{semantic.radius.default}" }
    },
    "card": {
      "radius": { "$type": "dimension", "$value": "{semantic.radius.lg}" }
    },
    "badge": {
      "radius": { "$type": "dimension", "$value": "{semantic.radius.full}" }
    },
    "avatar": {
      "radius": { "$type": "dimension", "$value": "{semantic.radius.full}" }
    },
    "dialog": {
      "radius": { "$type": "dimension", "$value": "{semantic.radius.xl}" }
    },
    "tooltip": {
      "radius": { "$type": "dimension", "$value": "{semantic.radius.sm}" }
    },
    "tag": {
      "radius": { "$type": "dimension", "$value": "{semantic.radius.sm}" }
    }
  }
}
```

### 6.5 CSS Output

```css
@layer tokens {
  :root {
    /* -- Primitive Radii -- */
    --prim-radius-none: 0px;
    --prim-radius-sm:   0.25rem;
    --prim-radius-md:   0.5rem;
    --prim-radius-lg:   0.75rem;
    --prim-radius-xl:   1rem;
    --prim-radius-2xl:  1.5rem;
    --prim-radius-full: 9999px;

    /* -- Semantic Radii -- */
    --sys-radius-none:    var(--prim-radius-none);
    --sys-radius-default: var(--prim-radius-md);
    --sys-radius-sm:      var(--prim-radius-sm);
    --sys-radius-lg:      var(--prim-radius-lg);
    --sys-radius-xl:      var(--prim-radius-xl);
    --sys-radius-full:    var(--prim-radius-full);

    /* -- Component Radii -- */
    --sys-button-radius:  var(--sys-radius-default);
    --sys-input-radius:   var(--sys-radius-default);
    --sys-card-radius:    var(--sys-radius-lg);
    --sys-badge-radius:   var(--sys-radius-full);
    --sys-avatar-radius:  var(--sys-radius-full);
    --sys-dialog-radius:  var(--sys-radius-xl);
    --sys-tooltip-radius: var(--sys-radius-sm);
    --sys-tag-radius:     var(--sys-radius-sm);
  }
}
```

### 6.6 @property Registrations

```css
@property --sys-radius-none    { syntax: '<length>'; inherits: true; initial-value: 0px; }
@property --sys-radius-default { syntax: '<length>'; inherits: true; initial-value: 0.5rem; }
@property --sys-radius-sm      { syntax: '<length>'; inherits: true; initial-value: 0.25rem; }
@property --sys-radius-lg      { syntax: '<length>'; inherits: true; initial-value: 0.75rem; }
@property --sys-radius-xl      { syntax: '<length>'; inherits: true; initial-value: 1rem; }
@property --sys-radius-full    { syntax: '<length>'; inherits: true; initial-value: 9999px; }
```

### 6.7 Usage Examples

```css
/* Button */
:host {
  button {
    border-radius: var(--sys-button-radius);
  }
}

/* Card */
:host {
  .card {
    border-radius: var(--sys-card-radius);
    overflow: hidden; /* clip child content to radius */
  }
}

/* Avatar */
:host {
  .avatar {
    border-radius: var(--sys-avatar-radius);
    aspect-ratio: 1;
  }
}

/* Brand override: make everything pill-shaped */
[data-brand="playful"] {
  --sys-radius-default: var(--prim-radius-full);
  --sys-radius-lg: var(--prim-radius-full);
}

/* Brand override: make everything sharp */
[data-brand="corporate"] {
  --sys-radius-default: var(--prim-radius-none);
  --sys-radius-lg: var(--prim-radius-sm);
}
```

---

## 7. Opacity System

### 7.1 Design Rationale

Opacity tokens provide a controlled vocabulary for transparency. Rather than scattering magic numbers (`0.38`, `0.12`, `0.54`) across component CSS, semantic opacity tokens name the intent. This makes dark mode adjustments, brand customization, and accessibility audits straightforward.

The numeric scale (0-100) maps directly to percentage transparency. The semantic tokens map these to specific UI patterns.

### 7.2 Primitive Opacity Tokens

```json
{
  "primitive": {
    "opacity": {
      "$type": "number",
      "0":   { "$value": 0 },
      "5":   { "$value": 0.05 },
      "10":  { "$value": 0.1 },
      "20":  { "$value": 0.2 },
      "30":  { "$value": 0.3 },
      "40":  { "$value": 0.4 },
      "50":  { "$value": 0.5 },
      "60":  { "$value": 0.6 },
      "70":  { "$value": 0.7 },
      "80":  { "$value": 0.8 },
      "90":  { "$value": 0.9 },
      "95":  { "$value": 0.95 },
      "100": { "$value": 1 }
    }
  }
}
```

### 7.3 Semantic Opacity Tokens

```json
{
  "semantic": {
    "opacity": {
      "$type": "number",
      "disabled":      { "$value": "{primitive.opacity.40}" },
      "hover-overlay": { "$value": "{primitive.opacity.5}" },
      "press-overlay": { "$value": "{primitive.opacity.10}" },
      "backdrop":      { "$value": "{primitive.opacity.50}" },
      "placeholder":   { "$value": "{primitive.opacity.50}" },
      "drag-ghost":    { "$value": "{primitive.opacity.70}" },
      "loading":       { "$value": "{primitive.opacity.60}" }
    }
  }
}
```

**Semantic rationale:**
- `disabled` (0.4): Makes disabled elements visually distinct while remaining legible. The WCAG 1.4.3 contrast requirement does not apply to disabled controls, so this reduced opacity is acceptable.
- `hover-overlay` (0.05): A barely perceptible tint overlay on hover. Applied via `color-mix()` or a pseudo-element background.
- `press-overlay` (0.10): Slightly more prominent than hover. Provides clear active-state feedback.
- `backdrop` (0.5): Modal/dialog backdrop opacity. Dark enough to de-emphasize content behind the modal while keeping it partially visible for spatial context.
- `placeholder` (0.5): Input placeholder text opacity. Provides sufficient contrast against the input background while clearly differentiating from user-entered text.
- `drag-ghost` (0.7): Opacity for drag-and-drop ghost elements. Transparent enough to indicate movement, opaque enough to read.
- `loading` (0.6): Content areas in a loading state are dimmed to this opacity while a skeleton/spinner is shown.

### 7.4 CSS Output

```css
@layer tokens {
  :root {
    /* -- Primitive Opacity -- */
    --prim-opacity-0:   0;
    --prim-opacity-5:   0.05;
    --prim-opacity-10:  0.1;
    --prim-opacity-20:  0.2;
    --prim-opacity-30:  0.3;
    --prim-opacity-40:  0.4;
    --prim-opacity-50:  0.5;
    --prim-opacity-60:  0.6;
    --prim-opacity-70:  0.7;
    --prim-opacity-80:  0.8;
    --prim-opacity-90:  0.9;
    --prim-opacity-95:  0.95;
    --prim-opacity-100: 1;

    /* -- Semantic Opacity -- */
    --sys-opacity-disabled:      var(--prim-opacity-40);
    --sys-opacity-hover-overlay: var(--prim-opacity-5);
    --sys-opacity-press-overlay: var(--prim-opacity-10);
    --sys-opacity-backdrop:      var(--prim-opacity-50);
    --sys-opacity-placeholder:   var(--prim-opacity-50);
    --sys-opacity-drag-ghost:    var(--prim-opacity-70);
    --sys-opacity-loading:       var(--prim-opacity-60);
  }
}
```

### 7.5 @property Registrations

```css
@property --sys-opacity-disabled      { syntax: '<number>'; inherits: true; initial-value: 0.4; }
@property --sys-opacity-hover-overlay { syntax: '<number>'; inherits: true; initial-value: 0.05; }
@property --sys-opacity-press-overlay { syntax: '<number>'; inherits: true; initial-value: 0.1; }
@property --sys-opacity-backdrop      { syntax: '<number>'; inherits: true; initial-value: 0.5; }
@property --sys-opacity-placeholder   { syntax: '<number>'; inherits: true; initial-value: 0.5; }
@property --sys-opacity-drag-ghost    { syntax: '<number>'; inherits: true; initial-value: 0.7; }
@property --sys-opacity-loading       { syntax: '<number>'; inherits: true; initial-value: 0.6; }
```

### 7.6 Dark Mode Variations

In dark mode, some opacity values need adjustment because the contrast dynamics differ:

```css
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    --sys-opacity-hover-overlay: 0.08;   /* slightly more visible on dark surfaces */
    --sys-opacity-press-overlay: 0.14;   /* slightly more visible on dark surfaces */
    --sys-opacity-backdrop:      0.7;    /* darker backdrop needed against dark content */
  }
}

[data-theme="dark"] {
  --sys-opacity-hover-overlay: 0.08;
  --sys-opacity-press-overlay: 0.14;
  --sys-opacity-backdrop:      0.7;
}
```

### 7.7 Usage Examples

```css
/* Disabled button */
:host {
  button:disabled {
    opacity: var(--sys-opacity-disabled);
    cursor: not-allowed;
    pointer-events: none;
  }
}

/* Hover state using overlay */
:host {
  button {
    position: relative;

    &::after {
      content: '';
      position: absolute;
      inset: 0;
      border-radius: inherit;
      background: currentColor;
      opacity: 0;
      transition: opacity var(--sys-duration-fast) var(--sys-ease-default);
      pointer-events: none;
    }

    &:hover::after {
      opacity: var(--sys-opacity-hover-overlay);
    }

    &:active::after {
      opacity: var(--sys-opacity-press-overlay);
    }
  }
}

/* Dialog backdrop */
:host {
  dialog::backdrop {
    background: oklch(0 0 0 / var(--sys-opacity-backdrop));
  }
}

/* Placeholder text */
:host {
  input::placeholder {
    opacity: var(--sys-opacity-placeholder);
  }
}
```

---

## 8. Breakpoint System

### 8.1 Design Rationale

Systema is a component-first design system. Components respond to their container size using container queries, not viewport size. Viewport breakpoints are provided for page-level layout decisions (grid columns, sidebar visibility, navigation patterns) where container queries are not applicable.

The breakpoint values align with common device categories:
- `sm` (640px): Large phones in landscape, small tablets.
- `md` (768px): Tablets in portrait.
- `lg` (1024px): Tablets in landscape, small laptops.
- `xl` (1280px): Standard laptops and desktops.
- `2xl` (1536px): Large desktops, external monitors.

Container query breakpoints are defined at the component level, not as global tokens, because appropriate breakpoints depend on the component's content and layout -- not on any global convention.

### 8.2 Breakpoint Tokens

Breakpoints are reference values. The W3C DTCG specification does not define a `breakpoint` type, so these use `dimension`:

```json
{
  "primitive": {
    "breakpoint": {
      "$type": "dimension",
      "xs":  { "$value": { "value": 0,    "unit": "px" } },
      "sm":  { "$value": { "value": 640,  "unit": "px" } },
      "md":  { "$value": { "value": 768,  "unit": "px" } },
      "lg":  { "$value": { "value": 1024, "unit": "px" } },
      "xl":  { "$value": { "value": 1280, "unit": "px" } },
      "2xl": { "$value": { "value": 1536, "unit": "px" } }
    }
  },

  "semantic": {
    "breakpoint": {
      "$type": "dimension",
      "xs":  { "$value": "{primitive.breakpoint.xs}" },
      "sm":  { "$value": "{primitive.breakpoint.sm}" },
      "md":  { "$value": "{primitive.breakpoint.md}" },
      "lg":  { "$value": "{primitive.breakpoint.lg}" },
      "xl":  { "$value": "{primitive.breakpoint.xl}" },
      "2xl": { "$value": "{primitive.breakpoint.2xl}" }
    }
  }
}
```

### 8.3 CSS Output

Breakpoints cannot be used as CSS custom properties inside `@media` queries (media queries do not support `var()`). Instead, the build pipeline generates `@custom-media` rules:

```css
/* Generated breakpoints -- consumed via @custom-media */
@custom-media --bp-sm (min-width: 640px);
@custom-media --bp-md (min-width: 768px);
@custom-media --bp-lg (min-width: 1024px);
@custom-media --bp-xl (min-width: 1280px);
@custom-media --bp-2xl (min-width: 1536px);

/* Max-width variants for mobile-first overrides */
@custom-media --bp-sm-down (max-width: 639.98px);
@custom-media --bp-md-down (max-width: 767.98px);
@custom-media --bp-lg-down (max-width: 1023.98px);
@custom-media --bp-xl-down (max-width: 1279.98px);
@custom-media --bp-2xl-down (max-width: 1535.98px);
```

Custom properties are still generated for use in JavaScript and container queries where `var()` is supported:

```css
@layer tokens {
  :root {
    --sys-breakpoint-xs:  0px;
    --sys-breakpoint-sm:  640px;
    --sys-breakpoint-md:  768px;
    --sys-breakpoint-lg:  1024px;
    --sys-breakpoint-xl:  1280px;
    --sys-breakpoint-2xl: 1536px;
  }
}
```

### 8.4 Container Query Breakpoints

Components define their own container query breakpoints inline. These are not global tokens but follow a naming convention:

```css
/* Card component -- responds to its own container width */
sys-card {
  container-type: inline-size;
}

@container (min-width: 300px) {
  sys-card::part(layout) {
    grid-template-columns: 1fr 2fr;
  }
}

@container (min-width: 500px) {
  sys-card::part(layout) {
    grid-template-columns: 200px 1fr auto;
  }
}
```

### 8.5 Usage Examples

```css
/* Page layout with sidebar */
.page-layout {
  display: grid;
  grid-template-columns: 1fr;

  @media (--bp-lg) {
    grid-template-columns: 280px 1fr;
  }
}

/* Navigation: mobile hamburger to desktop horizontal */
.nav {
  display: none;

  @media (--bp-md) {
    display: flex;
    gap: var(--sys-spacing-inline-lg);
  }
}

/* Responsive grid: 1 to 2 to 3 to 4 columns */
.card-grid {
  display: grid;
  gap: var(--sys-spacing-gutter-md);
  grid-template-columns: 1fr;

  @media (--bp-sm) { grid-template-columns: repeat(2, 1fr); }
  @media (--bp-lg) { grid-template-columns: repeat(3, 1fr); }
  @media (--bp-xl) { grid-template-columns: repeat(4, 1fr); }
}
```

---

## 9. Border / Outline System

### 9.1 Design Rationale

Borders define element boundaries, separate sections, and communicate state (focus, error, selection). Systema's border system separates width, style, and color into independent tokens that compose freely. Focus indicators are particularly critical for keyboard accessibility and receive their own dedicated token set.

### 9.2 Border Width Tokens

```json
{
  "primitive": {
    "borderWidth": {
      "$type": "dimension",
      "none":   { "$value": { "value": 0, "unit": "px" } },
      "thin":   { "$value": { "value": 1, "unit": "px" } },
      "medium": { "$value": { "value": 2, "unit": "px" } },
      "thick":  { "$value": { "value": 3, "unit": "px" } }
    }
  },

  "semantic": {
    "borderWidth": {
      "$type": "dimension",
      "none":    { "$value": "{primitive.borderWidth.none}" },
      "default": { "$value": "{primitive.borderWidth.thin}" },
      "strong":  { "$value": "{primitive.borderWidth.medium}" },
      "heavy":   { "$value": "{primitive.borderWidth.thick}" }
    }
  }
}
```

### 9.3 Border Style Tokens

```json
{
  "primitive": {
    "borderStyle": {
      "$type": "strokeStyle",
      "none":   { "$value": "none" },
      "solid":  { "$value": "solid" },
      "dashed": { "$value": "dashed" },
      "dotted": { "$value": "dotted" }
    }
  }
}
```

### 9.4 Composite Border Tokens

```json
{
  "semantic": {
    "border": {
      "default": {
        "$type": "border",
        "$value": {
          "color": "{semantic.color.border}",
          "width": "{primitive.borderWidth.thin}",
          "style": "solid"
        }
      },
      "strong": {
        "$type": "border",
        "$value": {
          "color": "{semantic.color.border-strong}",
          "width": "{primitive.borderWidth.medium}",
          "style": "solid"
        }
      },
      "danger": {
        "$type": "border",
        "$value": {
          "color": "{semantic.color.danger}",
          "width": "{primitive.borderWidth.medium}",
          "style": "solid"
        }
      },
      "dashed": {
        "$type": "border",
        "$value": {
          "color": "{semantic.color.border}",
          "width": "{primitive.borderWidth.thin}",
          "style": "dashed"
        }
      }
    }
  }
}
```

### 9.5 Focus Ring Tokens

Focus indicators must meet WCAG 2.2 SC 2.4.7 (Focus Visible) and the advisory techniques for SC 2.4.13 (Focus Appearance). The focus ring uses a 2px solid outline with a 2px offset, ensuring it does not overlap element content and is clearly visible on all backgrounds.

```json
{
  "semantic": {
    "focus": {
      "ring": {
        "width": {
          "$type": "dimension",
          "$value": { "value": 2, "unit": "px" }
        },
        "offset": {
          "$type": "dimension",
          "$value": { "value": 2, "unit": "px" }
        },
        "color": {
          "$type": "color",
          "$value": "{semantic.color.outline}"
        }
      }
    }
  }
}
```

### 9.6 CSS Output

```css
@layer tokens {
  :root {
    /* -- Border Widths -- */
    --sys-border-width-none:    0px;
    --sys-border-width-default: 1px;
    --sys-border-width-strong:  2px;
    --sys-border-width-heavy:   3px;

    /* -- Composite Borders -- */
    --sys-border-default: var(--sys-border-width-default) solid var(--sys-color-border);
    --sys-border-strong:  var(--sys-border-width-strong) solid var(--sys-color-border-strong);
    --sys-border-danger:  var(--sys-border-width-strong) solid var(--sys-color-danger);
    --sys-border-dashed:  var(--sys-border-width-default) dashed var(--sys-color-border);

    /* -- Focus Ring -- */
    --sys-focus-ring-width:  2px;
    --sys-focus-ring-offset: 2px;
    --sys-focus-ring-color:  var(--sys-color-outline);
  }
}
```

### 9.7 @property Registrations

```css
@property --sys-border-width-none    { syntax: '<length>'; inherits: true; initial-value: 0px; }
@property --sys-border-width-default { syntax: '<length>'; inherits: true; initial-value: 1px; }
@property --sys-border-width-strong  { syntax: '<length>'; inherits: true; initial-value: 2px; }
@property --sys-border-width-heavy   { syntax: '<length>'; inherits: true; initial-value: 3px; }
@property --sys-focus-ring-width     { syntax: '<length>'; inherits: true; initial-value: 2px; }
@property --sys-focus-ring-offset    { syntax: '<length>'; inherits: true; initial-value: 2px; }
@property --sys-focus-ring-color     { syntax: '<color>';  inherits: true; initial-value: oklch(0.58 0.22 260); }
```

### 9.8 Focus Ring Implementation

The focus ring is implemented as a reusable pattern using `outline` and `outline-offset`. All interactive components apply it on `:focus-visible` (not `:focus`, to avoid showing the ring on mouse clicks):

```css
/* Global focus-visible style -- applied in @layer base */
@layer base {
  :focus-visible {
    outline: var(--sys-focus-ring-width) solid var(--sys-focus-ring-color);
    outline-offset: var(--sys-focus-ring-offset);
  }

  /* Remove default focus ring when using :focus-visible */
  :focus:not(:focus-visible) {
    outline: none;
  }
}
```

For components inside shadow DOM, the focus ring is applied within the component stylesheet:

```css
/* Inside a button component's shadow DOM */
:host {
  button:focus-visible {
    outline: var(--sys-focus-ring-width) solid var(--sys-focus-ring-color);
    outline-offset: var(--sys-focus-ring-offset);
  }
}
```

### 9.9 Dark Mode Border Adjustments

Border colors change in dark mode through the semantic color tokens (see [Color Engine & Build Pipeline](./color-engine-and-build-pipeline.md)). The border width, style, and focus ring tokens do not change between themes -- only the referenced color tokens change.

```css
/* No explicit dark-mode overrides needed -- color tokens handle it:
   --sys-color-border:  light-dark(oklch(0.87 0.02 260), oklch(0.30 0.03 260));
   --sys-color-outline: light-dark(oklch(0.58 0.22 260), oklch(0.70 0.18 260));
*/
```

### 9.10 Usage Examples

```css
/* Card with default border */
:host {
  .card {
    border: var(--sys-border-default);
    border-radius: var(--sys-card-radius);
  }
}

/* Input with border state transitions */
:host {
  input {
    border: var(--sys-border-default);
    border-radius: var(--sys-input-radius);
    transition: border-color var(--sys-duration-fast) var(--sys-ease-default);

    &:hover {
      border-color: var(--sys-color-border-strong);
    }

    &:focus-visible {
      border-color: var(--sys-color-outline);
      outline: var(--sys-focus-ring-width) solid var(--sys-focus-ring-color);
      outline-offset: var(--sys-focus-ring-offset);
    }

    &[aria-invalid="true"] {
      border: var(--sys-border-danger);
    }
  }
}

/* Drag-and-drop target zone */
:host {
  .drop-zone {
    border: var(--sys-border-dashed);
    border-radius: var(--sys-radius-lg);
    padding: var(--sys-spacing-inset-xl);

    &.active {
      border-color: var(--sys-color-primary);
      border-style: solid;
    }
  }
}

/* Divider / separator */
:host {
  hr {
    border: none;
    border-block-start: var(--sys-border-default);
  }
}
```

---

## Token File Organization

All non-color token files follow this structure:

```
tokens/
  primitive/
    colors.tokens.json         <- Generated by color engine
    spacing.tokens.json        <- Section 2
    typography.tokens.json     <- Section 1
    radius.tokens.json         <- Section 6
    shadows.tokens.json        <- Section 3
    motion.tokens.json         <- Section 5 (duration + easing)
    z-index.tokens.json        <- Section 4
    opacity.tokens.json        <- Section 7
    breakpoints.tokens.json    <- Section 8
    borders.tokens.json        <- Section 9
  semantic/
    colors.tokens.json         <- References primitive colors
    spacing.tokens.json        <- Inset, stack, inline, gutter
    typography.tokens.json     <- Heading, body, label, caption, etc.
    radius.tokens.json         <- default, sm, lg, full
    shadows.tokens.json        <- none through 2xl + inset
    motion.tokens.json         <- Semantic durations + easings
    z-index.tokens.json        <- Named layers
    opacity.tokens.json        <- disabled, backdrop, etc.
    breakpoints.tokens.json    <- Named breakpoints
    borders.tokens.json        <- Composite borders + focus ring
  component/
    button.tokens.json
    input.tokens.json
    card.tokens.json
    dialog.tokens.json
    ...
  themes/
    light.tokens.json          <- Light mode semantic overrides
    dark.tokens.json           <- Dark mode semantic overrides
  brands/
    brand-a.tokens.json        <- Brand A primitive overrides
    brand-b.tokens.json        <- Brand B primitive overrides
```

Each `.tokens.json` file contains a single top-level group key matching its tier (`primitive`, `semantic`, or `component`). Style Dictionary merges all files by deep-merging these keys. The tier + category + name path produces the final CSS custom property name via the `name/kebab-prefix` transform.

---

## Complete Token Summary

| System | Primitive Count | Semantic Count | Component Count | CSS Properties |
|--------|----------------|----------------|-----------------|----------------|
| Typography | 22 (families, sizes, weights, line-heights, letter-spacing) | 15 (heading.1-6, body.sm/md/lg, label.sm/md/lg, caption, overline, code) | Per-component as needed | ~50 |
| Spacing | 15 (0 through 24) | 18 (inset, stack, inline, gutter) | ~15 (button, input, card, dialog) | ~48 |
| Shadows | 8 (0-5, inset-sm, inset-md) | 8 (none-2xl, inset-sm, inset-md) | Per-component as needed | ~16 |
| Z-Index | 7 (base through tooltip) | 7 (same names) | 0 | ~7 |
| Motion | 12 (5 durations, 7 easings) | 12 (same names) | 0 | ~12 |
| Border Radius | 7 (none through full) | 6 (none, default, sm, lg, xl, full) | 8 (button, input, card, badge, avatar, dialog, tooltip, tag) | ~21 |
| Opacity | 13 (0-100 scale) | 7 (disabled, hover, press, backdrop, placeholder, drag, loading) | 0 | ~20 |
| Breakpoints | 6 (xs through 2xl) | 6 (same names) | 0 | ~6 + @custom-media |
| Borders | 8 (widths, styles) | 8 (borders + focus ring) | Per-component as needed | ~14 |
| **Total** | **~98** | **~87** | **~23+** | **~194** |

These tokens, combined with the color system's ~85 primitive colors and ~35 semantic color tokens, form the complete design token vocabulary for Systema. Every visual property of every component in the system resolves to a token defined in this specification or in the [Color Engine & Build Pipeline Specification](./color-engine-and-build-pipeline.md).
