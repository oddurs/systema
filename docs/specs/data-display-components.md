# Data Display Components

Specifications for Systema's Tier 4 data display components: `sys-badge`, `sys-avatar`, `sys-card`, and `sys-separator`.

---

## sys-badge

### Description

An inline status indicator used to convey small pieces of categorical or quantitative information. Badges can label content with a status, count, or category. When used without slotted content, they render as a compact dot indicator suitable for notification markers. Badges can be composed with other components (e.g., `sys-avatar`, `sys-button`) as positioned notification overlays.

### HTML API

| Attribute   | Type      | Default     | Description |
|-------------|-----------|-------------|-------------|
| `variant`   | `string`  | `"default"` | Visual style: `default` \| `primary` \| `secondary` \| `success` \| `warning` \| `danger` \| `outline` |
| `size`      | `string`  | `"md"`      | Size: `sm` \| `md` \| `lg` |
| `pill`      | `boolean` | `false`     | When true, uses fully rounded corners (`border-radius: 9999px`) |

```html
<sys-badge variant="success" size="sm" pill>Active</sys-badge>
```

### Slots

| Slot      | Description |
|-----------|-------------|
| (default) | Text or numeric content. When empty, badge renders as a dot indicator. |
| `icon`    | Leading icon element (e.g., `sys-icon`). Renders before the default slot content. |

### Parts

| Part    | Element     | Description |
|---------|-------------|-------------|
| `badge` | Root `<span>` | The badge container element |
| `icon`  | Icon `<span>` | Wrapper around the icon slot |

### CSS Custom Properties

| Property | @property Syntax | Inherits | Initial Value | Description |
|----------|-----------------|----------|---------------|-------------|
| `--sys-badge-bg` | `<color>` | yes | `var(--sys-color-neutral-subtle)` | Badge background color |
| `--sys-badge-text` | `<color>` | yes | `var(--sys-color-on-neutral-subtle)` | Badge text color |
| `--sys-badge-border` | `<color>` | yes | `transparent` | Badge border color (used by `outline` variant) |
| `--sys-badge-radius` | `<length-percentage>` | yes | `var(--sys-radius-sm)` | Border radius (overridden by `pill`) |
| `--sys-badge-font-size` | `<length>` | yes | `var(--sys-font-size-xs)` | Font size |
| `--sys-badge-font-weight` | `<number>` | yes | `600` | Font weight |
| `--sys-badge-padding-x` | `<length>` | yes | `var(--sys-spacing-xs)` | Horizontal padding |
| `--sys-badge-padding-y` | `<length>` | yes | `var(--sys-spacing-2xs)` | Vertical padding |
| `--sys-badge-gap` | `<length>` | yes | `var(--sys-spacing-2xs)` | Gap between icon and text |
| `--sys-badge-dot-size` | `<length>` | yes | `8px` | Diameter of the dot when badge has no content |
| `--sys-badge-min-height` | `<length>` | yes | `1.25rem` | Minimum height |

### Events

`sys-badge` does not emit custom events. It is a purely presentational component.

### ARIA

- **Decorative badges** (e.g., visual status indicators alongside visible text): Set `aria-hidden="true"` on the host element to prevent redundant announcements.
- **Meaningful badges** (e.g., unread count): Ensure text content is present in the default slot so screen readers announce it. Use `aria-label` on the host if the badge content alone is ambiguous (e.g., `aria-label="3 unread messages"`).
- **Dot indicators** (empty badge): Always pair with `aria-hidden="true"` since the dot carries no textual meaning, or provide an `aria-label` on the parent element that conveys the notification status.

### Keyboard Interactions

None. `sys-badge` is not interactive and does not receive focus.

### States

| State | Behavior |
|-------|----------|
| Empty (no slotted content) | Renders as a dot indicator using `--sys-badge-dot-size`. Padding is removed; the element is a circle. |
| With content | Renders as an inline badge with text and optional icon. |

### Forced Colors

```css
@media (forced-colors: active) {
  [part="badge"] {
    border: 1px solid ButtonText;
    background: Canvas;
    color: CanvasText;
    forced-color-adjust: none;
  }

  :host([variant="outline"]) [part="badge"] {
    border: 2px solid ButtonText;
  }
}
```

All variant background colors collapse to `Canvas` with a visible `ButtonText` border so badges remain distinguishable.

### RTL Considerations

- Uses `padding-inline-start` / `padding-inline-end` for horizontal padding.
- Icon slot is placed with `margin-inline-end` so icon-to-text spacing flips correctly in RTL.
- Flexbox `row` direction auto-reverses in RTL contexts.

### Usage Examples

**Basic variants:**

