# Competitive Analysis

What exists, what we learn from each, and what we do differently.

## The Landscape

| System | Type | Frameworks | GitHub Stars | Key Innovation |
|--------|------|------------|-------------|----------------|
| shadcn/ui | Code distribution | React | ~106k | Copy-paste ownership |
| Radix | Headless primitives | React | ~18.7k | Compound component API |
| Ark UI | Headless primitives | React/Vue/Solid/Svelte | ~5k | State machine logic (Zag.js) |
| Open Props | CSS tokens | Any | ~5.2k | Sub-atomic CSS variables |
| Shoelace / Web Awesome | WC components | Any | ~13k | Full WC + CSS framework |
| Material Web | WC components | Any | ~10.8k | (Maintenance mode) |
| Spectrum WC (Adobe) | WC components | Any | ~1.2k | Enterprise accessibility |
| FAST (Microsoft) | WC foundation | Any | ~9.4k | Adaptive design tokens |
| Park UI | Styled components | React/Vue/Solid/Svelte | ~2k | Ark UI + slot recipes |
| Tailwind v4 | Utility CSS | Any | — | CSS-first config, OKLCH |

## shadcn/ui

**Why it won**: Not a package — a code distribution platform. `npx shadcn add button` drops source code into your project. You own it. No version lock-in, no black-box abstractions, no waiting for upstream fixes.

**What we take**: The ownership model. Components should be inspectable, copyable, modifiable. Web Components are inherently this — they're just HTML elements. View source works.

**What we do differently**:
- Not React-only — works everywhere
- Not dependent on a single primitives library (Radix maintenance concerns)
- Provide an opt-in update mechanism (diffing changes against your modifications)

## Radix UI

**Why it matters**: Gold standard for headless accessible components. The compound component API (`Root > Trigger > Content`) is the best pattern for composable UI.

**What we take**: The parts model. Every sub-element is independently stylable and wrappable. Uncontrolled by default, controllable optionally.

**What we do differently**:
- Not React-only
- Built-in animation story (CSS-native, not requiring external libraries)
- Platform-level — Web Components, not framework hooks

## Ark UI / Zag.js

**Why it matters**: Proves that state machines are the best abstraction for framework-agnostic component logic. Same engine runs identically in React, Vue, Solid, and Svelte.

**What we take**: The insight that component behavior is a state machine. Testable in isolation, framework-independent.

**What we do differently**: We go one layer deeper — Web Components are the universal output, not per-framework adapters. Lit handles the rendering; the behavior logic is the component class.

## Open Props

**Why it matters**: Proves that a design system can be _just_ CSS custom properties. Framework-agnostic by nature. Composes with anything.

**What we take**: The token-first philosophy. Start with tokens, build up. Not the other way around.

**What we do differently**: We add components on top. Open Props is a foundation without components — teams still need to build everything.

## Shoelace / Web Awesome

**Why it matters**: The most polished open-source Web Component design system. Proves WC DX can be excellent.

**What we take**: The CSS custom property theming model. The declarative HTML API. The proof that Web Components can deliver great DX.

**What we do differently**:
- Behavior and styling are fully separable (headless mode)
- Leverages newer platform features (Popover API, anchor positioning, `<dialog>`)
- No paid tier — fully open source
- Uses W3C Design Tokens spec (not proprietary token format)

## Material Web (Google)

**Why it failed**: Three complete rewrites destroyed trust. Tight coupling to Material Design aesthetics. Google prioritized internal Wiz framework over external community. Placed in maintenance mode June 2024.

**What we learn**:
- **Never couple brand to behavior**. Radix (headless) thrived; Material (styled) struggled.
- **Never rewrite from scratch**. Evolve incrementally.
- **Never build for internal consumption first and open-source as an afterthought**.

## FAST (Microsoft)

**Why it's interesting**: Invented adaptive design tokens — tokens that adjust based on DOM context. Achieved 30-50% performance improvements over React in production (Bing AI).

**Why it struggled**: Fragmentation. Deprecated fast-foundation, archived fast-react, rewrote v3 with incomplete component set, split across repos.

**What we learn**: Adaptive tokens are a genuinely novel idea. But fragmentation kills adoption.

## Tailwind v4

**Why it matters**: Ground-up rewrite. CSS-first config (`@theme`), Rust engine (5-100x faster), OKLCH color palette, all tokens as CSS custom properties. Narrows the gap between Tailwind and raw CSS tokens.

**What we take**:
- Design tokens generate Tailwind-compatible `@theme` output
- OKLCH color palette validates our color system choice
- CSS-first philosophy aligns with ours

## Key Architectural Insights

1. **Separate behavior from styling** — the most successful systems do this (Radix, Ark). The ones that struggled coupled them (Material, FAST).

2. **CSS custom properties are the universal token layer** — Tailwind v4, Open Props, SLDS 2, and every WC system converge here.

3. **The copy-paste model wins developer mindshare** — but it needs an update/diffing mechanism.

4. **Do not rewrite** — Material (3 rewrites), FAST (deprecated foundation). Evolve incrementally.

5. **Enterprise lock-in is not a strategy for open adoption** — SLDS, Spectrum, and Material are successful internally but have minimal external adoption.

## How Systema Combines the Best Ideas

| Idea | Source | Systema Implementation |
|------|--------|----------------------|
| Own the code | shadcn | Web Components are just HTML — view source, copy |
| Compound component API | Radix | Slots + parts model |
| Framework-agnostic behavior | Ark/Zag.js | Web Components (native platform) |
| Token-first | Open Props | W3C DTCG tokens → CSS custom properties |
| Great WC DX | Shoelace | Lit 3, declarative HTML API |
| Adaptive dark mode | Tailwind v4 | OKLCH + `light-dark()` |
| Accessible by default | Radix, Spectrum | APG patterns, contrast-guaranteed palettes |
