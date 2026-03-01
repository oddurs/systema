# Development Roadmap

## Overview

Systema is built in phases with hard quality gates between them. You do not start Phase N+1 until Phase N passes its gate. Every task is spec-referenced, independently testable, and right-sized for one focused agent session (1-3 hours).

The key insight: **a design system is only as good as its foundation.** The token pipeline, color engine, and base class must be rock-solid before any component is built on top of them.

---

## Task Sizing Rules

**Too big:** "Implement all form components"
**Too small:** "Add the disabled attribute to sys-button"
**Right size:** "Implement sys-button with all variants, sizes, states, form participation, and tests" (1-3 hours per agent)

A good task is:
- **Completable in 1-3 hours** of focused agent work (one session)
- **Independently testable** (has its own tests, can be verified without the whole system)
- **Spec-referenced** (points at a specific section of a spec doc)
- **Clear acceptance criteria** (an agent knows when it is done)

---

## Parallel Work Rules

**CAN run in parallel:**
- Independent packages (e.g., color-engine + token-builder)
- Different components (e.g., sys-button + sys-icon)
- Builder + tester on the same component (if interfaces are agreed upfront)
- Multiple builders on different packages

**CANNOT run in parallel:**
- Two builders editing the same file
- Builder implementing + reviewer reviewing the same task
- Tasks with dependency edges between them

---

## Session Workflow

### Session Start

1. Read `CLAUDE.md` (project context)
2. Check the task list — what is in progress, what is next, what is blocked
3. Pick the next unblocked task (lowest ID first)
4. Read the relevant spec section(s) referenced in the task
5. Check what tests exist for the area you are working in
6. Write tests first, then build

### Session End

1. All tests pass? If not, do not stop — fix them
2. Update the task list (mark complete or note blockers)
3. Commit with a descriptive message (one task per commit)
4. Note any spec deviations or questions discovered

### Commit Conventions

- One task per commit
- Format: `feat(package): description` or `fix(package): description`
- Examples: `feat(color-engine): implement OKLCH palette generation`, `test(button): add keyboard navigation tests`
- Prefixes: `feat`, `fix`, `test`, `docs`, `chore`, `refactor`

### When to Ask for Help vs. Push Through

**Ask for help** when:
- The spec is ambiguous or contradictory
- A dependency is broken and you cannot work around it
- The task requires changing a shared interface that other tasks depend on
- You have spent more than 30 minutes stuck on the same problem

**Push through** when:
- The spec is clear but the implementation is tricky
- You need to write more tests than expected
- The code works but is not elegant yet (ship it, refactor later)

---

## Task Template

Every task uses this structure:

```
Title:        [Imperative verb phrase]
Phase:        [0A, 1B, 2C, etc.]
Spec:         [Which spec doc(s) to reference]
Depends on:   [Which tasks must complete first]
Blocks:       [Which tasks are waiting on this]

Inputs:       [What files/code/context the agent needs]
Outputs:      [What files/code/artifacts the agent produces]

Acceptance Criteria:
  [ ] [Specific, testable criterion 1]
  [ ] [Specific, testable criterion 2]
  [ ] [Specific, testable criterion 3]

Test Requirements:
  - Unit tests for [specific functions/modules]
  - Integration tests for [specific interactions]
  - Edge cases: [list specific edge cases to test]

Quality Bar:
  - Code compiles with zero warnings
  - All tests pass
  - Formatted with Prettier
  - No TODO/FIXME without a linked issue
```

---

## Agent Team Structure

Each phase gets a dedicated team with clear roles:

```
Lead (you)
  +-- Architect Agent
  |     Role: Reviews spec compliance, designs interfaces between packages
  |     Tools: Read-only (Explore, Plan)
  |     Reviews: Every task before it is marked complete
  |
  +-- Builder Agent(s) (1-3 in parallel)
  |     Role: Implements the actual code
  |     Tools: Full access (Edit, Write, Bash)
  |     Works on: Independent tasks from the task list
  |
  +-- Test Agent
  |     Role: Writes tests, runs tests, reports failures
  |     Tools: Full access
  |     Works on: Test tasks, runs after each builder completes
  |
  +-- Review Agent
        Role: Reviews completed code for quality, spec compliance, edge cases
        Tools: Read-only + can create new tasks for issues found
        Works on: Completed tasks before they pass the gate
```

---

## Quality Gate Checklist (applies to every phase)

```
[ ] All tests pass (zero failures)
[ ] No known bugs in the backlog for this phase
[ ] All spec items for this phase are implemented
[ ] Code coverage meets thresholds (95% line / 90% branch for components, core, color-engine)
[ ] All public APIs have doc comments (JSDoc with @param, @returns, @example)
[ ] Formatted with Prettier (zero diffs)
[ ] ESLint clean (zero warnings, zero errors)
[ ] TypeScript clean (tsc --noEmit, zero errors)
[ ] CI pipeline green (build + test + lint + typecheck + format check)
[ ] Demo/fixture programs work correctly
[ ] Bundle size within budget
[ ] Spec deviations documented with rationale
```

---

## Phase 0: Foundation (Weeks 1-2)

The foundation everything else is built on: monorepo scaffolding, CI, color engine, token pipeline, base class, CSS output. Nothing proceeds until these are solid.

### Team Structure

- 2 Builder Agents (parallel on independent packages)
- 1 Test Agent (writes tests as builders deliver)
- 1 Architect Agent (reviews interfaces between packages)

### Task 0A: Scaffold monorepo

```
Title:        Scaffold monorepo with pnpm workspaces and Turborepo
Phase:        0A
Spec:         docs/specs/engineering-strategy.md Section 11 (Monorepo Structure)
              docs/specs/distribution-strategy.md Section 1 (Package Architecture)
Depends on:   Nothing (first task)
Blocks:       0B, 0C, 0D, 0E, 0F

Inputs:       Spec docs for monorepo structure and package architecture
Outputs:
  - Root package.json with pnpm workspaces config
  - pnpm-workspace.yaml
  - turbo.json (build, test, lint, typecheck, dev pipelines)
  - tsconfig.json (root) + tsconfig.base.json (shared compiler options)
  - .eslintrc / eslint.config.js (ESLint flat config)
  - .prettierrc + .prettierignore
  - .stylelintrc
  - .gitignore
  - .editorconfig
  - LICENSE (MIT)
  - README.md (minimal — name, one-line description, "under construction")
  - Empty package scaffolds for: packages/core, packages/tokens,
    packages/components, packages/react, packages/css, packages/icons,
    packages/icons-react, packages/cli, tools/color-engine,
    tools/token-builder, apps/docs, apps/storybook
  - Each package has: package.json, tsconfig.json, src/ directory

Acceptance Criteria:
  [ ] pnpm install succeeds with zero errors
  [ ] pnpm build succeeds (even if packages are empty stubs)
  [ ] pnpm lint runs (even with no source files)
  [ ] pnpm typecheck runs (even with no source files)
  [ ] Turborepo correctly identifies package dependency graph
  [ ] All packages use "type": "module"
  [ ] All packages target ES2022+
  [ ] TypeScript strict mode enabled
  [ ] ESLint flat config with @typescript-eslint, lit plugin
  [ ] Prettier configured (single quotes, no semis, trailing commas)

Test Requirements:
  - Verify pnpm install produces valid lockfile
  - Verify turbo build runs in dependency order

Quality Bar:
  - Zero warnings from pnpm, TypeScript, ESLint
  - .gitignore covers node_modules, dist, .turbo, coverage, .DS_Store
```

**Can run in parallel with:** Nothing (must complete first)

---

### Task 0B: Set up CI

```
Title:        Set up GitHub Actions CI pipeline
Phase:        0B
Spec:         docs/specs/engineering-strategy.md Section 10 (CI/CD Pipeline)
Depends on:   0A
Blocks:       Nothing (unblocks confidence for all other tasks)

Inputs:       Scaffolded monorepo from 0A
Outputs:
  - .github/workflows/ci.yml
  - Jobs: install, build, lint, typecheck, format-check, test
  - Caching: pnpm store, Turborepo cache, Playwright browsers
  - Matrix: Node 20, Node 22
  - Triggers: push to main, pull requests

Acceptance Criteria:
  [ ] CI workflow runs on push and PR
  [ ] All jobs pass on the empty scaffold
  [ ] pnpm store is cached between runs
  [ ] Turborepo remote cache is configured (or local cache persisted)
  [ ] Job dependency graph: install -> [build, lint, typecheck, format-check] -> test
  [ ] Fail-fast on lint/typecheck/format errors
  [ ] Test job uses Playwright browsers (cached)

Test Requirements:
  - Push a commit and verify CI runs green
  - Introduce a lint error and verify CI catches it

Quality Bar:
  - CI completes in under 5 minutes for empty scaffold
  - Clear job names and step descriptions
```

**Can run in parallel with:** Nothing (depends on 0A, but once 0A is done, can run parallel with 0C-0F)

---

### Task 0C: Build color engine

```
Title:        Build OKLCH color engine for algorithmic palette generation
Phase:        0C
Spec:         docs/03-color-system.md (full document)
              docs/01-architecture.md Section "Layer 1: Color Engine"
Depends on:   0A (needs tools/color-engine package scaffold)
Blocks:       0D (token pipeline needs generated color tokens)

Inputs:       Color system spec, OKLCH math references
Outputs:
  tools/color-engine/src/
    index.ts           — Public API exports
    oklch.ts           — OKLCH color type, parsing, serialization
    palette.ts         — 11-step lightness scale generation from seed color
    harmony.ts         — Complementary, analogous, triadic, split-complementary
    contrast.ts        — WCAG 2.2 AA and APCA contrast ratio calculation
    gamut.ts           — Gamut mapping (OKLCH -> sRGB, OKLCH -> P3)
    dark-mode.ts       — Automatic dark mode palette counterpart generation
    types.ts           — Shared type definitions
    __tests__/
      oklch.test.ts
      palette.test.ts
      harmony.test.ts
      contrast.test.ts
      gamut.test.ts
      dark-mode.test.ts

Acceptance Criteria:
  [ ] Generate 11-step lightness scale from any seed color (L: 0.05 to 0.95)
  [ ] Steps are perceptually uniform in OKLCH L channel
  [ ] Harmony functions produce correct hue rotations
  [ ] Contrast verification: given two OKLCH colors, calculate WCAG 2.2 relative luminance ratio
  [ ] APCA contrast calculation returns Lc value
  [ ] Gamut mapping: OKLCH colors outside sRGB are mapped to nearest in-gamut color
  [ ] P3 wide-gamut variants generated for capable displays
  [ ] Dark mode counterpart: invert lightness scale, adjust chroma for dark backgrounds
  [ ] All functions are pure (no side effects, no DOM)
  [ ] All functions handle edge cases (achromatic colors, out-of-range values)

Test Requirements:
  - Unit tests (Vitest) for every public function
  - Known-value tests: specific seed colors produce expected palette steps
  - Contrast tests: verify against known WCAG examples
  - Gamut mapping: verify clipping behaves correctly for saturated colors
  - Round-trip: OKLCH -> sRGB -> OKLCH preserves values (within epsilon)
  - Edge cases: L=0 (black), L=1 (white), C=0 (gray), H=NaN (achromatic)
  - Coverage: 95% line, 90% branch

Quality Bar:
  - Zero runtime dependencies (pure math)
  - All functions exported with JSDoc
  - TypeScript strict mode, no any types
```