```html
<sys-badge>Default</sys-badge>
<sys-badge variant="primary">Primary</sys-badge>
<sys-badge variant="success">Active</sys-badge>
<sys-badge variant="danger">Error</sys-badge>
<sys-badge variant="warning">Pending</sys-badge>
<sys-badge variant="outline">Draft</sys-badge>
```

**Sizes:**

```html
<sys-badge size="sm">Small</sys-badge>
<sys-badge size="md">Medium</sys-badge>
<sys-badge size="lg">Large</sys-badge>
```

**Pill shape:**

```html
<sys-badge variant="primary" pill>99+</sys-badge>
```

**With icon:**

```html
<sys-badge variant="success">
  <sys-icon slot="icon" name="check"></sys-icon>
  Verified
</sys-badge>
```

**Dot indicator (no content):**

```html
<sys-badge variant="danger" aria-hidden="true"></sys-badge>
```

**As notification overlay on avatar:**

```html
<sys-avatar name="Jane Doe" src="/avatars/jane.jpg" alt="Jane Doe">
  <sys-badge slot="badge" variant="danger" aria-hidden="true"></sys-badge>
</sys-avatar>
```

**As notification overlay on button:**

```html
<div style="position: relative; display: inline-flex;">
  <sys-button variant="ghost">
    <sys-icon slot="icon" name="bell"></sys-icon>
    Notifications
  </sys-button>
  <sys-badge variant="danger" pill
    style="position: absolute; inset-block-start: -4px; inset-inline-end: -4px;"
    aria-label="5 unread notifications">5</sys-badge>
</div>
```

### Behavior Details

- The component detects whether slotted content is present by listening to the `slotchange` event on the default slot. When no content is slotted, an internal `empty` state is applied which switches to dot-indicator rendering.
- The `pill` attribute overrides `--sys-badge-radius` to `9999px` regardless of the custom property value.
- Variant colors are resolved through semantic token mappings: `variant="success"` maps `--sys-badge-bg` to `var(--sys-color-success-subtle)` and `--sys-badge-text` to `var(--sys-color-on-success-subtle)`.
- The `outline` variant sets background to transparent and applies a border using `--sys-badge-border`.
- Badge renders as `display: inline-flex` with `align-items: center` for vertical centering of icon and text content.
- `white-space: nowrap` prevents badge content from wrapping.

---

## sys-avatar

### Description

A visual representation of a user or entity. Displays an image, initials derived from a name, or a generic fallback icon. Supports a badge overlay slot for notification indicators. Avatars can be composed into groups via `sys-avatar-group` for displaying multiple users in a compact overlapping stack.

### HTML API

| Attribute | Type     | Default      | Description |
|-----------|----------|--------------|-------------|
| `src`     | `string` | `undefined`  | URL of the avatar image |
| `alt`     | `string` | `""`         | Alt text for the image. Required when `src` is set. |
| `name`    | `string` | `undefined`  | Full name used to generate initials fallback and deterministic background color |
| `size`    | `string` | `"md"`       | Predefined size: `xs` \| `sm` \| `md` \| `lg` \| `xl`, or use `--sys-avatar-size` CSS property for custom sizes |
| `shape`   | `string` | `"circle"`   | Shape: `circle` \| `square` |

```html
<sys-avatar src="/photos/jane.jpg" alt="Jane Doe" name="Jane Doe" size="lg"></sys-avatar>
```

### Slots

| Slot      | Description |
|-----------|-------------|
| (default) | Custom content to display inside the avatar (e.g., a custom icon or emoji). Overrides the image/initials/fallback chain. |
| `badge`   | Overlay element positioned at the bottom-end corner (e.g., `sys-badge` for online status). |

### Parts

| Part            | Element      | Description |
|-----------------|--------------|-------------|
| `avatar`        | Root `<div>` | The avatar container |
| `image`         | `<img>`      | The avatar image (rendered when `src` is provided and loads successfully) |
| `initials`      | `<span>`     | The initials text (rendered when image is unavailable and `name` is provided) |
| `fallback-icon` | `<svg>`      | Generic person icon (rendered when neither image nor name is available) |
| `badge`         | `<div>`      | Positioned container for the badge slot |

### CSS Custom Properties

