# Systema Launch — Social Media Copy

## Twitter/X (280 chars)

Introducing Systema — an open-source design system built on the actual web platform. OKLCH color, Popover API, CSS Anchor Positioning, cascade layers, W3C DTCG tokens, 40+ Web Components. Works in any framework or none. MIT.

---

## Twitter/X Thread (5 tweets)

**Tweet 1**
Introducing Systema — an open-source design system built for how browsers actually work in 2026.

OKLCH color. Popover API. CSS Anchor Positioning. Cascade layers. W3C DTCG tokens. 40+ Web Components.

No framework lock-in. MIT license. Thread:

---

**Tweet 2**
Most design systems still use hex color, Popper.js, z-index management, and proprietary token schemas.

Systema uses what the browser gives you:

- oklch() for perceptually uniform palettes
- CSS Anchor Positioning instead of getBoundingClientRect
- @layer so your CSS always wins
- W3C DTCG tokens that Figma, CSS, and CLI tools all read natively

---

**Tweet 3**
The Popover API changed overlays forever.

sys-dialog, sys-menu, sys-popover, sys-toast, sys-tooltip — all built on popover="auto". Top-layer rendering, light dismiss, focus management, screen readers. Zero z-index.

CSS Anchor Positioning handles the geometry. No Popper. No Floating UI. No scroll listeners.

---

**Tweet 4**
Distribution models that match how you build:

- npm: tree-shakeable ESM packages
- CDN: importmap + one script tag, no build step
- CLI: `npx @systema/cli add dialog toast` — copies source into your project (shadcn model)
- React: @lit/react wrappers with full TypeScript types

Web Components work everywhere.

---

**Tweet 5**
40+ components across Forms, Overlays, Navigation, Data Display, Layout, and Feedback.

Layout primitives (Stack, Cluster, Grid, Sidebar, Switcher, Cover, Frame) are light DOM — CSS-only, no Shadow DOM isolation on layout.

Open source. Company-agnostic. Building in public.

---

## LinkedIn Post

I'm excited to share Systema — an open-source design system built entirely on modern web platform standards.

Most design systems were architected when React was the only serious option, Popper.js was necessary for overlay positioning, and OKLCH didn't exist. They work, but they carry technical debt that the platform has since eliminated.

Systema is built differently:

**OKLCH color** — Perceptually uniform palettes generated algorithmically. Every color step is mathematically consistent, P3-capable, and APCA-verified for accessibility. No more lookup tables.

**Popover API** — Dialogs, menus, popovers, toasts, and tooltips use the browser's native top-layer rendering. No z-index management. No JavaScript stacking context auditing.

**CSS Anchor Positioning** — Overlay geometry is a CSS declaration, not a runtime computation. We removed our dependency on Floating UI entirely.

**Cascade layers** — Component styles live in `@layer components`. Your application's CSS always wins without !important or specificity archaeology.

**W3C DTCG tokens** — A standard JSON format that Figma, Style Dictionary, Token Studio, and our CLI all consume from the same source.

**40+ Web Components** built with Lit 3 — framework-agnostic, SSR-compatible, form-participating, fully accessible.

Three distribution models: npm packages for build pipelines, CDN for no-build-step usage, and an open code CLI (like shadcn) that copies components into your project so you own the code.

This is a company-agnostic community project. MIT licensed. Built in public.

---

## Product Hunt

**Tagline:** A design system that uses the web platform instead of working around it.

**Description:** Systema is an open-source design system built on Lit 3 Web Components, OKLCH color, the Popover API, CSS Anchor Positioning, cascade layers, and W3C DTCG tokens. 40+ accessible components that work in any framework — or none. Distribute via npm, CDN, or a shadcn-style CLI that copies component source into your project. MIT licensed and company-agnostic.

---

## Hacker News

**Title:** Systema: Open-source design system using Popover API, CSS Anchor Positioning, and OKLCH
