# Modern CSS Patterns

Patterns adopted in Phase P4-A to modernize Systema's CSS layer.

---

## 1. `color-mix(in oklch, ...)` for State Derivation

Instead of maintaining separate tokens for every hover/active/focus state, we derive them algorithmically from the base color token using `color-mix()` in the OKLCH color space.

### Pattern: Darken for hover/active

```css
/* Hover: mix 10% black into the base color */
background-color: color-mix(in oklch, var(--sys-color-primary-default), black 10%);

/* Active: mix 20% black for a deeper press state */
background-color: color-mix(in oklch, var(--sys-color-primary-default), black 20%);
```

### Pattern: Transparent overlay for surface-level interaction

For ghost/outline buttons, menu items, and other surface-level interactive elements, we mix the foreground color at low opacity to create a subtle hover state that adapts to any background:

```css
/* Hover: 6% foreground mix */
background: color-mix(in oklch, var(--sys-color-on-surface-default), transparent 94%);

/* Active: 12% foreground mix */
background: color-mix(in oklch, var(--sys-color-on-surface-default), transparent 88%);
```

### Pattern: Subtle tint for danger/status states

For danger menu items and similar contextual hover states:

```css
/* Subtle danger hover: 10% of the danger color */
background: color-mix(in oklch, var(--sys-color-danger-default), transparent 90%);
```

### Why OKLCH?

OKLCH provides perceptually uniform color mixing. Mixing in sRGB can produce muddy midpoints; OKLCH preserves chroma and perceptual lightness, yielding more natural hover/active progressions.

### Browser Support

`color-mix()` is supported in Chrome 111+, Firefox 113+, Safari 16.2+ -- well within our target matrix (Chrome 120+, Firefox 128+, Safari 17.4+).

### Customization

All color-mix derivations are used as fallback values inside `var()`. Consumers can still override with explicit tokens:

```css
/* Override button primary hover color */
sys-button {
  --sys-button-primary-bg-hover: oklch(0.42 0.18 264);
}
```

---

## 2. Components Using `color-mix()`

| Component | States derived | Base token |
|-----------|---------------|------------|
| `sys-button` (primary, secondary, danger) | hover, active | `--sys-color-{variant}-default` |
| `sys-button` (outline, ghost) | hover, active | `--sys-color-on-surface-default` |
| `sys-checkbox` | checked hover, indeterminate hover | `--sys-color-primary-default` |
| `sys-toggle-item` | hover (unselected), hover (selected) | `--sys-color-on-surface-default`, `--sys-color-primary-default` |
| `sys-menu-item` | hover, active, danger hover/active | `--sys-color-surface-default`, `--sys-color-danger-default` |
| `sys-pagination` | button hover | `--sys-color-on-surface-default` |
| `sys-card` (outlined) | border hover | `--sys-color-primary-default` |
| `sys-tag` (selectable) | hover via `filter: brightness(0.9)` | n/a |
| `sys-breadcrumb-item` | link hover | `--sys-color-primary-default` |
| `sys-combobox` | border hover | `--sys-color-border-default` |
| `sys-select` | border hover | `--sys-color-border-default` |

---

## 3. `@media (forced-colors: active)`

All components include forced-colors support for Windows High Contrast mode. Key system color keywords used:

| System color | Usage |
|-------------|-------|
| `ButtonFace` | Background of buttons, form controls |
| `ButtonText` | Text in buttons, form controls |
| `ButtonBorder` | Borders on buttons, form controls |
| `Canvas` | Background of content areas (dialog, tooltip, popover) |
| `CanvasText` | Text in content areas |
| `Highlight` | Selected/focused elements, active states |
| `HighlightText` | Text on highlighted elements |
| `GrayText` | Disabled elements |
| `LinkText` | Links (breadcrumb, navigation) |

### Checklist for new components

1. Add `@media (forced-colors: active)` block
2. Set explicit `border-color`, `color`, `background-color` using system keywords
3. Handle disabled state with `GrayText`
4. Handle focus-visible with `outline-color: Highlight`
5. Handle selected/active state with `Highlight` / `HighlightText`

---

## 4. Container Queries

`sys-card` uses `container-type: inline-size` for responsive padding and typography:

```css
:host {
  container-type: inline-size;
}

/* Compact at narrow widths */
@container (max-width: 200px) {
  [part='header'] { font-size: var(--prim-font-size-sm); }
}

/* Enhanced at wide widths */
@container (min-width: 500px) {
  [part='header'] { font-size: var(--prim-font-size-xl); }
}
```

---

## 5. `@media (prefers-reduced-motion: reduce)`

All components disable transitions and animations when the user prefers reduced motion. For spinner/loading animations, duration is slowed rather than removed entirely (e.g. `animation-duration: 1.5s` instead of `0.6s`).