| Property | @property Syntax | Inherits | Initial Value | Description |
|----------|-----------------|----------|---------------|-------------|
| `--sys-avatar-size` | `<length>` | yes | `2.5rem` | Width and height of the avatar |
| `--sys-avatar-radius` | `<length-percentage>` | yes | `var(--sys-radius-full)` | Border radius (9999px for circle) |
| `--sys-avatar-bg` | `<color>` | yes | `var(--sys-color-neutral-subtle)` | Background color (overridden by name-hash color) |
| `--sys-avatar-text` | `<color>` | yes | `var(--sys-color-on-neutral-subtle)` | Initials and fallback icon color |
| `--sys-avatar-font-size` | `<length>` | yes | `calc(var(--sys-avatar-size) * 0.4)` | Font size for initials, scales with avatar size |
| `--sys-avatar-font-weight` | `<number>` | yes | `600` | Font weight for initials |
| `--sys-avatar-border-width` | `<length>` | yes | `0px` | Border width (useful in avatar groups for spacing ring) |
| `--sys-avatar-border-color` | `<color>` | yes | `var(--sys-color-surface)` | Border color (typically surface color for group overlap ring) |
| `--sys-avatar-badge-size` | `<length>` | yes | `0.75rem` | Size of the badge positioning area |
| `--sys-avatar-badge-offset` | `<length>` | yes | `2px` | Offset of badge from the avatar edge |

Predefined size mappings:

| Size | `--sys-avatar-size` value |
|------|--------------------------|
| `xs` | `1.5rem` |
| `sm` | `2rem` |
| `md` | `2.5rem` |
| `lg` | `3rem` |
| `xl` | `4rem` |

### Events

| Event | Detail | Description |
|-------|--------|-------------|
| `sys-avatar-error` | `{ src: string }` | Fired when the avatar image fails to load. Consumers can listen to provide alternative handling. |

### ARIA

- When `src` is set: the internal `<img>` receives the `alt` attribute value. If `alt` is empty, the image is treated as decorative.
- When initials are displayed: the root element receives `role="img"` and `aria-label` set to the `name` attribute value so screen readers announce the person's name rather than just the initials text.
- When the fallback icon is displayed: the root element receives `role="img"` and `aria-label="Avatar"` (or a localized equivalent). If used in a context where the avatar is purely decorative, consumers should set `aria-hidden="true"`.
- The badge slot is positioned as a visual overlay. Its accessibility semantics are handled by the slotted badge component itself.

### Keyboard Interactions

None by default. `sys-avatar` is not interactive and does not receive focus. If wrapped in a link or button, the parent handles keyboard interaction.

### States

| State | Condition | Behavior |
|-------|-----------|----------|
| Image loaded | `src` is set and image loads successfully | Displays the `<img>` element |
| Image error | `src` is set but fails to load | Falls back to initials (if `name` set) or generic icon |
| Initials | No `src` or image error, `name` is set | Displays first letter(s) from `name` with a deterministic background color |
| Fallback icon | No `src`, no `name`, no default slot content | Displays a generic person SVG icon |
| Custom content | Default slot has content | Displays slotted content, overriding all other states |

### Forced Colors

```css
@media (forced-colors: active) {
  [part="avatar"] {
    border: 2px solid ButtonText;
    background: Canvas;
    color: CanvasText;
    forced-color-adjust: none;
  }

  [part="image"] {
    forced-color-adjust: auto; /* allow images to render normally */
  }

  [part="fallback-icon"] svg {
    fill: CanvasText;
  }
}
```

### RTL Considerations

- Badge overlay is positioned using `inset-inline-end` and `inset-block-end` so it appears at the correct corner in both LTR and RTL layouts.
- In `sys-avatar-group`, the overlap direction reverses: avatars stack from inline-end to inline-start in RTL via `direction`-aware negative margins (`margin-inline-start`).

### Initials Generation

Initials are derived from the `name` attribute:

1. Split the name by whitespace.
2. Take the first character of the first word and the first character of the last word.
3. Convert to uppercase.
4. If only one word, use only the first character.

Examples: `"Jane Doe"` → `"JD"`, `"Alice"` → `"A"`, `"Jean-Paul Sartre"` → `"JS"`.

### Name-Based Color Generation

A deterministic hash of the `name` string produces a hue value in OKLCH color space, providing consistent but varied background colors per user:

```typescript
function nameToHue(name: string): number {
  let hash = 0;
  for (const char of name) {
    hash = char.charCodeAt(0) + ((hash << 5) - hash);
  }
  return Math.abs(hash) % 360;
}
```

The lightness and chroma are fixed at accessible values (`oklch(0.75 0.1 <hue>)` for light mode, `oklch(0.35 0.1 <hue>)` for dark mode) so the initials text always meets WCAG AA contrast requirements. The generated color overrides `--sys-avatar-bg` when `name` is set and no image is loaded.

### Image Loading Behavior

- Images use `loading="lazy"` by default for performance.
- An internal `load` event listener on the `<img>` tracks success or failure.
- On error, the component fires `sys-avatar-error` and transitions to the initials or fallback icon state.
- The `<img>` uses `object-fit: cover` to fill the avatar area without distortion.

### Avatar Group Composition (sys-avatar-group)

`sys-avatar-group` is a container that renders child `sys-avatar` elements in an overlapping horizontal stack.

