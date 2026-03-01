# Theming

## How Theming Works

Theming in Systema operates at two levels:

1. **Token-level**: Swap which primitive values the semantic tokens point to
2. **CSS-level**: Override component styles via `::part()` and custom properties

Both approaches work without touching component source code.

## Token-Level Theming

### Color Scheme (Light / Dark)

Semantic tokens reference different primitives per scheme. The `light-dark()` CSS function handles this in a single declaration:

```css
:root {
  color-scheme: light dark;

  --sys-color-surface:    light-dark(oklch(0.98 0.005 260), oklch(0.15 0.02 260));
  --sys-color-on-surface: light-dark(oklch(0.15 0.02 260),  oklch(0.93 0.01 260));
  --sys-color-primary:    light-dark(oklch(0.58 0.22 260),  oklch(0.70 0.18 260));
}
```

Toggle via:
- **Automatic**: Follows `prefers-color-scheme` OS setting
- **Manual**: Set `color-scheme: dark` or `color-scheme: light` on any element
- **Data attribute**: `[data-theme="dark"] { color-scheme: dark; }`

### Brand Theming

Different brands override the primitive token layer. The semantic and component layers stay the same.

```
Brand A: seed = oklch(0.58 0.22 260)  → Blue palette
Brand B: seed = oklch(0.55 0.25 145)  → Green palette
```

Both brands get the same semantic structure — `--sys-color-primary`, `--sys-color-surface`, etc. — just with different underlying values.

Switch brands with a data attribute:

```html
<body data-brand="acme">
```

```css
[data-brand="acme"] {
  --prim-color-blue-500: oklch(0.58 0.22 260);
  --prim-color-blue-600: oklch(0.48 0.21 260);
  /* ... */
}

[data-brand="globex"] {
  --prim-color-blue-500: oklch(0.55 0.25 145);
  --prim-color-blue-600: oklch(0.45 0.24 145);
  /* ... */
}
```

### Composing Brand + Scheme

Both dimensions compose cleanly:

```html
<body data-brand="acme" data-theme="dark">
```

The build pipeline generates all combinations:

```
build/
  acme/
    light.css
    dark.css
  globex/
    light.css
    dark.css
```

## CSS-Level Theming

### Custom Properties (Design Tokens)

CSS custom properties pierce shadow DOM. Components consume them internally:

```css
/* Inside the component's shadow DOM */
:host {
  button {
    background: var(--sys-button-bg, var(--sys-color-primary));
    color: var(--sys-button-text, var(--sys-color-on-primary));
    border-radius: var(--sys-button-radius, var(--sys-radius-default));
    padding: var(--sys-button-padding-y, var(--sys-spacing-sm))
             var(--sys-button-padding-x, var(--sys-spacing-md));
  }
}
```

Override from outside:

```css
sys-button {
  --sys-button-bg: oklch(0.55 0.25 145);
  --sys-button-radius: 9999px;
}
```

### ::part() (Escape Hatch)

Components expose internal elements via the `part` attribute. External CSS targets them with `::part()`:

```html
<!-- Component internals -->
<template shadowrootmode="open">
  <button part="button">
    <span part="label"><slot></slot></span>
    <span part="icon"><slot name="icon"></slot></span>
  </button>
</template>
```

```css
/* External styling — full CSS access to the part */
sys-button::part(button) {
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

sys-button::part(button):hover {
  box-shadow: 0 4px 12px oklch(0 0 0 / 0.15);
}
```

### Constraints

- `::part()` does not pierce nested shadow DOMs (use `exportparts` for forwarding)
- You cannot use combinators after `::part()` — each stylable element needs its own part name
- `::part()` supports pseudo-classes (`:hover`, `:focus`, `:disabled`) but not pseudo-elements

### When to Use Which

| Need | Use |
|------|-----|
| Adjust colors, spacing, radii | Custom properties |
| Change hover effects, add shadows, alter typography | `::part()` |
| Completely different visual design | Write your own theme CSS |

## Three Usage Modes

### 1. Headless (Behavior Only)

```html
<script type="module">
  import 'systema/components/button';
  import 'systema/components/dialog';
</script>

<!-- No theme CSS imported — you style everything -->
<sys-button>Click me</sys-button>
```

### 2. Default Theme

```html
<link rel="stylesheet" href="systema/themes/default.css">
<script type="module">
  import 'systema/components/button';
  import 'systema/components/dialog';
</script>

<!-- Styled with the default theme out of the box -->
<sys-button>Click me</sys-button>
```

### 3. Custom Theme

```html
<link rel="stylesheet" href="systema/themes/default.css">
<link rel="stylesheet" href="./my-overrides.css">
<script type="module">
  import 'systema/components/button';
</script>
```

```css
/* my-overrides.css — in the overrides layer, always wins */
@layer overrides {
  sys-button::part(button) {
    border-radius: 9999px;
    font-family: "My Brand Font", sans-serif;
  }
}
```

## Cascade Layers

The theme CSS uses `@layer` for clean specificity management:

```css
@layer reset, tokens, base, components, utilities, overrides;
```

- **Your CSS without `@layer`** beats all layered styles automatically
- **Your CSS in `@layer overrides`** beats all Systema layers specifically
- **No `!important` needed** — layers handle the cascade

## Forced Colors (High Contrast Mode)

Systema components automatically adapt to Windows High Contrast Mode:

```css
@media (forced-colors: active) {
  :host {
    button {
      border: 2px solid ButtonText;
      background: ButtonFace;
      color: ButtonText;
    }

    button:hover {
      border-color: Highlight;
      color: Highlight;
    }

    button:disabled {
      border-color: GrayText;
      color: GrayText;
    }
  }
}
```

## Reduced Motion

Motion tokens respect `prefers-reduced-motion` at the system level:

```css
:root {
  --sys-duration-fast: 100ms;
  --sys-duration-normal: 200ms;
  --sys-duration-slow: 400ms;
  --sys-ease-default: cubic-bezier(0.2, 0, 0, 1);
}

@media (prefers-reduced-motion: reduce) {
  :root {
    --sys-duration-fast: 0ms;
    --sys-duration-normal: 0ms;
    --sys-duration-slow: 0ms;
  }
}
```

Components use these tokens — motion reduction is automatic, not per-component.
