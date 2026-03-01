# Architecture

## The Stack

```
┌─────────────────────────────────────────────┐
│  Your App                                   │
├─────────────────────────────────────────────┤
│  Theme CSS            (swappable)           │
├─────────────────────────────────────────────┤
│  Components           (Web Components)      │
├─────────────────────────────────────────────┤
│  Design Tokens        (W3C DTCG spec)       │
├─────────────────────────────────────────────┤
│  Color Engine         (OKLCH math)          │
└─────────────────────────────────────────────┘
```

Each layer is independent. You can use the tokens without the components. You can use the components without the theme. You can swap the theme without touching components. You can use the color engine standalone.

## Layer 1: Color Engine

A build-time utility that takes 1-3 seed colors and generates a full, perceptually uniform, wide-gamut color palette using OKLCH math. Outputs:
- Primitive color tokens (11-step scales per hue)
- Guaranteed contrast ratios (WCAG 2.2 AA and APCA)
- Automatic dark mode counterparts
- P3 wide-gamut variants for capable displays

See [03-color-system.md](./03-color-system.md).

## Layer 2: Design Tokens

A single source of truth in W3C Design Tokens format (`.tokens.json`). Generates:
- CSS custom properties (primary output)
- Figma variables
- iOS Swift constants
- Android XML resources / Compose objects
- Tailwind v4 `@theme` config

Token hierarchy: **Primitive → Semantic → Component**

See [02-design-tokens.md](./02-design-tokens.md).

## Layer 3: Web Components

Built with Lit 3 (~5.8 KB gzipped). Each component is a custom element that:
- Implements the ARIA Authoring Practices Guide pattern
- Handles keyboard navigation, focus management, and screen reader announcements
- Participates in native `<form>` elements via `ElementInternals`
- Exposes `part` attributes for external CSS styling
- Consumes design tokens via CSS custom properties (which pierce shadow DOM)
- Uses native platform features: `<dialog>`, Popover API, anchor positioning

See [05-components.md](./05-components.md).

## Layer 4: Theme CSS

A separate CSS file that styles component parts using design tokens. Three usage modes:

1. **Unstyled (headless)**: Import only the component JS. You write all CSS yourself.
2. **Default theme**: Import the component JS + the default theme CSS. Looks great out of the box.
3. **Custom theme**: Import the component JS + your own theme CSS. Full control via `::part()` and custom properties.

See [04-theming.md](./04-theming.md).

## CSS Architecture

Cascade layers provide clean separation and predictable specificity:

```css
@layer reset, tokens, base, components, utilities, overrides;
```

| Layer | Purpose | Who writes it |
|-------|---------|--------------|
| `reset` | Box-sizing, margin reset | Systema |
| `tokens` | CSS custom properties from design tokens | Generated |
| `base` | Element-level defaults (body, a, heading) | Systema |
| `components` | Component-internal styles | Systema theme |
| `utilities` | Utility classes (visually-hidden, etc.) | Systema |
| `overrides` | Consumer overrides — always wins | You |

Unlayered styles beat all layered styles, so consumer CSS that doesn't use `@layer` automatically has highest priority.

## File Structure

```
systema/
├── tokens/
│   ├── primitive/
│   │   ├── colors.tokens.json
│   │   ├── spacing.tokens.json
│   │   ├── typography.tokens.json
│   │   ├── radius.tokens.json
│   │   └── motion.tokens.json
│   ├── semantic/
│   │   ├── colors.tokens.json
│   │   ├── spacing.tokens.json
│   │   └── typography.tokens.json
│   ├── component/
│   │   ├── button.tokens.json
│   │   ├── dialog.tokens.json
│   │   └── input.tokens.json
│   └── themes/
│       ├── light.tokens.json
│       └── dark.tokens.json
├── src/
│   ├── components/
│   │   ├── button/
│   │   │   ├── button.ts          # Web Component (behavior)
│   │   │   ├── button.css         # Default theme styles
│   │   │   └── button.test.ts     # Tests
│   │   ├── dialog/
│   │   ├── input/
│   │   └── ...
│   ├── color-engine/
│   │   ├── palette.ts             # OKLCH palette generation
│   │   ├── contrast.ts            # Contrast verification
│   │   └── gamut.ts               # Gamut mapping
│   └── tokens/
│       └── build.ts               # Style Dictionary build pipeline
├── themes/
│   └── default/
│       ├── reset.css
│       ├── tokens.css             # Generated
│       ├── base.css
│       ├── components.css
│       └── utilities.css
├── build/                         # Generated outputs
│   ├── css/
│   ├── figma/
│   ├── ios/
│   ├── android/
│   └── tailwind/
└── docs/
```

## Build Pipeline

```
tokens/*.tokens.json
    │
    ├──→ Style Dictionary ──→ CSS custom properties
    ├──→ Style Dictionary ──→ Figma variables
    ├──→ Style Dictionary ──→ iOS Swift
    ├──→ Style Dictionary ──→ Android XML/Compose
    └──→ Style Dictionary ──→ Tailwind @theme

src/components/*.ts
    │
    └──→ Lit compiler ──→ ES modules (tree-shakeable)

themes/default/*.css
    │
    └──→ Lightning CSS ──→ Minified CSS with @layer
```

## Key Technology Choices

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Component framework | Lit 3 | ~5.8 KB, mature, compiles to standard custom elements |
| Token format | W3C DTCG 2025.10 | The standard. First-mover advantage as reference implementation |
| Token build tool | Style Dictionary 5 | 40+ output formats, extensible hooks, DTCG native |
| Color space | OKLCH | Perceptually uniform, wide gamut, native CSS support |
| CSS processing | Lightning CSS | Fast, modern, handles @layer and nesting natively |
| Package format | ESM-only | No CommonJS legacy. Tree-shakeable by default |
| Styling approach | Shadow DOM + ::part() + CSS custom properties | Standard encapsulation with clean escape hatches |