**HTML API:**

| Attribute | Type     | Default | Description |
|-----------|----------|---------|-------------|
| `max`     | `number` | `5`     | Maximum number of visible avatars before overflow indicator |
| `size`    | `string` | `"md"`  | Size applied to all child avatars (overrides individual sizes) |

**Parts:**

| Part       | Element | Description |
|------------|---------|-------------|
| `group`    | Root `<div>` | The group container |
| `overflow` | `<span>` | The "+N" overflow indicator |

**CSS Custom Properties:**

| Property | @property Syntax | Inherits | Initial Value | Description |
|----------|-----------------|----------|---------------|-------------|
| `--sys-avatar-group-offset` | `<length>` | yes | `-0.5rem` | Negative margin for overlap |
| `--sys-avatar-group-ring-width` | `<length>` | yes | `2px` | Border ring around each avatar for visual separation |
| `--sys-avatar-group-ring-color` | `<color>` | yes | `var(--sys-color-surface)` | Ring color (matches background for cutout effect) |

**Behavior:**
- Renders up to `max` avatars, then shows a "+N" overflow indicator for the remainder.
- Each avatar gets `--sys-avatar-border-width` and `--sys-avatar-border-color` set to the group's ring values.
- Avatars overlap using negative `margin-inline-start` on all but the first child.
- The overflow indicator matches the avatar size and uses `var(--sys-color-neutral-subtle)` background.
- Hover on the group can fan out avatars slightly (respects `prefers-reduced-motion`).

### Usage Examples

**Basic with image:**

```html
<sys-avatar src="/photos/jane.jpg" alt="Jane Doe" name="Jane Doe"></sys-avatar>
```

**Initials fallback:**

```html
<sys-avatar name="Jane Doe"></sys-avatar>
<!-- Renders "JD" with a deterministic background color -->
```

**Generic fallback (no name):**

```html
<sys-avatar></sys-avatar>
<!-- Renders generic person icon -->
```

**Sizes:**

```html
<sys-avatar name="A" size="xs"></sys-avatar>
<sys-avatar name="B" size="sm"></sys-avatar>
<sys-avatar name="C" size="md"></sys-avatar>
<sys-avatar name="D" size="lg"></sys-avatar>
<sys-avatar name="E" size="xl"></sys-avatar>
```

**Custom size via CSS:**

```html
<sys-avatar name="Jane Doe" style="--sys-avatar-size: 5rem;"></sys-avatar>
```

**Square shape:**

```html
<sys-avatar name="Acme Corp" shape="square"></sys-avatar>
```

**With badge overlay:**

```html
<sys-avatar src="/photos/jane.jpg" alt="Jane Doe" name="Jane Doe">
  <sys-badge slot="badge" variant="success" aria-hidden="true"></sys-badge>
</sys-avatar>
```

**Custom content (emoji):**

```html
<sys-avatar aria-label="Robot">🤖</sys-avatar>
```

**Avatar group:**

```html
<sys-avatar-group max="3" size="md">
  <sys-avatar name="Alice Johnson" src="/photos/alice.jpg" alt="Alice Johnson"></sys-avatar>
  <sys-avatar name="Bob Smith" src="/photos/bob.jpg" alt="Bob Smith"></sys-avatar>
  <sys-avatar name="Carol Williams"></sys-avatar>
  <sys-avatar name="Dave Brown"></sys-avatar>
  <sys-avatar name="Eve Davis"></sys-avatar>
</sys-avatar-group>
<!-- Renders: [Alice] [Bob] [Carol] [+2] -->
```

### Behavior Details

- The fallback chain is evaluated in order: (1) default slot content, (2) image from `src`, (3) initials from `name`, (4) generic person icon. The first available state wins.
- When `src` changes dynamically, the component resets to a loading state, attempts to load the new image, and falls back if it fails.
- The `shape` attribute sets `--sys-avatar-radius` to `var(--sys-radius-full)` for circle or `var(--sys-radius-md)` for square.
- The component uses `overflow: hidden` on the root to clip the image to the avatar shape.
- `sys-avatar-group` uses a `slotchange` listener to count children and determine overflow.

---

## sys-card

### Description

A content container that groups related information and actions. Cards support media, headers, body content, footers, and action areas through named slots. Cards can be static containers, interactive (with hover effects), or linkable (entire surface acts as a link). Cards use container queries internally for responsive layout and support CSS subgrid for cross-card alignment in grid contexts.

### HTML API

| Attribute     | Type      | Default       | Description |
|---------------|-----------|---------------|-------------|
| `variant`     | `string`  | `"elevated"`  | Visual style: `elevated` \| `outlined` \| `filled` |
| `interactive` | `boolean` | `false`       | Adds hover state, cursor pointer, and focus ring. Implies the card is actionable. |
| `href`        | `string`  | `undefined`   | Makes the entire card surface a link. Renders an internal overlay `<a>` element. |

