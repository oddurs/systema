# Modern CSS

Systema uses native CSS features — no preprocessors, no CSS-in-JS, no runtime. The browser does the work.

## Feature Summary

| Feature | Global Support | Role in Systema |
|---------|---------------|-----------------|
| `@layer` | ~96% | Cascade control: reset → tokens → base → components → utilities → overrides |
| `@property` | ~95% | Typed, animatable design tokens |
| Container queries | ~93% | Responsive components (not viewport-dependent) |
| `color-mix()` | ~92% | Runtime tints, shades, opacity from token colors |
| `:has()` | ~93% | Conditional styling based on content/state |
| CSS nesting | ~95% | Clean component styles without preprocessor |
| Subgrid | ~97% | Aligned card grids, form layouts |
| Popover API | Baseline | Tooltips, dropdowns, popovers — zero JS |
| `<dialog>` | ~96% | Modals with native focus trapping and backdrop |
| Anchor positioning | ~77% | Declarative tooltip/dropdown positioning |
| `@starting-style` | Baseline | Entry/exit animations for popover and dialog |
| Scroll-driven animations | ~78% | Progress bars, reveal animations |
| `light-dark()` | Baseline | Single-declaration dark mode |

## @layer — Cascade Control

```css
@layer reset, tokens, base, components, utilities, overrides;
```

Last layer wins. Unlayered styles beat all layers. No `!important` needed.

```css
@layer components {
  sys-button::part(button) {
    padding: var(--sys-spacing-sm) var(--sys-spacing-md);
  }
}

@layer overrides {
  /* Consumer overrides always win */
  sys-button::part(button) {
    padding: 1rem 2rem;
  }
}
```

## @property — Typed Tokens

```css
@property --sys-color-primary {
  syntax: '<color>';
  inherits: true;
  initial-value: oklch(0.58 0.22 260);
}

@property --sys-spacing-md {
  syntax: '<length>';
  inherits: true;
  initial-value: 1rem;
}
```

Benefits:
- **Type safety**: Invalid values rejected, falls back to `initial-value`
- **Animatable**: Colors and lengths transition smoothly
- **GPU-composited**: Animations run on the compositor thread

## Container Queries — Responsive Components

Components respond to their container's size, not the viewport:

```css
sys-card {
  container-type: inline-size;
}

@container (min-width: 400px) {
  sys-card::part(layout) {
    display: grid;
    grid-template-columns: 200px 1fr;
  }
}
```

Container query units (`cqi`, `cqb`) enable fluid typography relative to the component container.

## Popover API + Anchor Positioning — Zero-JS Overlays

```html
<button popovertarget="dropdown" style="anchor-name: --trigger">
  Options
</button>

<div id="dropdown" popover
     style="position-anchor: --trigger; position-area: bottom span-right;">
  <button>Edit</button>
  <button>Delete</button>
</div>
```

Features provided natively:
- Top layer rendering (no z-index)
- Light dismiss (click outside to close)
- Escape key handling
- Automatic repositioning via `position-try-fallbacks: flip-block`

## Entry/Exit Animations

`@starting-style` + `transition-behavior: allow-discrete` enable CSS-only animations for popover and dialog:

```css
[popover] {
  opacity: 0;
  transform: translateY(8px);
  transition:
    opacity 0.2s ease,
    transform 0.2s ease,
    overlay 0.2s allow-discrete,
    display 0.2s allow-discrete;
}

[popover]:popover-open {
  opacity: 1;
  transform: translateY(0);

  @starting-style {
    opacity: 0;
    transform: translateY(8px);
  }
}
```

No JavaScript animation libraries needed for entry/exit transitions.

## :has() — Conditional Styling

```css
/* Card with image gets horizontal layout */
sys-card:has([slot="media"]) {
  &::part(layout) {
    grid-template-columns: 200px 1fr;
  }
}

/* Form field highlights when its input is invalid */
sys-field:has(:invalid) {
  &::part(container) {
    border-color: var(--sys-color-danger);
  }
}
```

## Nesting — Clean Component Styles

Native CSS nesting eliminates preprocessor dependency:

```css
sys-button::part(button) {
  padding: var(--sys-spacing-sm) var(--sys-spacing-md);
  background: var(--sys-color-primary);

  &:hover {
    background: color-mix(in oklch, var(--sys-color-primary) 85%, black);
  }

  &:active {
    background: color-mix(in oklch, var(--sys-color-primary) 75%, black);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  @container (min-width: 600px) {
    padding: var(--sys-spacing-md) var(--sys-spacing-lg);
  }
}
```

## Progressive Enhancement Strategy

| Tier | Features | Policy |
|------|----------|--------|
| **Required** (93%+) | @layer, nesting, :has, dialog, subgrid, color-mix, @property, container queries | Must work. No fallback. |
| **Enhanced** (77-78%) | Anchor positioning, scroll-driven animations | Functional without, better with. Polyfill or JS fallback. |
| **Experimental** (71%) | field-sizing, view transitions | Pure enhancement. No degradation if absent. |

```css
/* Anchor positioning with fallback */
.dropdown {
  /* Fallback: fixed position with JS */
  position: fixed;
  top: var(--dropdown-top);
  left: var(--dropdown-left);

  /* Enhancement: native anchor positioning */
  @supports (position-anchor: --trigger) {
    position-anchor: --trigger;
    position-area: bottom span-right;
    top: auto;
    left: auto;
  }
}
```
