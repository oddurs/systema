# Systema: Vision & Philosophy

## What is Systema?

Systema is an open-source, company-agnostic, bleeding-edge design system built on web standards. It is not a component library for a specific brand. It is a **foundation** — a set of primitives, tokens, and behaviors that any organization can adopt and make their own.

## Core Principles

### 1. The Platform is the Foundation

Frameworks are fashion. The web platform is forever. Systema is built on Web Components, CSS custom properties, and standard HTML — technologies that work in every framework, every CMS, every context, and every framework that hasn't been invented yet.

### 2. Tokens First, Components Second

The design system _is_ the token layer. Colors, spacing, typography, motion, radii, shadows — these are defined once in the W3C Design Tokens format and generate CSS custom properties, Figma variables, iOS values, Android values, and Tailwind config from a single source of truth.

### 3. Behavior and Styling Are Separate Layers

Every component has two independent layers:
- **Behavior**: Web Components that handle ARIA, keyboard navigation, focus management, and state. No opinions about appearance.
- **Styling**: Pure CSS that consumes design tokens via custom properties and `::part()`. Swappable, overridable, or removable entirely.

### 4. Accessible by Construction

Accessibility is not a feature — it's a property of correct engineering. Every component implements the W3C ARIA Authoring Practices Guide patterns. Contrast ratios are guaranteed algorithmically. Keyboard navigation follows established conventions. Reduced motion, forced colors, and RTL are handled at the system level.

### 5. Modern CSS, No Runtime

Zero CSS-in-JS. Zero runtime style injection. Systema uses `@layer`, `@property`, `color-mix()`, `oklch()`, container queries, anchor positioning, the Popover API, and native `<dialog>`. The browser does the work.

### 6. Small, Correct, Composable

Fewer components, better components. Each one handles every edge case: RTL, a11y, keyboard nav, touch, reduced motion, forced colors, high contrast. The API surface is small and obvious.

## What Systema is NOT

- **Not a brand**: No "Systema Blue". No default visual identity to fight against. Theming is first-class.
- **Not a framework**: Systema components work inside React, Vue, Svelte, Solid, Angular, HTMX, WordPress, or plain HTML.
- **Not a kitchen sink**: No `<PricingTable>`, no `<LoginForm>`, no business-logic components. Just composable primitives.
- **Not backwards-compatible with legacy browsers**: Systema targets modern browsers (2023+). No polyfills, no shims, no legacy baggage.

## Why This Wins

| System | Why it won | What Systema takes from it |
|--------|-----------|---------------------------|
| Bootstrap | Worked everywhere — just drop in CSS | Framework-agnostic, works everywhere |
| Tailwind | Gave you primitives, not opinions | Token-first, utility-friendly |
| Shadcn | You own the code | Components are just HTML — view source, copy, modify |
| Radix | Headless + accessible is the right separation | Behavior and styling are independent layers |
| Open Props | CSS custom properties as a system | Tokens generate CSS custom properties natively |

Systema takes the best idea from each and builds it on the one thing that doesn't change: the web platform itself.

## Target Browser Support

| Feature Tier | Global Support | Policy |
|-------------|---------------|--------|
| Core (tokens, @layer, nesting, :has, dialog) | 93-97% | Required |
| Enhanced (container queries, color-mix, @property) | 92-95% | Required |
| Progressive (anchor positioning, scroll-driven animations) | 76-78% | Progressive enhancement |
| Experimental (field-sizing, view transitions) | 71-78% | Optional enhancement |
