# Layout Components Specification

This document specifies the layout primitive components for Systema. Layout components apply CSS layout patterns declaratively via custom element APIs. They are structural -- they arrange children, control spacing, and manage responsive behavior. They do not paint surfaces, handle interaction, or emit events.

All layout components are built with Lit 3, use the `sys-` prefix, and consume Systema spacing tokens. Unlike interactive components (buttons, inputs, dialogs), layout components prioritize CSS inheritance and child styling over encapsulation. This distinction drives a fundamental architectural decision: **most layout components render to light DOM** rather than shadow DOM.

### Attribution

These layout primitives are directly inspired by [Every Layout](https://every-layout.dev/) by Heydon Pickering and Andy Bell. The CSS patterns (Stack, Cluster, Sidebar, Switcher, Cover, Center, Frame) originate from their work. Systema wraps these patterns in Web Component form with design token integration.

---

## Architectural Decision: Light DOM for Layout Components

### The Problem

Layout components exist to apply CSS patterns like `display: flex; gap: ...` and `display: grid; grid-template-columns: ...` to their children. Shadow DOM creates a boundary that interferes with this purpose:

1. **`gap` works on direct children.** In shadow DOM, slotted elements are projected -- they are not direct children of the shadow root's layout container. While `::slotted(*)` can target them, it cannot reach deeper than one level (no `::slotted(*) > *`). The `gap` property on a flex/grid container *does* work correctly with slotted children, but other child-styling patterns do not.

2. **CSS inheritance breaks.** Shadow DOM encapsulates styles. Layout components often need their children to inherit layout-related properties (e.g., a grid item knowing it is inside a grid for subgrid). Shadow DOM prevents this natural inheritance.

3. **Container queries require containment on the host.** When a layout component needs to serve as a container query context, the containment must be on the element that wraps the children. Shadow DOM adds an extra layer that complicates this.

### The Solution

Layout components use **light DOM rendering** via Lit's `createRenderRoot()` override:

```typescript
override createRenderRoot() {
  return this;
}
```

This means:
- The component's template renders directly into the host element (no shadow root).
- CSS is not encapsulated -- styles must use the `@layer` system for specificity control.
- Slotted content patterns (`<slot>`) are not available -- children are direct DOM children.
- `::part()` is not available -- styles target the host element and its children directly.
- CSS custom properties work identically (they inherit through the DOM regardless of shadow DOM).

### Why Not CSS-Only Utility Classes?

A pure CSS approach (`.sys-stack`, `.sys-grid`) was considered and rejected:

1. **No reactive attributes.** A CSS class cannot respond to attribute changes. `<sys-stack direction="row">` can be changed at runtime via JS; a class cannot be reconfigured without manual class swapping.
2. **No type safety.** Custom elements provide a typed API via TypeScript and `HTMLElementTagNameMap`. CSS classes are untyped strings.
3. **No composition semantics.** Custom elements make composition patterns explicit in HTML: `<sys-sidebar><nav slot="sidebar">` is self-documenting. CSS classes require conventions that tooling cannot enforce.
4. **No declarative data binding.** Frameworks (React, Vue, Svelte, Angular) can bind directly to element attributes. CSS classes require imperative class manipulation.

### Exception: sys-sidebar and sys-cover

`sys-sidebar` and `sys-cover` use **shadow DOM with slots** because they have named slots (`sidebar`, `header`, `footer`) that express structural semantics. The shadow DOM template defines the layout relationship between named regions. These components use `::slotted(*)` to style direct slotted children, and `gap` on the host's internal layout container works correctly with slot projection.

### Summary

| Component | DOM Strategy | Rationale |
|-----------|-------------|-----------|
| `sys-stack` | Light DOM | Needs full child styling, gap, CSS inheritance |
| `sys-cluster` | Light DOM | Same as stack -- wrapping flex layout on children |
| `sys-grid` | Light DOM | Needs subgrid, `grid-column` on children, container queries |
| `sys-container` | Light DOM | Simple wrapper -- no encapsulation needed |
| `sys-center` | Light DOM | Simple centering -- no encapsulation needed |
| `sys-sidebar` | Shadow DOM | Named slots define structural regions |
| `sys-switcher` | Light DOM | Needs child flex-basis calc that references container width |
| `sys-cover` | Shadow DOM | Named slots for header/content/footer regions |
| `sys-frame` | Light DOM | Needs to apply `object-fit` to child media elements |

---

## Spacing Token Reference

Layout components accept a `gap` attribute that maps to primitive spacing tokens. The attribute value is a spacing scale step, not a CSS length:

| `gap` value | Token | CSS Value |
|-------------|-------|-----------|
| `"0"` | `--prim-spacing-0` | `0rem` |
| `"1"` | `--prim-spacing-1` | `0.25rem` (4px) |
| `"2"` | `--prim-spacing-2` | `0.5rem` (8px) |
| `"3"` | `--prim-spacing-3` | `0.75rem` (12px) |
| `"4"` | `--prim-spacing-4` | `1rem` (16px) |
| `"5"` | `--prim-spacing-5` | `1.25rem` (20px) |
| `"6"` | `--prim-spacing-6` | `1.5rem` (24px) |
| `"8"` | `--prim-spacing-8` | `2rem` (32px) |
| `"10"` | `--prim-spacing-10` | `2.5rem` (40px) |
| `"12"` | `--prim-spacing-12` | `3rem` (48px) |
| `"16"` | `--prim-spacing-16` | `4rem` (64px) |

Components also accept the corresponding semantic gutter tokens via CSS custom properties (e.g., `--sys-spacing-gutter-md`).

---

## 1. sys-stack

### Description

A vertical or horizontal stack layout using CSS flexbox with consistent gap spacing. This is the most common layout pattern in any interface: a sequence of elements arranged along a single axis with uniform spacing between them.

**When to use:**
- Arranging form fields vertically.
- Stacking paragraphs, headings, and content blocks within a card or section.
- Creating horizontal button groups or inline controls.
- Building page-level vertical rhythm between sections.
- Any context where elements follow a single-axis flow with consistent spacing.

**Implementation approach:** Light DOM. The stack needs `gap` to apply between direct children, and consumers may need to style children contextually (e.g., `:first-child`, `:last-child`, `> *`). Shadow DOM would prevent these patterns. Styles are injected into the `@layer components` layer.

### HTML API

| Attribute | Property | Type | Default | Description |
|-----------|----------|------|---------|-------------|
| `direction` | `direction` | `'column' \| 'row' \| 'column-reverse' \| 'row-reverse'` | `'column'` | The flex direction. Determines whether children stack vertically or horizontally. |
| `gap` | `gap` | `'0' \| '1' \| '2' \| '3' \| '4' \| '5' \| '6' \| '8' \| '10' \| '12' \| '16'` | `'4'` | Spacing between children. Maps to `--prim-spacing-*` tokens. Default `'4'` is `1rem` (16px). |
| `align` | `align` | `'stretch' \| 'start' \| 'center' \| 'end' \| 'baseline'` | `'stretch'` | Cross-axis alignment of children. Maps to `align-items`. |
| `justify` | `justify` | `'start' \| 'center' \| 'end' \| 'between' \| 'around' \| 'evenly'` | `'start'` | Main-axis distribution of children. Maps to `justify-content`. Values `'between'`, `'around'`, and `'evenly'` map to `space-between`, `space-around`, and `space-evenly`. |
| `wrap` | `wrap` | `boolean` | `false` | Enables `flex-wrap: wrap`. When `true`, children that exceed the container width wrap to the next line. |
| `inline` | `inline` | `boolean` | `false` | Uses `display: inline-flex` instead of `display: flex`. The stack participates in inline flow rather than block flow. |

### Slots

| Slot | Description | Default content |
|------|-------------|-----------------|
| (default) | All child elements. Children are direct DOM children of the `sys-stack` element. No `<slot>` element is used (light DOM). | None |

### Parts

Layout components rendered to light DOM do not expose `::part()` targets. Styling is done directly on the `sys-stack` element or via CSS custom properties.

### CSS Custom Properties

| Property | `@property` syntax | Default | Description |
|----------|-------------------|---------|-------------|
| `--sys-stack-gap` | `<length>` | `var(--prim-spacing-4)` | Gap between children. Set automatically from the `gap` attribute. Can also be overridden directly via CSS. |
| `--sys-stack-direction` | `*` | `column` | Flex direction. Set automatically from the `direction` attribute. |
| `--sys-stack-align` | `*` | `stretch` | Cross-axis alignment. Set automatically from the `align` attribute. |
| `--sys-stack-justify` | `*` | `flex-start` | Main-axis distribution. Set automatically from the `justify` attribute. |

### Events

`sys-stack` does not emit any events. Layout components are structural and non-interactive.

### ARIA

`sys-stack` does not add any ARIA roles, states, or properties. It is a purely visual layout mechanism and is transparent to assistive technology. The stacking direction and spacing have no semantic meaning -- screen readers traverse the DOM order regardless of flex direction.

**Semantic considerations:**
- Use semantic HTML inside stacks: `<nav>`, `<main>`, `<section>`, `<article>`, `<aside>`, `<header>`, `<footer>`.
- Do not rely on `direction="row-reverse"` or `direction="column-reverse"` to reorder content. Visual order should match DOM order for screen reader and keyboard navigation consistency. Use reverse directions only for visual polish where the DOM order already matches the reading order.

### Keyboard Interactions

`sys-stack` is not interactive and has no keyboard behavior. It does not participate in the tab order. Focus management is entirely determined by the focusable elements within its children.

### States

| State | Description |
|-------|-------------|
| **Default** | Flex container with the configured direction, gap, and alignment. All children are laid out accordingly. |

`sys-stack` has a single visual state. It has no hover, focus, disabled, or loading states.

### Forced Colors

`sys-stack` requires no forced colors adaptation. It applies layout only -- no colors, borders, or backgrounds.

### RTL Considerations

`sys-stack` uses flexbox, which automatically reverses the main axis for `direction="row"` in RTL contexts. No additional RTL handling is required. The `gap` property is direction-agnostic.

### Reduced Motion

`sys-stack` applies no animations or transitions. No reduced motion consideration is needed.

### Usage Examples

#### Vertical Form Layout

```html
<sys-stack gap="4">
  <sys-field>
    <label slot="label">Name</label>
    <sys-input name="name" required></sys-input>
  </sys-field>
  <sys-field>
    <label slot="label">Email</label>
    <sys-input type="email" name="email" required></sys-input>
  </sys-field>
  <sys-stack direction="row" gap="3" justify="end">
    <sys-button variant="ghost">Cancel</sys-button>
    <sys-button variant="primary" type="submit">Submit</sys-button>
  </sys-stack>
</sys-stack>
```

#### Card Content Stacking

```html
<sys-card>
  <sys-stack gap="3">
    <h3>Card Title</h3>
    <p>Card description text goes here with details about the item.</p>
    <sys-stack direction="row" gap="2" align="center">
      <sys-icon name="calendar" size="sm"></sys-icon>
      <span>March 15, 2026</span>
    </sys-stack>
  </sys-stack>
</sys-card>
```

#### Button Group

```html
<sys-stack direction="row" gap="2" wrap>
  <sys-button variant="primary">Save</sys-button>
  <sys-button variant="secondary">Save as Draft</sys-button>
  <sys-button variant="ghost">Cancel</sys-button>
</sys-stack>
```

#### Page Sections with Large Gaps

```html
<sys-stack gap="12">
  <section>
    <sys-stack gap="4">
      <h2>Features</h2>
      <p>Overview of what we offer.</p>
    </sys-stack>
  </section>
  <section>
    <sys-stack gap="4">
      <h2>Pricing</h2>
      <p>Plans for every team size.</p>
    </sys-stack>
  </section>
  <section>
    <sys-stack gap="4">
      <h2>FAQ</h2>
      <p>Common questions answered.</p>
    </sys-stack>
  </section>
</sys-stack>
```

#### Inline Stack

```html
<p>
  Status:
  <sys-stack direction="row" gap="1" align="center" inline>
    <sys-icon name="check-circle" size="sm"></sys-icon>
    <strong>Active</strong>
  </sys-stack>
</p>
```

#### Responsive Direction via CSS Custom Property Override

```html
<sys-stack direction="column" gap="6"
  style="--sys-stack-direction: row;"
>
  <div>Sidebar content</div>
  <div>Main content</div>
</sys-stack>
```

Or via container query in a stylesheet:

```css
@container (min-width: 600px) {
  sys-stack.responsive-layout {
    --sys-stack-direction: row;
  }
}
```

### Behavior Details

#### Style Implementation

The component injects styles into `@layer components` on first connection. All instances share the same stylesheet:

```css
@layer components {
  sys-stack {
    display: flex;
    flex-direction: var(--sys-stack-direction, column);
    gap: var(--sys-stack-gap, var(--prim-spacing-4));
    align-items: var(--sys-stack-align, stretch);
    justify-content: var(--sys-stack-justify, flex-start);
  }

  sys-stack[wrap] {
    flex-wrap: wrap;
  }

  sys-stack[inline] {
    display: inline-flex;
  }
}
```

#### Attribute-to-Property Mapping

When attributes change, the component updates the corresponding CSS custom properties on the host element's `style`:

- `gap="6"` sets `--sys-stack-gap: var(--prim-spacing-6)` on the host.
- `direction="row"` sets `--sys-stack-direction: row` on the host.
- `align="center"` sets `--sys-stack-align: center` on the host.
- `justify="between"` sets `--sys-stack-justify: space-between` on the host.

This approach allows consumers to override any property via CSS custom properties without needing to change attributes, enabling responsive design via container queries and media queries.

#### Light DOM Rendering

The component overrides `createRenderRoot()` to return `this`. The `render()` method returns `nothing` (from Lit) because there is no template to render -- the component is purely a styled container for its direct DOM children.

```typescript
@customElement('sys-stack')
export class SysStack extends LitElement {
  override createRenderRoot() {
    return this;
  }

  @property({ reflect: true })
  accessor direction: 'column' | 'row' | 'column-reverse' | 'row-reverse' = 'column';

  @property({ reflect: true })
  accessor gap: string = '4';

  @property({ reflect: true })
  accessor align: 'stretch' | 'start' | 'center' | 'end' | 'baseline' = 'stretch';

  @property({ reflect: true })
  accessor justify: 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly' = 'start';

  @property({ type: Boolean, reflect: true })
  accessor wrap = false;

  @property({ type: Boolean, reflect: true })
  accessor inline = false;

  override updated(changed: Map<string, unknown>) {
    if (changed.has('gap')) {
      this.style.setProperty('--sys-stack-gap', `var(--prim-spacing-${this.gap})`);
    }
    if (changed.has('direction')) {
      this.style.setProperty('--sys-stack-direction', this.direction);
    }
    if (changed.has('align')) {
      this.style.setProperty('--sys-stack-align', this.align);
    }
    if (changed.has('justify')) {
      const map: Record<string, string> = {
        start: 'flex-start', center: 'center', end: 'flex-end',
        between: 'space-between', around: 'space-around', evenly: 'space-evenly',
      };
      this.style.setProperty('--sys-stack-justify', map[this.justify] ?? 'flex-start');
    }
  }

  override render() {
    return nothing;
  }
}
```

---

## 2. sys-cluster

### Description

A horizontally-wrapping flex layout for groups of items that should flow and wrap naturally to the next line when space runs out. Unlike `sys-stack` with `wrap`, `sys-cluster` is purpose-built for this pattern with defaults optimized for inline collections.

**When to use:**
- Tag clouds and badge groups.
- Filter chip bars.
- Toolbar buttons and action groups.
- Social media links.
- Breadcrumb items.
- Any collection of small, uniform items that should wrap naturally.

**Implementation approach:** Light DOM. Same rationale as `sys-stack` -- the component needs `gap` and wrapping behavior on direct children without shadow DOM interference.

### HTML API

| Attribute | Property | Type | Default | Description |
|-----------|----------|------|---------|-------------|
| `gap` | `gap` | `'0' \| '1' \| '2' \| '3' \| '4' \| '5' \| '6' \| '8' \| '10' \| '12' \| '16'` | `'3'` | Spacing between items. Maps to `--prim-spacing-*` tokens. Default `'3'` is `0.75rem` (12px). |
| `align` | `align` | `'center' \| 'start' \| 'end' \| 'baseline' \| 'stretch'` | `'center'` | Cross-axis alignment. Default `'center'` because wrapped inline items typically align to their center. |
| `justify` | `justify` | `'start' \| 'center' \| 'end' \| 'between'` | `'start'` | Main-axis distribution. |

### Slots

| Slot | Description | Default content |
|------|-------------|-----------------|
| (default) | All child elements. Direct DOM children. | None |

### Parts

No `::part()` targets. Light DOM component.

### CSS Custom Properties

| Property | `@property` syntax | Default | Description |
|----------|-------------------|---------|-------------|
| `--sys-cluster-gap` | `<length>` | `var(--prim-spacing-3)` | Gap between items. |
| `--sys-cluster-align` | `*` | `center` | Cross-axis alignment. |
| `--sys-cluster-justify` | `*` | `flex-start` | Main-axis distribution. |

### Events

`sys-cluster` does not emit any events. Layout components are structural and non-interactive.

### ARIA

`sys-cluster` does not add any ARIA roles, states, or properties. It is semantically transparent. If the cluster represents a group of related controls (e.g., filter chips), the consumer should wrap the cluster's children in an element with `role="group"` and `aria-label`.

### Keyboard Interactions

`sys-cluster` is not interactive and has no keyboard behavior.

### States

| State | Description |
|-------|-------------|
| **Default** | Wrapping flex container with the configured gap and alignment. |

### Forced Colors

No forced colors adaptation needed. Layout only.

### RTL Considerations

Flexbox `row` direction automatically reverses in RTL. Items wrap from right-to-left. No additional handling required.

### Reduced Motion

No animations or transitions. No reduced motion consideration needed.

### Usage Examples

#### Tag Cloud

```html
<sys-cluster gap="2">
  <sys-tag>JavaScript</sys-tag>
  <sys-tag>TypeScript</sys-tag>
  <sys-tag>Web Components</sys-tag>
  <sys-tag>CSS</sys-tag>
  <sys-tag>Design Systems</sys-tag>
  <sys-tag>Accessibility</sys-tag>
</sys-cluster>
```

#### Filter Bar

```html
<sys-cluster gap="2" align="center">
  <span>Filters:</span>
  <sys-chip removable>Status: Active</sys-chip>
  <sys-chip removable>Role: Admin</sys-chip>
  <sys-chip removable>Region: Europe</sys-chip>
  <sys-button variant="ghost" size="sm">Clear all</sys-button>
</sys-cluster>
```

#### Social Links

```html
<sys-cluster gap="3" justify="center">
  <a href="https://github.com" aria-label="GitHub">
    <sys-icon name="github" size="lg"></sys-icon>
  </a>
  <a href="https://twitter.com" aria-label="Twitter">
    <sys-icon name="twitter" size="lg"></sys-icon>
  </a>
  <a href="https://linkedin.com" aria-label="LinkedIn">
    <sys-icon name="linkedin" size="lg"></sys-icon>
  </a>
</sys-cluster>
```

#### Toolbar Buttons

```html
<div role="toolbar" aria-label="Text formatting">
  <sys-cluster gap="1">
    <sys-button variant="ghost" size="sm" pressed="false" aria-label="Bold">
      <sys-icon slot="icon-start" name="bold"></sys-icon>
    </sys-button>
    <sys-button variant="ghost" size="sm" pressed="false" aria-label="Italic">
      <sys-icon slot="icon-start" name="italic"></sys-icon>
    </sys-button>
    <sys-button variant="ghost" size="sm" pressed="false" aria-label="Underline">
      <sys-icon slot="icon-start" name="underline"></sys-icon>
    </sys-button>
  </sys-cluster>
</div>
```

### Behavior Details

#### Style Implementation

```css
@layer components {
  sys-cluster {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sys-cluster-gap, var(--prim-spacing-3));
    align-items: var(--sys-cluster-align, center);
    justify-content: var(--sys-cluster-justify, flex-start);
  }
}
```

#### Difference from sys-stack with wrap

`sys-cluster` differs from `<sys-stack direction="row" wrap>` in three ways:
1. Default `align` is `center` (vs. `stretch` for stack), which is correct for inline item collections.
2. Default `gap` is `3` (12px, tighter), reflecting the smaller spacing typical between tags and chips.
3. Semantic clarity: `sys-cluster` communicates "a group of wrapping items" to developers reading the markup. `sys-stack` communicates "a sequence along an axis."

---

## 3. sys-grid

### Description

A CSS Grid layout component for creating responsive multi-column grid layouts. By default, it creates an auto-responsive grid using `auto-fill` and `minmax()` -- items fill available columns and reflow as the container resizes, with no media queries or breakpoints needed.

**When to use:**
- Product or content card grids.
- Feature sections with equal-width columns.
- Dashboard widget layouts.
- Image galleries.
- Any multi-column layout where items should be equal-width and reflow responsively.

**Implementation approach:** Light DOM. Grid children often need `grid-column`, `grid-row`, or `subgrid` -- CSS properties that must be set on direct children of the grid container. Shadow DOM's `::slotted(*)` restriction (no descendant selectors, no pseudo-elements) makes this impractical.

### HTML API

| Attribute | Property | Type | Default | Description |
|-----------|----------|------|---------|-------------|
| `columns` | `columns` | `number \| 'auto-fill' \| 'auto-fit'` | `'auto-fill'` | Number of columns, or `auto-fill`/`auto-fit` for responsive grids. When a number, creates exactly that many equal-width columns. |
| `min-column-width` | `minColumnWidth` | `string` | `'250px'` | Minimum column width when using `auto-fill` or `auto-fit`. Accepts any CSS length value. Ignored when `columns` is a number. |
| `gap` | `gap` | `'0' \| '1' \| '2' \| '3' \| '4' \| '5' \| '6' \| '8' \| '10' \| '12' \| '16'` | `'4'` | Gap between grid items (both rows and columns). Maps to `--prim-spacing-*` tokens. |
| `row-gap` | `rowGap` | `'0' \| '1' \| '2' \| '3' \| '4' \| '5' \| '6' \| '8' \| '10' \| '12' \| '16'` | `undefined` | Row gap override. When set, overrides `gap` for row spacing only. |
| `column-gap` | `columnGap` | `'0' \| '1' \| '2' \| '3' \| '4' \| '5' \| '6' \| '8' \| '10' \| '12' \| '16'` | `undefined` | Column gap override. When set, overrides `gap` for column spacing only. |
| `align-items` | `alignItems` | `'stretch' \| 'start' \| 'center' \| 'end'` | `'stretch'` | Vertical alignment of items within their grid cells. |

### Slots

| Slot | Description | Default content |
|------|-------------|-----------------|
| (default) | All grid items. Direct DOM children. | None |

### Parts

No `::part()` targets. Light DOM component.

### CSS Custom Properties

| Property | `@property` syntax | Default | Description |
|----------|-------------------|---------|-------------|
| `--sys-grid-columns` | `*` | `auto-fill` | Number of columns or auto keyword. |
| `--sys-grid-min-column-width` | `<length>` | `250px` | Minimum column width for auto-responsive grids. |
| `--sys-grid-gap` | `<length>` | `var(--prim-spacing-4)` | Gap between grid items (shorthand). |
| `--sys-grid-row-gap` | `<length>` | `var(--sys-grid-gap)` | Row-specific gap. Falls back to `--sys-grid-gap`. |
| `--sys-grid-column-gap` | `<length>` | `var(--sys-grid-gap)` | Column-specific gap. Falls back to `--sys-grid-gap`. |
| `--sys-grid-align-items` | `*` | `stretch` | Vertical alignment of items within cells. |

### Events

`sys-grid` does not emit any events.

### ARIA

`sys-grid` does not add any ARIA roles, states, or properties. It is semantically transparent. If the grid represents a list of items, the consumer should use `<ul>` or `<ol>` with `role="list"` inside or around the grid, or apply `role="list"` to the grid itself when appropriate.

### Keyboard Interactions

`sys-grid` is not interactive and has no keyboard behavior.

### States

| State | Description |
|-------|-------------|
| **Default** | CSS Grid container with the configured columns, gap, and alignment. |

### Forced Colors

No forced colors adaptation needed. Layout only.

### RTL Considerations

CSS Grid respects writing direction automatically. In RTL contexts, grid items flow right-to-left. No additional handling required.

### Reduced Motion

No animations or transitions. No reduced motion consideration needed.

### Usage Examples

#### Auto-Responsive Card Grid (Default)

```html
<sys-grid>
  <sys-card>Product A</sys-card>
  <sys-card>Product B</sys-card>
  <sys-card>Product C</sys-card>
  <sys-card>Product D</sys-card>
  <sys-card>Product E</sys-card>
  <sys-card>Product F</sys-card>
</sys-grid>
```

With default settings, this creates a grid where each column is at least 250px wide. On a 1200px container, this produces 4 columns. On a 600px container, 2 columns. On a 300px container, 1 column. No breakpoints needed.

#### Custom Minimum Width

```html
<sys-grid min-column-width="180px" gap="3">
  <img src="photo-1.jpg" alt="Photo 1" />
  <img src="photo-2.jpg" alt="Photo 2" />
  <img src="photo-3.jpg" alt="Photo 3" />
  <img src="photo-4.jpg" alt="Photo 4" />
  <img src="photo-5.jpg" alt="Photo 5" />
  <img src="photo-6.jpg" alt="Photo 6" />
</sys-grid>
```

#### Fixed Column Count

```html
<sys-grid columns="3" gap="6">
  <div>
    <sys-icon name="zap" size="xl"></sys-icon>
    <h3>Fast</h3>
    <p>Built for performance.</p>
  </div>
  <div>
    <sys-icon name="shield" size="xl"></sys-icon>
    <h3>Secure</h3>
    <p>Enterprise-grade security.</p>
  </div>
  <div>
    <sys-icon name="globe" size="xl"></sys-icon>
    <h3>Global</h3>
    <p>Available worldwide.</p>
  </div>
</sys-grid>
```

#### Different Row and Column Gaps

```html
<sys-grid columns="2" gap="4" row-gap="8">
  <article>...</article>
  <article>...</article>
  <article>...</article>
  <article>...</article>
</sys-grid>
```

#### auto-fit for Stretching

```html
<sys-grid columns="auto-fit" min-column-width="300px">
  <sys-card>Stretches to fill</sys-card>
  <sys-card>Available space</sys-card>
</sys-grid>
```

The difference: `auto-fill` creates empty columns to fill space (items stay at minimum width). `auto-fit` collapses empty columns so items stretch to fill all available space.

### Behavior Details

#### Style Implementation

```css
@layer components {
  sys-grid {
    display: grid;
    gap: var(--sys-grid-gap, var(--prim-spacing-4));
    row-gap: var(--sys-grid-row-gap, var(--sys-grid-gap, var(--prim-spacing-4)));
    column-gap: var(--sys-grid-column-gap, var(--sys-grid-gap, var(--prim-spacing-4)));
    align-items: var(--sys-grid-align-items, stretch);
  }

  /* Auto-responsive mode (default) */
  sys-grid:not([columns]) ,
  sys-grid[columns="auto-fill"] {
    grid-template-columns: repeat(
      auto-fill,
      minmax(min(var(--sys-grid-min-column-width, 250px), 100%), 1fr)
    );
  }

  sys-grid[columns="auto-fit"] {
    grid-template-columns: repeat(
      auto-fit,
      minmax(min(var(--sys-grid-min-column-width, 250px), 100%), 1fr)
    );
  }
}
```

The `min()` wrapper around `--sys-grid-min-column-width` ensures that when the container is narrower than the minimum column width, items go full-width instead of overflowing. This is the "RAM" (Repeat, Auto, Minmax) pattern from CSS.

For fixed column counts, the component generates the `grid-template-columns` value dynamically:

```typescript
override updated(changed: Map<string, unknown>) {
  if (changed.has('columns') && typeof this.columns === 'number') {
    this.style.setProperty(
      'grid-template-columns',
      `repeat(${this.columns}, 1fr)`
    );
  }
}
```

#### Subgrid Support

When grid children are themselves grid containers, they can use `grid-template-rows: subgrid` to align their internal rows with the parent grid. This is particularly powerful for card grids where headings, descriptions, and CTAs should align across cards:

```html
<sys-grid min-column-width="300px">
  <sys-card>
    <!-- Card uses subgrid internally to align heading, body, and footer -->
    <h3>Card Title</h3>
    <p>Variable-length description text.</p>
    <sys-button variant="secondary">Learn more</sys-button>
  </sys-card>
  <sys-card>
    <h3>Another Card</h3>
    <p>Shorter text.</p>
    <sys-button variant="secondary">Learn more</sys-button>
  </sys-card>
</sys-grid>
```

For subgrid to work, the parent `sys-grid` must define explicit row tracks (either via CSS or by setting `grid-template-rows` on the grid). The child component applies `grid-row: span N; grid-template-rows: subgrid;` on its own host element. Because `sys-grid` uses light DOM, child components can access the parent grid context directly.

---

## 4. sys-container

### Description

A centered, max-width content container with responsive inline padding. This is the page-level wrapper that constrains content width and centers it horizontally, ensuring readable line lengths and consistent margins.

**When to use:**
- Wrapping the entire page content.
- Wrapping individual page sections that need constrained width.
- Wrapping article or prose content.
- Any context where content should not stretch to the full viewport width.

**Implementation approach:** Light DOM. The container is a simple box-model wrapper with `max-width` and `margin: auto`. No encapsulation is needed and no slots are required.

### HTML API

| Attribute | Property | Type | Default | Description |
|-----------|----------|------|---------|-------------|
| `size` | `size` | `'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl' \| 'full'` | `'xl'` | Maximum width constraint. |
| `padding` | `padding` | `boolean` | `true` | Adds responsive horizontal (inline) padding. Uses `clamp()` for fluid padding that adapts between mobile and desktop. |
| `center` | `center` | `boolean` | `true` | Centers the container horizontally via `margin-inline: auto`. Set to `false` for left/start-aligned containers. |

**Size values:**

| Size | Max Width |
|------|-----------|
| `sm` | `640px` |
| `md` | `768px` |
| `lg` | `1024px` |
| `xl` | `1280px` |
| `2xl` | `1536px` |
| `full` | `100%` |

### Slots

| Slot | Description | Default content |
|------|-------------|-----------------|
| (default) | All content. Direct DOM children. | None |

### Parts

No `::part()` targets. Light DOM component.

### CSS Custom Properties

| Property | `@property` syntax | Default | Description |
|----------|-------------------|---------|-------------|
| `--sys-container-max-width` | `<length-percentage>` | `1280px` | Maximum width. Set automatically from the `size` attribute. |
| `--sys-container-padding-inline` | `<length>` | `clamp(1rem, 5vw, 2rem)` | Horizontal padding. Fluid by default: 16px on small viewports, scales up to 32px on large viewports. |

### Events

`sys-container` does not emit any events.

### ARIA

`sys-container` does not add any ARIA roles, states, or properties. It is a visual constraint and has no semantic meaning. Consumers should use semantic landmarks (`<main>`, `<section>`, etc.) for their content.

### Keyboard Interactions

`sys-container` is not interactive and has no keyboard behavior.

### States

| State | Description |
|-------|-------------|
| **Default** | Centered, max-width container with responsive padding. |

### Forced Colors

No forced colors adaptation needed. Layout only.

### RTL Considerations

`sys-container` uses logical properties (`margin-inline`, `padding-inline`). It behaves identically in LTR and RTL contexts.

### Reduced Motion

No animations or transitions.

### Usage Examples

#### Page Wrapper

```html
<body>
  <sys-container>
    <sys-stack gap="8">
      <header>
        <nav>...</nav>
      </header>
      <main>
        <h1>Page Title</h1>
        <p>Content goes here.</p>
      </main>
      <footer>...</footer>
    </sys-stack>
  </sys-container>
</body>
```

#### Narrow Content (Article)

```html
<sys-container size="md">
  <article>
    <h1>Article Title</h1>
    <p>Long-form prose content. The medium container (768px) ensures
       comfortable line lengths for reading.</p>
  </article>
</sys-container>
```

#### Full Width with Padding

```html
<sys-container size="full">
  <sys-grid min-column-width="200px">
    <div>Full-width grid item</div>
    <div>Full-width grid item</div>
    <div>Full-width grid item</div>
  </sys-grid>
</sys-container>
```

#### No Padding (Edge-to-Edge Content Inside Container)

```html
<sys-container size="xl" padding="false">
  <img src="hero.jpg" alt="Hero image" style="width: 100%;" />
</sys-container>
```

#### Nested Containers for Mixed Widths

```html
<sys-container size="xl">
  <sys-stack gap="12">
    <!-- Full-width hero -->
    <section>
      <h1>Welcome</h1>
    </section>

    <!-- Narrower article content -->
    <sys-container size="md" padding="false">
      <article>
        <p>This content is constrained to 768px for readability,
           nested inside the wider page container.</p>
      </article>
    </sys-container>
  </sys-stack>
</sys-container>
```

### Behavior Details

#### Style Implementation

```css
@layer components {
  sys-container {
    display: block;
    max-inline-size: var(--sys-container-max-width, 1280px);
    padding-inline: var(--sys-container-padding-inline, clamp(1rem, 5vw, 2rem));
    margin-inline: auto;
    inline-size: 100%;
  }

  sys-container[center="false"] {
    margin-inline: 0;
  }

  sys-container[padding="false"] {
    padding-inline: 0;
  }

  /* Size variants */
  sys-container[size="sm"]  { --sys-container-max-width: 640px; }
  sys-container[size="md"]  { --sys-container-max-width: 768px; }
  sys-container[size="lg"]  { --sys-container-max-width: 1024px; }
  sys-container[size="xl"]  { --sys-container-max-width: 1280px; }
  sys-container[size="2xl"] { --sys-container-max-width: 1536px; }
  sys-container[size="full"] { --sys-container-max-width: 100%; }
}
```

#### Fluid Padding

The `clamp(1rem, 5vw, 2rem)` formula produces:
- At viewport width 320px: `5vw = 16px`, clamped to `1rem` (16px). Minimum padding.
- At viewport width 640px: `5vw = 32px`, clamped to `2rem` (32px). Maximum padding.
- At viewport width 480px: `5vw = 24px`. Interpolated padding.

This eliminates the need for media queries to change padding at breakpoints. The padding scales fluidly and proportionally.

---

## 5. sys-center

### Description

Centers content horizontally and optionally vertically. While `sys-container` is for page-level width constraint with centering as a side effect, `sys-center` is explicitly about centering -- it is the CSS `margin-inline: auto` and `place-items: center` patterns wrapped in a declarative API.

**When to use:**
- Centering a login form or card on a page.
- Centering text content with a max-width constraint (e.g., 65ch for readable lines).
- Centering a loading spinner or empty state illustration.
- Centering content both horizontally and vertically within a viewport or container.

**Implementation approach:** Light DOM. No encapsulation needed. The component applies centering styles to itself and constrains its children.

### HTML API

| Attribute | Property | Type | Default | Description |
|-----------|----------|------|---------|-------------|
| `max-width` | `maxWidth` | `string \| undefined` | `undefined` | Optional maximum width. Accepts any CSS length value (e.g., `'65ch'`, `'40rem'`, `'600px'`). When set, constrains the content width and centers within the available space. |
| `gutters` | `gutters` | `string` | `'0'` | Minimum inline padding. Accepts a spacing token reference or CSS length. Prevents content from touching container edges when the container is narrower than `max-width`. |
| `intrinsic` | `intrinsic` | `boolean` | `false` | Uses intrinsic centering via `width: fit-content; margin-inline: auto` instead of the default block-level `margin-inline: auto`. Use for elements that should shrink to their content width rather than filling the container. |
| `vertical` | `vertical` | `boolean` | `false` | Also centers content vertically using `display: grid; place-items: center`. Requires the `sys-center` element to have a height context (e.g., `min-height: 100vh` or a parent with defined height). |

### Slots

| Slot | Description | Default content |
|------|-------------|-----------------|
| (default) | All content. Direct DOM children. | None |

### Parts

No `::part()` targets. Light DOM component.

### CSS Custom Properties

| Property | `@property` syntax | Default | Description |
|----------|-------------------|---------|-------------|
| `--sys-center-max-width` | `<length-percentage>` | `none` | Maximum width constraint. |
| `--sys-center-gutters` | `<length>` | `0` | Inline padding (gutters). |

### Events

`sys-center` does not emit any events.

### ARIA

`sys-center` does not add any ARIA roles, states, or properties. Centering is purely visual and has no semantic meaning.

### Keyboard Interactions

`sys-center` is not interactive and has no keyboard behavior.

### States

| State | Description |
|-------|-------------|
| **Default** | Content centered horizontally. Optionally width-constrained and/or vertically centered. |

### Forced Colors

No forced colors adaptation needed.

### RTL Considerations

`sys-center` uses logical properties (`margin-inline`, `padding-inline`). Centering is inherently direction-agnostic.

### Reduced Motion

No animations or transitions.

### Usage Examples

#### Centered Text Content with Max Width

```html
<sys-center max-width="65ch" gutters="4">
  <h1>Welcome to Our Platform</h1>
  <p>
    This text is constrained to 65 characters per line for optimal
    readability. The gutters prevent the text from touching the edges
    on narrow screens.
  </p>
</sys-center>
```

#### Centered Login Form

```html
<sys-center max-width="24rem" vertical style="min-height: 100dvh;">
  <sys-card>
    <sys-stack gap="4">
      <h2>Sign In</h2>
      <sys-field>
        <label slot="label">Email</label>
        <sys-input type="email" name="email"></sys-input>
      </sys-field>
      <sys-field>
        <label slot="label">Password</label>
        <sys-input type="password" name="password"></sys-input>
      </sys-field>
      <sys-button variant="primary" type="submit">Sign In</sys-button>
    </sys-stack>
  </sys-card>
</sys-center>
```

#### Intrinsic Centering (Shrink to Content)

```html
<sys-center intrinsic>
  <sys-button variant="primary" size="lg">Get Started</sys-button>
</sys-center>
```

#### Centered Loading Spinner

```html
<sys-center vertical style="min-height: 200px;">
  <sys-spinner size="lg"></sys-spinner>
  <p>Loading...</p>
</sys-center>
```

#### Centered Empty State

```html
<sys-center vertical max-width="30rem" style="min-height: 60vh;">
  <sys-stack gap="4" align="center">
    <sys-icon name="inbox" size="3rem" style="--sys-icon-color: var(--sys-color-muted);"></sys-icon>
    <h3>No items yet</h3>
    <p style="text-align: center; color: var(--sys-color-muted);">
      Create your first item to get started.
    </p>
    <sys-button variant="primary">Create Item</sys-button>
  </sys-stack>
</sys-center>
```

### Behavior Details

#### Style Implementation

```css
@layer components {
  sys-center {
    display: block;
    box-sizing: content-box;
    margin-inline: auto;
    max-inline-size: var(--sys-center-max-width, none);
    padding-inline: var(--sys-center-gutters, 0);
  }

  sys-center[intrinsic] {
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  sys-center[vertical] {
    display: grid;
    place-items: center;
  }

  /* When both intrinsic and vertical are set, grid wins for centering,
     and children use fit-content via align-items */
  sys-center[intrinsic][vertical] {
    display: grid;
    place-items: center;
  }
}
```

#### The box-sizing: content-box Pattern

`sys-center` uses `box-sizing: content-box` intentionally. When `max-width` is set (e.g., `65ch`), the gutters are *in addition to* the max-width. This means the content area is always exactly `max-width` wide, and the gutters provide breathing room outside it. If `border-box` were used, the gutters would subtract from the content width.

---

## 6. sys-sidebar

### Description

A two-region layout with a sidebar and a main content area that is intrinsically responsive. When the main content area cannot maintain its minimum width, the layout wraps to a vertical stack -- no media queries needed.

**When to use:**
- Dashboard layouts with navigation sidebar.
- Settings pages with menu and content panels.
- Documentation layouts with table of contents.
- Admin panels with sidebar filters.
- Any two-column layout that should collapse on narrow containers.

**Implementation approach:** Shadow DOM with named slots. The sidebar pattern has two semantically distinct regions (`sidebar` and `content`) that benefit from named slots. The shadow DOM template defines the flex relationship between these regions. `::slotted(*)` is used to apply flex-basis and flex-grow to the slotted children, which works correctly because the sidebar and content are direct slotted children.

### HTML API

| Attribute | Property | Type | Default | Description |
|-----------|----------|------|---------|-------------|
| `side` | `side` | `'start' \| 'end'` | `'start'` | Which side the sidebar appears on. `'start'` places the sidebar first (left in LTR). `'end'` places the sidebar last (right in LTR). |
| `sidebar-width` | `sidebarWidth` | `string` | `'20rem'` | The preferred width of the sidebar. Accepts any CSS length value. |
| `content-min-width` | `contentMinWidth` | `string` | `'60%'` | The minimum width of the main content area. When the content cannot maintain this width, the layout wraps vertically. This percentage is relative to the `sys-sidebar` container. |
| `gap` | `gap` | `'0' \| '1' \| '2' \| '3' \| '4' \| '5' \| '6' \| '8' \| '10' \| '12' \| '16'` | `'4'` | Gap between the sidebar and content. |
| `no-stretch` | `noStretch` | `boolean` | `false` | When `true`, prevents the sidebar from stretching to match the content height. Uses `align-items: flex-start` instead of `stretch`. |

### Slots

| Slot | Description | Default content |
|------|-------------|-----------------|
| `sidebar` | The sidebar region content. Typically navigation, filters, or a table of contents. | None |
| (default) | The main content region. | None |

### Parts

| Part | Element | Description |
|------|---------|-------------|
| `layout` | `<div>` | The flex container wrapping both regions. Target for overriding the flex behavior. |
| `sidebar` | `<div>` | The sidebar region wrapper. Contains the `sidebar` slot. |
| `content` | `<div>` | The main content region wrapper. Contains the default slot. |

### CSS Custom Properties

| Property | `@property` syntax | Default | Description |
|----------|-------------------|---------|-------------|
| `--sys-sidebar-width` | `<length>` | `20rem` | Sidebar preferred width. |
| `--sys-sidebar-content-min-width` | `<length-percentage>` | `60%` | Minimum content width before wrapping. |
| `--sys-sidebar-gap` | `<length>` | `var(--prim-spacing-4)` | Gap between sidebar and content. |

### Events

`sys-sidebar` does not emit any events. The wrapping behavior is purely CSS-driven and produces no programmatic state change.

### ARIA

`sys-sidebar` does not add any ARIA roles, states, or properties. The component is a visual layout mechanism. Consumers should use semantic HTML within the slots:

- Use `<nav>` with `aria-label` for navigation sidebars.
- Use `<aside>` for supplementary sidebar content.
- Use `<main>` for the primary content region.

```html
<sys-sidebar>
  <nav slot="sidebar" aria-label="Main navigation">
    <ul>...</ul>
  </nav>
  <main>
    <h1>Page Content</h1>
  </main>
</sys-sidebar>
```

### Keyboard Interactions

`sys-sidebar` is not interactive and has no keyboard behavior.

### States

| State | Description |
|-------|-------------|
| **Side-by-side** | Sidebar and content are displayed horizontally. The sidebar is at its preferred width, and the content fills the remaining space. |
| **Stacked** | When the content area cannot maintain its minimum width, both regions stack vertically, each taking full width. |

The transition between these states is automatic and purely CSS-driven. There is no attribute, property, or event for the current layout state.

### Forced Colors

No forced colors adaptation needed for the layout itself. Any visual separators (borders, backgrounds) between sidebar and content should be handled by the consumer's content within the slots.

### RTL Considerations

The sidebar respects writing direction automatically:
- `side="start"` places the sidebar on the left in LTR and on the right in RTL.
- `side="end"` places the sidebar on the right in LTR and on the left in RTL.

The component uses `flex-direction: row` (default) for `side="start"` and `flex-direction: row-reverse` for `side="end"`, which flexbox reverses automatically in RTL.

### Reduced Motion

No animations or transitions on the layout change. The wrap from horizontal to vertical is instantaneous.

### Usage Examples

#### Dashboard with Navigation Sidebar

```html
<sys-sidebar sidebar-width="16rem" gap="6">
  <nav slot="sidebar" aria-label="Dashboard navigation">
    <sys-stack gap="1">
      <a href="/dashboard">Overview</a>
      <a href="/dashboard/analytics">Analytics</a>
      <a href="/dashboard/settings">Settings</a>
    </sys-stack>
  </nav>
  <main>
    <sys-stack gap="6">
      <h1>Dashboard</h1>
      <sys-grid min-column-width="250px">
        <sys-card>Metric 1</sys-card>
        <sys-card>Metric 2</sys-card>
        <sys-card>Metric 3</sys-card>
      </sys-grid>
    </sys-stack>
  </main>
</sys-sidebar>
```

#### Settings Page with Sidebar on End

```html
<sys-sidebar side="end" sidebar-width="24rem" content-min-width="50%">
  <aside slot="sidebar">
    <sys-card>
      <h3>Help</h3>
      <p>Need assistance? Contact support.</p>
    </sys-card>
  </aside>
  <main>
    <sys-stack gap="6">
      <h1>Account Settings</h1>
      <form>...</form>
    </sys-stack>
  </main>
</sys-sidebar>
```

#### Documentation Layout

```html
<sys-sidebar sidebar-width="14rem" gap="8">
  <nav slot="sidebar" aria-label="Table of contents">
    <sys-stack gap="2">
      <strong>On this page</strong>
      <a href="#introduction">Introduction</a>
      <a href="#installation">Installation</a>
      <a href="#usage">Usage</a>
      <a href="#api">API Reference</a>
    </sys-stack>
  </nav>
  <article>
    <sys-center max-width="65ch">
      <sys-stack gap="6">
        <h1 id="introduction">Introduction</h1>
        <p>...</p>
        <h2 id="installation">Installation</h2>
        <p>...</p>
      </sys-stack>
    </sys-center>
  </article>
</sys-sidebar>
```

#### No-Stretch Sidebar

```html
<sys-sidebar no-stretch sidebar-width="20rem">
  <div slot="sidebar">
    <sys-card>
      <p>This sidebar card does not stretch to match the height of the
         content area. It sits at the top.</p>
    </sys-card>
  </div>
  <div>
    <sys-stack gap="4">
      <p>Long content...</p>
      <p>More content...</p>
      <p>Even more content...</p>
    </sys-stack>
  </div>
</sys-sidebar>
```

### Behavior Details

#### Shadow DOM Template

```typescript
override render() {
  const sidebarFirst = this.side === 'start';
  return html`
    <div part="layout">
      ${sidebarFirst
        ? html`
            <div part="sidebar"><slot name="sidebar"></slot></div>
            <div part="content"><slot></slot></div>
          `
        : html`
            <div part="content"><slot></slot></div>
            <div part="sidebar"><slot name="sidebar"></slot></div>
          `
      }
    </div>
  `;
}
```

#### CSS Implementation

The intrinsic responsiveness uses the flexbox wrapping technique. The sidebar has a fixed `flex-basis` and grows at rate 1. The content area has a `flex-basis` of 0 and grows at rate 999, but has a `min-inline-size` set to the content minimum width. When the container is too narrow for both, flexbox wraps them:

```css
:host {
  display: block;
}

[part="layout"] {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sys-sidebar-gap, var(--prim-spacing-4));
}

[part="sidebar"] {
  flex-basis: var(--sys-sidebar-width, 20rem);
  flex-grow: 1;
}

[part="content"] {
  flex-basis: 0;
  flex-grow: 999;
  min-inline-size: var(--sys-sidebar-content-min-width, 60%);
}

:host([no-stretch]) [part="layout"] {
  align-items: flex-start;
}
```

**How the wrapping works:** The content area has `flex-grow: 999` and `flex-basis: 0`, making it greedily consume available space. Its `min-inline-size: 60%` means it refuses to shrink below 60% of the container. When the sidebar's `flex-basis` (20rem) plus the content's minimum width (60%) exceed the container width, flexbox cannot fit both on one line and wraps. Both items then take full width (flex-grow distributes space on a single-item line). No media queries involved -- the layout responds to its own container width.

---

## 7. sys-switcher

### Description

A layout that displays items side-by-side when the container is wide enough, and automatically switches to a vertical stack when the container is too narrow. Unlike `sys-sidebar` (which has distinct regions of different sizes), `sys-switcher` treats all children equally -- they all switch together from horizontal to vertical.

This implements the "Flexbox Holy Albatross" pattern by Heydon Pickering.

**When to use:**
- Pricing cards that sit side-by-side on desktop and stack on mobile.
- Feature comparisons (2-3 items side-by-side vs. stacked).
- Hero sections with text + image side-by-side.
- Side-by-side content blocks that should stack uniformly below a threshold.

**Implementation approach:** Light DOM. The technique relies on `flex-basis: calc((threshold - 100%) * 999)` applied to direct children. In shadow DOM, `::slotted(*)` could apply this, but light DOM is simpler and allows consumer CSS to style children freely.

### HTML API

| Attribute | Property | Type | Default | Description |
|-----------|----------|------|---------|-------------|
| `threshold` | `threshold` | `string` | `'30rem'` | Container width below which items stack vertically. Accepts any CSS length value. When the `sys-switcher` element is wider than this threshold, children sit side-by-side. When narrower, children stack. |
| `gap` | `gap` | `'0' \| '1' \| '2' \| '3' \| '4' \| '5' \| '6' \| '8' \| '10' \| '12' \| '16'` | `'4'` | Gap between items. |
| `limit` | `limit` | `number \| undefined` | `undefined` | Maximum number of items. When set, items beyond this count are forced to full-width (stacked) via `:nth-child(n + limit + 1)`. This prevents awkward layouts when too many items are present. |

### Slots

| Slot | Description | Default content |
|------|-------------|-----------------|
| (default) | All child elements. Direct DOM children. | None |

### Parts

No `::part()` targets. Light DOM component.

### CSS Custom Properties

| Property | `@property` syntax | Default | Description |
|----------|-------------------|---------|-------------|
| `--sys-switcher-threshold` | `<length>` | `30rem` | The width breakpoint for switching between horizontal and vertical layout. |
| `--sys-switcher-gap` | `<length>` | `var(--prim-spacing-4)` | Gap between items. |

### Events

`sys-switcher` does not emit any events.

### ARIA

`sys-switcher` does not add any ARIA roles, states, or properties. The layout switch is purely visual. Screen readers are unaffected by the horizontal/vertical change because they follow DOM order.

### Keyboard Interactions

`sys-switcher` is not interactive and has no keyboard behavior.

### States

| State | Description |
|-------|-------------|
| **Horizontal** | Container is wider than the threshold. Children are displayed side-by-side with equal width. |
| **Vertical** | Container is narrower than the threshold. Children stack vertically, each taking full width. |

The transition is automatic and CSS-driven. There is no attribute or event for the current state.

### Forced Colors

No forced colors adaptation needed.

### RTL Considerations

Flexbox row direction reverses automatically in RTL. When items are horizontal, they flow right-to-left. When stacked, order is unaffected.

### Reduced Motion

No animations on the layout switch.

### Usage Examples

#### Pricing Cards

```html
<sys-switcher threshold="45rem" gap="6">
  <sys-card>
    <sys-stack gap="4">
      <h3>Free</h3>
      <p class="price">$0/mo</p>
      <ul>
        <li>5 projects</li>
        <li>Basic support</li>
      </ul>
      <sys-button variant="secondary">Get Started</sys-button>
    </sys-stack>
  </sys-card>
  <sys-card>
    <sys-stack gap="4">
      <h3>Pro</h3>
      <p class="price">$29/mo</p>
      <ul>
        <li>Unlimited projects</li>
        <li>Priority support</li>
      </ul>
      <sys-button variant="primary">Upgrade</sys-button>
    </sys-stack>
  </sys-card>
  <sys-card>
    <sys-stack gap="4">
      <h3>Enterprise</h3>
      <p class="price">Custom</p>
      <ul>
        <li>Dedicated infrastructure</li>
        <li>24/7 support</li>
      </ul>
      <sys-button variant="secondary">Contact Sales</sys-button>
    </sys-stack>
  </sys-card>
</sys-switcher>
```

#### Hero Section: Text + Image

```html
<sys-switcher threshold="40rem" gap="8">
  <sys-stack gap="4" justify="center">
    <h1>Build Better Products</h1>
    <p>A design system for the modern web.</p>
    <sys-stack direction="row" gap="3">
      <sys-button variant="primary" size="lg">Get Started</sys-button>
      <sys-button variant="secondary" size="lg">Learn More</sys-button>
    </sys-stack>
  </sys-stack>
  <sys-frame ratio="4:3">
    <img src="hero.jpg" alt="Product screenshot" />
  </sys-frame>
</sys-switcher>
```

#### Feature Comparison with Limit

```html
<sys-switcher threshold="35rem" gap="4" limit="3">
  <div>Feature A details</div>
  <div>Feature B details</div>
  <div>Feature C details</div>
</sys-switcher>
```

### Behavior Details

#### The Flexbox Holy Albatross

The technique works by exploiting `flex-basis` with `calc()`:

```css
@layer components {
  sys-switcher {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sys-switcher-gap, var(--prim-spacing-4));
  }

  sys-switcher > * {
    flex-grow: 1;
    flex-basis: calc((var(--sys-switcher-threshold, 30rem) - 100%) * 999);
  }
}
```

**How it works:**
- `100%` resolves to the parent container's width (the `sys-switcher` element).
- When container width > threshold: `threshold - 100%` is negative. Multiplied by 999, `flex-basis` becomes a large negative number. Negative `flex-basis` is clamped to 0. Items start at 0 width and `flex-grow: 1` distributes space equally. Items sit side-by-side.
- When container width < threshold: `threshold - 100%` is positive. Multiplied by 999, `flex-basis` becomes a large positive number (larger than any reasonable container). Items exceed the container width, so `flex-wrap: wrap` kicks in and each item wraps to its own line with full width.

The switch is instantaneous -- there is no gradual transition. Items are either all horizontal or all vertical.

#### Limit Enforcement

When the `limit` attribute is set, the component injects a CSS rule to force excess items to full width:

```css
/* Generated dynamically when limit="3" */
sys-switcher > :nth-child(n + 4) {
  flex-basis: 100%;
}
```

This prevents layouts like 3 items in a row plus 1 orphan item on a second row.

---

## 8. sys-cover

### Description

A layout that vertically centers a principal content area within a minimum height container, with optional header and footer pinned to the top and bottom. This is the pattern for full-viewport hero sections, splash screens, and centered dialogs.

**When to use:**
- Hero sections that fill the viewport with centered content.
- Login and authentication pages.
- Error pages (404, 500) with centered messaging.
- Onboarding or splash screens.
- Centered dialog-like content within a full-height container.

**Implementation approach:** Shadow DOM with named slots. The cover pattern has three distinct structural regions (header, centered content, footer) that map naturally to named slots. The shadow DOM template uses CSS Grid with `grid-template-rows: auto 1fr auto` to pin the header to the top, footer to the bottom, and center the default content in the middle.

### HTML API

| Attribute | Property | Type | Default | Description |
|-----------|----------|------|---------|-------------|
| `min-height` | `minHeight` | `string` | `'100dvh'` | Minimum height of the cover. Defaults to `100dvh` (dynamic viewport height, which accounts for mobile browser chrome). Accepts any CSS length value. |
| `padding` | `padding` | `'0' \| '1' \| '2' \| '3' \| '4' \| '5' \| '6' \| '8' \| '10' \| '12' \| '16'` | `'4'` | Vertical (block) padding inside the cover. Maps to spacing tokens. |

### Slots

| Slot | Description | Default content |
|------|-------------|-----------------|
| `header` | Content pinned to the top of the cover. Typically a navigation bar or logo. | None |
| (default) | The principal content, vertically centered within the available space between header and footer. | None |
| `footer` | Content pinned to the bottom of the cover. Typically a footer bar, legal text, or secondary actions. | None |

### Parts

| Part | Element | Description |
|------|---------|-------------|
| `layout` | `<div>` | The grid container. Has `min-height`, `padding`, and `grid-template-rows`. |
| `header` | `<div>` | Wrapper for the `header` slot. Pinned to the top. |
| `content` | `<div>` | Wrapper for the default slot. Centered vertically via `align-self: center`. |
| `footer` | `<div>` | Wrapper for the `footer` slot. Pinned to the bottom. |

### CSS Custom Properties

| Property | `@property` syntax | Default | Description |
|----------|-------------------|---------|-------------|
| `--sys-cover-min-height` | `<length-percentage>` | `100dvh` | Minimum height of the cover. |
| `--sys-cover-padding` | `<length>` | `var(--prim-spacing-4)` | Block (vertical) padding. |

### Events

`sys-cover` does not emit any events.

### ARIA

`sys-cover` does not add any ARIA roles, states, or properties. Consumers should use semantic HTML within the slots:

- Use `<header>` with navigation for the header slot.
- Use `<main>` for the centered content if it is the page's primary content.
- Use `<footer>` for the footer slot.

### Keyboard Interactions

`sys-cover` is not interactive and has no keyboard behavior.

### States

| State | Description |
|-------|-------------|
| **Default** | Full-height container with centered content, optional header pinned to top and footer pinned to bottom. |

### Forced Colors

No forced colors adaptation needed. Layout only.

### RTL Considerations

`sys-cover` uses block-direction padding (`padding-block`). No inline-direction concerns. Behaves identically in LTR and RTL.

### Reduced Motion

No animations or transitions.

### Usage Examples

#### Hero Section

```html
<sys-cover min-height="100dvh" padding="6">
  <nav slot="header">
    <sys-container>
      <sys-stack direction="row" justify="between" align="center">
        <a href="/">Logo</a>
        <sys-stack direction="row" gap="4">
          <a href="/features">Features</a>
          <a href="/pricing">Pricing</a>
          <sys-button variant="primary" href="/signup">Sign Up</sys-button>
        </sys-stack>
      </sys-stack>
    </sys-container>
  </nav>

  <sys-container>
    <sys-center max-width="40rem">
      <sys-stack gap="6" align="center">
        <h1 style="text-align: center;">Build Something Amazing</h1>
        <p style="text-align: center;">
          The design system that works everywhere.
        </p>
        <sys-stack direction="row" gap="3">
          <sys-button variant="primary" size="lg">Get Started</sys-button>
          <sys-button variant="secondary" size="lg">Documentation</sys-button>
        </sys-stack>
      </sys-stack>
    </sys-center>
  </sys-container>

  <footer slot="footer">
    <sys-container>
      <sys-center intrinsic>
        <p>&copy; 2026 Systema. Open Source.</p>
      </sys-center>
    </sys-container>
  </footer>
</sys-cover>
```

#### Login Page

```html
<sys-cover padding="6">
  <div slot="header">
    <sys-center intrinsic>
      <img src="logo.svg" alt="Company Logo" height="40" />
    </sys-center>
  </div>

  <sys-center max-width="24rem" gutters="4">
    <sys-card>
      <sys-stack gap="4">
        <h1>Sign In</h1>
        <form>
          <sys-stack gap="4">
            <sys-field>
              <label slot="label">Email</label>
              <sys-input type="email" name="email" required></sys-input>
            </sys-field>
            <sys-field>
              <label slot="label">Password</label>
              <sys-input type="password" name="password" required></sys-input>
            </sys-field>
            <sys-button variant="primary" type="submit">Sign In</sys-button>
          </sys-stack>
        </form>
        <p><a href="/forgot-password">Forgot password?</a></p>
      </sys-stack>
    </sys-card>
  </sys-center>

  <p slot="footer" style="text-align: center;">
    Don't have an account? <a href="/signup">Sign up</a>
  </p>
</sys-cover>
```

#### Error Page (404)

```html
<sys-cover>
  <sys-center max-width="30rem" vertical>
    <sys-stack gap="4" align="center">
      <span style="font-size: 6rem; line-height: 1;">404</span>
      <h1>Page Not Found</h1>
      <p style="text-align: center;">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <sys-button variant="primary" href="/">Go Home</sys-button>
    </sys-stack>
  </sys-center>
</sys-cover>
```

### Behavior Details

#### Shadow DOM Template

```typescript
override render() {
  return html`
    <div part="layout">
      <div part="header"><slot name="header"></slot></div>
      <div part="content"><slot></slot></div>
      <div part="footer"><slot name="footer"></slot></div>
    </div>
  `;
}
```

#### CSS Implementation

```css
:host {
  display: block;
}

[part="layout"] {
  display: grid;
  grid-template-rows: auto 1fr auto;
  min-block-size: var(--sys-cover-min-height, 100dvh);
  padding-block: var(--sys-cover-padding, var(--prim-spacing-4));
}

[part="content"] {
  align-self: center;
}
```

The `grid-template-rows: auto 1fr auto` pattern gives the header and footer their natural height (`auto`) and assigns all remaining space to the content row (`1fr`). The content's `align-self: center` centers it vertically within that `1fr` row.

---

## 9. sys-frame

### Description

An aspect-ratio-controlled container for media content. Ensures images, videos, maps, and embeds maintain consistent aspect ratios regardless of their intrinsic dimensions.

**When to use:**
- Video thumbnails with consistent 16:9 ratios.
- Avatar images cropped to 1:1 squares.
- Hero images with cinematic 21:9 ratios.
- Map embeds with a fixed aspect ratio.
- Any context where media should maintain a specific shape.

**Implementation approach:** Light DOM. The frame needs to apply `object-fit` and `object-position` to its child media elements (`<img>`, `<video>`, `<iframe>`). Light DOM allows direct child styling. In shadow DOM, `::slotted(img)` could work but would not reach deeper nesting (e.g., a `<picture>` element's `<img>`).

### HTML API

| Attribute | Property | Type | Default | Description |
|-----------|----------|------|---------|-------------|
| `ratio` | `ratio` | `string` | `'16:9'` | Aspect ratio as a colon-separated pair (e.g., `'16:9'`, `'4:3'`, `'1:1'`, `'21:9'`, `'3:2'`). Converted to CSS `aspect-ratio` value (e.g., `16 / 9`). |
| `object-fit` | `objectFit` | `'cover' \| 'contain' \| 'fill' \| 'none'` | `'cover'` | How child media content is resized to fit the frame. `'cover'` fills the frame, cropping as needed. `'contain'` fits entirely within the frame, potentially leaving gaps. |
| `object-position` | `objectPosition` | `string` | `'center'` | Position of the media within the frame when cropped. Accepts any CSS `object-position` value (e.g., `'center'`, `'top left'`, `'50% 25%'`). |

### Slots

| Slot | Description | Default content |
|------|-------------|-----------------|
| (default) | Media content: `<img>`, `<video>`, `<picture>`, `<iframe>`, `<canvas>`, or any replaced element. | None |

### Parts

No `::part()` targets. Light DOM component.

### CSS Custom Properties

| Property | `@property` syntax | Default | Description |
|----------|-------------------|---------|-------------|
| `--sys-frame-ratio` | `<ratio>` | `16 / 9` | Aspect ratio of the frame. Set automatically from the `ratio` attribute. |
| `--sys-frame-object-fit` | `*` | `cover` | Object-fit for child media. |
| `--sys-frame-object-position` | `*` | `center` | Object-position for child media. |

### Events

`sys-frame` does not emit any events.

### ARIA

`sys-frame` does not add any ARIA roles, states, or properties. It is a visual container. Media content inside should have appropriate `alt` text (images), captions (video), or titles (iframes).

### Keyboard Interactions

`sys-frame` is not interactive and has no keyboard behavior.

### States

| State | Description |
|-------|-------------|
| **Default** | Aspect-ratio container with overflow hidden. Child media is sized according to `object-fit`. |

### Forced Colors

No forced colors adaptation needed.

### RTL Considerations

`sys-frame` uses no direction-dependent properties. `object-position` values like `left` and `right` are physical (not logical), which is correct for media positioning.

### Reduced Motion

No animations or transitions.

### Usage Examples

#### Video Thumbnail (16:9)

```html
<sys-frame ratio="16:9">
  <img src="thumbnail.jpg" alt="Video title" />
</sys-frame>
```

#### Square Avatar (1:1)

```html
<sys-frame ratio="1:1" style="width: 4rem; border-radius: 50%; overflow: hidden;">
  <img src="avatar.jpg" alt="Jane Doe" />
</sys-frame>
```

#### Cinematic Hero Image (21:9)

```html
<sys-frame ratio="21:9">
  <img src="hero-landscape.jpg" alt="Mountain landscape" />
</sys-frame>
```

#### Video with Contain

```html
<sys-frame ratio="16:9" object-fit="contain">
  <video controls>
    <source src="demo.mp4" type="video/mp4" />
  </video>
</sys-frame>
```

#### Map Embed

```html
<sys-frame ratio="4:3">
  <iframe
    src="https://maps.example.com/embed"
    title="Office location"
    loading="lazy"
  ></iframe>
</sys-frame>
```

#### Custom Focus Point

```html
<sys-frame ratio="16:9" object-position="75% 25%">
  <img src="portrait.jpg" alt="Person standing on the right side of the image" />
</sys-frame>
```

#### Inside a Grid

```html
<sys-grid min-column-width="200px" gap="3">
  <sys-frame ratio="3:2">
    <img src="photo-1.jpg" alt="Photo 1" />
  </sys-frame>
  <sys-frame ratio="3:2">
    <img src="photo-2.jpg" alt="Photo 2" />
  </sys-frame>
  <sys-frame ratio="3:2">
    <img src="photo-3.jpg" alt="Photo 3" />
  </sys-frame>
  <sys-frame ratio="3:2">
    <img src="photo-4.jpg" alt="Photo 4" />
  </sys-frame>
</sys-grid>
```

### Behavior Details

#### Style Implementation

```css
@layer components {
  sys-frame {
    display: block;
    aspect-ratio: var(--sys-frame-ratio, 16 / 9);
    overflow: hidden;
  }

  sys-frame > img,
  sys-frame > video,
  sys-frame > picture > img,
  sys-frame > iframe,
  sys-frame > canvas {
    display: block;
    inline-size: 100%;
    block-size: 100%;
    object-fit: var(--sys-frame-object-fit, cover);
    object-position: var(--sys-frame-object-position, center);
  }
}
```

#### Ratio Attribute Parsing

The component converts the `ratio` attribute from colon notation to CSS `aspect-ratio` syntax:

```typescript
override updated(changed: Map<string, unknown>) {
  if (changed.has('ratio')) {
    const [w, h] = this.ratio.split(':').map(Number);
    if (w && h) {
      this.style.setProperty('--sys-frame-ratio', `${w} / ${h}`);
    }
  }
}
```

#### Why aspect-ratio Instead of the Padding Hack

Historically, aspect ratios were achieved with `padding-top: 56.25%` (for 16:9) on a `::before` pseudo-element. The native `aspect-ratio` CSS property is now at 97%+ browser support and is the correct modern approach. It is simpler, more readable, works with `min-height`/`max-height`, and does not require pseudo-elements or positioning hacks.

---

## 10. sys-visually-hidden

`sys-visually-hidden` is fully specified in the [Foundation Components Specification](./foundation-components.md). It is referenced here for completeness as part of the layout system.

**Role in the layout system:** `sys-visually-hidden` removes content from the visual layout while preserving it in the accessibility tree. It pairs with layout components to provide screen-reader-only labels, descriptions, and navigation aids:

```html
<sys-stack gap="4">
  <sys-visually-hidden>
    <h2>Account Settings</h2>
  </sys-visually-hidden>
  <sys-field>
    <label slot="label">Display Name</label>
    <sys-input name="display-name"></sys-input>
  </sys-field>
</sys-stack>
```

See the foundation specification for the complete API, including the `focusable` attribute for skip links.

---

## Composition Patterns

Layout components are designed to compose. Each one solves a single layout problem. Complex page layouts emerge from nesting these primitives. The following patterns show canonical compositions.

### Pattern 1: Standard Page Layout

```html
<sys-container>
  <sys-stack gap="8">
    <header>
      <sys-stack direction="row" justify="between" align="center">
        <a href="/">Logo</a>
        <nav>
          <sys-cluster gap="4">
            <a href="/features">Features</a>
            <a href="/pricing">Pricing</a>
            <a href="/docs">Docs</a>
            <sys-button variant="primary" href="/signup">Sign Up</sys-button>
          </sys-cluster>
        </nav>
      </sys-stack>
    </header>

    <sys-sidebar>
      <nav slot="sidebar" aria-label="Main navigation">
        <sys-stack gap="1">
          <a href="/dashboard">Overview</a>
          <a href="/dashboard/projects">Projects</a>
          <a href="/dashboard/settings">Settings</a>
        </sys-stack>
      </nav>
      <main>
        <sys-stack gap="6">
          <h1>Dashboard</h1>
          <sys-grid min-column-width="300px">
            <sys-card>Widget 1</sys-card>
            <sys-card>Widget 2</sys-card>
            <sys-card>Widget 3</sys-card>
          </sys-grid>
        </sys-stack>
      </main>
    </sys-sidebar>

    <footer>
      <sys-stack direction="row" justify="between" align="center">
        <p>&copy; 2026 Company</p>
        <sys-cluster gap="4">
          <a href="/privacy">Privacy</a>
          <a href="/terms">Terms</a>
        </sys-cluster>
      </sys-stack>
    </footer>
  </sys-stack>
</sys-container>
```

### Pattern 2: Marketing Landing Page

```html
<sys-stack gap="0">
  <!-- Hero -->
  <sys-cover min-height="100dvh" padding="6">
    <nav slot="header">
      <sys-container>
        <sys-stack direction="row" justify="between" align="center">
          <a href="/">Logo</a>
          <sys-cluster gap="4">
            <a href="#features">Features</a>
            <a href="#pricing">Pricing</a>
          </sys-cluster>
        </sys-stack>
      </sys-container>
    </nav>
    <sys-container>
      <sys-center max-width="40rem">
        <sys-stack gap="6" align="center">
          <h1>Your Product Headline</h1>
          <p>A concise value proposition.</p>
          <sys-button variant="primary" size="lg">Get Started</sys-button>
        </sys-stack>
      </sys-center>
    </sys-container>
  </sys-cover>

  <!-- Features -->
  <section id="features" style="padding-block: 6rem;">
    <sys-container>
      <sys-stack gap="8">
        <sys-center max-width="40rem">
          <h2 style="text-align: center;">Features</h2>
        </sys-center>
        <sys-grid columns="3" gap="6">
          <sys-card>Feature 1</sys-card>
          <sys-card>Feature 2</sys-card>
          <sys-card>Feature 3</sys-card>
        </sys-grid>
      </sys-stack>
    </sys-container>
  </section>

  <!-- Pricing -->
  <section id="pricing" style="padding-block: 6rem;">
    <sys-container>
      <sys-stack gap="8">
        <sys-center max-width="40rem">
          <h2 style="text-align: center;">Pricing</h2>
        </sys-center>
        <sys-switcher threshold="50rem" gap="6">
          <sys-card>Free Plan</sys-card>
          <sys-card>Pro Plan</sys-card>
          <sys-card>Enterprise Plan</sys-card>
        </sys-switcher>
      </sys-stack>
    </sys-container>
  </section>
</sys-stack>
```

### Pattern 3: Blog Post

```html
<sys-container size="xl">
  <sys-sidebar sidebar-width="14rem" gap="8" side="end">
    <article>
      <sys-container size="md" padding="false">
        <sys-stack gap="6">
          <sys-frame ratio="21:9">
            <img src="cover.jpg" alt="Article cover" />
          </sys-frame>
          <h1>Article Title</h1>
          <sys-cluster gap="2">
            <sys-tag>Design Systems</sys-tag>
            <sys-tag>CSS</sys-tag>
            <sys-tag>Web Components</sys-tag>
          </sys-cluster>
          <sys-center max-width="65ch">
            <sys-stack gap="4">
              <p>Article body text with optimal line length...</p>
              <p>More paragraphs...</p>
            </sys-stack>
          </sys-center>
        </sys-stack>
      </sys-container>
    </article>
    <aside slot="sidebar">
      <sys-stack gap="6">
        <div>
          <h3>Table of Contents</h3>
          <sys-stack gap="1">
            <a href="#section-1">Section 1</a>
            <a href="#section-2">Section 2</a>
            <a href="#section-3">Section 3</a>
          </sys-stack>
        </div>
        <div>
          <h3>Related Posts</h3>
          <sys-stack gap="2">
            <a href="/post-2">Related Post 2</a>
            <a href="/post-3">Related Post 3</a>
          </sys-stack>
        </div>
      </sys-stack>
    </aside>
  </sys-sidebar>
</sys-container>
```

### Pattern 4: Form Layout

```html
<sys-container size="sm">
  <sys-card>
    <sys-stack gap="6">
      <h2>Create Account</h2>

      <form>
        <sys-stack gap="4">
          <sys-switcher threshold="30rem" gap="4">
            <sys-field>
              <label slot="label">First Name</label>
              <sys-input name="first-name" required></sys-input>
            </sys-field>
            <sys-field>
              <label slot="label">Last Name</label>
              <sys-input name="last-name" required></sys-input>
            </sys-field>
          </sys-switcher>

          <sys-field>
            <label slot="label">Email</label>
            <sys-input type="email" name="email" required></sys-input>
          </sys-field>

          <sys-field>
            <label slot="label">Password</label>
            <sys-input type="password" name="password" required></sys-input>
          </sys-field>

          <sys-stack direction="row" gap="3" justify="end">
            <sys-button variant="ghost">Cancel</sys-button>
            <sys-button variant="primary" type="submit">Create Account</sys-button>
          </sys-stack>
        </sys-stack>
      </form>
    </sys-stack>
  </sys-card>
</sys-container>
```

### Pattern 5: Image Gallery

```html
<sys-container>
  <sys-stack gap="6">
    <sys-stack direction="row" justify="between" align="center">
      <h2>Gallery</h2>
      <sys-cluster gap="2">
        <sys-button variant="ghost" size="sm" pressed="true">All</sys-button>
        <sys-button variant="ghost" size="sm" pressed="false">Nature</sys-button>
        <sys-button variant="ghost" size="sm" pressed="false">Urban</sys-button>
      </sys-cluster>
    </sys-stack>

    <sys-grid min-column-width="200px" gap="2">
      <sys-frame ratio="1:1">
        <img src="photo-1.jpg" alt="Description" />
      </sys-frame>
      <sys-frame ratio="1:1">
        <img src="photo-2.jpg" alt="Description" />
      </sys-frame>
      <sys-frame ratio="1:1">
        <img src="photo-3.jpg" alt="Description" />
      </sys-frame>
      <sys-frame ratio="1:1">
        <img src="photo-4.jpg" alt="Description" />
      </sys-frame>
      <sys-frame ratio="1:1">
        <img src="photo-5.jpg" alt="Description" />
      </sys-frame>
      <sys-frame ratio="1:1">
        <img src="photo-6.jpg" alt="Description" />
      </sys-frame>
    </sys-grid>
  </sys-stack>
</sys-container>
```

---

## Composition Cheat Sheet

Quick reference for combining layout components. Read top-to-bottom as nesting depth.

```
Page structure:
  sys-container > sys-stack          Page wrapper with vertical sections

Two-column layout:
  sys-container > sys-sidebar        Sidebar + content, collapses on mobile

Card grid:
  sys-container > sys-grid           Auto-responsive card layout

Hero page:
  sys-cover > sys-container          Full-viewport centered content

Centered form:
  sys-center[vertical] > sys-card    Vertically + horizontally centered card

Blog post:
  sys-container > sys-center[max-width="65ch"]    Readable prose width

Tag list:
  sys-cluster > sys-tag              Wrapping tags

Side-by-side cards:
  sys-switcher > sys-card            Cards that stack below threshold

Media gallery:
  sys-grid > sys-frame               Uniform aspect-ratio grid

Form fields:
  sys-stack[gap="4"] > sys-field     Vertical form layout
  sys-switcher > sys-field           Side-by-side fields on wide screens
```

### Common Nesting Patterns

```
sys-container
  sys-stack (page sections)
    sys-sidebar (two-column)
      sys-stack (sidebar nav)
      sys-stack (content sections)
        sys-grid (card grid)
          sys-card
            sys-stack (card content)
              sys-frame (card media)
              sys-cluster (card tags)
```

### Rules of Thumb

1. **sys-container is the outermost layout component.** It constrains width. Nest everything else inside it.
2. **sys-stack is the default connector.** When in doubt about how to space elements, wrap them in a stack.
3. **sys-grid replaces manual column layouts.** Do not hand-code `grid-template-columns`. Use `sys-grid` with `min-column-width` for responsive grids.
4. **sys-switcher replaces media-query-based column collapses.** If you are writing `@media (min-width: ...)` to switch from 1 column to N columns, use `sys-switcher` instead.
5. **sys-sidebar replaces media-query-based sidebar collapses.** The flex-wrap technique handles the collapse intrinsically.
6. **sys-center is for deliberate centering.** Do not use it as a general-purpose container. Use `sys-container` for page wrappers.
7. **sys-frame wraps media, not text.** Use it for `<img>`, `<video>`, `<iframe>`, and `<canvas>`.
8. **sys-cluster is for wrapping groups of small items.** Do not use it for page-level layout. Use `sys-stack direction="row" wrap` for general-purpose wrapping flex layouts.

---

## Style Injection Strategy for Light DOM Components

Light DOM components cannot use Lit's `static styles` (which injects styles into the shadow root). Instead, layout components share a single stylesheet injected into the document's `<head>` on first use.

### Implementation

```typescript
const STYLES_INJECTED = '__sys_layout_styles_injected__';

function injectLayoutStyles() {
  if ((globalThis as any)[STYLES_INJECTED]) return;
  (globalThis as any)[STYLES_INJECTED] = true;

  const sheet = new CSSStyleSheet();
  sheet.replaceSync(`
    @layer components {
      sys-stack { /* ... */ }
      sys-cluster { /* ... */ }
      sys-grid { /* ... */ }
      sys-container { /* ... */ }
      sys-center { /* ... */ }
      sys-switcher { /* ... */ }
      sys-frame { /* ... */ }
    }
  `);
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
}
```

Each light DOM component calls `injectLayoutStyles()` in its `connectedCallback()`. The function is idempotent -- it only injects the stylesheet once.

Using `document.adoptedStyleSheets` and `CSSStyleSheet()` avoids creating `<style>` elements in the DOM and provides efficient sharing across all instances.

### @layer Integration

All layout component styles are placed in `@layer components`, consistent with the Systema cascade layer order (`reset > tokens > base > components > utilities > overrides`). Consumer overrides in unlayered CSS or `@layer overrides` always win.

---

## File Structure

```
src/components/
  layout/
    stack.ts                # sys-stack
    cluster.ts              # sys-cluster
    grid.ts                 # sys-grid
    container.ts            # sys-container
    center.ts               # sys-center
    sidebar.ts              # sys-sidebar (Shadow DOM)
    sidebar.styles.ts       # sys-sidebar styles
    switcher.ts             # sys-switcher
    cover.ts                # sys-cover (Shadow DOM)
    cover.styles.ts         # sys-cover styles
    frame.ts                # sys-frame
    layout.styles.ts        # Shared light DOM styles (injected once)
    layout.test.ts          # Tests for all layout components
    index.ts                # Barrel exports
```

The barrel file exports all layout components:

```typescript
export { SysStack } from './stack.js';
export { SysCluster } from './cluster.js';
export { SysGrid } from './grid.js';
export { SysContainer } from './container.js';
export { SysCenter } from './center.js';
export { SysSidebar } from './sidebar.js';
export { SysSwitcher } from './switcher.js';
export { SysCover } from './cover.js';
export { SysFrame } from './frame.js';
```

Consumers can import individual components or the entire layout module:

```typescript
// Individual
import '@systema/components/layout/stack.js';

// All layout components
import '@systema/components/layout/index.js';
```