```html
<sys-card variant="outlined" interactive>
  <h3 slot="header">Card Title</h3>
  <p>Card body content.</p>
</sys-card>
```

### Slots

| Slot      | Description |
|-----------|-------------|
| `media`   | Image, video, or other media at the top of the card. Typically an `<img>` or `<video>` element. |
| `header`  | Card header area. Typically a heading element (`<h2>`, `<h3>`, etc.) or a header with subtitle. |
| (default) | Card body content. The main content area. |
| `footer`  | Card footer area. Typically metadata, timestamps, or secondary information. |
| `actions` | Action area at the bottom. Typically buttons or links. Rendered with `justify-content: flex-end`. |

### Parts

| Part      | Element      | Description |
|-----------|--------------|-------------|
| `card`    | Root `<div>` | The card container element |
| `media`   | `<div>`      | Wrapper around the media slot |
| `header`  | `<div>`      | Wrapper around the header slot |
| `body`    | `<div>`      | Wrapper around the default slot |
| `footer`  | `<div>`      | Wrapper around the footer slot |
| `actions` | `<div>`      | Wrapper around the actions slot |

### CSS Custom Properties

| Property | @property Syntax | Inherits | Initial Value | Description |
|----------|-----------------|----------|---------------|-------------|
| `--sys-card-bg` | `<color>` | yes | `var(--sys-color-surface)` | Card background color |
| `--sys-card-text` | `<color>` | yes | `var(--sys-color-on-surface)` | Card text color |
| `--sys-card-border-color` | `<color>` | yes | `var(--sys-color-outline)` | Border color (for `outlined` variant) |
| `--sys-card-border-width` | `<length>` | yes | `1px` | Border width |
| `--sys-card-radius` | `<length-percentage>` | yes | `var(--sys-radius-lg)` | Border radius |
| `--sys-card-shadow` | `*` | yes | `var(--sys-shadow-md)` | Box shadow (for `elevated` variant) |
| `--sys-card-padding` | `<length>` | yes | `var(--sys-spacing-lg)` | Padding for header, body, footer, and actions areas |
| `--sys-card-gap` | `<length>` | yes | `0px` | Gap between card sections |
| `--sys-card-media-height` | `<length>` | yes | `auto` | Height constraint for the media area |
| `--sys-card-hover-shadow` | `*` | yes | `var(--sys-shadow-lg)` | Shadow on hover (for interactive/linked cards) |
| `--sys-card-hover-translate-y` | `<length>` | yes | `-2px` | Vertical lift on hover (for interactive/linked cards) |

Note: `--sys-card-shadow` and `--sys-card-hover-shadow` use `*` syntax since `<shadow>` is not a registered @property type. These are set as standard custom properties without `@property` registration.

### Events

| Event | Detail | Description |
|-------|--------|-------------|
| `sys-card-click` | `{ href?: string }` | Fired when an interactive card (without `href`) is clicked. Consumers use this for programmatic navigation or actions. Not fired when `href` is set (standard link navigation applies). |

### ARIA

- **Static cards** (no `interactive`, no `href`): No special ARIA attributes. The card is a generic container (`<div>`).
- **Interactive cards** (`interactive` without `href`): The card part receives `role="button"` and `tabindex="0"`. `aria-label` or `aria-labelledby` should reference the header content.
- **Linked cards** (`href` set): An internal `<a>` element overlays the card surface using `position: absolute; inset: 0;`. The `<a>` receives the `href` and provides the accessible link semantics. Internal links and buttons remain clickable above the overlay via `position: relative; z-index: 1` on the actions part.
- **Card in a list**: When cards are rendered in a collection, wrap them in a `<ul>` / `<li>` structure for screen reader navigation.

### Keyboard Interactions

| Key     | Condition | Action |
|---------|-----------|--------|
| `Enter` | Interactive card (no `href`) | Fires `sys-card-click` event |
| `Space` | Interactive card (no `href`) | Fires `sys-card-click` event |
| `Enter` | Linked card (`href` set) | Follows the link (native `<a>` behavior) |

When `interactive` is set, the card participates in the tab order. When `href` is set, the overlay `<a>` element participates in the tab order instead.

### States

| State | Condition | Behavior |
|-------|-----------|----------|
| Default | No `interactive`, no `href` | Static container with no hover or focus effects |
| Hover | `interactive` or `href` set, pointer over card | Applies `--sys-card-hover-shadow` and `--sys-card-hover-translate-y` translation |
| Focus | `interactive` or `href` set, card/link focused | Applies focus ring via `outline` |
| Active | `interactive` or `href` set, card/link pressed | Slight scale reduction (`transform: scale(0.99)`) for press feedback |

