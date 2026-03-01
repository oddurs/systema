# Design Tokens

## Format

Systema uses the **W3C Design Tokens Community Group specification (2025.10)** — the first stable version of the standard. All token files use the `.tokens.json` extension.

Every token is a JSON object with `$value` (required) and `$type` (required at token level or inherited from a parent group).

## Token Hierarchy

### Tier 1: Primitive Tokens

Raw values. The palette. These define _what options exist_. They are internal — not part of the public API.

```json
{
  "primitive": {
    "color": {
      "$type": "color",
      "blue-100": { "$value": { "colorSpace": "oklch", "components": [0.93, 0.06, 260] } },
      "blue-500": { "$value": { "colorSpace": "oklch", "components": [0.58, 0.22, 260] } },
      "blue-900": { "$value": { "colorSpace": "oklch", "components": [0.24, 0.12, 260] } },
      "gray-50":  { "$value": { "colorSpace": "oklch", "components": [0.98, 0.005, 260] } },
      "gray-900": { "$value": { "colorSpace": "oklch", "components": [0.15, 0.02, 260] } }
    },
    "spacing": {
      "$type": "dimension",
      "1":  { "$value": { "value": 0.25, "unit": "rem" } },
      "2":  { "$value": { "value": 0.5,  "unit": "rem" } },
      "4":  { "$value": { "value": 1,    "unit": "rem" } },
      "8":  { "$value": { "value": 2,    "unit": "rem" } },
      "16": { "$value": { "value": 4,    "unit": "rem" } }
    },
    "radius": {
      "$type": "dimension",
      "sm": { "$value": { "value": 0.25, "unit": "rem" } },
      "md": { "$value": { "value": 0.5,  "unit": "rem" } },
      "lg": { "$value": { "value": 0.75, "unit": "rem" } },
      "xl": { "$value": { "value": 1,    "unit": "rem" } },
      "full": { "$value": { "value": 9999, "unit": "px" } }
    }
  }
}
```

### Tier 2: Semantic Tokens

Map primitives to purpose. These answer _how should this be used?_ These are the public API.

```json
{
  "semantic": {
    "color": {
      "$type": "color",
      "primary":      { "$value": "{primitive.color.blue-500}" },
      "on-primary":   { "$value": "{primitive.color.white}" },
      "surface":      { "$value": "{primitive.color.gray-50}" },
      "on-surface":   { "$value": "{primitive.color.gray-900}" },
      "muted":        { "$value": "{primitive.color.gray-500}" },
      "border":       { "$value": "{primitive.color.gray-200}" },
      "danger":       { "$value": "{primitive.color.red-500}" },
      "on-danger":    { "$value": "{primitive.color.white}" }
    },
    "spacing": {
      "$type": "dimension",
      "xs": { "$value": "{primitive.spacing.1}" },
      "sm": { "$value": "{primitive.spacing.2}" },
      "md": { "$value": "{primitive.spacing.4}" },
      "lg": { "$value": "{primitive.spacing.8}" },
      "xl": { "$value": "{primitive.spacing.16}" }
    },
    "radius": {
      "$type": "dimension",
      "default": { "$value": "{primitive.radius.md}" },
      "sm":      { "$value": "{primitive.radius.sm}" },
      "lg":      { "$value": "{primitive.radius.lg}" },
      "full":    { "$value": "{primitive.radius.full}" }
    }
  }
}
```

### Tier 3: Component Tokens

Bind semantic tokens to specific component slots. Answer _where does this appear?_

```json
{
  "component": {
    "button": {
      "primary": {
        "background":    { "$type": "color", "$value": "{semantic.color.primary}" },
        "text":          { "$type": "color", "$value": "{semantic.color.on-primary}" },
        "padding-x":     { "$type": "dimension", "$value": "{semantic.spacing.md}" },
        "padding-y":     { "$type": "dimension", "$value": "{semantic.spacing.sm}" },
        "border-radius": { "$type": "dimension", "$value": "{semantic.radius.default}" }
      }
    }
  }
}
```

## Supported Token Types

### Primitive Types

| Type | Example Value |
|------|-------------|
| `color` | `{ "colorSpace": "oklch", "components": [0.58, 0.22, 260] }` |
| `dimension` | `{ "value": 1, "unit": "rem" }` |
| `fontFamily` | `["Inter", "system-ui", "sans-serif"]` |
| `fontWeight` | `700` or `"bold"` |
| `duration` | `{ "value": 200, "unit": "ms" }` |
| `cubicBezier` | `[0.25, 0.1, 0.25, 1]` |
| `number` | `1.5` |

