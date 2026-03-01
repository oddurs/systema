# Icon System Specification

This document is the definitive specification for Systema's icon system. It covers icon design rules, the complete icon catalog, the SVG optimization pipeline, all distribution formats, `sys-icon` integration, sizing, accessibility, custom icon authoring, the build pipeline, and performance characteristics.

---

## Table of Contents

1. [Philosophy & Approach](#1-philosophy--approach)
2. [Icon Design Specifications](#2-icon-design-specifications)
3. [Icon Catalog](#3-icon-catalog)
4. [SVG Optimization Pipeline](#4-svg-optimization-pipeline)
5. [Distribution Formats](#5-distribution-formats)
6. [sys-icon Integration](#6-sys-icon-integration)
7. [Icon Sizing System](#7-icon-sizing-system)
8. [Accessibility](#8-accessibility)
9. [Custom Icon Authoring Guide](#9-custom-icon-authoring-guide)
10. [Build Pipeline](#10-build-pipeline)
11. [Performance](#11-performance)

---

## 1. Philosophy & Approach

Systema ships its own icon library as the `@systema/icons` package. Icons are designed for UI use cases -- not illustration -- and are optimized for 16px, 20px, and 24px rendering grids.

### Core Principles

- **Pure SVG.** Every icon is a single SVG file. No icon fonts, no PNGs, no external image dependencies.
- **currentColor everywhere.** Icons inherit text color from their parent. No embedded colors. This guarantees correct behavior in light mode, dark mode, forced colors, and any custom theme.
- **Tree-shakeable by default.** Individual icon imports add only the bytes for that icon. No icon you do not use ends up in the bundle.
- **Framework-agnostic.** Icons work as raw SVGs, as ES module imports, as a sprite sheet, and inside the `sys-icon` Web Component. They are not coupled to Lit, React, or any framework.
- **`sys-icon` is the primary consumer** but is not required. Icons work without it in any HTML context.

### Distribution Formats

Icons are available in four formats:

| Format | Use case |
|--------|----------|
| Raw SVG files | Any context: HTML, email, native apps, design tools |
| ES module exports | Bundled applications (tree-shakeable, zero network requests) |
| SVG sprite sheet | CDN / no-bundler usage (single HTTP request for all icons) |
| Lit `TemplateResult` | Direct use inside Lit component `render()` methods |

A companion package, `@systema/icons-react`, provides auto-generated React wrapper components.

---

## 2. Icon Design Specifications

Every icon in `@systema/icons` follows these design rules. Icons that violate any rule are rejected by the build-time validation step.

### 2.1 Grid & Safe Area

- **Base grid**: 24 x 24 pixels.
- **Safe area padding**: 1.5px on all sides. The visible content area is 21 x 21 pixels, centered on the grid. No stroke or fill may extend into the 1.5px padding zone.
- **viewBox**: Always `"0 0 24 24"`. No exceptions.

### 2.2 Stroke Style

- **Stroke width**: 1.5px at 24px rendering size.
- **Line caps**: `round`.
- **Line joins**: `round`.
- **Fill**: `none` for outline variant. Outline icons are stroke-only.

### 2.3 Optical Sizing

Icons are designed at 24px but must remain clear at smaller sizes. Stroke weights are adjusted for optical clarity:

| Rendering size | Stroke width | Rationale |
|----------------|-------------|-----------|
| 16px (sm) | 1.25px | Heavier relative stroke prevents visual thinning at small sizes |
| 20px (md) | 1.5px | Matches the design grid |
| 24px (lg) | 1.5px | Base design size |

Optical sizing is implemented via the icon source SVGs: the 24px source uses 1.5px strokes. The `sys-icon` component scales the SVG via CSS `width`/`height`, and the vector nature of SVG preserves clarity at all sizes. For icons that require hand-tuned adjustments at 16px (particularly dense icons with fine detail), dedicated 16px variant SVGs may be provided in `packages/icons/src/svg-16/`.

### 2.4 Fill Variants

Every icon has two variants:

| Variant | Description | File location |
|---------|-------------|---------------|
| **Outline** (default) | Stroke-based, no fill. Used for default UI chrome. | `src/svg/{name}.svg` |
| **Filled** | Solid fill with no stroke. Used for active/selected states (e.g., a filled star for "favorited"). | `src/svg-filled/{name}.svg` |

Both variants share the same visual metaphor, grid placement, and bounding box. The filled variant must be recognizably the same icon as the outline variant.

### 2.5 Consistency Rules

| Rule | Requirement |
|------|-------------|
| Color | `stroke="currentColor"` (outline) or `fill="currentColor"` (filled). No hardcoded colors, no gradients, no opacity values. |
| viewBox | `"0 0 24 24"` on every icon. |
| Root element | `<svg>` with no `transform` attribute. No `width` or `height` attributes (sized via CSS). |
| Centering | Visual center of the icon must align with the geometric center of the 24px grid. Optically adjusted where necessary (e.g., play triangle shifted slightly right). |
| Minimum detail | No stroke, gap, or shape smaller than 2px at 24px rendering. Details below 2px are invisible or muddy at 16px. |
| Path direction | Paths wind clockwise. Cutouts wind counter-clockwise. (Standard SVG fill-rule behavior.) |
| Decimal precision | Coordinates rounded to 2 decimal places maximum. |

### 2.6 Naming Convention

- **Format**: kebab-case. Lowercase letters, digits, and hyphens only.
- **No prefix**: Icon names do not include `sys-` or `icon-`. The prefix is added by the sprite sheet generator (`sys-icon-{name}` for sprite symbol IDs).
- **Directional icons**: Use explicit direction (`arrow-right`, not `arrow-forward`). Directional icons use `flip-rtl` on `sys-icon` to mirror automatically in RTL contexts.
- **State variants**: Use suffixes (`bell-off`, `eye-off`, `volume-mute`).
- **Compound names**: Read left-to-right as `{object}-{modifier}` (e.g., `user-plus`, `file-text`, `chart-bar`).

### 2.7 Categories

Every icon belongs to exactly one category. Categories are used for documentation, search, and the Figma library organization. They have no effect on the technical output.

---

## 3. Icon Catalog

The complete set of icons shipped with `@systema/icons`, organized by category. Each icon has both outline and filled variants unless otherwise noted.

### Navigation (22 icons)

| Name | Description |
|------|-------------|
| `arrow-up` | Upward arrow |
| `arrow-down` | Downward arrow |
| `arrow-left` | Leftward arrow (flip-rtl) |
| `arrow-right` | Rightward arrow (flip-rtl) |
| `arrow-up-right` | Diagonal arrow for external links |
| `arrow-up-left` | Diagonal arrow (flip-rtl) |
| `chevron-up` | Small upward chevron |
| `chevron-down` | Small downward chevron |
| `chevron-left` | Small leftward chevron (flip-rtl) |
| `chevron-right` | Small rightward chevron (flip-rtl) |
| `chevrons-left` | Double leftward chevron for pagination (flip-rtl) |
| `chevrons-right` | Double rightward chevron for pagination (flip-rtl) |
| `menu` | Hamburger menu (three horizontal lines) |
| `x` | Close / dismiss (diagonal cross) |
| `more-horizontal` | Horizontal ellipsis (three dots) |
| `more-vertical` | Vertical ellipsis (three dots) |
| `home` | House shape for home/dashboard navigation |
| `search` | Magnifying glass |
| `filter` | Funnel shape for filtering |
| `sort-ascending` | Bars ascending in height |
| `sort-descending` | Bars descending in height |
| `expand` | Outward-pointing arrows (fullscreen / expand) |
| `collapse` | Inward-pointing arrows (exit fullscreen / collapse) |

### Actions (24 icons)

| Name | Description |
|------|-------------|
| `plus` | Addition / create new |
| `minus` | Subtraction / remove |
| `check` | Checkmark for confirmation |
| `x-circle` | Circled X for cancel / clear |
| `edit` | Pencil for edit mode |
| `trash` | Trash can for delete |
| `copy` | Overlapping rectangles for copy to clipboard |
| `clipboard` | Clipboard for paste |
| `clipboard-check` | Clipboard with checkmark for copied confirmation |
| `download` | Downward arrow into tray |
| `upload` | Upward arrow from tray |
| `share` | Share / external share |
| `send` | Paper plane for send |
| `refresh` | Circular arrows for refresh / reload |
| `undo` | Counter-clockwise arrow (flip-rtl) |
| `redo` | Clockwise arrow (flip-rtl) |
| `save` | Floppy disk for save |
| `print` | Printer |
| `lock` | Closed padlock |
| `unlock` | Open padlock |
| `link` | Chain link for hyperlink |
| `unlink` | Broken chain link |
| `settings` | Gear / cog for settings |
| `sliders` | Horizontal slider controls for adjustments |

### Communication (10 icons)

| Name | Description |
|------|-------------|
| `mail` | Envelope for email |
| `mail-open` | Open envelope |
| `message-circle` | Round speech bubble |
| `message-square` | Square speech bubble |
| `phone` | Telephone handset |
| `video` | Video camera |
| `bell` | Notification bell |
| `bell-off` | Muted notification bell (with slash) |
| `at-sign` | @ symbol |
| `hash` | # symbol for tags / channels |

### Content (16 icons)

| Name | Description |
|------|-------------|
| `file` | Blank document |
| `file-text` | Document with text lines |
| `file-plus` | Document with plus sign for new file |
| `folder` | Closed folder |
| `folder-open` | Open folder |
| `image` | Landscape photo placeholder |
| `film` | Film strip for video content |
| `music` | Music note |
| `book` | Open book |
| `book-open` | Spread-open book |
| `bookmark` | Ribbon bookmark |
| `tag` | Price tag / label |
| `flag` | Flag for marking / reporting |
| `archive` | Archive box |
| `paperclip` | Paperclip for attachments |
| `calendar` | Calendar page |
| `clock` | Clock face for time |

### Data Display (12 icons)

| Name | Description |
|------|-------------|
| `chart-bar` | Vertical bar chart |
| `chart-line` | Line chart with trend |
| `chart-pie` | Pie / donut chart |
| `trending-up` | Upward trend arrow |
| `trending-down` | Downward trend arrow |
| `database` | Stacked cylinders for database |
| `table` | Grid table |
| `grid` | Grid layout (2x2 or 3x3) |
| `list` | Bulleted list |
| `list-ordered` | Numbered list |
| `layers` | Stacked layers |
| `columns` | Multi-column layout |

### Devices & Connectivity (12 icons)

| Name | Description |
|------|-------------|
| `monitor` | Desktop monitor |
| `smartphone` | Mobile phone |
| `tablet` | Tablet device |
| `laptop` | Laptop computer |
| `speaker` | Audio speaker |
| `headphones` | Over-ear headphones |
| `camera` | Photo camera |
| `wifi` | Wi-Fi signal bars |
| `wifi-off` | Disabled Wi-Fi |
| `bluetooth` | Bluetooth symbol |
| `cpu` | Processor chip |
| `hard-drive` | Storage drive |

### People (8 icons)

| Name | Description |
|------|-------------|
| `user` | Single person silhouette |
| `users` | Multiple person silhouettes |
| `user-plus` | Person with plus sign (add user) |
| `user-minus` | Person with minus sign (remove user) |
| `user-check` | Person with checkmark (verified user) |
| `user-circle` | Person inside a circle (avatar placeholder) |
| `smile` | Smiling face |
| `frown` | Frowning face |

### Status & Feedback (14 icons)

| Name | Description |
|------|-------------|
| `check-circle` | Circled checkmark for success |
| `x-circle` | Circled X for error (shared with Actions) |
| `alert-triangle` | Warning triangle with exclamation |
| `alert-circle` | Warning circle with exclamation |
| `info` | Information circle with "i" |
| `help-circle` | Help circle with question mark |
| `ban` | Circle with diagonal line for prohibited |
| `shield` | Shield outline for security |
| `shield-check` | Shield with checkmark for verified/secure |
| `zap` | Lightning bolt for instant/power |
| `loader` | Spinning loader (animated via CSS) |
| `hourglass` | Hourglass for waiting |
| `thumbs-up` | Thumbs up for positive feedback |
| `thumbs-down` | Thumbs down for negative feedback |

### Media Controls (10 icons)

| Name | Description |
|------|-------------|
| `play` | Right-pointing triangle for play |
| `pause` | Two vertical bars for pause |
| `stop` | Square for stop |
| `skip-forward` | Skip to next track (flip-rtl) |
| `skip-back` | Skip to previous track (flip-rtl) |
| `volume` | Speaker with sound waves (full volume) |
| `volume-1` | Speaker with single sound wave (low volume) |
| `volume-mute` | Speaker with X (muted) |
| `maximize` | Expand to fullscreen (corner arrows) |
| `minimize` | Exit fullscreen (inward corner arrows) |

### Miscellaneous (20 icons)

| Name | Description |
|------|-------------|
| `sun` | Sun with rays for light mode |
| `moon` | Crescent moon for dark mode |
| `star` | Five-pointed star for favorites/ratings |
| `heart` | Heart shape for likes/favorites |
| `eye` | Open eye for visibility/preview |
| `eye-off` | Eye with slash for hidden |
| `globe` | Globe/earth for internationalization/web |
| `map-pin` | Map pin for location |
| `code` | Angle brackets `</>` for code |
| `terminal` | Terminal/command prompt |
| `package` | Box for packages/deliveries |
| `gift` | Gift box |
| `key` | Key for authentication/access |
| `log-in` | Arrow entering a door (flip-rtl) |
| `log-out` | Arrow leaving a door (flip-rtl) |
| `external-link` | Box with outward arrow for external links |
| `rotate-cw` | Clockwise rotation arrow |
| `rotate-ccw` | Counter-clockwise rotation arrow |
| `scissors` | Scissors for cut |
| `type` | "T" letterform for text/typography |

### Total: ~148 icons

All 148 icons are available in both outline and filled variants, yielding ~296 SVG files in the distribution.

---

## 4. SVG Optimization Pipeline

### 4.1 Source Files

Hand-crafted SVGs live in `packages/icons/src/svg/` (outline) and `packages/icons/src/svg-filled/` (filled). Designers export from Figma using the Systema icon template (see Section 9) and commit the SVGs to the repository.

### 4.2 SVGO Configuration

All icons are processed through SVGO at build time with the following configuration:

```javascript
// packages/icons/svgo.config.js
export default {
  multipass: true,
  plugins: [
    // Remove non-essential metadata
    'removeDoctype',
    'removeXMLProcInst',
    'removeComments',
    'removeMetadata',
    'removeEditorsNSData',
    'removeTitle',
    'removeDesc',
    'removeEmptyAttrs',
    'removeEmptyContainers',
    'removeEmptyText',

    // Structural optimization
    'collapseGroups',
    'convertTransform',
    'removeUselessStrokeAndFill',
    'removeUnusedNS',
    'cleanupIds',
    'removeHiddenElems',

    // Shape and path optimization
    {
      name: 'convertShapeToPath',
      params: { convertArcs: true },
    },
    'mergePaths',
    {
      name: 'convertPathData',
      params: {
        floatPrecision: 2,
        transformPrecision: 2,
      },
    },

    // Enforce icon standards on the root <svg> element
    {
      name: 'addAttributesToSVGElement',
      params: {
        attributes: [
          { fill: 'none' },
          { stroke: 'currentColor' },
          { 'stroke-width': '1.5' },
          { 'stroke-linecap': 'round' },
          { 'stroke-linejoin': 'round' },
        ],
      },
    },

    // Remove width/height (sized via CSS)
    'removeDimensions',

    // Ensure viewBox is present
    {
      name: 'addAttributesToSVGElement',
      params: {
        attributes: [{ viewBox: '0 0 24 24' }],
      },
    },

    // Do NOT remove viewBox
    {
      name: 'removeViewBox',
      active: false,
    },
  ],
};
```

For **filled** variants, the SVGO config overrides the root attributes:

```javascript
// Filled variant: fill replaces stroke
{
  name: 'addAttributesToSVGElement',
  params: {
    attributes: [
      { fill: 'currentColor' },
      { stroke: 'none' },
    ],
  },
}
```

### 4.3 Build-Time Validation

The `validate.ts` script runs after SVGO optimization and rejects any icon that fails these checks:

| Check | Rule | Error if violated |
|-------|------|-------------------|
| viewBox | Must be `"0 0 24 24"` | `INVALID_VIEWBOX: {file} has viewBox="{actual}"` |
| Hardcoded colors | No `fill` or `stroke` attribute with a color value other than `currentColor` or `none` | `HARDCODED_COLOR: {file} contains {attribute}="{value}"` |
| File size | Optimized SVG must be < 500 bytes | `FILE_TOO_LARGE: {file} is {size} bytes (limit: 500)` |
| Naming | File name must match `[a-z0-9]+(-[a-z0-9]+)*\.svg` | `INVALID_NAME: {file} does not match naming convention` |
| Filled variant | Every outline icon must have a corresponding filled variant | `MISSING_FILLED: {file} has no filled variant` |
| Width/height | Root `<svg>` must not have `width` or `height` attributes | `HAS_DIMENSIONS: {file} has explicit width/height` |
| Transforms | Root `<svg>` must not have a `transform` attribute | `ROOT_TRANSFORM: {file} has transform on root` |
| No scripts | No `<script>` elements or inline event handlers | `UNSAFE_CONTENT: {file} contains scripting` |

Validation runs in CI. A single failure blocks the build.

---

## 5. Distribution Formats

### 5.1 Raw SVG Files

Optimized SVGs are published as static files in the package:

```
@systema/icons/svg/arrow-right.svg
@systema/icons/svg/check.svg
@systema/icons/svg/filled/arrow-right.svg
@systema/icons/svg/filled/check.svg
```

Usage in plain HTML:

```html
<img src="node_modules/@systema/icons/svg/arrow-right.svg" alt="Arrow right" />
```

Or inline via a build tool:

```html
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"
     stroke-linecap="round" stroke-linejoin="round">
  <path d="M5 12h14M12 5l7 7-7 7"/>
</svg>
```

### 5.2 ES Module Exports (Tree-Shakeable)

Each icon is an ES module that exports a function returning a Lit `svg` tagged template literal (`SVGTemplateResult`). This integrates directly with Lit components without HTML parsing overhead.

#### Barrel import (all named exports)

```typescript
import { ArrowRight, ChevronDown, Check } from '@systema/icons';
```

The barrel `index.js` re-exports all icons as named exports. Bundlers tree-shake unused icons.

#### Per-icon deep import (smallest possible bundle)

```typescript
import { ArrowRight } from '@systema/icons/arrow-right';
import { ArrowRightFilled } from '@systema/icons/arrow-right/filled';
```

Deep imports guarantee that only the imported icon's code is included, regardless of bundler tree-shaking capability.

#### Export shape

Each export is a zero-argument function returning an `SVGTemplateResult`:

```typescript
// Generated: packages/icons/dist/arrow-right.js
import { svg } from 'lit';

export function ArrowRight() {
  return svg`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M5 12h14M12 5l7 7-7 7"/>
  </svg>`;
}
```

Naming convention: PascalCase function name matching the kebab-case file name. `arrow-right` becomes `ArrowRight`. Filled variants append `Filled`: `ArrowRightFilled`.

### 5.3 SVG Sprite Sheet

A single SVG file containing all icons as `<symbol>` elements, generated at build time:

```xml
<!-- packages/icons/dist/sprite.svg -->
<svg xmlns="http://www.w3.org/2000/svg" style="display:none">
  <symbol id="sys-icon-arrow-right" viewBox="0 0 24 24">
    <path d="M5 12h14M12 5l7 7-7 7" fill="none" stroke="currentColor"
      stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  </symbol>
  <symbol id="sys-icon-check" viewBox="0 0 24 24">
    <!-- ... -->
  </symbol>
  <!-- ~148 outline + ~148 filled symbols -->
</svg>
```

Usage in HTML:

```html
<!-- Load sprite sheet once (inject into page) -->
<script>
  fetch('https://cdn.example.com/@systema/icons/sprite.svg')
    .then(r => r.text())
    .then(sprite => {
      const div = document.createElement('div');
      div.hidden = true;
      div.innerHTML = sprite;
      document.body.prepend(div);
    });
</script>

<!-- Reference by symbol ID -->
<svg width="24" height="24" aria-hidden="true">
  <use href="#sys-icon-arrow-right" />
</svg>
```

Symbol IDs follow the pattern `sys-icon-{name}` for outline and `sys-icon-{name}-filled` for filled variants. This matches the `sys-icon` component's internal `<use>` reference format (see Section 6).

**Sprite sheet size**: ~30KB gzipped for all ~296 symbols (outline + filled).

### 5.4 Lit TemplateResult

For direct embedding inside Lit component `render()` methods without the `sys-icon` wrapper:

```typescript
import { iconArrowRight } from '@systema/icons/lit';
import { iconCheckFilled } from '@systema/icons/lit/filled';

render() {
  return html`
    <button class="my-button">
      ${iconArrowRight()} Next
    </button>
  `;
}
```

The `@systema/icons/lit` entry point exports functions prefixed with `icon` in camelCase: `iconArrowRight`, `iconChevronDown`, etc. Each function returns an `SVGTemplateResult` identical to the ES module export.

### 5.5 React Components (via @systema/icons-react)

Auto-generated React wrapper components from the SVG source:

```tsx
import { ArrowRight, Check, X } from '@systema/icons-react';

function MyComponent() {
  return (
    <button>
      <ArrowRight size={20} className="icon" aria-hidden="true" />
      Next
    </button>
  );
}
```

Each React component accepts these props:

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `size` | `number \| string` | `24` | Width and height in pixels (or a CSS value). |
| `color` | `string` | `'currentColor'` | Stroke color (outline) or fill color (filled). |
| `strokeWidth` | `number` | `1.5` | Stroke width (outline variants only). |
| `className` | `string` | `undefined` | CSS class name. |
| `style` | `CSSProperties` | `undefined` | Inline styles. |
| `aria-hidden` | `boolean \| 'true' \| 'false'` | `'true'` | Whether the icon is hidden from assistive technology. |
| `aria-label` | `string` | `undefined` | Accessible label (sets `role="img"` when provided). |

React components are generated by the `generate-react.ts` build script and published as the separate `@systema/icons-react` package.

---

## 6. sys-icon Integration

The `sys-icon` Web Component (specified in [foundation-components.md](./foundation-components.md)) is the primary way to consume icons in Systema. This section defines how `sys-icon` resolves and renders icons from `@systema/icons`.

### 6.1 Usage Patterns

#### By name (loads from icon registry or sprite sheet)

```html
<sys-icon name="arrow-right"></sys-icon>
```

#### Filled variant

```html
<sys-icon name="arrow-right" filled></sys-icon>
```

When the `filled` boolean attribute is present, `sys-icon` appends `-filled` to the sprite symbol ID (`sys-icon-arrow-right-filled`) and looks up the filled variant in the icon registry.

#### Custom size

```html
<sys-icon name="check" size="16"></sys-icon>
<sys-icon name="check" size="sm"></sys-icon>
```

Numeric values are interpreted as pixels. Named sizes (`xs`, `sm`, `md`, `lg`, `xl`, `2xl`) map to the sizing system (see Section 7).

#### Custom SVG via slot

```html
<sys-icon label="Custom logo">
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
    <path d="M12 2L2 7l10 5 10-5-10-5z"/>
  </svg>
</sys-icon>
```

Slotted SVGs take highest priority. The component wraps the slotted SVG in the `icon` part container and applies sizing.

#### Via src URL

```html
<sys-icon src="/icons/custom-brand.svg" label="Brand logo"></sys-icon>
```

The `src` attribute fetches an external SVG via `fetch()`, sanitizes it (removes `<script>` tags and event handler attributes), and injects it inline. Responses are cached in a module-level `Map` so each URL is fetched only once per page.

### 6.2 Icon Resolution Priority

When multiple sources are provided, `sys-icon` resolves in this order:

1. **Slotted SVG** (default slot content) -- highest priority
2. **`src` attribute** (external URL fetch)
3. **`name` attribute** -- checked against registered icon library, then sprite sheet

### 6.3 Icon Registry API

The icon registry allows consumers to register icons by name for use with `sys-icon`'s `name` attribute. This is the recommended approach for bundled applications because it enables tree-shaking -- only registered icons are included in the bundle.

```typescript
import { registerIcons } from '@systema/icons';
import { ArrowRight, Check, X } from '@systema/icons';

// Register specific icons (tree-shakeable)
registerIcons({
  'arrow-right': ArrowRight,
  'check': Check,
  'x': X,
});
```

```typescript
// Or register all icons (larger bundle, ~30KB gzipped)
import { allIcons } from '@systema/icons/all';
import { registerIcons } from '@systema/icons';

registerIcons(allIcons);
```

The registry is a global `Map<string, () => SVGTemplateResult>`. When `sys-icon` receives a `name` attribute, it checks the registry first. If found, it calls the function and renders the result. If not found, it falls back to a `<use>` element referencing the sprite sheet.

#### Registry API surface

```typescript
// Register one or more icons
function registerIcons(icons: Record<string, () => SVGTemplateResult>): void;

// Check if an icon is registered
function hasIcon(name: string): boolean;

// Get a registered icon
function getIcon(name: string): (() => SVGTemplateResult) | undefined;

// List all registered icon names
function getRegisteredIcons(): string[];
```

### 6.4 Filled Attribute

The `filled` boolean attribute is a convenience for switching between outline and filled variants:

```html
<!-- Outline (default) -->
<sys-icon name="star"></sys-icon>

<!-- Filled -->
<sys-icon name="star" filled></sys-icon>
```

When `filled` is set:
- **Registry lookup**: checks for `{name}-filled` in the registry (e.g., `star-filled`)
- **Sprite fallback**: uses symbol ID `sys-icon-{name}-filled`

This requires that filled variants are registered separately:

```typescript
import { Star, StarFilled } from '@systema/icons';
import { registerIcons } from '@systema/icons';

registerIcons({
  'star': Star,
  'star-filled': StarFilled,
});
```

### 6.5 sys-icon `filled` Attribute Addition

The `filled` attribute is an addition to the `sys-icon` API defined in `foundation-components.md`:

| Attribute | Property | Type | Default | Description |
|-----------|----------|------|---------|-------------|
| `filled` | `filled` | `boolean` | `false` | When `true`, renders the filled variant of the icon. Modifies the registry lookup and sprite symbol ID. |

---

## 7. Icon Sizing System

Icons in Systema use a consistent sizing scale that aligns with the component size system defined in [cross-component-patterns.md](./cross-component-patterns.md).

### 7.1 Size Presets

| Size name | Pixels | rem | CSS custom property value | Primary use case |
|-----------|--------|-----|--------------------------|------------------|
| `xs` | 12px | 0.75rem | `0.75rem` | Inline with small text, badge icons, compact UI |
| `sm` | 16px | 1rem | `1rem` | Inline with body text, small buttons (`sys-button size="sm"`) |
| `md` | 20px | 1.25rem | `1.25rem` | **Default.** Standard buttons (`sys-button size="md"`), form inputs |
| `lg` | 24px | 1.5rem | `1.5rem` | Large buttons (`sys-button size="lg"`), section headers |
| `xl` | 32px | 2rem | `2rem` | Feature icons, empty state illustrations |
| `2xl` | 48px | 3rem | `3rem` | Hero sections, large callouts, onboarding |

### 7.2 Default Size

`sys-icon` defaults to `md` (20px / 1.25rem). This matches the cross-component size preset table where `md` icon-size is `1.25rem`.

### 7.3 Automatic Sizing Inside sys-button

When a `sys-icon` is slotted inside a `sys-button`, the icon inherits the button's size-appropriate icon dimensions automatically via CSS custom properties set by the button:

| Button size | Icon size |
|-------------|-----------|
| `sm` | `1rem` (16px) |
| `md` | `1.25rem` (20px) |
| `lg` | `1.5rem` (24px) |

The button sets `--sys-icon-size` on its icon slot containers, so the icon resizes without the consumer specifying a size:

```css
/* Inside sys-button shadow DOM */
[part="icon-start"],
[part="icon-end"] {
  --sys-icon-size: var(--sys-button-icon-size);
}
```

### 7.4 Custom Sizing

For sizes outside the preset scale, consumers can set `--sys-icon-size` directly:

```html
<sys-icon name="logo" style="--sys-icon-size: 4.5rem;"></sys-icon>
```

Or pass a custom value to the `size` attribute:

```html
<sys-icon name="logo" size="4.5rem"></sys-icon>
```

---

## 8. Accessibility

### 8.1 Decorative vs. Meaningful Icons

| Scenario | `label` attribute | ARIA output | Screen reader behavior |
|----------|-------------------|-------------|----------------------|
| Icon next to visible text (e.g., button with label) | Not set | `aria-hidden="true"` | Icon is invisible to assistive technology. The visible text provides the accessible name. |
| Standalone icon conveying meaning | Set to a descriptive string | `role="img"` + `aria-label="{label}"` | Screen reader announces the label. |
| Icon-only button | Not set on the icon | `aria-hidden="true"` on icon | The `sys-button` must have `aria-label`. The icon is decorative; the button carries the accessible name. |

**Rule**: The accessible name belongs on the interactive element, not the icon. An icon-only `sys-button` requires `aria-label` on the button, not `label` on the `sys-icon`.

### 8.2 Default Behavior

By default (no `label` attribute), `sys-icon` sets `aria-hidden="true"` on its host element. This is the correct behavior for the vast majority of icons, which appear alongside visible text or inside labeled controls.

### 8.3 Color and Contrast

Icons use `currentColor` for stroke and fill, inheriting the text color of their parent element. This means:
- Icons automatically meet WCAG 2.2 contrast requirements as long as the text they accompany meets contrast requirements.
- In dark mode, icons inherit the dark-mode text color.
- In forced-colors mode (Windows High Contrast), icons inherit system colors (`CanvasText`, `ButtonText`, etc.) automatically.

No additional contrast verification is needed for icons beyond the text contrast checks already enforced by the token system.

### 8.4 Reduced Motion

The `loader` icon and any other animated icons (implemented via CSS `@keyframes`) respect `prefers-reduced-motion`:

```css
@media (prefers-reduced-motion: reduce) {
  :host([name="loader"]) [part="svg"],
  :host(.animated) [part="svg"] {
    animation: none;
  }
}
```

When `prefers-reduced-motion: reduce` is active, animated icons display as static. The loader icon renders in a fixed position rather than spinning.

### 8.5 RTL Support

Directional icons (arrows, chevrons, skip controls, undo/redo, log-in/log-out) should use `flip-rtl` to mirror horizontally in RTL contexts:

```html
<sys-icon name="arrow-right" flip-rtl></sys-icon>
```

The `flip-rtl` attribute applies `transform: scaleX(-1)` inside the `:dir(rtl)` pseudo-class. Non-directional icons (check, star, settings) must NOT be flipped.

Icons that should use `flip-rtl`: `arrow-left`, `arrow-right`, `arrow-up-left`, `chevron-left`, `chevron-right`, `chevrons-left`, `chevrons-right`, `undo`, `redo`, `skip-forward`, `skip-back`, `log-in`, `log-out`, `external-link`.

### 8.6 Forced Colors (Windows High Contrast)

```css
@media (forced-colors: active) {
  [part="svg"] {
    fill: currentColor;
    stroke: currentColor;
    forced-color-adjust: auto;
  }
}
```

Because icons use `currentColor`, they inherit the correct system color in forced-colors mode without any special handling.

---

## 9. Custom Icon Authoring Guide

### 9.1 Design Process

1. **Start from the template.** Use the Systema Icon Grid Figma template (published as a Figma community file at `figma.com/community/file/systema-icon-grid`). The template provides:
   - 24 x 24px frame with 1.5px padding guides
   - Stroke presets at 1.5px with round caps and joins
   - Grid overlay at 1px intervals
   - Color set to `currentColor` equivalent (black, replaced at export)

2. **Design on the grid.** Place strokes and shapes within the 21 x 21px safe area. Align to full or half pixels where possible. Avoid sub-pixel positioning that causes anti-aliasing blur.

3. **Check optical balance.** The icon should feel visually centered on the grid. For asymmetric shapes (e.g., a play triangle), shift the visual center slightly to compensate for optical weight.

4. **Create both variants.** Design the outline variant first (stroke-only, no fill). Then create the filled variant by converting strokes to filled shapes.

5. **Test at target sizes.** Preview the icon at 16px, 20px, and 24px. Verify that:
   - Strokes do not collapse or blur at 16px
   - Shapes remain recognizable
   - No detail is smaller than 2px at 24px

### 9.2 Export Settings

Export from Figma (or any SVG editor) with these settings:
- Format: SVG
- Include "id" attribute: off
- Outline text: on (if applicable)
- Flatten transforms: on
- Simplify stroke: off (preserve round caps/joins)

### 9.3 Using Custom Icons

#### Via slot (simplest)

```html
<sys-icon label="My custom icon">
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
       stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="12" cy="12" r="9"/>
    <path d="M12 8v4l3 3"/>
  </svg>
</sys-icon>
```

#### Via programmatic registration

```typescript
import { svg } from 'lit';
import { registerIcons } from '@systema/icons';

registerIcons({
  'my-custom-icon': () => svg`
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
         stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="12" r="9"/>
      <path d="M12 8v4l3 3"/>
    </svg>
  `,
});
```

Then use by name:

```html
<sys-icon name="my-custom-icon"></sys-icon>
```

#### Via custom sprite sheet

Add `<symbol>` elements to a hidden SVG in the document:

```html
<svg hidden>
  <symbol id="sys-icon-my-custom-icon" viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor"
            stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M12 8v4l3 3" fill="none" stroke="currentColor"
          stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  </symbol>
</svg>
```

Then reference by name (falls through to sprite sheet after registry miss):

```html
<sys-icon name="my-custom-icon"></sys-icon>
```

### 9.4 Validation Checklist

Before submitting a custom icon, verify:

- [ ] viewBox is `"0 0 24 24"`
- [ ] No `width` or `height` on the root `<svg>`
- [ ] All strokes use `currentColor`
- [ ] Stroke width is `1.5`
- [ ] Line caps are `round`
- [ ] Line joins are `round`
- [ ] No transforms on the root `<svg>` element
- [ ] No embedded colors, gradients, or opacity values
- [ ] No `<script>` elements or event handler attributes
- [ ] Optimized file size < 500 bytes
- [ ] Both outline and filled variants provided (if contributing to `@systema/icons`)
- [ ] Icon is visually clear at 16px, 20px, and 24px

---

## 10. Build Pipeline

### 10.1 Directory Structure

```
packages/icons/
  src/
    svg/                        # Source SVGs (outline variants)
      arrow-right.svg
      arrow-up.svg
      check.svg
      ...
    svg-filled/                 # Source SVGs (filled variants)
      arrow-right.svg
      arrow-up.svg
      check.svg
      ...
    svg-16/                     # Optional hand-tuned 16px variants
      ...
    index.ts                    # Barrel export (all icons)
  scripts/
    optimize.ts                 # SVGO optimization pipeline
    generate-exports.ts         # Generate ES module exports from optimized SVGs
    generate-sprite.ts          # Generate SVG sprite sheet
    generate-react.ts           # Generate React wrapper components
    generate-types.ts           # Generate TypeScript declarations
    generate-lit.ts             # Generate Lit TemplateResult exports
    validate.ts                 # Validate all icons against spec
  svgo.config.js                # SVGO configuration (outline)
  svgo.config.filled.js         # SVGO configuration (filled)
  dist/
    svg/                        # Optimized SVGs (outline)
      arrow-right.svg
      check.svg
      ...
    svg/filled/                 # Optimized SVGs (filled)
      arrow-right.svg
      check.svg
      ...
    index.js                    # Barrel: all named exports
    index.d.ts                  # TypeScript declarations
    arrow-right.js              # Per-icon deep import
    arrow-right.d.ts
    arrow-right/
      filled.js                 # Filled variant deep import
      filled.d.ts
    lit/
      index.js                  # Lit TemplateResult exports (all)
      index.d.ts
      filled/
        index.js                # Lit TemplateResult exports (filled)
        index.d.ts
    all.js                      # allIcons map for registerIcons()
    all.d.ts
    sprite.svg                  # Complete SVG sprite sheet
    registry.js                 # registerIcons, hasIcon, getIcon, getRegisteredIcons
    registry.d.ts
  package.json
  tsconfig.json
```

### 10.2 Build Steps

The build runs as a single pipeline:

```
1. Clean dist/
2. SVGO optimize src/svg/ → dist/svg/
3. SVGO optimize src/svg-filled/ → dist/svg/filled/
4. Validate all optimized SVGs (validate.ts)
5. Generate ES module exports (generate-exports.ts)
6. Generate Lit TemplateResult exports (generate-lit.ts)
7. Generate SVG sprite sheet (generate-sprite.ts)
8. Generate TypeScript declarations (generate-types.ts)
9. Generate allIcons map
```

React wrappers are generated in the separate `@systema/icons-react` package, which depends on `@systema/icons` as a build-time input.

### 10.3 Build Commands

```json
{
  "scripts": {
    "build": "node scripts/optimize.ts && node scripts/validate.ts && node scripts/generate-exports.ts && node scripts/generate-lit.ts && node scripts/generate-sprite.ts && node scripts/generate-types.ts",
    "validate": "node scripts/validate.ts",
    "optimize": "node scripts/optimize.ts"
  }
}
```

### 10.4 Package Configuration

```json
{
  "name": "@systema/icons",
  "version": "0.1.0",
  "type": "module",
  "sideEffects": false,
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "default": "./dist/index.js"
    },
    "./all": {
      "types": "./dist/all.d.ts",
      "default": "./dist/all.js"
    },
    "./registry": {
      "types": "./dist/registry.d.ts",
      "default": "./dist/registry.js"
    },
    "./lit": {
      "types": "./dist/lit/index.d.ts",
      "default": "./dist/lit/index.js"
    },
    "./lit/filled": {
      "types": "./dist/lit/filled/index.d.ts",
      "default": "./dist/lit/filled/index.js"
    },
    "./*": {
      "types": "./dist/*.d.ts",
      "default": "./dist/*.js"
    },
    "./svg/*": "./dist/svg/*",
    "./sprite.svg": "./dist/sprite.svg"
  },
  "files": ["dist"],
  "peerDependencies": {
    "lit": "^3.0.0"
  },
  "devDependencies": {
    "svgo": "^3.0.0"
  }
}
```

Key properties:
- **`"sideEffects": false`** enables aggressive tree-shaking. No icon import has side effects.
- **`"type": "module"`** enforces ESM-only output.
- **`"peerDependencies"`**: `lit` is a peer dependency because the ES module exports use Lit's `svg` tagged template. Consumers who only use raw SVG files or the sprite sheet do not need Lit.

### 10.5 CI Integration

The icon build integrates with the Systema CI pipeline defined in [engineering-strategy.md](./engineering-strategy.md):

- `packages/icons` has **no inter-package dependencies** within the monorepo. It builds independently and in parallel with other packages.
- Validation failures in `validate.ts` exit with code 1, blocking the CI build.
- Visual regression tests in Playwright capture icon rendering at 16px, 20px, 24px, 32px, and 48px across Chromium, Firefox, and WebKit.
- File size budgets are enforced via `size-limit`:
  - Individual icon import: < 500 bytes
  - Full barrel import (all icons, tree-shaken to one icon): < 500 bytes
  - Full barrel import (all icons, no tree-shaking): < 40 KB gzipped
  - Sprite sheet: < 35 KB gzipped

---

## 11. Performance

### 11.1 Size Budgets

| Asset | Budget | Typical |
|-------|--------|---------|
| Single icon import (ES module) | < 500 bytes | ~200-400 bytes |
| Full barrel import (all icons) | < 40 KB gzipped | ~30 KB gzipped |
| SVG sprite sheet (all ~296 symbols) | < 35 KB gzipped | ~30 KB gzipped |
| `sys-icon` Web Component | < 2 KB gzipped | ~1.5 KB gzipped |
| Single raw SVG file | < 500 bytes | ~150-400 bytes |

### 11.2 Loading Strategies

| Strategy | Network requests | Bundle impact | Best for |
|----------|-----------------|---------------|----------|
| ES module imports (registered) | 0 (bundled) | Only imported icons | Bundled apps with known icon set |
| Sprite sheet | 1 (cached) | 0 (external file) | CDN-served sites, no bundler |
| `src` attribute (external URL) | 1 per unique icon (cached in-memory) | 0 | Dynamic icons, user-provided content |
| Slotted SVG | 0 (inline in HTML) | Inline HTML size | One-off custom icons |

### 11.3 Optimization Techniques

- **No runtime SVG parsing.** ES module imports are pre-compiled Lit `svg` template literals. The browser does not parse SVG strings at runtime.
- **Module-level caching.** Icons fetched via `src` are cached in a `Map<string, SVGTemplateResult>` at the module level. Subsequent uses of the same URL return the cached result synchronously.
- **Sprite sheet caching.** The sprite sheet is a static file served with long-lived cache headers (`Cache-Control: public, max-age=31536000, immutable`). After the first load, it is served from the browser cache.
- **Lazy rendering.** `sys-icon` with `loading="lazy"` defers icon resolution until the component enters the viewport (via `IntersectionObserver`). This is useful for pages with hundreds of icons below the fold.
- **No layout shift.** `sys-icon` reserves space at its configured `--sys-icon-size` before the icon content loads. The `icon` part container has explicit `width` and `height`, preventing CLS when the SVG appears.

### 11.4 Bundle Analysis Example

A typical application using 20 icons via ES module imports:

```
20 icons x ~300 bytes average = ~6 KB uncompressed, ~2.5 KB gzipped
sys-icon component             = ~1.5 KB gzipped
registry module                = ~0.3 KB gzipped
                                ─────────────────
Total icon system footprint    = ~4.3 KB gzipped
```

Compare with a full sprite sheet approach:

```
Sprite sheet (all 296 icons)   = ~30 KB gzipped (1 HTTP request)
sys-icon component             = ~1.5 KB gzipped
                                ─────────────────
Total icon system footprint    = ~31.5 KB gzipped
```

The ES module approach is significantly lighter when using fewer than ~100 icons. The sprite sheet approach is simpler to set up and better for sites that use the majority of the icon set.

---

## Summary

The Systema icon system provides a complete, production-quality icon solution:

- **148 icons** covering all common UI needs, each in outline and filled variants (~296 SVGs total).
- **Five distribution formats** -- raw SVG, ES modules, sprite sheet, Lit templates, and React components -- ensuring icons work in every context.
- **Strict design rules** enforced by build-time validation: 24px grid, 1.5px strokes, currentColor only, < 500 bytes per icon.
- **Tree-shakeable imports** via the icon registry pattern, adding only ~200-400 bytes per icon to the bundle.
- **Seamless `sys-icon` integration** with automatic sizing inside `sys-button`, RTL flipping, accessibility defaults, and three icon resolution strategies (registry, sprite, fetch).
- **No inter-package dependencies** within the Systema monorepo. `@systema/icons` builds independently and in parallel.

The icon system follows the same principles as the rest of Systema: platform-native, tokens-first, accessible by construction, zero unnecessary runtime overhead.
