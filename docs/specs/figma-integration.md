# Figma Integration Specification

This specification defines how Systema's design tokens, components, and tooling integrate with Figma. It covers token synchronization, Figma library structure, Code Connect configuration, AI-assisted workflows via MCP, and governance processes. Every recommendation is grounded in tooling that ships today -- aspirational features are explicitly labeled.

All token references in this document follow the [W3C Design Tokens Community Group specification (2025.10)](https://tr.designtokens.org/format/) as defined in [Design Tokens](../02-design-tokens.md). Component references follow the APIs specified in the [Foundation Components](./foundation-components.md) and related component specifications.

---

## Table of Contents

1. [Token Sync Strategy](#1-token-sync-strategy)
2. [Figma Variables Structure](#2-figma-variables-structure)
3. [Sync Tooling](#3-sync-tooling)
4. [Figma Component Library](#4-figma-component-library)
5. [Figma Code Connect](#5-figma-code-connect)
6. [Design-to-Code Workflow](#6-design-to-code-workflow)
7. [Figma Plugin (Optional)](#7-figma-plugin-optional)
8. [AI Integration](#8-ai-integration)
9. [Maintenance & Governance](#9-maintenance--governance)

---

## 1. Token Sync Strategy

### 1.1 Code-First: Single Source of Truth

Systema uses a **code-first** token architecture. The canonical token definitions live in `.tokens.json` files in the Git repository. Figma is one output target -- not the source.

```
tokens/*.tokens.json  (source of truth)
       |
       v
  Style Dictionary 5
       |
       +---> build/css/tokens.css         (CSS custom properties)
       +---> build/tailwind/theme.css     (Tailwind v4 @theme)
       +---> build/ios/DesignTokens.swift (iOS)
       +---> build/android/colors.xml    (Android)
       +---> Figma Variables REST API    (Figma)
```

**Why code-first, not Figma-first:**

1. **Build pipeline dependency.** Tokens feed Style Dictionary, which generates CSS custom properties, Tailwind themes, iOS/Android outputs, and Figma variables. The build pipeline consumes DTCG JSON -- not Figma's internal format.
2. **Versioning.** Token files live in Git. Every change has a commit, a PR, a review, and a CI run. Figma has no equivalent of `git log` or `git bisect`.
3. **Validation.** Build-time checks (contrast verification, gamut mapping, type checking) run against the JSON source. Figma cannot execute these checks.
4. **Multi-platform.** Systema targets web, iOS, Android, and Compose. Figma is one consumer. Code is the common denominator.
5. **OKLCH authoring.** Systema authors colors in OKLCH, which Figma does not natively support. The build pipeline handles OKLCH-to-sRGB conversion for Figma while preserving OKLCH in CSS output.

### 1.2 Bidirectional Sync for Design Exploration

During early design phases, designers may need to explore token values in Figma before committing them to code. Systema supports a controlled bidirectional flow:

| Direction | When | Mechanism | Authority |
|-----------|------|-----------|-----------|
| Code to Figma | Every release (production) | CI pipeline via Variables REST API | Automated, authoritative |
| Figma to Code | Design exploration only | Token Studio Git sync, or manual export | Requires code review + CI validation |

The Figma-to-code direction is never automatic. Changes exported from Figma are treated as proposals: they enter the repository as a pull request, pass through the same Style Dictionary build and contrast-verification pipeline as any other token change, and only become authoritative after merge.

### 1.3 Token Type Mapping

Each W3C DTCG `$type` maps to a Figma construct. Some mappings are direct; others require conversion or decomposition.

| DTCG `$type` | Figma Construct | Conversion | Notes |
|---|---|---|---|
| `color` | COLOR variable | OKLCH to sRGB hex | Figma uses 8-digit hex (RRGGBBAA). OKLCH values are converted at sync time using Culori. Out-of-gamut colors are gamut-mapped to sRGB. |
| `dimension` | NUMBER variable | `rem` to `px` | Multiply by 16 (the base font size). `0.5rem` becomes `8`. Figma works in px. |
| `fontFamily` | STRING variable | Array to string | Join the font stack array with commas. Figma text styles reference the first entry. |
| `fontWeight` | NUMBER variable | Direct | Numeric weight values (300, 400, 500, 600, 700) map directly. |
| `number` | NUMBER variable | Direct | Unitless numbers (line-height, opacity, z-index) map 1:1. |
| `duration` | NUMBER variable | Direct | Millisecond value. Used for prototyping annotations, not natively consumed by Figma rendering. |
| `cubicBezier` | STRING variable | Array to string | `[0.25, 0.1, 0.25, 1]` becomes `"0.25, 0.1, 0.25, 1"`. Not natively consumed by Figma; stored for documentation. |
| `shadow` | Effect style | Composite | Decomposed into Figma drop shadow effect: `offsetX`, `offsetY`, `blur`, `spread`, `color` (converted to sRGB hex). |
| `border` | Multiple variables | Composite | Split into separate COLOR variable (border color), NUMBER variable (border width in px), and STRING variable (border style). Figma has no single "border" construct. |
| `typography` | Text style | Composite | Composed from individual variables: font family (STRING), font size (NUMBER, px), font weight (NUMBER), line height (NUMBER, px or multiplier), letter spacing (NUMBER, px). |
| `gradient` | -- | Not synced | Figma gradients are applied directly on layers, not as variables. Gradient tokens are documented but not programmatically synced. |
| `transition` | -- | Not synced | No Figma equivalent. Stored as documentation variables (duration NUMBER, easing STRING). |

### 1.4 OKLCH to sRGB Conversion

Figma does not natively support OKLCH colors. The sync script converts every color token from OKLCH to sRGB hex at sync time.

```javascript
import { converter, formatHex } from 'culori';

const toRgb = converter('rgb');

function oklchToFigmaHex(oklchValue) {
  // oklchValue: { colorSpace: "oklch", components: [0.58, 0.22, 260] }
  const { components } = oklchValue;
  const oklch = { mode: 'oklch', l: components[0], c: components[1], h: components[2] };
  const rgb = toRgb(oklch);

  // Clamp to sRGB gamut -- culori handles this via the rgb converter
  return formatHex(rgb); // "#3b6edb"
}
```

This conversion is lossy for high-chroma OKLCH colors that exceed the sRGB gamut. The sync script logs a warning for any color where chroma is reduced by more than 5% during gamut mapping:

```
warn: primitive.color.blue-500 chroma reduced from 0.30 to 0.27 during sRGB gamut mapping
```

Designers see the sRGB approximation in Figma. Developers see the full OKLCH value in CSS. This is acceptable because:
- The visual difference is imperceptible on sRGB displays (which most designers use).
- Wide-gamut (P3) colors render correctly in CSS on supported hardware.
- Figma is a design tool, not a rendering target. The code output is canonical.

---

## 2. Figma Variables Structure

### 2.1 Variable Collections

Systema tokens map to three Figma variable collections, mirroring the three-tier token hierarchy defined in [Design Tokens](../02-design-tokens.md).

| Collection | Contents | Visibility | Scoping |
|---|---|---|---|
| **Primitives** | Raw palette colors, spacing scale, radius scale, font sizes, font weights, line heights, letter spacing, opacity, z-index, duration, easing | Hidden from publishing (internal only) | All scopes |
| **Semantic** | Purpose-mapped aliases (`color/primary`, `spacing/inset/md`, `radius/default`) that reference Primitives | Published | Scoped by type (colors to fills/strokes, numbers to spacing/sizing/radius) |
| **Component** | Component-specific tokens (`button/primary/background`, `input/border-width`) that reference Semantic | Published | Scoped to relevant component categories |

**Why three collections instead of one:**

- **Separation of concerns.** Primitives are internal. Semantic tokens are the public API. Component tokens are implementation details. Figma's collection-level visibility controls enforce this boundary.
- **Mode alignment.** Primitives do not change between modes -- they are the raw palette. Semantic tokens change between Light and Dark modes (they point to different primitives). Component tokens inherit mode changes through their semantic references.
- **Variable scoping.** Figma lets you scope variables per collection. Semantic color variables are scoped to "Fill color" and "Stroke color" so they appear in the right context menus. Spacing variables are scoped to "Gap", "Padding", and "Sizing".

### 2.2 Variable Modes

The **Semantic** collection uses Figma variable modes for theming:

| Mode | Purpose | Token file source |
|---|---|---|
| Light | Default light color scheme | `tokens/themes/light.tokens.json` |
| Dark | Dark color scheme | `tokens/themes/dark.tokens.json` |

Additional modes are added per brand if multi-brand theming is active:

| Mode | Source |
|---|---|
| Light / Brand A | `tokens/brands/brand-a.tokens.json` + `tokens/themes/light.tokens.json` |
| Dark / Brand A | `tokens/brands/brand-a.tokens.json` + `tokens/themes/dark.tokens.json` |
| Light / Brand B | `tokens/brands/brand-b.tokens.json` + `tokens/themes/light.tokens.json` |
| Dark / Brand B | `tokens/brands/brand-b.tokens.json` + `tokens/themes/dark.tokens.json` |

For teams on Figma Enterprise with access to extended variable collections (announced November 2025), each brand can extend the base Semantic collection rather than adding modes. This keeps the mode count manageable and aligns with Figma's intended multi-brand architecture.

**High contrast mode** is not represented as a Figma variable mode. Systema's high contrast support uses `@media (forced-colors: active)` with system colors (`ButtonText`, `ButtonFace`, `Highlight`, etc.) as documented in [Theming](../04-theming.md). These are not design tokens -- they are browser-resolved system values. Designers should use a dedicated "High Contrast" page in the Figma library to document these states visually, but the values are not stored as variables.

### 2.3 Color Variables

Every color token is synced as a Figma COLOR variable with its sRGB hex value. The variable name in Figma uses slash-separated groups matching the token path:

| Token path | Figma variable name | Light mode value | Dark mode value |
|---|---|---|---|
| `primitive.color.blue-500` | `primitive/color/blue-500` | `#3b6edb` | `#3b6edb` |
| `semantic.color.primary` | `semantic/color/primary` | alias to `primitive/color/blue-500` | alias to `primitive/color/blue-300` |
| `semantic.color.surface` | `semantic/color/surface` | alias to `primitive/color/gray-50` | alias to `primitive/color/gray-900` |
| `semantic.color.on-surface` | `semantic/color/on-surface` | alias to `primitive/color/gray-900` | alias to `primitive/color/gray-50` |
| `component.button.primary.background` | `component/button/primary/background` | alias to `semantic/color/primary` | alias to `semantic/color/primary` |

Alias chains are preserved. When a designer inspects a component in Figma, they see the semantic token name (e.g., `semantic/color/primary`), not the raw hex value. This mirrors the CSS output where `var(--sys-color-primary)` references `var(--prim-color-blue-500)`.

### 2.4 Spacing and Dimension Variables

Dimension tokens (`$type: "dimension"`) are converted from `rem` to `px` and stored as NUMBER variables.

| Token path | Figma variable name | Value (px) |
|---|---|---|
| `primitive.spacing.1` | `primitive/spacing/1` | `4` |
| `primitive.spacing.2` | `primitive/spacing/2` | `8` |
| `primitive.spacing.4` | `primitive/spacing/4` | `16` |
| `semantic.spacing.inset.md` | `semantic/spacing/inset/md` | alias to `primitive/spacing/4` |

Spacing variables are scoped to: Gap, Padding, Sizing.
Radius variables are scoped to: Border radius.

### 2.5 Typography as Text Styles

Figma Text Styles are not variables -- they are a separate construct. Systema's composite `typography` tokens (`$type: "typography"`) are synced as Figma text styles, not variables.

Each semantic typography token produces one Figma text style:

| Token path | Figma text style name | Properties |
|---|---|---|
| `semantic.typography.heading.1` | `Heading/1` | Inter, 48.83px, Bold, line-height 1.2, letter-spacing -0.05em |
| `semantic.typography.body.md` | `Body/MD` | Inter, 16px, Regular, line-height 1.5, letter-spacing 0 |
| `semantic.typography.label.sm` | `Label/SM` | Inter, 10.24px, Medium, line-height 1.5, letter-spacing 0.025em |
| `semantic.typography.code` | `Code` | JetBrains Mono, 12.8px, Regular, line-height 1.625, letter-spacing 0 |

Font sizes are converted from `rem` to `px` (multiply by 16). Letter spacing in `em` is converted to `px` relative to the font size (e.g., `-0.05em` at `48.83px` = `-2.44px`).

The individual primitive typography variables (font sizes, weights, line heights, letter spacing values) are also synced as NUMBER variables for use in overrides and custom compositions.

### 2.6 Elevation as Effect Styles

Shadow tokens (`$type: "shadow"`) are synced as Figma effect styles:

| Token path | Figma effect style name | Properties |
|---|---|---|
| `semantic.elevation.sm` | `Elevation/SM` | Drop shadow: x=0, y=1, blur=2, spread=0, color=rgba(0,0,0,0.05) |
| `semantic.elevation.md` | `Elevation/MD` | Drop shadow: x=0, y=4, blur=6, spread=-1, color=rgba(0,0,0,0.1) |
| `semantic.elevation.lg` | `Elevation/LG` | Drop shadow: x=0, y=10, blur=15, spread=-3, color=rgba(0,0,0,0.1) |

Multi-layer shadows produce effect styles with multiple drop shadow entries.

---

## 3. Sync Tooling

### 3.1 Sync Script Architecture

The sync pipeline is a Node.js script that reads DTCG JSON, transforms values for Figma, and pushes to the Figma Variables REST API.

```
scripts/
  figma-sync/
    index.mjs            # Entry point
    read-tokens.mjs      # Parse .tokens.json files
    transform.mjs        # OKLCH→hex, rem→px, composite decomposition
    figma-api.mjs        # Figma REST API client
    diff.mjs             # Compare local tokens vs. Figma state
    text-styles.mjs      # Sync typography as text styles
    effect-styles.mjs    # Sync elevation as effect styles
```

#### Token Reading

```javascript
// read-tokens.mjs
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

export function readTokenFiles(tokensDir) {
  const files = readdirSync(tokensDir, { recursive: true })
    .filter(f => f.endsWith('.tokens.json'));

  const tokens = {};
  for (const file of files) {
    const content = JSON.parse(readFileSync(join(tokensDir, file), 'utf-8'));
    deepMerge(tokens, content);
  }
  return tokens;
}
```

#### Figma API Client

```javascript
// figma-api.mjs
const FIGMA_API = 'https://api.figma.com/v1';

export async function getVariables(fileKey, token) {
  const res = await fetch(`${FIGMA_API}/files/${fileKey}/variables/local`, {
    headers: { 'X-Figma-Token': token },
  });
  return res.json();
}

export async function postVariables(fileKey, token, body) {
  const res = await fetch(`${FIGMA_API}/files/${fileKey}/variables`, {
    method: 'POST',
    headers: {
      'X-Figma-Token': token,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  return res.json();
}
```

#### POST Body Structure

The Figma Variables REST API accepts a POST body with four arrays, applied in order:

```javascript
{
  "variableCollections": [
    {
      "action": "CREATE",
      "id": "tmp_primitives",       // Temporary ID for referencing
      "name": "Primitives",
      "initialModeId": "tmp_light"  // First mode
    }
  ],
  "variableModes": [
    {
      "action": "CREATE",
      "id": "tmp_dark",
      "name": "Dark",
      "variableCollectionId": "tmp_primitives"
    }
  ],
  "variables": [
    {
      "action": "CREATE",
      "id": "tmp_color_blue_500",
      "name": "primitive/color/blue-500",
      "variableCollectionId": "tmp_primitives",
      "resolvedType": "COLOR",
      "scopes": ["ALL_FILLS", "STROKE_COLOR"]
    }
  ],
  "variableModeValues": [
    {
      "variableId": "tmp_color_blue_500",
      "modeId": "tmp_light",
      "value": { "r": 0.231, "g": 0.431, "b": 0.859, "a": 1 }
    }
  ]
}
```

**Requirements:**
- The Figma personal access token must have "Read and write" Variables scope.
- The user must be a full member of an Enterprise org (Variables REST API limitation).
- The request body must not exceed 4 MB.
- After syncing, variables must be published manually or via the API before they are available in other files.

### 3.2 Style Dictionary Figma Platform

Style Dictionary 5 can be configured with a custom platform that outputs Figma-compatible JSON. This JSON is then consumed by the sync script.

```javascript
// sd.config.mjs (Figma platform addition)
export default {
  source: ['tokens/**/*.tokens.json'],
  usesDtcg: true,
  platforms: {
    // ... existing platforms (css, tailwind, ios, android) ...

    figma: {
      transformGroup: 'css',  // Use CSS transforms as base
      transforms: [
        'color/hex',          // OKLCH to sRGB hex
        'size/pxToRem/reverse' // Custom: rem to px (reverse)
      ],
      buildPath: 'build/figma/',
      files: [{
        destination: 'variables.json',
        format: 'custom/figma-variables',
        options: {
          outputReferences: true,  // Preserve alias chains
          fileKey: process.env.FIGMA_FILE_KEY
        }
      }]
    }
  }
};
```

The custom `custom/figma-variables` format generates a JSON file structured for the Figma REST API POST body. The sync script reads this file and sends it to Figma.

### 3.3 Token Studio Integration

For teams that prefer a plugin-based workflow, Token Studio for Figma provides an alternative sync path.

**Setup:**

1. Install the [Tokens Studio plugin](https://www.figma.com/community/plugin/843461159747178978/tokens-studio-for-figma) in Figma.
2. Configure Git sync to point at the Systema repository's `tokens/` directory.
3. Set the token format to **W3C DTCG** (now the default in Token Studio).
4. Map token sets to Figma variable collections.

**Token Studio workflow:**

```
Designer changes token in Figma
       |
       v
Token Studio writes .tokens.json to branch
       |
       v
Opens pull request on GitHub
       |
       v
CI runs: Style Dictionary build + contrast checks
       |
       v
Code review + merge
       |
       v
Release pipeline syncs updated tokens back to Figma
```

**When to use Token Studio vs. the REST API sync:**

| Criterion | REST API sync | Token Studio |
|---|---|---|
| Direction | Code to Figma (one-way) | Bidirectional |
| Requires Enterprise plan | Yes | No (works on all plans) |
| Automation | Full CI/CD automation | Manual plugin interaction |
| Conflict resolution | Last write wins (code is authoritative) | Manual merge in Git |
| Token format | DTCG JSON (native) | DTCG JSON (supported) |
| Setup complexity | Script + API token | Plugin install + Git config |

**Recommendation:** Use the REST API sync as the production pipeline (code to Figma on every release). Use Token Studio as a secondary workflow for design exploration when designers need to iterate on token values before committing to code.

### 3.4 CI Pipeline

Tokens sync to Figma automatically on every tagged release. The GitHub Actions workflow:

```yaml
# .github/workflows/sync-tokens-to-figma.yml
name: Sync tokens to Figma

on:
  release:
    types: [published]

permissions:
  contents: read

jobs:
  sync:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: 22

      - run: npm ci

      # Build the Figma-compatible JSON from DTCG source
      - run: npx style-dictionary build --platform figma

      # Push variables to Figma
      - run: node scripts/figma-sync/index.mjs
        env:
          FIGMA_FILE_KEY: ${{ secrets.FIGMA_FILE_KEY }}
          FIGMA_TOKEN: ${{ secrets.FIGMA_TOKEN }}

      # Sync text styles (typography composites)
      - run: node scripts/figma-sync/text-styles.mjs
        env:
          FIGMA_FILE_KEY: ${{ secrets.FIGMA_FILE_KEY }}
          FIGMA_TOKEN: ${{ secrets.FIGMA_TOKEN }}

      # Sync effect styles (elevation composites)
      - run: node scripts/figma-sync/effect-styles.mjs
        env:
          FIGMA_FILE_KEY: ${{ secrets.FIGMA_FILE_KEY }}
          FIGMA_TOKEN: ${{ secrets.FIGMA_TOKEN }}
```

**Trigger:** Runs on `release.published`, not on every push. This ensures tokens in Figma always match a released version, not an in-progress branch.

**Dry-run support:** The sync script accepts a `--dry-run` flag that outputs the diff without calling the Figma API. Run locally to preview changes:

```bash
FIGMA_FILE_KEY=xxx FIGMA_TOKEN=xxx node scripts/figma-sync/index.mjs --dry-run
```

### 3.5 Conflict Resolution

Conflicts arise when both code and Figma have changes to the same token.

**Resolution strategy: code wins.**

1. The sync script reads the current Figma state via `GET /v1/files/:key/variables/local`.
2. It compares every variable against the code-derived value.
3. If a Figma value differs from code, code overwrites it. The sync script logs the overwrite:
   ```
   overwrite: semantic/color/primary Light mode: #3b6edb (figma) -> #2d5fc9 (code)
   ```
4. If a variable exists in Figma but not in code, it is left in place (not deleted). Designers may have added exploratory variables.
5. If a variable exists in code but not in Figma, it is created.

This policy is safe because:
- Code is versioned. Any overwritten value can be recovered from Git history.
- Figma changes that designers want to keep must go through the Token Studio pull request workflow first.
- The `--dry-run` flag lets teams preview what will be overwritten before a release.

---

## 4. Figma Component Library

### 4.1 File Organization

The Systema Figma library is a single published Figma file with the following page structure:

```
Systema Design System
  |
  +-- Cover            # Thumbnail, version number, links
  +-- Getting Started   # Usage instructions for designers
  +-- Tokens            # Visual documentation of all token values
  |     +-- Colors      # Palette swatches with OKLCH & hex values
  |     +-- Typography  # Type scale samples
  |     +-- Spacing     # Spacing scale visualization
  |     +-- Elevation   # Shadow samples on cards
  |     +-- Radius      # Border radius examples
  |     +-- Motion      # Duration/easing documentation
  |
  +-- Components        # All component masters
  |     +-- Button
  |     +-- Icon
  |     +-- Input
  |     +-- Select
  |     +-- Checkbox
  |     +-- Radio
  |     +-- Switch
  |     +-- Dialog
  |     +-- Tooltip
  |     +-- Badge
  |     +-- Avatar
  |     +-- Card
  |     +-- Table
  |     +-- Tabs
  |     +-- ... (one section per component)
  |
  +-- Patterns          # Common UI patterns composed from components
  |     +-- Forms
  |     +-- Navigation
  |     +-- Data Tables
  |     +-- Modals
  |
  +-- High Contrast     # Documentation of forced-colors behavior
  +-- Changelog         # Version history
```

### 4.2 Component Naming Convention

Every Figma component name matches the Systema custom element name with a slash-based hierarchy:

| Code element | Figma component name |
|---|---|
| `<sys-button>` | `sys-button` |
| `<sys-button variant="primary">` | Variant property, not a separate component |
| `<sys-icon>` | `sys-icon` |
| `<sys-input>` | `sys-input` |
| `<sys-checkbox>` | `sys-checkbox` |
| `<sys-dialog>` | `sys-dialog` |

Naming rules:
- Component names use the exact `sys-*` prefix from code.
- No uppercase, no spaces in the component name itself.
- Figma section frames (used for page organization) use title case: "Button", "Input", "Dialog".
- Internal sub-components (not published) use a `_` prefix: `_sys-button-spinner`, `_sys-icon-svg`.

### 4.3 Component Properties Mapping

Every Systema component attribute maps to a Figma component property. The mapping follows a consistent pattern.

#### sys-button

| Code attribute | Figma property name | Figma property type | Values |
|---|---|---|---|
| `variant="primary"` | Variant | Variant | Primary, Secondary, Ghost, Danger |
| `size="md"` | Size | Variant | SM, MD, LG |
| `disabled` | Disabled | Boolean | true / false |
| `loading` | Loading | Boolean | true / false |
| label text (default slot) | Label | Text | "Button" |
| `icon-start` slot content | Show Icon Start | Boolean | true / false |
| `icon-end` slot content | Show Icon End | Boolean | true / false |
| icon component in `icon-start` slot | Icon Start | Instance swap | Any `sys-icon` instance |
| icon component in `icon-end` slot | Icon End | Instance swap | Any `sys-icon` instance |

#### sys-input

| Code attribute | Figma property name | Figma property type | Values |
|---|---|---|---|
| `type` | Type | Variant | Text, Email, Password, Number, Search, Tel, URL |
| `size="md"` | Size | Variant | SM, MD, LG |
| `disabled` | Disabled | Boolean | true / false |
| `readonly` | Read Only | Boolean | true / false |
| `required` | Required | Boolean | true / false |
| `error` | Error | Boolean | true / false |
| `placeholder` | Placeholder | Text | "Enter value..." |
| `label` | Label | Text | "Label" |
| `helper-text` | Helper Text | Text | "Helper text" |
| `error-text` | Error Text | Text | "Error message" |
| leading icon slot | Show Leading Icon | Boolean | true / false |
| trailing icon slot | Show Trailing Icon | Boolean | true / false |
| leading icon component | Leading Icon | Instance swap | Any `sys-icon` instance |
| trailing icon component | Trailing Icon | Instance swap | Any `sys-icon` instance |

#### General pattern

For any component, the mapping follows these rules:

1. **String attributes with enumerated values** (variant, size, type) become **Variant properties** in Figma.
2. **Boolean attributes** (disabled, loading, checked, open) become **Boolean properties** in Figma.
3. **Text content** (slot content, labels, placeholder text) become **Text properties** in Figma.
4. **Slot content that swaps components** (icons, avatars, custom content) become **Instance swap properties** in Figma.
5. **Slot visibility** (whether a slot is populated) becomes a **Boolean property** that toggles the slot container's visibility.

### 4.4 Auto-Layout Strategy

Every component uses Figma auto-layout, matching the CSS flexbox behavior in code.

| CSS property | Figma auto-layout equivalent |
|---|---|
| `display: inline-flex` | Auto-layout: Horizontal |
| `display: flex; flex-direction: column` | Auto-layout: Vertical |
| `gap: var(--sys-spacing-sm)` | Item spacing: `{semantic/spacing/inline/sm}` (variable) |
| `padding: var(--sys-spacing-sm) var(--sys-spacing-md)` | Padding: top/bottom `{semantic/spacing/inset/sm}`, left/right `{semantic/spacing/inset/md}` |
| `align-items: center` | Align items: Center |
| `justify-content: center` | Primary axis alignment: Center |
| `flex-grow: 1` | Fill container (on the child) |
| `min-height: 2.5rem` | Min height: 40 |

Figma auto-layout padding and gap values use **variable references**, not hardcoded numbers. This ensures that when spacing tokens change, components update automatically.

With the introduction of grid auto-layout flow in Figma (2025), layout components like `sys-grid` can use Figma's grid auto-layout to approximate CSS Grid behavior, though the mapping is not 1:1 -- Figma's grid support is a subset of CSS Grid.

### 4.5 Component Documentation

Each Figma component includes:

1. **Description field** on the main component: one-line summary matching the spec ("A polymorphic interactive control that renders as a button or anchor element").
2. **Link to code docs** in the description: URL to the Systema documentation site component page.
3. **Property descriptions**: Each component property has a description explaining its purpose and mapping to the code attribute.
4. **Usage annotations**: Sticky notes or annotation components on the component page showing do/don't examples, accessibility notes, and variant guidance.

---

## 5. Figma Code Connect

### 5.1 Overview

[Code Connect](https://github.com/figma/code-connect) maps Figma components to code so that Figma's Dev Mode shows production-ready HTML snippets instead of auto-generated markup.

Systema uses Code Connect with the HTML parser, which supports Web Components, Angular, Vue, and any framework using HTML syntax. Each component gets a `.figma.mjs` configuration file that lives alongside its source code.

### 5.2 Configuration

```json
// figma.config.json (project root)
{
  "codeConnect": {
    "parser": "html",
    "include": ["packages/components/src/**/*.figma.mjs"],
    "importPaths": {
      "@systema/*": "systema/*"
    }
  }
}
```

### 5.3 Component Mappings

#### sys-button

```javascript
// packages/components/src/button/sys-button.figma.mjs
import figma, { html } from '@figma/code-connect/html';

figma.connect(
  'https://figma.com/design/XXXXX/Systema?node-id=1234:5678', // Figma component URL
  {
    props: {
      variant: figma.enum('Variant', {
        Primary: 'primary',
        Secondary: 'secondary',
        Ghost: 'ghost',
        Danger: 'danger',
      }),
      size: figma.enum('Size', {
        SM: 'sm',
        MD: 'md',
        LG: 'lg',
      }),
      disabled: figma.boolean('Disabled'),
      loading: figma.boolean('Loading'),
      label: figma.string('Label'),
      showIconStart: figma.boolean('Show Icon Start'),
      iconStart: figma.instance('Icon Start'),
      showIconEnd: figma.boolean('Show Icon End'),
      iconEnd: figma.instance('Icon End'),
    },
    example: ({ variant, size, disabled, loading, label, showIconStart, iconStart, showIconEnd, iconEnd }) => html`\
<sys-button
  variant=${variant}
  size=${size}
  disabled=${disabled}
  loading=${loading}>
  ${showIconStart ? html`<span slot="icon-start">${iconStart}</span>` : ''}
  ${label}
  ${showIconEnd ? html`<span slot="icon-end">${iconEnd}</span>` : ''}
</sys-button>`,
    imports: ['import "systema/components/button";'],
  }
);
```

#### sys-input

```javascript
// packages/components/src/input/sys-input.figma.mjs
import figma, { html } from '@figma/code-connect/html';

figma.connect(
  'https://figma.com/design/XXXXX/Systema?node-id=2345:6789',
  {
    props: {
      size: figma.enum('Size', {
        SM: 'sm',
        MD: 'md',
        LG: 'lg',
      }),
      disabled: figma.boolean('Disabled'),
      required: figma.boolean('Required'),
      error: figma.boolean('Error'),
      label: figma.string('Label'),
      placeholder: figma.string('Placeholder'),
      helperText: figma.string('Helper Text'),
      errorText: figma.string('Error Text'),
    },
    example: ({ size, disabled, required, error, label, placeholder, helperText, errorText }) => html`\
<sys-input
  size=${size}
  disabled=${disabled}
  required=${required}
  error=${error}
  label="${label}"
  placeholder="${placeholder}"
  helper-text="${helperText}"
  error-text="${errorText}">
</sys-input>`,
    imports: ['import "systema/components/input";'],
  }
);
```

### 5.4 Publishing Code Connect

Code Connect files are published to Figma via the CLI:

```bash
npx figma connect publish
```

This command reads all `*.figma.mjs` files, validates them, and uploads the mappings to Figma. After publishing, any developer inspecting a Systema component in Dev Mode sees the mapped HTML snippet in the code panel.

**CI integration:** Publish Code Connect on every release alongside token sync:

```yaml
# Add to .github/workflows/sync-tokens-to-figma.yml
      - run: npx figma connect publish
        env:
          FIGMA_ACCESS_TOKEN: ${{ secrets.FIGMA_TOKEN }}
```

### 5.5 Auto-Generation from Custom Elements Manifest

Systema generates a [Custom Elements Manifest](https://custom-elements-manifest.open-ui.org/) as part of its build process. This manifest describes every component's attributes, properties, slots, events, and CSS custom properties.

Rather than manually writing every `.figma.mjs` file, a build script can generate Code Connect files from the Custom Elements Manifest:

```javascript
// scripts/generate-figma-connect.mjs
import manifest from '../custom-elements.json' assert { type: 'json' };

for (const module of manifest.modules) {
  for (const declaration of module.declarations) {
    if (declaration.customElement) {
      const tagName = declaration.tagName; // "sys-button"
      const attributes = declaration.attributes || [];
      const slots = declaration.slots || [];

      // Generate props from attributes
      const props = {};
      for (const attr of attributes) {
        if (attr.type?.text?.includes('|')) {
          // Enum attribute -> figma.enum()
          props[attr.name] = `figma.enum(...)`;
        } else if (attr.type?.text === 'boolean') {
          props[attr.name] = `figma.boolean(...)`;
        } else {
          props[attr.name] = `figma.string(...)`;
        }
      }
      // ... generate .figma.mjs file
    }
  }
}
```

This reduces maintenance burden as components evolve. The generated files need manual review for Figma-specific property names (which may differ from code attribute names), but the scaffolding is automated.

---

## 6. Design-to-Code Workflow

### 6.1 Designer Workflow

1. **Start from the library.** Designers drag Systema components from the published Figma library. Components come pre-wired with variables, auto-layout, and correct default properties.
2. **Customize via properties.** Adjust variant, size, text, and icon properties in the right panel. All customization happens through component properties -- no detaching.
3. **Use variables for custom values.** Any color, spacing, or radius override uses a Systema variable. Raw hex values and hardcoded numbers are flagged by the "Check designs" linter.
4. **Switch modes for dark theme.** Apply the "Dark" mode to frames or sections to preview dark theme behavior. Variables automatically resolve to dark-mode values.
5. **Mark ready for dev.** Use Figma's "Ready for dev" status. This triggers the "Check designs" linter, which verifies that all values reference variables.

### 6.2 Developer Workflow

1. **Inspect in Dev Mode.** Open the Figma file in Dev Mode. Select a component.
2. **Read the code snippet.** The Code Connect panel shows the correct `<sys-button variant="primary" size="md">Label</sys-button>` markup with the exact attributes matching the designer's configuration.
3. **Copy and paste.** The snippet is production-ready. Import the component module and paste the HTML.
4. **Check token names.** The Properties panel shows variable names (e.g., `semantic/color/primary`) instead of raw hex values. These map directly to CSS custom properties (`--sys-color-primary`).
5. **Reference specs.** The component description in Figma links to the full documentation page with API reference, accessibility notes, and usage examples.

### 6.3 Handoff Workflow

```
Designer                          Developer
   |                                  |
   | 1. Build UI with sys-* components
   |                                  |
   | 2. Mark "Ready for dev" -------->|
   |                                  |
   |                                  | 3. Open in Dev Mode
   |                                  |
   |                                  | 4. See Code Connect snippets:
   |                                  |    <sys-button variant="primary">
   |                                  |      <sys-icon slot="icon-start"
   |                                  |        name="save"></sys-icon>
   |                                  |      Save Changes
   |                                  |    </sys-button>
   |                                  |
   |                                  | 5. See token names in Properties:
   |                                  |    Fill: semantic/color/primary
   |                                  |    -> --sys-color-primary
   |                                  |
   |                                  | 6. Copy snippet, import module, ship
```

### 6.4 Token Inspection

When a developer selects a layer in Dev Mode, the Inspect panel shows:

- **Variable name:** `semantic/color/primary` (not `#3b6edb`)
- **Alias chain:** `semantic/color/primary` -> `primitive/color/blue-500`
- **Resolved value:** `#3b6edb` (the sRGB hex)
- **Code equivalent:** `var(--sys-color-primary)` (shown via Code Connect annotations)

This means developers never need to look up which CSS variable corresponds to a Figma color. The variable names are consistent across both tools because they derive from the same DTCG JSON source.

---

## 7. Figma Plugin (Optional)

### 7.1 Should Systema Build a Plugin?

**Recommendation: No, not initially.** The combination of Figma Variables, Token Studio, and Code Connect covers 90% of the design-system-to-Figma integration surface. A custom plugin adds maintenance burden (Figma Plugin API updates, security reviews, distribution) without clear ROI until the system reaches maturity.

**Build a plugin when:**
- The OKLCH palette generation workflow becomes a frequent designer need (generating new brand palettes from seed colors directly in Figma).
- Accessibility checking in Figma becomes insufficient with built-in tools and third-party plugins.
- The system has more than 50 active designer users who would benefit from a dedicated tool.

### 7.2 Plugin Scope (If Built)

#### MVP Features

| Feature | Description | Complexity |
|---|---|---|
| **Seed Color Explorer** | Enter a seed color, preview the generated OKLCH palette, apply as Figma variables | Medium |
| **Contrast Checker** | Select two layers, compute WCAG 2.2 and APCA contrast ratios using OKLCH lightness | Low |
| **Token Inspector** | Select a layer, show all applied Systema tokens with their code equivalents (`--sys-*` names) | Low |

#### Full-Featured (Later)

| Feature | Description | Complexity |
|---|---|---|
| **Theme Generator** | Generate a complete brand theme from 1-3 seed colors, create all primitive + semantic variables | High |
| **Migration Assistant** | Scan a file for raw values and suggest Systema variable replacements | Medium |
| **Accessibility Audit** | Full-page scan for contrast violations, missing alt text, touch target sizes | High |

### 7.3 Technology

Figma plugins use:
- **Main thread:** JavaScript with access to the Figma Plugin API (read/write the document model).
- **UI thread:** An iframe with any HTML/CSS/JS. Systema would use Lit for the plugin UI (dogfooding the design system, though without shadow DOM since Figma's plugin iframe has constraints).
- **Build:** Bundled with esbuild or Vite. Plugin output is a single `code.js` (main thread) and `ui.html` (UI thread).

For OKLCH calculations in the plugin, use Culori (12 KB) -- it runs in both the main thread and the UI iframe.

### 7.4 Alternative: Token Studio + Systema Config

Instead of a custom plugin, teams can use Token Studio with a Systema-specific configuration:

1. **Predefined token sets** in the repository that Token Studio reads.
2. **Token Studio themes** mapping to Systema's light/dark/brand modes.
3. **Git sync** configured to push changes to the `tokens/` directory.

This approach leverages Token Studio's existing Figma integration, community support, and ongoing maintenance -- none of which Systema needs to provide.

---

## 8. AI Integration

### 8.1 Figma MCP Server

Figma provides an [official MCP server](https://github.com/figma/mcp-server-guide) that exposes file contents to AI coding assistants via the Model Context Protocol. When configured, AI tools (Claude Code, Cursor, GitHub Copilot, Windsurf) can read Figma designs and generate code based on the actual component structure.

**Setup:**

```json
// .cursor/mcp.json or equivalent
{
  "mcpServers": {
    "figma": {
      "command": "npx",
      "args": ["-y", "@figma/mcp-server"],
      "env": {
        "FIGMA_ACCESS_TOKEN": "<personal-access-token>"
      }
    }
  }
}
```

**What the MCP server provides:**

| Tool | Description |
|---|---|
| `get_code` | Returns structured data about a selected Figma node, including component properties, applied variables, and Code Connect mappings |
| `get_image` | Returns a rendered image of a Figma node for visual reference |
| `get_variables` | Returns variable definitions from the file, including collections, modes, and values |

When Systema's Code Connect mappings are published, the MCP server returns the actual `<sys-button>` HTML instead of generic Figma layer descriptions. This grounds the AI in real component APIs.

### 8.2 Custom Elements Manifest MCP Server

Separately from Figma, Systema can expose its component APIs to AI tools via a Custom Elements Manifest MCP server.

```json
// .cursor/mcp.json
{
  "mcpServers": {
    "figma": { "..." : "..." },
    "systema": {
      "command": "npx",
      "args": ["-y", "@anthropic/custom-elements-mcp-server"],
      "env": {
        "MANIFEST_PATH": "./custom-elements.json"
      }
    }
  }
}
```

This server lets AI tools query:
- Available components and their tag names
- Attributes, properties, and their types
- Slots and their expected content
- CSS custom properties for theming
- Events and their detail types

### 8.3 Combined Workflow

When both MCP servers are configured, an AI assistant can:

1. **Read the Figma design** via the Figma MCP server to understand what the designer intended (layout, colors, component choices).
2. **Query the component API** via the Custom Elements Manifest MCP server to know the exact attributes, slots, and properties available.
3. **Generate correct HTML** that uses `<sys-*>` components with valid attributes, proper slot usage, and appropriate token-based styling.

Example prompt and result:

```
User: "Implement the login form from the Figma design at [Figma link]"

AI reads Figma design via MCP:
  - Frame with vertical layout
  - sys-input (Label: "Email", Type: Email, Required: true)
  - sys-input (Label: "Password", Type: Password, Required: true)
  - sys-button (Variant: Primary, Size: LG, Label: "Sign In")

AI queries Custom Elements Manifest via MCP:
  - sys-input accepts: type, label, placeholder, required, error, helper-text, error-text
  - sys-button accepts: variant, size, disabled, loading, type

AI generates:
  <form>
    <sys-input type="email" label="Email" required></sys-input>
    <sys-input type="password" label="Password" required></sys-input>
    <sys-button variant="primary" size="lg" type="submit">Sign In</sys-button>
  </form>
```

### 8.4 AI Tool Configuration

| Tool | MCP support | Configuration |
|---|---|---|
| Claude Code | Native MCP support | `.claude/mcp.json` in project root |
| Cursor | Native MCP support | `.cursor/mcp.json` in project root |
| GitHub Copilot (VS Code) | MCP via extensions | VS Code MCP extension settings |
| Windsurf | Native MCP support | `.windsurf/mcp.json` in project root |

---

## 9. Maintenance & Governance

### 9.1 Ownership

| Asset | Owner | Responsibility |
|---|---|---|
| `.tokens.json` files | Engineering (code team) | Author, validate, version, release |
| Figma variables | Engineering (automated sync) | Pushed by CI, not manually edited for production |
| Figma components | Design team | Build and maintain component masters in Figma |
| Figma text/effect styles | Engineering (automated sync) | Pushed by CI from typography/elevation tokens |
| Code Connect files | Engineering | Authored alongside component code |
| Figma library publishing | Design team | Publish after verifying synced variables + components |

The design team owns the visual quality of the Figma library. The engineering team owns the data (tokens, variables, Code Connect). Neither team can ship changes that affect the other without coordination.

### 9.2 Update Process

When tokens change in code:

1. **PR is merged** with token changes in `.tokens.json` files.
2. **Release is tagged** (e.g., `v1.3.0`).
3. **CI runs the sync pipeline:**
   - Style Dictionary builds all platform outputs.
   - Figma sync script pushes updated variables to Figma.
   - Code Connect is republished.
4. **Design team is notified** via Slack (or equivalent) with a changelog summary:
   ```
   Systema v1.3.0 tokens synced to Figma:
   - Updated: semantic/color/primary (Light: #3b6edb -> #2d5fc9)
   - Added: semantic/color/warning-subtle
   - Added: component/badge/background
   ```
5. **Design team publishes** the Figma library after verifying the changes look correct.
6. **Downstream Figma files** pick up the update through Figma's library update mechanism.

### 9.3 Version Tagging

The Figma library version matches the npm package version. Figma does not have formal semantic versioning, but the library description and cover page display the current version:

| Systema npm version | Figma library description |
|---|---|
| `1.0.0` | "Systema Design System v1.0.0" |
| `1.3.0` | "Systema Design System v1.3.0" |
| `2.0.0-beta.1` | "Systema Design System v2.0.0-beta.1 (BREAKING)" |

For major versions, the Figma library description includes a "BREAKING" label and the changelog page in Figma documents what changed.

### 9.4 Breaking Change Communication

Breaking changes (removed tokens, renamed tokens, changed component APIs) follow this process:

1. **Deprecation notice.** The token or component property is marked as deprecated in the `.tokens.json` `$description` field and in the Figma component description. A deprecation notice is added to both.
2. **Deprecation period.** One minor version cycle. Deprecated tokens remain functional.
3. **Removal.** The next major version removes the deprecated token. The Figma sync script removes the corresponding variable.
4. **Migration guide.** Published in the changelog and linked from the Figma library description.

For token renames, the sync script supports an alias mapping file:

```json
// scripts/figma-sync/renames.json
{
  "semantic/color/accent": "semantic/color/secondary",
  "semantic/spacing/gap": "semantic/spacing/gutter/md"
}
```

The sync script creates the new variable and updates references, but leaves the old variable in place (marked with a "(deprecated)" suffix in the name) until the next major version.

### 9.5 Figma Branching Strategy

For major version work that involves breaking changes to tokens or components:

1. **Create a Figma branch** named `v2.0` (or equivalent).
2. **Sync v2 tokens** to the branch using the sync script with the branch file key.
3. **Build v2 components** on the branch.
4. **Review the branch** with the design and engineering teams.
5. **Merge the branch** when v2.0.0 is released in code.

Figma branches are not Git branches. They are a separate concept within Figma, limited to a single level (no branch-of-branch). The branch must be merged or discarded before the next major version cycle begins.

For minor and patch releases, no Figma branching is needed. The sync pipeline updates variables in the main file directly.

### 9.6 Audit and Health Checks

On a quarterly cadence, the design systems team runs a health check:

| Check | Tool | Action |
|---|---|---|
| All Figma variables match code tokens | Sync script `--dry-run` | Fix any drift |
| All components use variables (no raw values) | Figma "Check designs" linter | Replace raw values with variable references |
| Code Connect is up to date | `npx figma connect publish --dry-run` | Republish if components changed |
| Component property names match code attributes | Manual review | Update Figma properties or Code Connect mappings |
| Library adoption rate | Figma analytics | Track how many downstream files use the library |
| Token coverage | Custom script | Ensure all semantic tokens have Figma variable equivalents |

---

## Appendix: Tool Versions and Requirements

| Tool | Minimum Version | Requirement |
|---|---|---|
| Figma | Enterprise plan | Variables REST API requires Enterprise |
| Figma Variables REST API | v1 | POST /v1/files/:key/variables |
| Style Dictionary | 5.x | DTCG support, custom formats |
| Code Connect CLI | Latest | `@figma/code-connect` npm package |
| Token Studio (optional) | Latest | W3C DTCG format support (now default) |
| Node.js | 22.x | ES modules, fetch API |
| Culori | 4.x | OKLCH to sRGB conversion |

For teams not on Figma Enterprise (which is required for the Variables REST API), the Token Studio plugin workflow is the primary integration path. Token Studio works on all paid Figma plans and provides bidirectional sync through its Git integration.