**Can run in parallel with:** 0B, 0E (independent packages)

---

### Task 0D: Build token pipeline

```
Title:        Build Style Dictionary 5 token pipeline with DTCG source files
Phase:        0D
Spec:         docs/02-design-tokens.md (full document)
              docs/01-architecture.md Section "Layer 2: Design Tokens"
              docs/specs/engineering-strategy.md Section 4 (Bundle Strategy)
              docs/specs/cross-component-patterns.md Section 2.4, 2.8 (naming)
Depends on:   0A (needs tools/token-builder + packages/tokens scaffolds)
              0C (needs color engine for generated color tokens)
Blocks:       0E (base class may consume token types), 0F (CSS output needs tokens)

Inputs:       Token spec, color engine output, cross-component naming conventions
Outputs:
  packages/tokens/
    src/
      primitive/
        colors.tokens.json        — Generated from color engine palettes
        spacing.tokens.json       — 4px base scale (0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24)
        typography.tokens.json    — Font families, sizes, weights, line heights
        radius.tokens.json        — 0, sm, md, lg, xl, full
        motion.tokens.json        — Durations (fast, normal, slow) and easings
        shadow.tokens.json        — Elevation levels (sm, md, lg, xl)
        z-index.tokens.json       — Layering scale
      semantic/
        colors.tokens.json        — primary, secondary, success, warning, error, info, surface, on-surface
        spacing.tokens.json       — Component spacing aliases (gap-xs, gap-sm, etc.)
        typography.tokens.json    — Heading, body, label, caption semantic scales
      component/
        button.tokens.json        — Button-specific tokens
        input.tokens.json         — Input-specific tokens
  tools/token-builder/
    src/
      index.ts                    — Build entry point
      config.ts                   — Style Dictionary 5 configuration
      transforms/                 — Custom SD transforms (OKLCH, @property, CSS layer)
      formats/                    — Custom SD formats (CSS with @property, JS module)
      __tests__/
        config.test.ts
        transforms.test.ts
        formats.test.ts

Acceptance Criteria:
  [ ] All token files use W3C DTCG 2025.10 format ($type, $value, $description)
  [ ] Style Dictionary 5 builds successfully from DTCG source
  [ ] CSS output includes @property registrations for animatable tokens
  [ ] CSS output wrapped in @layer tokens { }
  [ ] CSS custom properties follow --sys-[category]-[name] naming
  [ ] Token hierarchy works: primitive -> semantic -> component with fallbacks
  [ ] Generated CSS is valid (no syntax errors)
  [ ] JS/TS module output: export const tokens = { ... }
  [ ] Build is deterministic: same input always produces same output

Test Requirements:
  - Unit tests (Vitest) for custom transforms and formats
  - Integration test: build full token set, verify output file contents
  - Snapshot test: CSS output matches expected snapshot
  - Validation: all DTCG files parse without errors
  - Naming convention tests: all generated properties match --sys-* pattern
  - Coverage: 90% line, 85% branch

Quality Bar:
  - Token source files are hand-editable JSON (not generated except colors)
  - Build runs in under 2 seconds
  - Output CSS is under 4 KB gzipped
```

**Can run in parallel with:** 0B, 0E (once 0C is done)

---

### Task 0E: Create packages/core

```
Title:        Create SysBaseElement Lit base class with shared mixins
Phase:        0E
Spec:         docs/specs/cross-component-patterns.md Sections 1.3, 1.4, 1.5, 3, 4
              docs/specs/engineering-strategy.md Sections 1, 7 (SSR, registry)
Depends on:   0A (needs packages/core scaffold)
Blocks:       1A-1C, all component tasks (every component extends SysBaseElement)

Inputs:       Cross-component patterns spec (class structure, decorators, lifecycle)
Outputs:
  packages/core/src/
    index.ts                  — Public exports
    sys-base-element.ts       — Base class extending LitElement
    mixins/
      form-mixin.ts           — FormAssociated mixin (ElementInternals, form callbacks)
      size-mixin.ts           — Size property (sm, md, lg) with host attribute reflection
      disabled-mixin.ts       — Disabled state management
      loading-mixin.ts        — Loading state (aria-busy, spinner slot)
    utilities/
      events.ts               — emit() helper for CustomEvent dispatch
      dom.ts                  — Shadow DOM query helpers
      aria.ts                 — ARIA attribute helpers
    types.ts                  — Shared type definitions (Size, Variant, etc.)
    dsd-ponyfill.ts           — Declarative Shadow DOM ponyfill (<1 KB)
    __tests__/
      sys-base-element.test.ts
      form-mixin.test.ts
      size-mixin.test.ts
      disabled-mixin.test.ts
      loading-mixin.test.ts
      events.test.ts

Acceptance Criteria:
  [ ] SysBaseElement extends LitElement with shared behaviors
  [ ] Form mixin: attachInternals(), formAssociated, setFormValue(),
      formResetCallback(), formStateRestoreCallback(), formDisabledCallback()
  [ ] Size mixin: adds size property (sm | md | lg), reflects to host attribute
  [ ] Disabled mixin: adds disabled property, sets aria-disabled, pointer-events: none
  [ ] Loading mixin: adds loading property, sets aria-busy
  [ ] emit() utility: creates and dispatches CustomEvent with bubbles + composed
  [ ] DSD ponyfill: handles template[shadowrootmode] for older browsers
  [ ] All mixins are composable (can apply multiple to one class)
  [ ] All mixins use TypeScript mixin pattern (class extends Constructor)

Test Requirements:
  - Component tests (Web Test Runner) for SysBaseElement and each mixin
  - Form mixin: test FormData submission, validation, reset, state restore
  - Size mixin: test attribute reflection, default value
  - Disabled mixin: test pointer-events, aria-disabled, property sync
  - Loading mixin: test aria-busy, property sync
  - Events utility: test bubbles, composed, detail payload
  - Edge cases: mixin applied to non-LitElement, multiple mixins on same class
  - Coverage: 95% line, 90% branch

Quality Bar:
  - All exports documented with JSDoc
  - Mixin pattern follows TypeScript best practices
  - Zero dependencies beyond Lit
```

**Can run in parallel with:** 0C, 0D (independent packages, no shared code)

---

### Task 0F: Create packages/css

```
Title:        Create standalone CSS output package (tokens, reset, utilities, themes)
Phase:        0F
Spec:         docs/01-architecture.md Section "CSS Architecture"
              docs/04-theming.md
              docs/07-modern-css.md
              docs/specs/distribution-strategy.md Section 7 (@systema/css)
Depends on:   0D (needs generated token CSS)
Blocks:       1D (Storybook needs CSS), 1E (test harness needs token CSS)

Inputs:       Generated token CSS from 0D, CSS architecture spec
Outputs:
  packages/css/
    src/
      reset.css               — Box-sizing, margin reset, sensible defaults
      tokens.css              — All CSS custom properties (from token pipeline)
      base.css                — Element-level defaults (body, a, headings, code)
      utilities.css           — Utility classes (visually-hidden, truncate, etc.)
      theme-light.css         — Light theme token values
      theme-dark.css          — Dark theme token values
      index.css               — Imports all above in correct @layer order
    dist/                     — Minified output
    package.json              — Zero dependencies, pure CSS

Acceptance Criteria:
  [ ] reset.css: box-sizing border-box, zero margins, smooth scrolling
  [ ] tokens.css: all @property registrations, all custom properties
  [ ] base.css: sensible element defaults for body, headings, links, code, lists
  [ ] utilities.css: visually-hidden, truncate, sr-only, no-scroll
  [ ] theme-light.css: maps semantic tokens to light-mode values
  [ ] theme-dark.css: maps semantic tokens to dark-mode values
  [ ] All CSS uses @layer: reset, tokens, base, components, utilities, overrides
  [ ] CSS is valid (no syntax errors in any browser target)
  [ ] Minified output under 15 KB gzipped total
  [ ] Package exports .css files directly (no JS runtime)

Test Requirements:
  - Validate CSS syntax (use stylelint or CSS parser)
  - Verify @layer declarations are present and ordered
  - Verify all token custom properties are defined
  - Verify light/dark themes define all semantic tokens
  - Visual spot check: load in a browser, verify sensible defaults

Quality Bar:
  - Zero runtime JavaScript
  - Works standalone without any JS components
  - Can be loaded via <link> or @import
```

**Can run in parallel with:** Nothing (depends on 0D)

---

### Phase 0 Quality Gate

```
PHASE 0 QUALITY GATE
=====================

[ ] pnpm install succeeds
[ ] pnpm build succeeds (all packages)
[ ] pnpm test passes (all tests green)
[ ] pnpm lint passes (zero warnings)
[ ] pnpm typecheck passes (zero errors)
[ ] CI pipeline green
[ ] Color engine generates palettes from seed colors
[ ] Token pipeline builds DTCG -> CSS custom properties
[ ] @property registrations present in token CSS
[ ] SysBaseElement compiles and instantiates
[ ] Form mixin: FormData submission works in test
[ ] CSS output is valid in target browsers
[ ] All packages have zero runtime dependency conflicts
[ ] Bundle sizes within budget
[ ] Coverage thresholds met (95/90 for core/color-engine, 90/85 for tokens)
```

---

## Phase 1: Foundation Components (Weeks 3-5)

The first real components: button, icon, and visually-hidden. Plus the dev infrastructure (Storybook, testing, CEM).

### Team Structure

- 2 Builder Agents (one on sys-button, one on sys-icon)
- 1 Test Agent (writes additional tests, runs cross-browser)
- 1 Architect Agent (reviews component API, spec compliance)

### Task 1A: sys-button

