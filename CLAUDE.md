# Systema

An open-source, company-agnostic, bleeding-edge design system built on Web Components (Lit 3), OKLCH color, W3C DTCG design tokens, and modern CSS.

## Project Status

Phase 0: Foundation — scaffolding the monorepo, building the token pipeline and color engine.

## Tech Stack

- **Components**: Lit 3 (Web Components)
- **Tokens**: W3C DTCG 2025.10 → Style Dictionary 5 → CSS custom properties
- **Color**: OKLCH with algorithmic palette generation
- **CSS**: @layer, @property, light-dark(), color-mix(), container queries, anchor positioning, Popover API
- **Package Manager**: pnpm with workspaces
- **Build**: Vite (library mode), Turborepo
- **Testing**: Web Test Runner + Playwright + axe-core (components), Vitest (pure logic)
- **Docs Site**: Astro Starlight
- **Target**: ESM-only, modern browsers (Chrome 120+, Firefox 128+, Safari 17.4+)

## Key Documents

Reading order for new agents:
1. `docs/00-vision.md` — Why this exists, core principles
2. `docs/01-architecture.md` — 4-layer stack, tech rationale
3. `docs/specs/cross-component-patterns.md` — Naming conventions, component template, behavioral patterns
4. `docs/specs/engineering-strategy.md` — SSR, testing, bundling, CI/CD, monorepo structure
5. `docs/development-roadmap.md` — Phase-by-phase build plan with quality gates
6. `docs/build-process.md` — How to work on this project (task decomposition, team structure)

## Quick Reference

- Component prefix: `sys-`
- Attributes: kebab-case
- Properties: camelCase
- CSS custom properties: `--sys-[component]-[property]`
- Events: `sys-[action]` (CustomEvent with detail, bubbles + composed)
- Token hierarchy: primitive → semantic → component
- CSS layers: `@layer reset, tokens, base, components, utilities, overrides;`

## Monorepo Structure

```
packages/
  core/          — Lit base class (SysBaseElement), mixins, utilities
  tokens/        — Design tokens (DTCG source + CSS/JS output)
  components/    — All sys-* components
  react/         — React wrappers (@lit/react)
  css/           — Standalone CSS (tokens, reset, utilities, themes)
  icons/         — SVG icon library as Lit components
  icons-react/   — React icon components
  cli/           — CLI tool (init, add, theme, tokens build)
tools/
  color-engine/  — OKLCH palette generator, contrast verification, gamut mapping
  token-builder/ — Style Dictionary 5 config, DTCG transforms
apps/
  docs/          — Astro Starlight documentation site
  storybook/     — Component development environment
```

## Build Commands

```bash
pnpm install                    # Install all dependencies
pnpm build                      # Build all packages
pnpm test                       # Run all tests
pnpm dev                        # Start dev server (Storybook)
pnpm docs:dev                   # Start docs site dev server
pnpm lint                       # ESLint + Stylelint
pnpm typecheck                  # tsc --noEmit
```

## Git Rules

- **Never** add `Co-Authored-By` lines to commit messages.

## Session Workflow

1. Read CLAUDE.md (this file)
2. Check task list (TaskList)
3. Pick next unblocked task (lowest ID first)
4. Read relevant spec section(s) referenced in task
5. Write tests first, then implementation
6. Run tests: `pnpm test`
7. Commit with descriptive message
8. Mark task complete, pick next