### Forced Colors

```css
@media (forced-colors: active) {
  [part="card"] {
    border: 2px solid ButtonText;
    background: Canvas;
    color: CanvasText;
    box-shadow: none;
    forced-color-adjust: none;
  }

  :host([interactive]) [part="card"]:hover,
  :host([href]) [part="card"]:hover {
    border-color: Highlight;
  }

  :host([interactive]) [part="card"]:focus-visible,
  :host([href]) [part="card"]:focus-visible {
    outline: 2px solid Highlight;
    outline-offset: 2px;
  }
}
```

All variants (elevated, outlined, filled) collapse to a bordered card in forced colors mode. Shadow and background differences are removed; the border ensures visibility.

### RTL Considerations

- All padding uses logical properties (`padding-inline`, `padding-block`).
- The actions area uses `justify-content: flex-end`, which correctly aligns to inline-end in both LTR and RTL.
- Media placement in horizontal layout (container query) uses `grid-template-columns` which does not need RTL adjustment since grid auto-placement respects writing direction.
- The badge or overlay link `inset: 0` is direction-agnostic.

### Reduced Motion

```css
@media (prefers-reduced-motion: reduce) {
  [part="card"] {
    transition: none;
    /* Hover shadow still applies, but no translate/scale animation */
    &:hover {
      transform: none;
    }
    &:active {
      transform: none;
    }
  }
}
```

The hover shadow change is kept (opacity/color changes are not motion-triggering), but the `translateY` lift and `scale` press feedback are removed.

### Container Query Behavior

The card uses `container-type: inline-size` on the host element, enabling responsive layout based on the card's own width rather than the viewport:

```css
:host {
  container-type: inline-size;
}

/* Vertical layout (default, narrow cards) */
[part="card"] {
  display: grid;
  grid-template-rows: auto auto 1fr auto auto;
  grid-template-areas:
    "media"
    "header"
    "body"
    "footer"
    "actions";
}

/* Horizontal layout when card is wide enough */
@container (min-inline-size: 400px) {
  :host(:has([slot="media"])) [part="card"] {
    grid-template-columns: 200px 1fr;
    grid-template-rows: auto 1fr auto auto;
    grid-template-areas:
      "media header"
      "media body"
      "media footer"
      "media actions";
  }
}
```

This means the same card component adapts from vertical to horizontal layout purely based on the space available to it.

### Subgrid Support

When placed in a CSS grid, cards can use `subgrid` to align their internal sections across a row:

```css
/* Consumer grid layout */
.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: var(--sys-spacing-lg);
}

/* Card participates in parent grid alignment */
sys-card {
  display: grid;
  grid-row: span 4; /* media, header, body, actions */
}

sys-card::part(card) {
  grid-template-rows: subgrid;
}
```

This ensures that across a row of cards, headers align with headers, body content starts at the same point, and action areas align at the bottom — even when content varies in length.

### Usage Examples

**Basic elevated card:**

```html
<sys-card>
  <h3 slot="header">Getting Started</h3>
  <p>Learn how to set up Systema in your project.</p>
  <sys-button slot="actions" variant="primary">Read Guide</sys-button>
</sys-card>
```

**Outlined card with media:**

```html
<sys-card variant="outlined">
  <img slot="media" src="/images/feature.jpg" alt="Feature preview">
  <h3 slot="header">Feature Title</h3>
  <p>Feature description goes here with supporting text.</p>
  <span slot="footer">Updated 2 days ago</span>
</sys-card>
```

**Interactive card:**

```html
<sys-card variant="filled" interactive
  @sys-card-click="${handleCardClick}">
  <h3 slot="header">Dashboard</h3>
  <p>View your project analytics and metrics.</p>
</sys-card>
```

**Linked card:**

```html
<sys-card href="/articles/web-components-guide">
  <img slot="media" src="/images/article.jpg" alt="">
  <h3 slot="header">Web Components Guide</h3>
  <p>A comprehensive guide to building with web components.</p>
  <span slot="footer">5 min read</span>
</sys-card>
```

**Linked card with independent actions:**

```html
<sys-card href="/products/widget">
  <img slot="media" src="/images/widget.jpg" alt="Widget product photo">
  <h3 slot="header">Premium Widget</h3>
  <p>The best widget for your needs.</p>
  <div slot="actions">
    <!-- These links are clickable independently from the card link -->
    <sys-button variant="primary">Add to Cart</sys-button>
    <sys-button variant="ghost">Compare</sys-button>
  </div>
</sys-card>
```

**Card grid with subgrid alignment:**