```
Title:        Implement sys-button with all variants, sizes, states, and form participation
Phase:        1A
Spec:         docs/specs/cross-component-patterns.md (full document — this is the cornerstone)
              docs/05-components.md (component list, API patterns)
              docs/06-accessibility.md (keyboard, ARIA, focus)
Depends on:   0E (needs SysBaseElement), 0D (needs token CSS)
Blocks:       1D (Storybook stories), 1E (testing infrastructure uses button as first target)

Inputs:       SysBaseElement, form mixin, size mixin, token CSS
Outputs:
  packages/components/src/button/
    button.ts              — SysButton class
    button.styles.ts       — Styles (css tagged template)
    button.test.ts         — 50+ tests
    index.ts               — Public exports

Acceptance Criteria:
  [ ] Variants: primary, secondary, ghost, danger
  [ ] Sizes: sm, md, lg (via size mixin)
  [ ] States: default, hover, active, focus-visible, disabled, loading
  [ ] Form participation: type=submit (default), type=reset, type=button
  [ ] Link mode: href attribute renders <a> instead of <button>
  [ ] Loading state: aria-busy, spinner visible, click suppressed
  [ ] Icon composition: icon-start and icon-end slots
  [ ] Icon-only mode: when only icon slot is filled, ensure accessible name
  [ ] All CSS custom properties follow --sys-button-* naming
  [ ] Parts exposed: button, label, spinner, icon-start, icon-end
  [ ] Keyboard: Enter and Space activate, Tab focuses
  [ ] ARIA: role=button (native), aria-disabled, aria-busy
  [ ] Disabled: pointer-events none, aria-disabled=true, not focusable
  [ ] Focus: visible focus ring using :focus-visible
  [ ] RTL: icon-start/icon-end flip correctly
  [ ] Forced colors: visible in Windows High Contrast Mode
  [ ] Reduced motion: transitions disabled with prefers-reduced-motion

Test Requirements:
  - Rendering: default attributes, each variant, each size
  - Slots: default slot, icon-start, icon-end, icon-only
  - Disabled: inner button disabled, click suppressed, aria-disabled
  - Loading: aria-busy, spinner visible, click suppressed
  - Form: submit, reset, button type in <form>
  - Link mode: href renders <a>, target/rel attributes work
  - Keyboard: Enter, Space, Tab
  - Accessibility: axe-core audit for every variant
  - Focus: focus-visible ring visible
  - Edge cases: empty content, very long text, nested HTML
  - 50+ test cases total

Quality Bar:
  - Bundle size under 2 KB gzipped (JS only)
  - All 50+ tests pass in Chromium, Firefox, WebKit
  - axe-core zero violations
```

**Can run in parallel with:** 1B, 1C (independent components)

---

### Task 1B: sys-icon + icon library

```
Title:        Implement sys-icon component and SVG icon pipeline with first 50 icons
Phase:        1B
Spec:         docs/05-components.md (icon section)
              docs/specs/cross-component-patterns.md Section 2.4 (CSS properties)
Depends on:   0E (needs SysBaseElement)
Blocks:       1A (button uses icons in slots), 1D (Storybook stories)

Inputs:       SysBaseElement, icon design specs
Outputs:
  packages/icons/src/
    icon.ts                — SysIcon class (loads SVG by name or inline)
    icon.styles.ts         — Styles
    icon.test.ts           — Tests
    registry.ts            — Icon registry (lazy loading, sprite sheet)
    index.ts               — Public exports
  packages/icons/svg/      — 50 SVG icon source files (hand-curated)
  packages/icons/scripts/
    build-icons.ts         — Script to process SVGs into optimized Lit templates

Acceptance Criteria:
  [ ] sys-icon renders SVG by name: <sys-icon name="check"></sys-icon>
  [ ] Icon registry: register custom icons, lazy-load from sprite sheet
  [ ] Sizes: inherits from CSS font-size (1em default) or explicit size attribute
  [ ] Color: inherits from CSS color (currentColor)
  [ ] Accessible: role="img" + aria-label, or aria-hidden="true" if decorative
  [ ] 50 essential icons: check, x, plus, minus, search, menu, chevron-down/up/left/right,
      arrow-down/up/left/right, eye, eye-off, edit, trash, copy, download, upload,
      settings, user, home, mail, phone, calendar, clock, star, heart, info, warning,
      error, success, external-link, link, lock, unlock, filter, sort, more-horizontal,
      more-vertical, refresh, share, bookmark, bell, globe, folder, file, image, code, terminal
  [ ] SVGs optimized: no unnecessary attributes, viewBox preserved, no embedded styles
  [ ] RTL: directional icons flip (arrows, chevrons) via flip-rtl attribute
  [ ] Events: sys-icon-loaded, sys-icon-error

Test Requirements:
  - Rendering: by name, inline SVG, missing icon (fallback)
  - Sizing: default (1em), explicit sizes
  - Color: currentColor inheritance
  - Accessibility: aria-label, aria-hidden
  - Registry: register, lookup, lazy load
  - RTL: flip-rtl attribute
  - Edge cases: unknown icon name, malformed SVG, race conditions in loading

Quality Bar:
  - Each icon SVG under 1 KB
  - sys-icon component under 2 KB gzipped
```

**Can run in parallel with:** 1A, 1C (independent components)

---

### Task 1C: sys-visually-hidden

```
Title:        Implement sys-visually-hidden component
Phase:        1C
Spec:         docs/06-accessibility.md (screen reader utilities)
              docs/specs/cross-component-patterns.md Section 1
Depends on:   0E (needs SysBaseElement)
Blocks:       Nothing

Inputs:       SysBaseElement
Outputs:
  packages/components/src/visually-hidden/
    visually-hidden.ts
    visually-hidden.styles.ts
    visually-hidden.test.ts
    index.ts

Acceptance Criteria:
  [ ] Renders content that is visually hidden but accessible to screen readers
  [ ] Uses the standard visually-hidden CSS pattern (clip, position, overflow)
  [ ] focusable attribute: content becomes visible on focus (for skip links)
  [ ] Default slot for content
  [ ] No visual footprint (zero layout impact)

Test Requirements:
  - Content is present in DOM but not visible
  - Content is announced by screen readers (aria checks)
  - Focusable mode: visible on focus
  - axe-core audit

Quality Bar:
  - Under 0.5 KB gzipped
  - 10+ tests
```

**Can run in parallel with:** 1A, 1B (independent component)

---

### Task 1D: Set up Storybook

```
Title:        Set up Storybook for Web Components with stories for button and icon
Phase:        1D
Spec:         docs/specs/engineering-strategy.md Section 8 (DX)
Depends on:   1A, 1B (needs components to write stories for)
              0F (needs CSS for token loading)
Blocks:       Nothing (dev tool, not production dependency)

Inputs:       Built components (sys-button, sys-icon), CSS tokens
Outputs:
  apps/storybook/
    .storybook/
      main.ts               — @storybook/web-components-vite config
      preview.ts             — Token CSS import, decorators
    stories/
      button.stories.ts      — All button variants, sizes, states, arg controls
      icon.stories.ts        — Icon gallery, sizes, colors

Acceptance Criteria:
  [ ] Storybook starts with pnpm dev (or pnpm storybook)
  [ ] Button stories: every variant, size, state, icon composition
  [ ] Icon stories: gallery of all 50 icons, size/color controls
  [ ] Arg controls: interactive props panel for variant, size, disabled, loading
  [ ] Token CSS loaded in preview (all custom properties available)
  [ ] Dark mode toggle decorator (switches theme-light/theme-dark CSS)
  [ ] Viewport decorator (responsive testing)

Test Requirements:
  - Storybook builds without errors
  - All stories render without console errors

Quality Bar:
  - Stories are comprehensive (cover all documented API surface)
  - Docs page auto-generated from component JSDoc
```

**Can run in parallel with:** 1E, 1F (independent dev tools)

---

### Task 1E: Set up testing infrastructure

```
Title:        Set up Web Test Runner + Playwright testing infrastructure
Phase:        1E
Spec:         docs/specs/engineering-strategy.md Section 2 (Testing Strategy)
Depends on:   0A (needs monorepo), 1A (uses button as first real test target)
Blocks:       Nothing (enables all future component testing)

Inputs:       Engineering strategy test spec, existing button tests
Outputs:
  - web-test-runner.config.mjs (root)
  - playwright.config.ts (root, for visual regression)
  - vitest.config.ts (root, for unit tests)
  - Test utilities:
    packages/core/src/testing/
      fixture.ts             — Enhanced fixture helpers
      a11y.ts                — axe-core runner with custom rules
      keyboard.ts            — Keyboard simulation helpers
      form.ts                — Form participation test helpers

Acceptance Criteria:
  [ ] WTR runs component tests in Chromium, Firefox, WebKit
  [ ] Vitest runs unit tests for pure logic (color engine, token builder)
  [ ] Test utilities provide common helpers (fixture, a11y audit, keyboard sim)
  [ ] Coverage reporting configured (Istanbul via WTR + v8 via Vitest)
  [ ] Coverage thresholds enforced (95/90 for components, 90/85 for tokens)
  [ ] pnpm test runs both WTR and Vitest
  [ ] Playwright configured for visual regression tests

Test Requirements:
  - Run existing button tests through the new infrastructure
  - Verify coverage reports generate correctly
  - Verify cross-browser test execution

Quality Bar:
  - Test run completes in under 30 seconds for button tests
  - Clear test output with file:line for failures
```

**Can run in parallel with:** 1D, 1F (independent dev tools)

---

### Task 1F: Custom Elements Manifest generation

```
Title:        Configure CEM analyzer for Custom Elements Manifest and VS Code custom data
Phase:        1F
Spec:         docs/specs/engineering-strategy.md Section 8.2 (IDE Integration)
              docs/specs/distribution-strategy.md Section 2 (Package.json)
Depends on:   1A (needs at least one component to analyze)
Blocks:       Nothing (enables IDE integration, docs generation)

Inputs:       Built components with JSDoc annotations
Outputs:
  - custom-elements-manifest.config.mjs (root)
  - Generated: packages/components/custom-elements.json
  - Generated: packages/components/web-types.json (JetBrains)
  - Generated: packages/components/vscode.html-custom-data.json

Acceptance Criteria:
  [ ] CEM analyzer runs and produces valid custom-elements.json
  [ ] All public properties, attributes, events, slots, parts documented
  [ ] VS Code custom data file enables autocomplete for sys-* elements
  [ ] JetBrains web-types file enables autocomplete in WebStorm
  [ ] CEM includes type information for all properties
  [ ] Generation integrated into build pipeline (pnpm build runs it)

Test Requirements:
  - Generated CEM is valid JSON matching CEM schema
  - All sys-button attributes present in CEM
  - VS Code custom data loads without errors

Quality Bar:
  - CEM generation runs in under 5 seconds
  - Output committed to version control (for consumers without build step)
```

**Can run in parallel with:** 1D, 1E (independent dev tools)

---

### Phase 1 Quality Gate

```
PHASE 1 QUALITY GATE
=====================

[ ] sys-button passes 50+ tests in Chromium, Firefox, WebKit
[ ] sys-button axe-core zero violations (all variants)
[ ] sys-button bundle size under 2 KB gzipped
[ ] sys-icon renders all 50 icons correctly
[ ] sys-icon aria-label/aria-hidden correct
[ ] sys-visually-hidden works (visible to SR, invisible visually)
[ ] Storybook runs and displays all stories
[ ] CEM generates valid manifest with complete API docs
[ ] CI green (build + test + lint + typecheck)
[ ] Coverage thresholds met
[ ] All keyboard interactions work
[ ] Focus management correct (focus-visible ring)
```

---

## Phase 2: Form Components (Weeks 6-9)

The most complex phase: 8 form components that all participate in native forms. The form mixin from Phase 0 gets a real workout.

### Team Structure

- 3 Builder Agents (parallel on independent components)
- 1 Test Agent (comprehensive form integration testing)
- 1 Architect Agent (reviews form APIs for consistency)

### Task 2A: sys-input