### Composite Types

| Type | Properties |
|------|-----------|
| `shadow` | color, offsetX, offsetY, blur, spread, inset |
| `border` | color, width, style |
| `typography` | fontFamily, fontSize, fontWeight, lineHeight, letterSpacing |
| `transition` | duration, delay, timingFunction |
| `gradient` | Array of { color, position } stops |

## Aliases & References

Tokens can reference other tokens using curly brace syntax:

```json
{
  "color-primary": {
    "$type": "color",
    "$value": "{primitive.color.blue-500}"
  }
}
```

Style Dictionary preserves these references in CSS output with `outputReferences: true`:

```css
:root {
  --sys-color-primary: var(--prim-color-blue-500);
}
```

## Multi-Theme Architecture

Themes swap which primitive values the semantic tokens point to. The token structure stays the same — only values change.

### File Organization

```
tokens/
  primitive/
    colors.tokens.json        ← Generated by color engine
    spacing.tokens.json
    typography.tokens.json
  semantic/
    colors.tokens.json        ← References primitives
  themes/
    light.tokens.json         ← Overrides semantic → primitive mappings
    dark.tokens.json
  brands/
    brand-a.tokens.json       ← Overrides primitive palette
    brand-b.tokens.json
```

### CSS Output

```css
:root {
  --sys-color-surface: var(--prim-color-gray-50);
  --sys-color-on-surface: var(--prim-color-gray-900);
}

@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    --sys-color-surface: var(--prim-color-gray-900);
    --sys-color-on-surface: var(--prim-color-gray-50);
  }
}

[data-theme="dark"] {
  --sys-color-surface: var(--prim-color-gray-900);
  --sys-color-on-surface: var(--prim-color-gray-50);
}
```

Brand switching via data attribute:

```html
<body data-brand="acme" data-theme="dark">
```

## Build Pipeline

Style Dictionary 5 processes all tokens:

```javascript
// sd.config.mjs
import StyleDictionary from 'style-dictionary';

export default {
  source: ['tokens/**/*.tokens.json'],
  usesDtcg: true,
  platforms: {
    css: {
      transformGroup: 'css',
      prefix: 'sys',
      buildPath: 'build/css/',
      files: [{
        destination: 'tokens.css',
        format: 'css/variables',
        options: { outputReferences: true }
      }]
    },
    iosSwift: {
      transformGroup: 'ios-swift',
      buildPath: 'build/ios/',
      files: [{
        destination: 'DesignTokens.swift',
        format: 'ios-swift/enum.swift',
        options: { accessControl: 'public' }
      }]
    },
    android: {
      transformGroup: 'android',
      buildPath: 'build/android/',
      files: [
        { destination: 'colors.xml', format: 'android/colors' },
        { destination: 'dimens.xml', format: 'android/dimens' }
      ]
    },
    compose: {
      transformGroup: 'compose',
      buildPath: 'build/compose/',
      files: [{
        destination: 'SystemaTokens.kt',
        format: 'compose/object',
        options: { className: 'SystemaTokens', packageName: 'com.systema.tokens' }
      }]
    },
    tailwind: {
      transformGroup: 'css',
      buildPath: 'build/tailwind/',
      files: [{
        destination: 'theme.css',
        format: 'custom/tailwind-theme'
      }]
    }
  }
};
```

### Output: Tailwind v4 `@theme`

```css
@theme {
  --color-primary: oklch(0.58 0.22 260);
  --color-surface: oklch(0.98 0.005 260);
  --spacing-xs: 0.25rem;
  --spacing-sm: 0.5rem;
  --spacing-md: 1rem;
  --radius-default: 0.5rem;
}
```

### Output: iOS Swift

```swift
public enum SystemaTokens {
    public static let colorPrimary = Color(oklch: (0.58, 0.22, 260))
    public static let spacingMd: CGFloat = 16.0
}
```

## Figma Integration

Tokens Studio plugin reads `.tokens.json` files and maps them to Figma Variables. The workflow:

1. Define tokens in code (`.tokens.json` in Git)
2. Tokens Studio syncs to Figma → creates Variables & Collections
3. Designers use Variables in components
4. Changes pushed back to Git via Tokens Studio
5. CI builds regenerate all platform outputs