```html
<div class="card-grid">
  <sys-card variant="outlined">
    <h3 slot="header">Short Title</h3>
    <p>Brief content.</p>
    <sys-button slot="actions">Action</sys-button>
  </sys-card>
  <sys-card variant="outlined">
    <h3 slot="header">A Much Longer Title That Wraps</h3>
    <p>More detailed content that takes up more space in the body area.</p>
    <sys-button slot="actions">Action</sys-button>
  </sys-card>
  <sys-card variant="outlined">
    <h3 slot="header">Medium Title</h3>
    <p>Medium length content here.</p>
    <sys-button slot="actions">Action</sys-button>
  </sys-card>
</div>
```

**Variant comparison:**

```html
<!-- Elevated: box shadow, no border -->
<sys-card variant="elevated">
  <p>Elevated card with shadow</p>
</sys-card>

<!-- Outlined: visible border, no shadow -->
<sys-card variant="outlined">
  <p>Outlined card with border</p>
</sys-card>

<!-- Filled: subtle background, no shadow or border -->
<sys-card variant="filled">
  <p>Filled card with background</p>
</sys-card>
```

### Behavior Details

- **Slot presence detection**: The component listens to `slotchange` events on each named slot. Slot wrappers (`[part="media"]`, `[part="header"]`, etc.) are hidden with `display: none` when their slot has no assigned content, preventing empty padding areas.
- **Link overlay pattern**: When `href` is set, an `<a>` element is rendered inside the card with `position: absolute; inset: 0;` covering the entire card surface. Elements in the `actions` slot receive `position: relative; z-index: 1;` to remain independently clickable above the overlay link. This preserves native link behavior (right-click, middle-click, cmd/ctrl-click) for the card while allowing nested interactive elements.
- **Variant styling**:
  - `elevated`: `box-shadow` from `--sys-card-shadow`, no border, surface background.
  - `outlined`: No shadow, `border` from `--sys-card-border-color` and `--sys-card-border-width`.
  - `filled`: No shadow, no border, `--sys-color-surface-container` background (slightly differentiated from page surface).
- **Interactive transitions**: Hover and active state transitions use `var(--sys-duration-fast)` and `var(--sys-ease-default)` for shadow, transform, and background changes.
- **Media slot**: Images slotted into `media` receive `width: 100%; height: auto; object-fit: cover; display: block;` via `::slotted(img)` to fill the media area without distortion. The media area has `overflow: hidden` and inherits the card's top border radius for proper clipping.
- **Container query**: The host element is set to `container-type: inline-size`. The horizontal layout breakpoint at `400px` only activates when a `[slot="media"]` element is present (detected via `:has([slot="media"])`).

---

## sys-separator

### Description

A visual divider used to create clear boundaries between sections of content. Supports horizontal and vertical orientations, optional text labels, and both decorative and semantic modes. Horizontal separators act as full-width dividers. Vertical separators are designed for use inside flex containers to divide inline elements.

### HTML API

| Attribute    | Type      | Default        | Description |
|--------------|-----------|----------------|-------------|
| `orientation`| `string`  | `"horizontal"` | Orientation: `horizontal` \| `vertical` |
| `decorative` | `boolean` | `true`         | When true, renders with `aria-hidden="true"` (purely visual). When false, renders with `role="separator"`. |

```html
<sys-separator></sys-separator>
<sys-separator orientation="vertical"></sys-separator>
<sys-separator decorative="false">Section Break</sys-separator>
```

### Slots

| Slot      | Description |
|-----------|-------------|
| (default) | Optional text label displayed centered between the two separator lines. When content is slotted, the separator renders as two lines with text between them. |

### Parts

| Part        | Element      | Description |
|-------------|--------------|-------------|
| `separator` | Root `<div>` | The separator container element |

### CSS Custom Properties

| Property | @property Syntax | Inherits | Initial Value | Description |
|----------|-----------------|----------|---------------|-------------|
| `--sys-separator-color` | `<color>` | yes | `var(--sys-color-outline-variant)` | Line color |
| `--sys-separator-thickness` | `<length>` | yes | `1px` | Line thickness |
| `--sys-separator-style` | `*` | yes | `solid` | Line style: `solid` \| `dashed` \| `dotted` |
| `--sys-separator-spacing` | `<length>` | yes | `var(--sys-spacing-md)` | Margin around the separator (block margin for horizontal, inline margin for vertical) |
| `--sys-separator-label-color` | `<color>` | yes | `var(--sys-color-on-surface-variant)` | Label text color |
| `--sys-separator-label-font-size` | `<length>` | yes | `var(--sys-font-size-sm)` | Label font size |
| `--sys-separator-label-gap` | `<length>` | yes | `var(--sys-spacing-md)` | Gap between lines and the label text |
| `--sys-separator-label-bg` | `<color>` | yes | `var(--sys-color-surface)` | Background behind the label (creates visual break in the line) |