```
Title:        Implement sys-input with all types, validation, and form participation
Phase:        2A
Spec:         docs/specs/cross-component-patterns.md (naming, template)
              docs/06-accessibility.md (form accessibility)
              docs/specs/engineering-strategy.md Section 2.9 (form testing)
Depends on:   0E (SysBaseElement + form mixin), 1A (button used for clear/toggle)
Blocks:       2H (field wrapper), 2I (form integration tests)

Inputs:       SysBaseElement, form mixin, token CSS
Outputs:
  packages/components/src/input/
    input.ts, input.styles.ts, input.test.ts, index.ts

Acceptance Criteria:
  [ ] Types: text, email, password, number, search, tel, url
  [ ] Clear button (visible when value is non-empty, type=search always)
  [ ] Password toggle (eye/eye-off icon, aria-label updates)
  [ ] Prefix/suffix slots for icons or text adornments
  [ ] Sizes: sm, md, lg
  [ ] States: default, hover, focus, disabled, readonly, error, valid
  [ ] Validation: required, minlength, maxlength, pattern, type-specific
  [ ] Form participation: name, value, FormData, validity, reset, restore
  [ ] Events: sys-input (on input), sys-change (on change/blur)
  [ ] ARIA: aria-invalid, aria-describedby (linked to error message)
  [ ] Keyboard: standard input keyboard behavior
  [ ] delegatesFocus: true
  [ ] Parts: input, wrapper, clear-button, password-toggle, prefix, suffix

Test Requirements:
  - Each input type renders correctly
  - Clear button clears value and fires sys-change
  - Password toggle switches type and aria-label
  - Validation: required, minlength, maxlength, pattern
  - Form: submit, reset, restore
  - Accessibility: axe-core, aria-invalid on error
  - 40+ tests

Quality Bar:
  - Bundle under 3 KB gzipped
  - axe-core zero violations
```

**Can run in parallel with:** 2B, 2D, 2E, 2F, 2G (independent components)

---

### Task 2B: sys-textarea

```
Title:        Implement sys-textarea with auto-resize
Phase:        2B
Spec:         docs/specs/cross-component-patterns.md, docs/06-accessibility.md
Depends on:   0E (SysBaseElement + form mixin)
Blocks:       2H (field wrapper), 2I (form integration)

Inputs:       SysBaseElement, form mixin, token CSS
Outputs:
  packages/components/src/textarea/
    textarea.ts, textarea.styles.ts, textarea.test.ts, index.ts

Acceptance Criteria:
  [ ] Auto-resize via CSS field-sizing: content (progressive enhancement)
  [ ] Fallback: JS-based auto-resize for browsers without field-sizing
  [ ] rows, minlength, maxlength, placeholder, readonly, disabled
  [ ] Character count display (optional, via show-count attribute)
  [ ] Form participation: name, value, FormData, validity, reset
  [ ] States: default, hover, focus, disabled, readonly, error
  [ ] Events: sys-input, sys-change
  [ ] Resize handle: resize attribute (none, vertical, both, auto)
  [ ] Parts: textarea, wrapper, counter
  [ ] delegatesFocus: true

Test Requirements:
  - Auto-resize grows with content
  - Character count updates on input
  - Validation: required, minlength, maxlength
  - Form: submit, reset
  - Accessibility: axe-core
  - 25+ tests

Quality Bar:
  - Bundle under 2 KB gzipped
```

**Can run in parallel with:** 2A, 2D, 2E, 2F, 2G

---

### Task 2C: sys-select + sys-option

```
Title:        Implement sys-select with combobox pattern and Popover API dropdown
Phase:        2C
Spec:         docs/specs/cross-component-patterns.md, docs/06-accessibility.md
              ARIA APG: Combobox pattern
Depends on:   0E (SysBaseElement + form mixin), 1A (button trigger)
Blocks:       2I (form integration)

Inputs:       SysBaseElement, form mixin, Popover API, anchor positioning
Outputs:
  packages/components/src/select/
    select.ts, select.styles.ts, select.test.ts
    option.ts, option.styles.ts, option.test.ts
    index.ts

Acceptance Criteria:
  [ ] Combobox pattern: trigger button + popover listbox
  [ ] Popover API for dropdown (popover="auto")
  [ ] Anchor positioning for dropdown placement
  [ ] sys-option children: value, label, disabled, selected
  [ ] Single select (default) and multiple select (multiple attribute)
  [ ] Searchable/filterable (searchable attribute, keyboard typing)
  [ ] Keyboard: Arrow up/down, Enter to select, Escape to close, Home/End, type-ahead
  [ ] Form participation: name, value, FormData, validity
  [ ] Events: sys-change (value changed), sys-open, sys-close
  [ ] ARIA: role=combobox, aria-expanded, aria-activedescendant, role=listbox, role=option
  [ ] Parts: trigger, listbox, search-input, option
  [ ] Placement: auto-flip when near viewport edge

Test Requirements:
  - Open/close via click, keyboard, programmatic
  - Option selection updates value and display
  - Multiple select: toggle options
  - Searchable: filter options by typing
  - Keyboard: full arrow key navigation
  - Form: submit selected value
  - Accessibility: axe-core, ARIA roles verified
  - 40+ tests

Quality Bar:
  - Bundle under 5 KB gzipped (most complex form component)
```

**Can run in parallel with:** 2A, 2B, 2D, 2E, 2F, 2G (after 1A is done)

---

### Task 2D: sys-checkbox

```
Title:        Implement sys-checkbox with indeterminate state
Phase:        2D
Spec:         docs/specs/cross-component-patterns.md, docs/06-accessibility.md
Depends on:   0E (SysBaseElement + form mixin)
Blocks:       2I (form integration)

Inputs:       SysBaseElement, form mixin
Outputs:
  packages/components/src/checkbox/
    checkbox.ts, checkbox.styles.ts, checkbox.test.ts, index.ts

Acceptance Criteria:
  [ ] Checked, unchecked, indeterminate states
  [ ] Form participation: name, value (on when checked), FormData
  [ ] Custom check/indeterminate SVG indicators
  [ ] Label via default slot
  [ ] Sizes: sm, md, lg
  [ ] States: default, hover, focus, disabled, checked, indeterminate, error
  [ ] Keyboard: Space toggles, no Enter activation (per spec)
  [ ] Events: sys-change (checked changed)
  [ ] ARIA: role=checkbox, aria-checked (true/false/mixed)
  [ ] Parts: checkbox, indicator, label

Test Requirements:
  - Toggle checked on click and Space
  - Indeterminate set programmatically, clears on user interaction
  - Form: submit checked value, unchecked excluded
  - Accessibility: axe-core, aria-checked states
  - 25+ tests

Quality Bar:
  - Bundle under 2 KB gzipped
```

**Can run in parallel with:** 2A, 2B, 2C, 2E, 2F, 2G

---

### Task 2E: sys-radio-group

```
Title:        Implement sys-radio-group with roving tabindex
Phase:        2E
Spec:         docs/specs/cross-component-patterns.md, docs/06-accessibility.md
              ARIA APG: Radio Group pattern
Depends on:   0E (SysBaseElement + form mixin)
Blocks:       2I (form integration)

Inputs:       SysBaseElement, form mixin
Outputs:
  packages/components/src/radio-group/
    radio-group.ts, radio-group.styles.ts
    radio.ts, radio.styles.ts
    radio-group.test.ts, index.ts

Acceptance Criteria:
  [ ] sys-radio-group contains sys-radio children
  [ ] Only one radio selected at a time
  [ ] Roving tabindex: one tab stop for the group, arrow keys move between radios
  [ ] Form participation: name on group, value of selected radio
  [ ] Orientation: horizontal (default) or vertical (affects arrow key mapping)
  [ ] States: default, hover, focus, disabled (group and individual), checked
  [ ] Keyboard: Arrow keys cycle, Space selects focused radio
  [ ] Events: sys-change (selection changed)
  [ ] ARIA: role=radiogroup, role=radio, aria-checked
  [ ] Parts: group (on radio-group), radio, indicator, label (on radio)

Test Requirements:
  - Selection: click, keyboard arrow, programmatic
  - Roving tabindex: Tab enters group, arrows move, Tab exits
  - Only one selected at a time
  - Disabled group disables all radios
  - Form: submit selected value
  - Accessibility: axe-core, roving tabindex verified
  - 30+ tests

Quality Bar:
  - Bundle under 3 KB gzipped (group + radio)
```

**Can run in parallel with:** 2A, 2B, 2C, 2D, 2F, 2G

---

### Task 2F: sys-switch

```
Title:        Implement sys-switch toggle component
Phase:        2F
Spec:         docs/specs/cross-component-patterns.md, docs/06-accessibility.md
Depends on:   0E (SysBaseElement + form mixin)
Blocks:       2I (form integration)

Inputs:       SysBaseElement, form mixin
Outputs:
  packages/components/src/switch/
    switch.ts, switch.styles.ts, switch.test.ts, index.ts

Acceptance Criteria:
  [ ] On/off toggle with smooth thumb animation
  [ ] Form participation: name, value (on when checked), FormData
  [ ] Label via default slot (positioned inline)
  [ ] Sizes: sm, md, lg
  [ ] States: default, hover, focus, disabled, checked
  [ ] Keyboard: Space toggles (no Enter per switch pattern)
  [ ] Events: sys-change (checked changed)
  [ ] ARIA: role=switch, aria-checked
  [ ] Reduced motion: transition disabled
  [ ] Parts: switch, thumb, track, label

Test Requirements:
  - Toggle on click and Space
  - Animation plays (unless reduced motion)
  - Form: submit checked value
  - Accessibility: axe-core, role=switch
  - 20+ tests

Quality Bar:
  - Bundle under 2 KB gzipped
```

**Can run in parallel with:** 2A, 2B, 2C, 2D, 2E, 2G

---

### Task 2G: sys-slider

```
Title:        Implement sys-slider with pointer capture and aria-valuetext
Phase:        2G
Spec:         docs/specs/cross-component-patterns.md, docs/06-accessibility.md
              ARIA APG: Slider pattern
Depends on:   0E (SysBaseElement + form mixin)
Blocks:       2I (form integration)

Inputs:       SysBaseElement, form mixin
Outputs:
  packages/components/src/slider/
    slider.ts, slider.styles.ts, slider.test.ts, index.ts

Acceptance Criteria:
  [ ] Single thumb slider with min, max, step, value
  [ ] Pointer capture for smooth dragging
  [ ] Value display (optional, via show-value attribute)
  [ ] Custom aria-valuetext via format-value callback
  [ ] Tick marks (optional, via ticks attribute)
  [ ] Sizes: sm, md, lg
  [ ] States: default, hover, focus, active (dragging), disabled
  [ ] Keyboard: Arrow keys (step), Page Up/Down (10x step), Home/End (min/max)
  [ ] Form participation: name, value, FormData
  [ ] Events: sys-input (during drag), sys-change (on release)
  [ ] ARIA: role=slider, aria-valuemin, aria-valuemax, aria-valuenow, aria-valuetext
  [ ] RTL: slider direction reverses
  [ ] Parts: slider, track, fill, thumb, value-display
  [ ] delegatesFocus: true

Test Requirements:
  - Value changes via click, drag, keyboard
  - Pointer capture: drag outside thumb, value still updates
  - Step snapping: value rounds to nearest step
  - Keyboard: all specified keys
  - Form: submit value
  - RTL: direction reverses
  - Accessibility: axe-core, aria-valuetext
  - 30+ tests

Quality Bar:
  - Bundle under 3 KB gzipped
```

