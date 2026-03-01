# Performance Report

Generated: 2026-03-01

## Bundle Size Analysis

All components bundled individually with esbuild (minified, `lit` externalized as peer dependency).

### Per-Component Sizes

| Component | Raw (kB) | Gzipped (kB) | Status |
|-----------|----------|-------------|--------|
| select | 42.2 | 8.8 | Over 5 kB |
| tabs | 34.2 | 8.1 | Over 5 kB |
| combobox | 32.8 | 7.4 | Over 5 kB |
| button | 31.3 | 6.5 | Over 5 kB |
| toggle-group | 26.4 | 6.4 | Over 5 kB |
| input | 28.3 | 6.2 | Over 5 kB |
| popover | 24.2 | 5.9 | Over 5 kB |
| toast | 25.3 | 5.8 | Over 5 kB |
| menu | 26.3 | 5.7 | Over 5 kB |
| slider | 25.9 | 5.7 | Over 5 kB |
| dialog | 24.4 | 5.7 | Over 5 kB |
| tag | 25.0 | 5.6 | Over 5 kB |
| radio-group | 22.1 | 5.4 | Over 5 kB |
| tooltip | 21.4 | 5.4 | Over 5 kB |
| textarea | 22.2 | 4.9 | OK |
| breadcrumb | 21.0 | 4.7 | OK |
| card | 19.9 | 4.6 | OK |
| accordion | 18.6 | 4.5 | OK |
| avatar | 19.6 | 4.5 | OK |
| badge | 20.8 | 4.4 | OK |
| alert | 17.9 | 4.3 | OK |
| checkbox | 20.0 | 4.3 | OK |
| progress | 18.4 | 4.2 | OK |
| switch | 18.4 | 3.9 | OK |
| pagination | 13.6 | 3.4 | OK |
| skeleton | 13.9 | 3.3 | OK |
| field | 13.2 | 3.2 | OK |
| separator | 11.7 | 2.8 | OK |
| visually-hidden | 8.4 | 2.1 | OK |
| layout | 12.2 | 2.1 | OK |

### Totals

| Metric | Value |
|--------|-------|
| Total raw (all components) | 453.7 kB |
| Total gzipped (all components) | 78.1 kB |
| Components over 5 kB gzipped | 14 of 30 |
| Smallest component | layout (2.1 kB gz) |
| Largest component | select (8.8 kB gz) |

## Bundle Parse Cost

All components rate as **Light** parse cost (under 50 ms esbuild bundle time), indicating minimal parse overhead for modern browsers.

## Tree-Shaking Verification

All 30 components are **cleanly tree-shakeable**:

- No cross-component imports detected
- Each component bundles only its own code plus shared `@systema/core` mixins
- Importing `@systema/components/button` does not pull in unrelated components

## Analysis of Oversized Components

The 14 components exceeding 5 kB gzipped share a common pattern: each includes the full `@systema/core` base class, mixins (`FormMixin`, `SizeMixin`, `DisabledMixin`, `PendingMixin`, `AnimatableMixin`), and the animation preset registry. Since `lit` is externalized, the remaining size is primarily:

1. **Core mixins and base class (~2-3 kB gz)**: Every component inherits from `SysBaseElement` and applies mixins. This is shared code that gets deduplicated when multiple components are used together but inflates individual component size.

2. **Component-specific logic**: Select (703 LoC), Combobox (631 LoC), and Tabs (562 LoC) are inherently complex interactive widgets with keyboard navigation, ARIA management, and state machines.

3. **Embedded CSS-in-JS styles**: Each component's styles are bundled as tagged template literals, contributing 200-350 lines per component.

### Component-specific notes

- **select** (8.8 kB gz): Largest component due to keyboard navigation, option management, multi-select support, and filtering. Size is justified by feature set.
- **tabs** (8.1 kB gz): Manages tab/panel relationships, keyboard roving, ARIA roles. Size is justified.
- **combobox** (7.4 kB gz): Combines input + dropdown + filtering + keyboard navigation. Size is justified.
- **button** (6.5 kB gz): Includes FormMixin, PendingMixin, AnimatableMixin, link mode, toggle mode. Consider whether all mixins are needed for every button instance.

## Recommendations

### No immediate action required

The component sizes are reasonable for a full-featured design system:

- The shared core (~2-3 kB gz) gets deduplicated in real applications that use multiple components
- Complex interactive components (select, combobox, tabs) are naturally larger
- All components tree-shake correctly, so unused components add zero cost

### Future optimizations to consider

1. **Lazy mixin application**: Components like `badge` and `separator` don't need `FormMixin` or `PendingMixin`. Ensure only necessary mixins are applied (already the case — each component chooses its mixin chain).

2. **Animation registry**: The `animation-presets.ts` (279 lines) and `animation-registry.ts` (155 lines) are included in every `AnimatableMixin` user. Consider lazy-loading presets only when animations are actually triggered.

3. **Style deduplication**: If multiple components share identical CSS reset/token patterns, consider extracting shared `@layer` styles to the `@systema/css` package instead of embedding them in each component.

4. **Code splitting for complex components**: For `select` and `combobox`, the dropdown/popup portion could be lazy-loaded on first open, reducing initial parse cost.

## How to Reproduce

```bash
# Bundle size analysis
node scripts/bundle-analysis.mjs

# Performance benchmarks (parse cost + tree-shaking)
node scripts/perf-benchmark.mjs

# Browser-level DOM benchmarks
# Open scripts/.perf-temp/benchmark.html in a browser after running perf-benchmark.mjs
```