Note: `--sys-separator-style` uses `*` syntax since CSS border-style values are not a registered @property type.

### Events

`sys-separator` does not emit custom events. It is a purely presentational component.

### ARIA

- **Decorative mode** (`decorative` is true or attribute is absent): Renders with `aria-hidden="true"`. The separator is invisible to assistive technology — it is purely visual.
- **Semantic mode** (`decorative` is false): Renders with `role="separator"`. For vertical orientation, also sets `aria-orientation="vertical"`. Screen readers announce the separator as a content divider.
- When a text label is present: the label text is accessible. In decorative mode, the entire element (including label) is hidden from assistive technology. In semantic mode, the label provides additional context for the separation point.

### Keyboard Interactions

None. `sys-separator` is not interactive and does not receive focus.

### States

| State | Condition | Behavior |
|-------|-----------|----------|
| Horizontal | `orientation="horizontal"` (default) | Full-width line, block-level, with block margins |
| Vertical | `orientation="vertical"` | Inline-level line, full-height within flex parent, with inline margins |
| With label | Default slot has content | Two lines with centered text label between them |
| Without label | Default slot is empty | Single continuous line |

### Forced Colors

```css
@media (forced-colors: active) {
  [part="separator"] {
    border-color: CanvasText;
    color: CanvasText;
    forced-color-adjust: none;
  }
}
```

The separator line uses `border-color` (not `background-color`) so it remains visible in forced colors mode. Background-based lines would become invisible.

### RTL Considerations

- Horizontal separators are direction-agnostic (full-width, no directional behavior).
- Vertical separators use `margin-inline-start` and `margin-inline-end` for spacing.
- When a label is present, `text-align: center` and flexbox centering are direction-agnostic.
- The label gap uses `margin-inline-start` and `margin-inline-end` on the label element.

### Usage Examples

**Basic horizontal separator:**

```html
<section>
  <h2>Section One</h2>
  <p>Content for section one.</p>
</section>

<sys-separator></sys-separator>

<section>
  <h2>Section Two</h2>
  <p>Content for section two.</p>
</section>
```

**Semantic separator:**

```html
<sys-separator decorative="false"></sys-separator>
```

**Separator with label:**

```html
<sys-separator>OR</sys-separator>
```

**Separator with label in a form:**

```html
<sys-button variant="primary" style="width: 100%;">Sign in with Email</sys-button>
<sys-separator>or continue with</sys-separator>
<div style="display: flex; gap: var(--sys-spacing-sm);">
  <sys-button variant="outline">Google</sys-button>
  <sys-button variant="outline">GitHub</sys-button>
</div>
```

**Vertical separator in a toolbar:**

```html
<div style="display: flex; align-items: center; gap: var(--sys-spacing-sm);">
  <sys-button variant="ghost">Bold</sys-button>
  <sys-button variant="ghost">Italic</sys-button>
  <sys-separator orientation="vertical"></sys-separator>
  <sys-button variant="ghost">Align Left</sys-button>
  <sys-button variant="ghost">Align Center</sys-button>
</div>
```

**Custom styling:**

```html
<sys-separator style="
  --sys-separator-color: var(--sys-color-primary);
  --sys-separator-thickness: 2px;
  --sys-separator-style: dashed;
  --sys-separator-spacing: var(--sys-spacing-xl);
"></sys-separator>
```

**Dotted separator:**

```html
<sys-separator style="--sys-separator-style: dotted;"></sys-separator>
```

### Behavior Details

- **Horizontal rendering**: The separator renders as a `display: flex; align-items: center;` container. Without a label, a single `::before` pseudo-element acts as the line via `border-block-start`. With a label, `::before` and `::after` pseudo-elements each render a line on either side of the slotted text, both with `flex: 1`.
- **Vertical rendering**: The separator uses `align-self: stretch` to fill the parent flex container height. The line is rendered via `border-inline-start`. Vertical separators with labels are not supported (the label is hidden when orientation is vertical).
- **Label detection**: The component listens to `slotchange` on the default slot. When content is present, a `has-label` internal state is activated which switches to the two-line-with-text rendering.
- **Label background**: The label element has `background: var(--sys-separator-label-bg)` with small inline padding, creating the visual effect of the line being "broken" by the text. This background should match the page/section background for a clean appearance.
- **Spacing**: Horizontal separators use `margin-block` from `--sys-separator-spacing`. Vertical separators use `margin-inline` from `--sys-separator-spacing`. This uses logical properties for correct RTL behavior.
- **The component renders no `<hr>` element** internally. It uses CSS borders on the part element or pseudo-elements for the line, giving full control over styling while the ARIA role (when not decorative) provides the semantic meaning.
