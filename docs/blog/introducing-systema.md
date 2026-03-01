# Introducing Systema: A Design System Built for the Web Platform

The web platform has changed dramatically in the last three years. Browsers now ship native overlays, anchor-aware positioning, cascade isolation, perceptually uniform color spaces, and a standard token format that Figma, CSS, and iOS can all consume from the same source. And yet most design systems — including many built in 2024 — still reach for SASS mixins, Popper.js, z-index spreadsheets, and proprietary token schemas that lock you into a single tool chain.

We built Systema because we got tired of fighting the platform instead of using it.

---

## The Problem with Where Design Systems Are

Most production design systems share a common genealogy: born at a large company, open-sourced, and now maintained by a small team that has to balance backward compatibility with 10,000 downstream consumers against adopting new platform capabilities. The result is layers of polyfills holding up abstractions that the browser now handles natively — and a React-first architecture that treats Web Components, Vue, Svelte, and plain HTML as second-class citizens.

Concretely:

- **Color** is still defined in sRGB hex strings. When you try to express perceptually uniform palettes or P3 gamut colors, you end up with lookup tables and magic numbers rather than mathematical relationships.
- **Overlays** (dialogs, menus, popovers, tooltips) are still positioned in JavaScript with Popper.js or Floating UI, creating a permanent dependency and a runtime cost that the browser's native CSS Anchor Positioning now eliminates entirely.
- **Specificity battles** are solved with `!important`, BEM, CSS Modules, or CSS-in-JS — all workarounds for a problem that CSS cascade layers were designed to solve.
- **Tokens** are either Figma-specific JSON schemas, Style Dictionary configs nobody else can read, or hand-authored SCSS variables with no toolchain interoperability.
- **Framework coupling** means that using a React design system in a Next.js + Vue microfrontend, or in a server-rendered Django template, requires wrappers, re-implementations, or giving up.

We wanted to build something that doesn't have these problems — not by abstracting around them, but by using the platform features that already solved them.

---

## The Solution: Embrace the Web Platform

Systema is built on a single principle: **use what the browser gives you**.

That means Web Components over framework components, OKLCH over sRGB hex, native Popover API over z-index stacks, CSS Anchor Positioning over JavaScript, cascade layers over specificity hacks, and W3C DTCG tokens over proprietary schemas.

Here is why each of those choices matters.

### OKLCH Color: Perceptually Uniform, Algorithmically Correct

The `oklch()` color space is the most significant CSS color improvement in years. It is perceptually uniform — equal numeric steps produce equal perceptual changes in lightness — and it natively represents the P3 gamut that every modern display supports.

In practice, this means our entire color palette is algorithmically generated from a hue angle and a chroma value. We do not curate lookup tables. We write a function:

```
oklch(L C H)
```

and sweep `L` from 0.05 to 0.97 to get a full scale that is provably perceptually consistent. Contrast ratios are computed in the APCA model against OKLCH coordinates, so accessibility guarantees are built into the generation step, not checked after the fact.

Every token in Systema stores its value as an OKLCH string. When browsers ship wider-gamut support for `display-p3`, your tokens already contain the right values — no migration needed.

### Popover API: Native Overlays Without z-index

The browser's Popover API (`popover` attribute, `popovertarget`) gives you top-layer rendering, automatic light-dismiss, keyboard focus management, and screen reader announcements — for free, with zero JavaScript in the happy path.

`sys-dialog`, `sys-menu`, `sys-popover`, `sys-toast`, and `sys-tooltip` all use the Popover API internally. There is no z-index management in Systema. There is no stacking context auditing. You do not need to portal elements to `document.body` to escape an `overflow: hidden` ancestor. The browser handles it.

For cases where we need custom behavior — animated transitions, programmatic control — we build on top of the Popover API rather than replacing it.

### CSS Anchor Positioning: Geometry Without JavaScript

CSS Anchor Positioning (`anchor-name`, `anchor()`, `position-area`) lets an absolutely positioned element declare a CSS relationship to another element in the DOM, regardless of their DOM ancestry. A tooltip anchors to its trigger. A popover anchors to a button. A menu anchors to its opener.

This eliminates the entire class of JavaScript that computes `getBoundingClientRect()` and sets inline `top`/`left` styles. No resize observers. No scroll listeners. No Popper.js bundle. The browser updates positioning on every layout pass — including when the page is zoomed, when the viewport resizes, or when the trigger moves because adjacent content changed.