**Can run in parallel with:** 2A, 2B, 2C, 2D, 2E, 2F

---

### Task 2H: sys-field

```
Title:        Implement sys-field label/description/error wrapper with ARIA linkage
Phase:        2H
Spec:         docs/specs/cross-component-patterns.md, docs/06-accessibility.md
Depends on:   2A (needs at least one form component to wrap)
Blocks:       2I (form integration tests use field wrappers)

Inputs:       Built form components
Outputs:
  packages/components/src/field/
    field.ts, field.styles.ts, field.test.ts, index.ts

Acceptance Criteria:
  [ ] Wraps any form component with label, description, and error message
  [ ] ARIA linkage: generates IDs, sets aria-labelledby and aria-describedby on child
  [ ] Required indicator (asterisk or custom content)
  [ ] Error message slot (conditionally rendered)
  [ ] Description slot (help text below input)
  [ ] Label position: top (default), start (inline)
  [ ] Slots: default (form component), label, description, error
  [ ] Parts: field, label, description, error, required-indicator
  [ ] Automatically detects child component and links ARIA attributes

Test Requirements:
  - ARIA IDs generated and linked correctly
  - Error message shows/hides based on validity
  - Required indicator renders when child has required
  - Works with sys-input, sys-select, sys-textarea, sys-checkbox
  - Accessibility: axe-core
  - 20+ tests

Quality Bar:
  - Bundle under 2 KB gzipped
```

**Can run in parallel with:** Nothing (depends on 2A)

---

### Task 2I: Form integration tests

```
Title:        Write comprehensive form integration tests for all form components
Phase:        2I
Spec:         docs/specs/engineering-strategy.md Section 2.9 (Form Participation Testing)
Depends on:   2A-2H (all form components)
Blocks:       Nothing

Inputs:       All built form components
Outputs:
  packages/components/src/__tests__/
    form-integration.test.ts  — Cross-component form tests

Acceptance Criteria:
  [ ] All 8 form components work together in a single <form>
  [ ] FormData contains correct values for all components
  [ ] form.submit() triggers validation on all components
  [ ] form.reset() restores all components to initial values
  [ ] Required validation prevents submission when fields are empty
  [ ] Custom validity (setCustomValidity) works on all components
  [ ] Disabled components excluded from FormData
  [ ] Tab order through form is logical
  [ ] Enter key submits form from text inputs

Test Requirements:
  - Full form with every component type
  - Submit and verify FormData
  - Reset and verify values restored
  - Validation: required, pattern, minlength
  - Tab order verification
  - 30+ integration tests

Quality Bar:
  - Tests run in all three browser engines
  - Zero axe-core violations on full form
```

**Can run in parallel with:** Nothing (depends on all form components)

---

### Phase 2 Quality Gate

```
PHASE 2 QUALITY GATE
=====================

[ ] All 8 form components (input, textarea, select, checkbox, radio-group, switch, slider, field) pass tests
[ ] Form data submission works (all components in one <form>)
[ ] Validation works (required, pattern, minlength, maxlength, custom validity)
[ ] form.reset() restores all components
[ ] axe-core zero violations on every component, every state
[ ] Keyboard navigation complete for all components
[ ] Screen reader tested with VoiceOver (macOS) on at least input, select, radio-group
[ ] All components under bundle size budget
[ ] Coverage thresholds met (95/90)
[ ] CI green
```

---

## Phase 3: Overlay & Navigation Components (Weeks 10-13)

Complex interactive patterns: dialogs, popovers, tooltips, menus, tabs, accordions, toasts.

### Team Structure

- 3 Builder Agents (parallel on independent components)
- 1 Test Agent (focus trapping, ARIA, animation testing)
- 1 Architect Agent (reviews overlay patterns, focus management)

### Task 3A: sys-dialog

```
Title:        Implement sys-dialog with native <dialog>, focus trapping, and return values
Phase:        3A
Spec:         docs/specs/cross-component-patterns.md, docs/06-accessibility.md
              ARIA APG: Dialog (Modal) pattern
Depends on:   0E (SysBaseElement), 1A (button for close/actions)
Blocks:       Nothing

Inputs:       SysBaseElement, native <dialog> element
Outputs:
  packages/components/src/dialog/
    dialog.ts, dialog.styles.ts, dialog.test.ts, index.ts

Acceptance Criteria:
  [ ] Built on native <dialog> element (showModal/show/close)
  [ ] Modal (default) and non-modal modes
  [ ] Focus trapping: Tab cycles within dialog, focus returns to trigger on close
  [ ] Escape closes (configurable via close-on-escape)
  [ ] Backdrop click closes (configurable via close-on-backdrop)
  [ ] Return value: dialog.returnValue set on close
  [ ] Open/close animation (CSS, respects prefers-reduced-motion)
  [ ] Slots: default, header, footer, close-button
  [ ] Events: sys-open, sys-close, sys-cancel
  [ ] ARIA: role=dialog (native), aria-label or aria-labelledby
  [ ] Parts: dialog, backdrop, header, body, footer, close-button
  [ ] Prevent body scroll when modal is open

Test Requirements:
  - Open/close via method, attribute, Escape, backdrop click
  - Focus trapping: Tab cycles, Shift+Tab reverses, focus returns
  - Return value set correctly
  - Body scroll locked when open
  - Nested dialogs work
  - Accessibility: axe-core, ARIA roles
  - 30+ tests

Quality Bar:
  - Bundle under 3 KB gzipped
  - Uses native <dialog> (not a div with role=dialog)
```

**Can run in parallel with:** 3B, 3C, 3D, 3E, 3F, 3G

---

### Task 3B: sys-popover

```
Title:        Implement sys-popover with Popover API and anchor positioning
Phase:        3B
Spec:         docs/specs/cross-component-patterns.md, docs/07-modern-css.md
Depends on:   0E (SysBaseElement)
Blocks:       Nothing

Inputs:       SysBaseElement, Popover API, CSS anchor positioning
Outputs:
  packages/components/src/popover/
    popover.ts, popover.styles.ts, popover.test.ts, index.ts

Acceptance Criteria:
  [ ] Built on Popover API (popover="auto" or "manual")
  [ ] CSS anchor positioning for placement relative to trigger
  [ ] Placement: top, bottom, left, right, and -start/-end variants (12 total)
  [ ] Auto-flip when near viewport edge
  [ ] Trigger modes: click (default), hover, manual
  [ ] Arrow indicator pointing to anchor
  [ ] Light dismiss (click outside closes, popover="auto")
  [ ] Offset and gap configurable
  [ ] Events: sys-open, sys-close
  [ ] ARIA: appropriate roles based on content
  [ ] Parts: popover, arrow
  [ ] Fallback positioning for browsers without anchor positioning

Test Requirements:
  - Open/close via click, hover, programmatic
  - Placement: all 12 positions
  - Auto-flip: verify when near edge
  - Light dismiss: click outside closes
  - Arrow points to anchor
  - Accessibility: axe-core
  - 25+ tests

Quality Bar:
  - Bundle under 3 KB gzipped
  - Progressive enhancement: works without anchor positioning (fallback JS)
```

**Can run in parallel with:** 3A, 3C, 3D, 3E, 3F, 3G

---

### Task 3C: sys-tooltip

```
Title:        Implement sys-tooltip with hover+focus behavior
Phase:        3C
Spec:         docs/specs/cross-component-patterns.md, docs/06-accessibility.md
              ARIA APG: Tooltip pattern
Depends on:   3B (uses popover/positioning logic, or shared positioning utility)
Blocks:       Nothing

Inputs:       Popover positioning logic from 3B
Outputs:
  packages/components/src/tooltip/
    tooltip.ts, tooltip.styles.ts, tooltip.test.ts, index.ts

Acceptance Criteria:
  [ ] Shows on hover and focus of trigger element
  [ ] Hides on mouse leave, blur, Escape, scroll
  [ ] Delay: configurable show/hide delay (default 200ms/0ms)
  [ ] Placement: top (default), bottom, left, right
  [ ] Arrow pointing to trigger
  [ ] Uses Popover API for layering
  [ ] Supports rich content (not just text) via slot
  [ ] ARIA: role=tooltip, aria-describedby on trigger
  [ ] Parts: tooltip, arrow
  [ ] Reduced motion: no enter/exit animation
  [ ] Touch: show on long-press, hide on second tap

Test Requirements:
  - Show on hover, hide on leave
  - Show on focus, hide on blur
  - Escape hides tooltip
  - Delay works correctly
  - Accessibility: axe-core, aria-describedby linked
  - 20+ tests

Quality Bar:
  - Bundle under 2 KB gzipped
```

**Can run in parallel with:** 3A, 3D, 3E, 3F, 3G (after 3B provides positioning)

---

### Task 3D: sys-menu + sys-menu-item

```
Title:        Implement sys-menu with APG menu pattern, submenus, and roving tabindex
Phase:        3D
Spec:         docs/specs/cross-component-patterns.md, docs/06-accessibility.md
              ARIA APG: Menu and Menubar pattern
Depends on:   0E (SysBaseElement), 3B (popover for submenu dropdowns)
Blocks:       Nothing

Inputs:       SysBaseElement, popover positioning
Outputs:
  packages/components/src/menu/
    menu.ts, menu.styles.ts
    menu-item.ts, menu-item.styles.ts
    menu-group.ts
    menu-separator.ts
    menu.test.ts, index.ts

Acceptance Criteria:
  [ ] Menu with menu-item children
  [ ] Menu groups with labels
  [ ] Menu separators
  [ ] Submenus (nested menus via hover or arrow key)
  [ ] Roving tabindex: one tab stop, arrow keys navigate
  [ ] Keyboard: Arrow up/down, Enter/Space to select, Escape to close, Home/End
  [ ] Right arrow opens submenu, Left arrow closes submenu
  [ ] Menu items: default, checkbox, radio types
  [ ] Disabled items: skipped in keyboard navigation
  [ ] Events: sys-select (item selected)
  [ ] ARIA: role=menu, role=menuitem/menuitemcheckbox/menuitemradio
  [ ] Parts: menu, item, group, separator, submenu-arrow, check-indicator

Test Requirements:
  - Keyboard: full navigation test
  - Submenus: open/close, nested focus
  - Checkbox/radio items: toggle, mutual exclusion
  - Disabled items skipped
  - Accessibility: axe-core, ARIA roles
  - 35+ tests

Quality Bar:
  - Bundle under 4 KB gzipped (all sub-components)
```

**Can run in parallel with:** 3A, 3E, 3F, 3G

---

### Task 3E: sys-tabs + sys-tab + sys-tab-panel

```
Title:        Implement sys-tabs with auto/manual activation and one tab stop
Phase:        3E
Spec:         docs/specs/cross-component-patterns.md, docs/06-accessibility.md
              ARIA APG: Tabs pattern
Depends on:   0E (SysBaseElement)
Blocks:       Nothing

Inputs:       SysBaseElement
Outputs:
  packages/components/src/tabs/
    tabs.ts, tabs.styles.ts
    tab.ts, tab.styles.ts
    tab-panel.ts, tab-panel.styles.ts
    tabs.test.ts, index.ts

Acceptance Criteria:
  [ ] sys-tabs contains sys-tab + sys-tab-panel pairs
  [ ] Auto activation (default): arrow keys select tab immediately
  [ ] Manual activation: arrow keys move focus, Enter/Space selects
  [ ] One tab stop: Tab into tabs, arrow keys between tabs, Tab out
  [ ] Tab panels: only active panel visible
  [ ] Overflow: scrollable tabs when container is narrow
  [ ] Orientation: horizontal (default), vertical
  [ ] Closeable tabs (optional, via closable attribute)
  [ ] Events: sys-change (tab selected), sys-close (tab closed)
  [ ] ARIA: role=tablist, role=tab, role=tabpanel, aria-selected, aria-controls
  [ ] Parts: tablist, tab, panel, scroll-button, close-button
  [ ] Active tab indicator animation (CSS, respects reduced motion)

Test Requirements:
  - Auto vs manual activation
  - Arrow key navigation (horizontal and vertical)
  - Tab/Shift+Tab moves in/out of component
  - Closeable: close tab, verify panel removed
  - Dynamic: add/remove tabs programmatically
  - Accessibility: axe-core, ARIA linkage
  - 30+ tests

Quality Bar:
  - Bundle under 4 KB gzipped (all sub-components)
```

**Can run in parallel with:** 3A, 3B, 3D, 3F, 3G

---

### Task 3F: sys-accordion + sys-accordion-item

```
Title:        Implement sys-accordion with height animation using interpolate-size
Phase:        3F
Spec:         docs/specs/cross-component-patterns.md, docs/06-accessibility.md
              docs/07-modern-css.md (interpolate-size)
Depends on:   0E (SysBaseElement)
Blocks:       Nothing

Inputs:       SysBaseElement
Outputs:
  packages/components/src/accordion/
    accordion.ts, accordion.styles.ts
    accordion-item.ts, accordion-item.styles.ts
    accordion.test.ts, index.ts

Acceptance Criteria:
  [ ] sys-accordion contains sys-accordion-item children
  [ ] Single expand (default) or multiple expand mode
  [ ] Height animation using CSS interpolate-size: allow-keywords (progressive)
  [ ] Fallback: max-height animation for browsers without interpolate-size
  [ ] Open/close via click on header or programmatic
  [ ] Keyboard: Enter/Space toggles, arrow keys between items
  [ ] Disabled items: skipped in keyboard navigation, cannot open
  [ ] Events: sys-open, sys-close (per item)
  [ ] ARIA: heading level configurable, role=region, aria-expanded
  [ ] Parts: header, body, indicator (chevron/icon), header-content
  [ ] Reduced motion: no animation

Test Requirements:
  - Single expand: opening one closes others
  - Multiple expand: independent open/close
  - Animation plays and completes
  - Keyboard: full navigation
  - Disabled items
  - Dynamic: add/remove items
  - Accessibility: axe-core, heading levels correct
  - 25+ tests

Quality Bar:
  - Bundle under 3 KB gzipped
```

**Can run in parallel with:** 3A, 3B, 3D, 3E, 3G

---

### Task 3G: sys-toast + sys-toast-provider

```
Title:        Implement sys-toast with imperative API and live regions
Phase:        3G
Spec:         docs/specs/cross-component-patterns.md, docs/06-accessibility.md
Depends on:   0E (SysBaseElement), 1A (button for actions/dismiss)
Blocks:       Nothing

Inputs:       SysBaseElement
Outputs:
  packages/components/src/toast/
    toast.ts, toast.styles.ts
    toast-provider.ts, toast-provider.styles.ts
    toast.test.ts, index.ts

Acceptance Criteria:
  [ ] sys-toast-provider: singleton container, manages toast stack
  [ ] Imperative API: SysToastProvider.show({ message, variant, duration, action })
  [ ] Variants: info, success, warning, error
  [ ] Auto-dismiss after configurable duration (default 5s)
  [ ] Manual dismiss via close button
  [ ] Action button (optional)
  [ ] Stacking: multiple toasts stack vertically
  [ ] Position: top-right (default), configurable (top-left, bottom-right, bottom-left, top-center, bottom-center)
  [ ] Enter/exit animation (CSS, respects reduced motion)
  [ ] Live region: aria-live="polite" (info/success) or "assertive" (warning/error)
  [ ] Events: sys-toast-show, sys-toast-dismiss, sys-toast-action
  [ ] Parts: toast, message, action, close-button, icon
  [ ] Pause auto-dismiss on hover
  [ ] Maximum visible toasts (default 5, configurable)

Test Requirements:
  - Imperative API creates toast
  - Auto-dismiss after duration
  - Manual dismiss via close button
  - Action button fires event
  - Stacking: multiple toasts visible
  - Live region: aria-live set correctly per variant
  - Pause on hover
  - Accessibility: axe-core
  - 25+ tests

Quality Bar:
  - Bundle under 3 KB gzipped (toast + provider)
```

**Can run in parallel with:** 3A, 3B, 3D, 3E, 3F

---

### Phase 3 Quality Gate

```
PHASE 3 QUALITY GATE
=====================

[ ] All 7 overlay/nav components pass tests
[ ] sys-dialog focus trapping works (Tab cycles, focus returns)
[ ] sys-popover positioning correct in all 12 placements
[ ] sys-tooltip shows/hides on hover+focus with correct timing
[ ] sys-menu keyboard navigation complete (including submenus)
[ ] sys-tabs roving tabindex works, auto/manual activation
[ ] sys-accordion animation plays and respects reduced motion
[ ] sys-toast live region announcements verified with screen reader
[ ] All components under bundle size budget
[ ] axe-core zero violations on all components
[ ] Animation respects prefers-reduced-motion on all components
[ ] CI green, coverage thresholds met
```

---

## Phase 4: Data Display & Layout (Weeks 14-17)

Simpler components: badges, avatars, cards, separators, progress, skeletons, and the layout primitive suite.

### Team Structure

- 3 Builder Agents (parallel on independent components)
- 1 Test Agent
- 1 Architect Agent (reviews layout primitives API)

### Task 4A: sys-badge

```
Title:        Implement sys-badge for status and count indicators
Phase:        4A
Spec:         docs/specs/cross-component-patterns.md
Depends on:   0E (SysBaseElement)
Blocks:       Nothing

Inputs:       SysBaseElement
Outputs:
  packages/components/src/badge/
    badge.ts, badge.styles.ts, badge.test.ts, index.ts

Acceptance Criteria:
  [ ] Variants: primary, secondary, success, warning, error, info, outline
  [ ] Pill shape (rounded) via pill attribute
  [ ] Dot mode (no content, just colored dot) via dot attribute
  [ ] Counter mode: numeric content, max value (99+)
  [ ] Sizes: sm, md, lg
  [ ] Removable (optional close button) via removable attribute
  [ ] Events: sys-dismiss (when removed)
  [ ] Parts: badge, content, remove-button

Test Requirements:
  - Each variant renders correctly
  - Pill shape, dot mode, counter mode
  - Removable: close button fires event
  - Accessibility: appropriate role, aria-label for dot/counter
  - 15+ tests

Quality Bar:
  - Bundle under 1.5 KB gzipped
```

**Can run in parallel with:** 4B, 4C, 4D, 4E, 4F, 4G

---

### Task 4B: sys-avatar + sys-avatar-group

```
Title:        Implement sys-avatar with image fallback chain and name-based color
Phase:        4B
Spec:         docs/specs/cross-component-patterns.md
Depends on:   0E (SysBaseElement), 0C (color engine for name-based color)
Blocks:       Nothing

Inputs:       SysBaseElement, color engine
Outputs:
  packages/components/src/avatar/
    avatar.ts, avatar.styles.ts
    avatar-group.ts, avatar-group.styles.ts
    avatar.test.ts, index.ts

Acceptance Criteria:
  [ ] Fallback chain: image -> initials -> generic icon
  [ ] Image: src attribute, loading=lazy, error handling
  [ ] Initials: generated from name attribute (first letter of first+last name)
  [ ] Name-based color: deterministic background color from name hash (via color engine)
  [ ] Generic icon: person silhouette SVG
  [ ] Sizes: xs, sm, md, lg, xl
  [ ] Shapes: circle (default), square
  [ ] sys-avatar-group: overlapping stack with "+N" overflow indicator
  [ ] Status indicator: online, offline, busy, away (optional dot overlay)
  [ ] Events: sys-avatar-error (image load failed)
  [ ] Parts: avatar, image, initials, icon, status, overflow-indicator

Test Requirements:
  - Image renders, fallback on error
  - Initials generated correctly from name
  - Name-based color is deterministic
  - Avatar group stacking and overflow count
  - Accessibility: aria-label with name, role=img
  - 25+ tests

Quality Bar:
  - Bundle under 2.5 KB gzipped (avatar + group)
```

**Can run in parallel with:** 4A, 4C, 4D, 4E, 4F, 4G

---

### Task 4C: sys-card

```
Title:        Implement sys-card with container queries and linked card pattern
Phase:        4C
Spec:         docs/specs/cross-component-patterns.md, docs/07-modern-css.md
Depends on:   0E (SysBaseElement)
Blocks:       Nothing

Inputs:       SysBaseElement
Outputs:
  packages/components/src/card/
    card.ts, card.styles.ts, card.test.ts, index.ts

Acceptance Criteria:
  [ ] Slots: default, header, footer, media (for image/video)
  [ ] Container queries: card layout adapts to its own width (not viewport)
  [ ] Linked card pattern: entire card clickable via anchor overlay
  [ ] Variants: elevated (default), outlined, filled
  [ ] Interactive: hover state when linked (href attribute)
  [ ] Parts: card, header, body, footer, media
  [ ] CSS subgrid for aligning card grids

Test Requirements:
  - Slot content renders in correct positions
  - Container queries: layout changes at breakpoints
  - Linked card: click anywhere navigates
  - Variants render correctly
  - Accessibility: linked card has accessible name
  - 15+ tests

Quality Bar:
  - Bundle under 2 KB gzipped
```

**Can run in parallel with:** 4A, 4B, 4D, 4E, 4F, 4G

---

### Task 4D: sys-separator