`sys-popover` and `sys-tooltip` both use CSS Anchor Positioning. The implementation is CSS declarations in a Shadow DOM `<style>` block, not a runtime dependency.

### CSS Cascade Layers: Zero Specificity by Default

With `@layer`, we declare our component styles at a named layer with lower priority than unlayered application CSS:

```css
@layer reset, tokens, base, components, utilities, overrides;
```

Every `sys-*` component's styles live in the `components` layer. Your application's unlayered CSS always wins, without `!important`, without specificity battles, without needing to know how our selectors are structured. You can override any component style by writing a normal CSS rule.

This is architecturally important: it means Systema's components have zero specificity footprint relative to application code. You never need to audit our selectors before overriding them.

### W3C DTCG Tokens: One Source, Every Tool

The [W3C Design Token Community Group](https://tr.designtokens.org/) format is the emerging standard for design tokens. It defines a JSON schema with `$value`, `$type`, and `$description` that tools like Figma, Style Dictionary, and Token Studio can all consume natively.

Systema's tokens are authored in DTCG format with a three-level hierarchy:

```
primitive → semantic → component
```

Primitives are raw values (a specific OKLCH color). Semantics give meaning (the primary interactive color). Component tokens apply semantics to a specific context (the button background). Style Dictionary 5 compiles this to CSS custom properties, JavaScript exports, and — in future — Swift/Kotlin platform outputs.

The token source is the single source of truth for the design system. Figma variables, CSS custom properties, and React prop types all derive from the same JSON.

---

## Architecture: Lit 3, Shadow DOM, and Open Code

### Lit 3 Web Components

All 40+ components are Lit 3 Web Components with the `sys-` prefix. They work in any HTML context: React, Vue, Angular, Svelte, plain HTML, server-rendered templates. They do not require a JavaScript framework to render.

Each component:
- Participates in HTML forms (via `ElementInternals`) where applicable
- Ships full ARIA and keyboard navigation
- Is SSR-compatible: Lit's Declarative Shadow DOM support means components can be server-rendered without JavaScript and hydrated in the client
- Has TypeScript types for all attributes, properties, events, and CSS custom properties

### Distribution Models

We support three consumption models:

**npm packages** — install `@systema/components` and import what you need. Tree-shaking works because every component is a separate export.

**CDN** — drop a `<script type="importmap">` and a single `<script type="module">` into any HTML file. No build step required. Full Systema from a CDN link.

**Open code CLI** — `npx @systema/cli add button dialog toast` copies the component source into your project. You own the code. You can modify it freely. This is the shadcn model: a starting point, not a black box.

**React wrappers** — `@systema/react` provides `@lit/react`-generated wrappers with full TypeScript types. You get React events, refs, and JSX props that feel native.

---

## 40+ Components, Ready Now

Systema ships a complete component set across six categories:

**Form** — Button, Checkbox, Combobox, Field, Input, Radio Group, Select, Slider, Switch, Textarea, Toggle Group

**Overlay** — Dialog, Menu, Popover, Toast, Tooltip

**Navigation** — Accordion, Breadcrumb, Pagination, Tabs

**Data Display** — Avatar, Avatar Group, Badge, Card, Tag, Tag Group

**Layout** — Stack, Cluster, Grid, Container, Center, Sidebar, Switcher, Cover, Frame

**Feedback** — Alert, Progress, Separator, Skeleton

Layout components are light DOM — they use CSS custom properties and `:host` selectors rather than Shadow DOM, so your content flows naturally and inherits your document styles.

---

## What's Next

Systema is open source and company-agnostic. We are not building this for one employer's brand or one framework's community.

On the near roadmap:

- **Vue and Svelte adapters** — framework-native wrappers alongside the React package
- **More components** — Data table, date picker, color picker, tree view, virtual scroll
- **Token Studio integration** — Two-way sync between Figma variables and DTCG token source
- **Storybook addon** — Token visualization, theme switching, APCA contrast checker in the Storybook panel
- **Community** — Discord, RFC process, contributor office hours

If you want to help build the design system infrastructure that the web deserves, read [CONTRIBUTING.md](../../CONTRIBUTING.md), open an issue, or star the repo. We are building in public and decisions are made in the open.

The web platform is finally good enough to build on directly. Systema exists to prove it.