```
Title:        Implement sys-separator (horizontal/vertical divider)
Phase:        4D
Spec:         docs/specs/cross-component-patterns.md
Depends on:   0E (SysBaseElement)
Blocks:       Nothing

Inputs:       SysBaseElement
Outputs:
  packages/components/src/separator/
    separator.ts, separator.styles.ts, separator.test.ts, index.ts

Acceptance Criteria:
  [ ] Orientation: horizontal (default), vertical
  [ ] ARIA: role=separator, aria-orientation
  [ ] Decorative mode: role=none (when purely visual)
  [ ] Optional label (text in the middle of the line)
  [ ] Parts: separator, label

Test Requirements:
  - Horizontal and vertical rendering
  - ARIA roles correct
  - Label renders centered
  - Accessibility: axe-core
  - 10+ tests

Quality Bar:
  - Bundle under 0.5 KB gzipped
```

**Can run in parallel with:** All Phase 4 tasks

---

### Task 4E: Layout primitives

```
Title:        Implement layout primitive components (stack, cluster, grid, etc.)
Phase:        4E
Spec:         docs/05-components.md (layout section)
              docs/07-modern-css.md (container queries, subgrid)
Depends on:   0E (SysBaseElement)
Blocks:       Nothing

Inputs:       SysBaseElement
Outputs:
  packages/components/src/layout/
    stack.ts, stack.styles.ts           — Vertical stack (flexbox column)
    cluster.ts, cluster.styles.ts       — Horizontal wrapping flex
    grid.ts, grid.styles.ts             — CSS grid with auto-fit/fill
    container.ts, container.styles.ts   — Max-width container with padding
    center.ts, center.styles.ts         — Horizontal/vertical centering
    sidebar.ts, sidebar.styles.ts       — Sidebar + content layout
    switcher.ts, switcher.styles.ts     — Switches between horizontal/vertical based on width
    cover.ts, cover.styles.ts           — Vertical centering with min-height
    frame.ts, frame.styles.ts           — Aspect ratio container
    layout.test.ts, index.ts

Acceptance Criteria:
  [ ] Each layout uses CSS logical properties (works with RTL)
  [ ] Each layout has gap/spacing property consuming design tokens
  [ ] Layouts use light DOM (no shadow DOM) for CSS grid/subgrid compatibility
  [ ] Container queries where appropriate (switcher)
  [ ] sys-stack: vertical flex, configurable gap, optional separator
  [ ] sys-cluster: horizontal wrapping flex, configurable gap, alignment
  [ ] sys-grid: CSS grid auto-fit with min column width
  [ ] sys-container: max-width with auto margins, configurable padding
  [ ] sys-center: intrinsic centering (max-width + auto margins + text-align)
  [ ] sys-sidebar: sidebar + content with min-width breakpoint
  [ ] sys-switcher: horizontal above threshold, vertical below
  [ ] sys-cover: min-height with vertically centered child
  [ ] sys-frame: aspect ratio container (16:9, 4:3, 1:1, custom)

Test Requirements:
  - Each layout renders with correct CSS properties
  - RTL: logical properties work correctly
  - Responsive: container query breakpoints trigger
  - Nested layouts compose correctly
  - 30+ tests (3-4 per layout component)

Quality Bar:
  - Each layout under 1 KB gzipped
  - No Shadow DOM (light DOM only for layout inheritance)
```

**Can run in parallel with:** All Phase 4 tasks

---

### Task 4F: sys-progress

```
Title:        Implement sys-progress with linear/circular and determinate/indeterminate
Phase:        4F
Spec:         docs/specs/cross-component-patterns.md, docs/06-accessibility.md
Depends on:   0E (SysBaseElement)
Blocks:       Nothing

Inputs:       SysBaseElement
Outputs:
  packages/components/src/progress/
    progress.ts, progress.styles.ts, progress.test.ts, index.ts

Acceptance Criteria:
  [ ] Linear progress bar (default)
  [ ] Circular progress (variant="circular")
  [ ] Determinate: value, min, max attributes
  [ ] Indeterminate: no value attribute, animated indicator
  [ ] Label: percentage or custom text
  [ ] Sizes: sm, md, lg
  [ ] ARIA: role=progressbar, aria-valuenow, aria-valuemin, aria-valuemax, aria-valuetext
  [ ] Parts: progress, track, fill, label
  [ ] Reduced motion: simplified indeterminate animation

Test Requirements:
  - Determinate: value renders correct fill width/arc
  - Indeterminate: animation plays
  - Label displays correct percentage
  - Accessibility: axe-core, ARIA values
  - 15+ tests

Quality Bar:
  - Bundle under 2 KB gzipped
```

**Can run in parallel with:** All Phase 4 tasks

---

### Task 4G: sys-skeleton

```
Title:        Implement sys-skeleton loading placeholder
Phase:        4G
Spec:         docs/specs/cross-component-patterns.md
Depends on:   0E (SysBaseElement)
Blocks:       Nothing

Inputs:       SysBaseElement
Outputs:
  packages/components/src/skeleton/
    skeleton.ts, skeleton.styles.ts, skeleton.test.ts, index.ts

Acceptance Criteria:
  [ ] Shapes: text (default), circular, rectangular
  [ ] Animation: pulse (default), wave, none
  [ ] Configurable width, height, border-radius
  [ ] Text mode: multiple lines with last-line shorter
  [ ] ARIA: aria-busy="true", aria-label="Loading"
  [ ] Parts: skeleton
  [ ] Reduced motion: static placeholder (no animation)
  [ ] CSS-only: no JavaScript animation (pure CSS @keyframes)

Test Requirements:
  - Each shape renders correctly
  - Animation plays (unless reduced motion)
  - Custom dimensions applied
  - Accessibility: aria-busy, aria-label
  - 10+ tests

Quality Bar:
  - Bundle under 1 KB gzipped
```

**Can run in parallel with:** All Phase 4 tasks

---

### Phase 4 Quality Gate

```
PHASE 4 QUALITY GATE
=====================

[ ] All display/layout components pass tests
[ ] Layout components work without Shadow DOM (light DOM)
[ ] Container queries function correctly
[ ] RTL tested on layout primitives (logical properties)
[ ] sys-card container queries adapt layout
[ ] sys-avatar fallback chain works (image -> initials -> icon)
[ ] sys-progress ARIA values correct
[ ] axe-core zero violations on all components
[ ] Bundle sizes within budget
[ ] CI green, coverage thresholds met
```

---

## Phase 5: Remaining Components (Weeks 18-20)

The final batch of components to reach the full 39-component set.

### Team Structure

- 3 Builder Agents (parallel on independent components)
- 1 Test Agent
- 1 Architect Agent

### Task 5A: sys-alert

```
Title:        Implement sys-alert with info/success/warning/error variants
Phase:        5A
Spec:         docs/specs/cross-component-patterns.md
Depends on:   0E (SysBaseElement), 1A (button for dismiss), 1B (icons)
Blocks:       Nothing

Inputs:       SysBaseElement, sys-button, sys-icon
Outputs:
  packages/components/src/alert/
    alert.ts, alert.styles.ts, alert.test.ts, index.ts

Acceptance Criteria:
  [ ] Variants: info, success, warning, error
  [ ] Dismissible (optional close button)
  [ ] Icon slot (auto-selected per variant, overridable)
  [ ] Title and description slots
  [ ] Action slot (for buttons/links)
  [ ] Events: sys-dismiss
  [ ] ARIA: role=alert (for error/warning) or role=status (for info/success)
  [ ] Parts: alert, icon, title, description, action, close-button

Test Requirements:
  - Each variant renders with correct icon and role
  - Dismissible: close button removes alert
  - Slots render correctly
  - Accessibility: axe-core, correct ARIA roles
  - 15+ tests

Quality Bar:
  - Bundle under 2 KB gzipped
```

**Can run in parallel with:** 5B, 5C, 5D, 5E, 5F

---

### Task 5B: sys-breadcrumb + sys-breadcrumb-item

```
Title:        Implement sys-breadcrumb with responsive collapse
Phase:        5B
Spec:         docs/specs/cross-component-patterns.md
              ARIA APG: Breadcrumb pattern
Depends on:   0E (SysBaseElement)
Blocks:       Nothing

Inputs:       SysBaseElement
Outputs:
  packages/components/src/breadcrumb/
    breadcrumb.ts, breadcrumb.styles.ts
    breadcrumb-item.ts, breadcrumb-item.styles.ts
    breadcrumb.test.ts, index.ts

Acceptance Criteria:
  [ ] sys-breadcrumb contains sys-breadcrumb-item children
  [ ] Custom separator (default: "/", configurable via slot)
  [ ] Responsive collapse: middle items collapse to "..." menu when narrow
  [ ] Current page: last item is not a link, aria-current="page"
  [ ] Links: href attribute on items
  [ ] ARIA: nav with aria-label="Breadcrumb", ordered list
  [ ] Parts: nav, list, item, separator, collapse-menu

Test Requirements:
  - Items render with separators
  - Last item has aria-current="page"
  - Responsive collapse triggers at breakpoint
  - Accessibility: axe-core, nav landmark
  - 15+ tests

Quality Bar:
  - Bundle under 2 KB gzipped
```

**Can run in parallel with:** 5A, 5C, 5D, 5E, 5F

---

### Task 5C: sys-pagination

```
Title:        Implement sys-pagination for page navigation
Phase:        5C
Spec:         docs/specs/cross-component-patterns.md
Depends on:   0E (SysBaseElement), 1A (button)
Blocks:       Nothing

Inputs:       SysBaseElement, sys-button
Outputs:
  packages/components/src/pagination/
    pagination.ts, pagination.styles.ts, pagination.test.ts, index.ts

Acceptance Criteria:
  [ ] Total pages, current page, siblings (visible page range)
  [ ] Previous/Next buttons
  [ ] First/Last buttons (optional)
  [ ] Ellipsis for hidden page ranges
  [ ] Compact mode (previous/next only, for mobile)
  [ ] Events: sys-change (page changed)
  [ ] ARIA: nav with aria-label="Pagination", aria-current on active page
  [ ] Keyboard: Tab between page buttons
  [ ] Parts: nav, page-button, prev-button, next-button, ellipsis

Test Requirements:
  - Page range renders correctly for various total/current combinations
  - Previous/Next navigate correctly
  - Ellipsis appears when pages are hidden
  - Boundary: first page, last page
  - Accessibility: axe-core, aria-current
  - 20+ tests

Quality Bar:
  - Bundle under 2 KB gzipped
```

**Can run in parallel with:** 5A, 5B, 5D, 5E, 5F

---

### Task 5D: sys-tag + sys-tag-group

```
Title:        Implement sys-tag with removable and selectable modes
Phase:        5D
Spec:         docs/specs/cross-component-patterns.md
Depends on:   0E (SysBaseElement)
Blocks:       Nothing

Inputs:       SysBaseElement
Outputs:
  packages/components/src/tag/
    tag.ts, tag.styles.ts
    tag-group.ts, tag-group.styles.ts
    tag.test.ts, index.ts

Acceptance Criteria:
  [ ] Variants: primary, secondary, success, warning, error, info, outline
  [ ] Removable: close button, sys-dismiss event
  [ ] Selectable: toggle selection, sys-change event
  [ ] Sizes: sm, md, lg
  [ ] Icon slot (start)
  [ ] sys-tag-group: wrapping container with gap
  [ ] ARIA: removable uses aria-label on close button, selectable uses aria-pressed
  [ ] Parts: tag, content, icon, remove-button

Test Requirements:
  - Each variant renders
  - Removable: close button fires event
  - Selectable: toggle on click
  - Tag group layout
  - Accessibility: axe-core
  - 15+ tests

Quality Bar:
  - Bundle under 2 KB gzipped
```

**Can run in parallel with:** 5A, 5B, 5C, 5E, 5F

---

### Task 5E: sys-toggle-group + sys-toggle-item

```
Title:        Implement sys-toggle-group for exclusive/multiple selection
Phase:        5E
Spec:         docs/specs/cross-component-patterns.md
Depends on:   0E (SysBaseElement), 1A (button styling)
Blocks:       Nothing

Inputs:       SysBaseElement
Outputs:
  packages/components/src/toggle-group/
    toggle-group.ts, toggle-group.styles.ts
    toggle-item.ts, toggle-item.styles.ts
    toggle-group.test.ts, index.ts

Acceptance Criteria:
  [ ] Single select (default) or multiple select mode
  [ ] Roving tabindex: one tab stop, arrow keys between items
  [ ] Toggle items look like connected buttons
  [ ] Values: each item has a value, group exposes selected value(s)
  [ ] Orientation: horizontal (default), vertical
  [ ] Events: sys-change (selection changed)
  [ ] ARIA: role=group, aria-pressed on items (multiple) or aria-checked (single)
  [ ] Parts: group, item

Test Requirements:
  - Single select: only one selected at a time
  - Multiple select: toggle independently
  - Roving tabindex navigation
  - Orientation affects arrow key mapping
  - Accessibility: axe-core
  - 20+ tests

Quality Bar:
  - Bundle under 2.5 KB gzipped
```

**Can run in parallel with:** 5A, 5B, 5C, 5D, 5F

---

### Task 5F: sys-combobox

```
Title:        Implement sys-combobox with full APG pattern, async loading, and multi-select
Phase:        5F
Spec:         docs/specs/cross-component-patterns.md, docs/06-accessibility.md
              ARIA APG: Combobox pattern (full)
Depends on:   2C (shares option rendering with sys-select), 3B (popover)
Blocks:       Nothing

Inputs:       sys-select option rendering, popover positioning
Outputs:
  packages/components/src/combobox/
    combobox.ts, combobox.styles.ts, combobox.test.ts, index.ts

Acceptance Criteria:
  [ ] Text input + filterable dropdown listbox
  [ ] Async loading: provides loading state while fetching options
  [ ] Multi-select: selected items as tags/chips in input
  [ ] Create new: allow creating options that do not exist
  [ ] Keyboard: full APG combobox pattern (Arrow, Enter, Escape, Home, End)
  [ ] Form participation: name, value, FormData
  [ ] Debounced filtering (configurable delay)
  [ ] Events: sys-input (typing), sys-change (selection), sys-search (async trigger)
  [ ] ARIA: role=combobox, aria-expanded, aria-autocomplete, aria-activedescendant
  [ ] Parts: input, listbox, option, tag, loading-indicator, create-option

Test Requirements:
  - Typing filters options
  - Async: loading indicator while fetching
  - Multi-select: add/remove tags
  - Create new: option created and selected
  - Keyboard: full navigation
  - Form: submit selected values
  - Accessibility: axe-core, ARIA roles
  - 35+ tests

Quality Bar:
  - Bundle under 5 KB gzipped (most complex component)
```

**Can run in parallel with:** 5A, 5B, 5C, 5D, 5E

---

### Phase 5 Quality Gate

```
PHASE 5 QUALITY GATE
=====================

[ ] All 39 components implemented (count: 6 Phase 1 + 8 Phase 2 + 7 Phase 3 + 7 Phase 4 + 6 Phase 5 + layout primitives)
[ ] Full test suite passes across all phases
[ ] axe-core zero violations across all components
[ ] Bundle size within budget (full bundle < 45 KB gzipped)
[ ] CEM complete with all 39 components documented
[ ] CI green, coverage thresholds met
[ ] Keyboard navigation complete for all interactive components
[ ] RTL verified on all components
[ ] Reduced motion verified on all animated components
```

---

## Phase 6: Documentation Site (Weeks 21-24)

The public-facing documentation site built with Astro Starlight.

### Team Structure

- 2 Builder Agents (one on infrastructure, one on content)
- 1 Test Agent (Lighthouse, a11y audit)
- 1 Architect Agent (information architecture, navigation)

### Task 6A: Scaffold Astro Starlight site

```
Title:        Scaffold Astro Starlight documentation site
Phase:        6A
Spec:         docs/specs/engineering-strategy.md Section 8 (DX)
Depends on:   0A (needs apps/docs scaffold)
Blocks:       6B-6J

Inputs:       Monorepo scaffold
Outputs:
  apps/docs/ — Full Astro Starlight project with:
    astro.config.mjs, package.json, tsconfig.json
    src/content/docs/ — Content structure
    src/components/ — Custom Astro components (live demos, playgrounds)
    public/ — Static assets

Acceptance Criteria:
  [ ] pnpm docs:dev starts the dev server
  [ ] Starlight configured with sidebar navigation
  [ ] Systema tokens CSS loaded for component demos
  [ ] Custom Astro component for live Web Component demos
  [ ] Dark mode toggle using Starlight's built-in theme switcher

Quality Bar:
  - Site builds in under 30 seconds
  - Zero build warnings
```

---

### Tasks 6B-6J: Documentation Content

```
6B: Landing page (hero, live demos, value propositions)
6C: Getting started pages (install per framework: vanilla, React, Vue, Svelte, Astro)
6D: Foundation pages (color, typography, spacing, motion, radius, shadows — with interactive playgrounds)
6E: Component documentation pages (auto-generated API from CEM + hand-written guides per component)
6F: Pattern pages (forms, navigation, overlays, feedback, layout)
6G: Theming pages + interactive theme configurator (seed color -> live preview)
6H: Search (Pagefind integration)
6I: Playground page (Monaco editor + live Web Component preview)
6J: API reference (auto-generated from Custom Elements Manifest)
```

Each documentation task depends on 6A. Tasks 6B-6J can run in parallel.

### Phase 6 Quality Gate

```
PHASE 6 QUALITY GATE
=====================

[ ] Docs site builds without errors
[ ] Every component has a documentation page
[ ] Search works (Pagefind or equivalent)
[ ] 100/100 Lighthouse score (Performance, A11y, Best Practices, SEO)
[ ] Accessibility audit passes (axe-core on docs site)
[ ] Getting started guide works for all 5 frameworks
[ ] Interactive demos load and function
[ ] Theme configurator produces valid theme CSS
```

---

## Phase 7: Distribution & Launch (Weeks 25-28)

Framework wrappers, CLI, IDE extensions, publishing setup, and launch preparation.

### Team Structure

- 3 Builder Agents (React wrappers, CLI, IDE extension in parallel)
- 1 Test Agent (integration testing across frameworks)
- 1 Architect Agent (reviews public API surface, breaking changes)

### Task 7A: React wrapper package

```
Title:        Create @systema/react via @lit/react
Phase:        7A
Spec:         docs/specs/distribution-strategy.md Section 6 (Framework Integration)
              docs/specs/engineering-strategy.md Section 9 (Framework Integration)
Depends on:   All component phases (1-5)
Blocks:       Nothing

Inputs:       All built components, @lit/react
Outputs:
  packages/react/src/
    index.ts — React wrappers for all 39 components
    [component].ts — Individual wrapper per component

Acceptance Criteria:
  [ ] Every sys-* component has a React wrapper
  [ ] Props map to component properties (camelCase)
  [ ] Events map to React event handlers (onSysChange, onSysOpen, etc.)
  [ ] Ref forwarding works
  [ ] TypeScript types exported for all props
  [ ] Tree-shakeable: importing one component does not bundle all
  [ ] Works with React 18+ and React 19+

Test Requirements:
  - Render each wrapped component in React
  - Event handlers fire correctly
  - Ref forwarding works
  - TypeScript types are correct
  - 20+ tests

Quality Bar:
  - Wrapper adds < 200 bytes per component
```

---

### Tasks 7B-7I: Distribution Tasks

```
7B: CLI tool (@systema/cli — init, add, theme, tokens build, migrate)
7C: VS Code extension (custom data from CEM, snippets, diagnostics)
7D: ESLint plugin (eslint-plugin-systema — accessibility rules, naming conventions)
7E: npm publishing setup (Changesets, provenance, canary releases from main)
7F: CDN setup (esm.sh import maps, pre-built CDN bundle with all components)
7G: Figma token sync script (export DTCG tokens to Figma variables API)
7H: README, CONTRIBUTING.md, CODE_OF_CONDUCT.md
7I: Launch preparation (blog post, demo site, social media assets)
```

Tasks 7A-7D can run in parallel. 7E depends on all code being finalized. 7F-7I can run in parallel with 7E.

### Phase 7 Quality Gate

```
PHASE 7 QUALITY GATE
=====================

[ ] All packages publish to npm successfully
[ ] @systema/react works in a Create React App / Next.js project
[ ] CLI tool: systema init creates a working project
[ ] CLI tool: systema add button installs the button component
[ ] VS Code extension: autocomplete works for sys-* elements
[ ] CDN import maps work (single <script type="importmap"> + <script type="module">)
[ ] Figma token sync script runs without errors
[ ] README is comprehensive (install, usage, API, contributing)
[ ] CONTRIBUTING.md covers development setup, PR process, coding standards
[ ] Blog post written and reviewed
[ ] Demo site deployed and functional
```

---

## Summary: All Tasks at a Glance

| Phase | Tasks | Components | Weeks |
|-------|-------|------------|-------|
| 0: Foundation | 0A-0F (6 tasks) | 0 components, infrastructure only | 1-2 |
| 1: Foundation Components | 1A-1F (6 tasks) | 3 components (button, icon, visually-hidden) | 3-5 |
| 2: Form Components | 2A-2I (9 tasks) | 8 components (input, textarea, select, checkbox, radio-group, switch, slider, field) | 6-9 |
| 3: Overlay & Navigation | 3A-3G (7 tasks) | 7 components (dialog, popover, tooltip, menu, tabs, accordion, toast) | 10-13 |
| 4: Data Display & Layout | 4A-4G (7 tasks) | 7 components + 9 layout primitives (badge, avatar, card, separator, progress, skeleton, layouts) | 14-17 |
| 5: Remaining Components | 5A-5F (6 tasks) | 6 components (alert, breadcrumb, pagination, tag, toggle-group, combobox) | 18-20 |
| 6: Documentation | 6A-6J (10 tasks) | 0 components, docs site | 21-24 |
| 7: Distribution & Launch | 7A-7I (9 tasks) | 0 components, tooling + packaging | 25-28 |
| **Total** | **60 tasks** | **~40 components** | **28 weeks** |
