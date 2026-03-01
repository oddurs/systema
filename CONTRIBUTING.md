# Contributing to Systema

Thank you for your interest in contributing to Systema! This guide covers everything you need to know to go from zero to submitting your first pull request.

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Setup](#setup)
3. [Development Workflow](#development-workflow)
4. [Project Structure](#project-structure)
5. [Component Authoring Guide](#component-authoring-guide)
6. [Testing](#testing)
7. [Commit Conventions](#commit-conventions)
8. [Pull Request Process](#pull-request-process)
9. [Code Style](#code-style)

---

## Prerequisites

- **Node.js** 20 or later (`node --version`)
- **pnpm** 9 or later (`pnpm --version`) — install with `npm install -g pnpm`
- **Git** 2.40 or later

Recommended editor: **VS Code** with the extensions listed in `.vscode/extensions.json`.

---

## Setup

```bash
# 1. Fork the repo on GitHub, then clone your fork
git clone https://github.com/<your-username>/systema.git
cd systema

# 2. Install all dependencies (pnpm workspaces installs everything at once)
pnpm install

# 3. Build all packages (generates token CSS, type declarations, etc.)
pnpm build

# 4. Verify everything is working
pnpm test
```

---

## Development Workflow

### Start the development environment

```bash
# Start Storybook (component development)
pnpm dev

# Start the documentation site
pnpm docs:dev
```

### Run tests

```bash
# Run all tests
pnpm test

# Run tests for a specific package
pnpm test --filter @systema/components
pnpm test --filter @systema/tokens

# Run a single test file
pnpm --filter @systema/components exec wtr src/button/button.test.ts
```

### Type checking

```bash
# Check all packages
pnpm typecheck

# Check a specific package
pnpm --filter @systema/components typecheck
```

### Linting

```bash
# Run all linters
pnpm lint

# Fix auto-fixable issues
pnpm lint:fix
```

### Building

```bash
# Build all packages
pnpm build

# Build a specific package
pnpm --filter @systema/components build

# Rebuild tokens (after changing .tokens.json files)
pnpm --filter @systema/tokens build:tokens
```

---

## Project Structure

```
systema/
├── packages/
│   ├── core/           SysBaseElement, mixins, utilities
│   ├── tokens/         DTCG token source + CSS/JS output
│   ├── components/     All sys-* Web Components
│   ├── react/          React wrappers (@lit/react)
│   ├── css/            Standalone CSS distribution
│   ├── icons/          SVG icon library as Lit components
│   ├── icons-react/    React icon components
│   └── cli/            CLI tool
├── tools/
│   ├── color-engine/   OKLCH palette generator
│   ├── token-builder/  Style Dictionary 5 config
│   └── figma-sync/     Figma Variables export script
├── apps/
│   ├── docs/           Astro Starlight documentation site
│   └── storybook/      Storybook development environment
├── docs/               Architecture specs and design docs
└── CLAUDE.md           AI agent context (quick reference)
```

### Key files

| File | Purpose |
|---|---|
| `packages/tokens/src/primitive/colors.tokens.json` | Primitive color scale (OKLCH) |
| `packages/tokens/src/semantic/colors.tokens.json` | Semantic color aliases |
| `packages/components/src/index.ts` | Public component exports |
| `tools/token-builder/src/index.ts` | Style Dictionary build config |
| `docs/specs/cross-component-patterns.md` | Component naming / API conventions |

---

## Component Authoring Guide

### File layout

Each component lives in `packages/components/src/<name>/`:

```
packages/components/src/button/
├── button.ts            Component implementation
├── button.styles.ts     CSS template literal (CSSResult)
├── button.test.ts       Web Test Runner tests
└── index.ts             Re-exports
```

### Component template

```typescript
import { LitElement, html } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import { SysBaseElement } from '@systema/core'
import { styles } from './my-component.styles.js'

@customElement('sys-my-component')
export class SysMyComponent extends SysBaseElement {
  static override styles = styles

  @property({ reflect: true })
  variant: 'default' | 'primary' = 'default'

  override render() {
    return html`
      <div part="base" class="my-component" role="..." aria-...>
        <slot></slot>
      </div>
    `
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sys-my-component': SysMyComponent
  }
}
```

### Conventions

- **Prefix**: All custom elements use the `sys-` prefix
- **Attributes**: kebab-case (e.g., `label-position`)
- **Properties**: camelCase (e.g., `labelPosition`)
- **CSS custom properties**: `--sys-[component]-[property]`
- **Events**: `sys-[action]` — always `CustomEvent` with `bubbles: true, composed: true`
- **Parts**: expose `part="base"` on the root element; name sub-parts descriptively
- **ARIA**: every interactive component must implement the relevant ARIA pattern from the ARIA Authoring Practices Guide

### Styling

Component styles live in a `.styles.ts` file and use CSS token references:

```typescript
import { css } from 'lit'

export const styles = css`
  :host {
    display: inline-flex;
  }

  .button {
    background: var(--sys-color-primary-default);
    color: var(--sys-color-on-primary-default);
    border-radius: var(--sys-radius-md);
    padding: var(--sys-spacing-2) var(--sys-spacing-4);
  }
`
```

### Accessibility checklist

- [ ] Correct ARIA role(s)
- [ ] All interactive elements are keyboard-focusable
- [ ] Focus is managed correctly (dialogs, menus, etc.)
- [ ] `aria-label` or visible label on every interactive element
- [ ] Works with a screen reader (VoiceOver / NVDA)
- [ ] Contrast ratio meets WCAG AA (4.5:1 text, 3:1 UI)
- [ ] Respects `prefers-reduced-motion`

---

## Testing

Systema uses two test runners:

- **Web Test Runner** + Playwright — for components (real browser, real DOM)
- **Vitest** — for pure logic (token transforms, color math, utilities)

### Writing component tests

```typescript
import { fixture, expect } from '@open-wc/testing'
import { html } from 'lit'
import '../button.js'

describe('SysButton', () => {
  it('renders with default variant', async () => {
    const el = await fixture(html`<sys-button>Click me</sys-button>`)
    expect(el.variant).to.equal('default')
  })

  it('is accessible', async () => {
    const el = await fixture(html`<sys-button>Click me</sys-button>`)
    await expect(el).to.be.accessible()
  })
})
```

Write tests before implementation (TDD where practical). Every component must have:
- A basic render test
- An accessibility test (`axe-core` via `@open-wc/testing`)
- Tests for all interactive behaviors and state transitions
- Tests for all public properties and attributes

---

## Commit Conventions

Systema uses [Conventional Commits](https://www.conventionalcommits.org/). Every commit message must follow this format:

```
<type>(<scope>): <description>
```

### Types

| Type | When to use |
|---|---|
| `feat` | New feature or component |
| `fix` | Bug fix |
| `test` | Adding or updating tests |
| `docs` | Documentation changes only |
| `chore` | Build, tooling, dependency updates |
| `refactor` | Code restructuring without behavior change |
| `style` | Formatting, whitespace (not CSS) |
| `perf` | Performance improvement |

### Scopes

Use the package name without the `@systema/` prefix: `components`, `tokens`, `react`, `cli`, `core`, `docs`.

### Examples

```
feat(components): add sys-combobox component
fix(components): resolve focus trap leak in sys-dialog
test(tokens): add coverage for DTCG reference resolution
docs(contributing): add component authoring guide
chore(tokens): upgrade style-dictionary to 5.1
```

Breaking changes: add `!` after the type/scope and include a `BREAKING CHANGE:` footer:

```
feat(components)!: rename variant="ghost" to variant="subtle"

BREAKING CHANGE: The "ghost" button variant has been renamed to "subtle".
```

---

## Pull Request Process

1. **Create a branch** from `main`:
   ```bash
   git checkout -b feat/my-feature
   ```

2. **Make your changes** following the conventions above.

3. **Write tests** and make sure they pass:
   ```bash
   pnpm test
   pnpm typecheck
   pnpm lint
   ```

4. **Commit** using conventional commit format.

5. **Push** your branch and open a PR against `main`.

6. **Fill out the PR template** — describe what changed and why.

7. **Wait for review** — a maintainer will review your PR. Address any feedback.

8. **Merge** — maintainers will squash-merge once the PR is approved and CI passes.

### PR checklist

- [ ] Tests written and passing
- [ ] Types correct (`pnpm typecheck` passes)
- [ ] Linting passes (`pnpm lint`)
- [ ] Documentation updated (if adding a new component or changing an API)
- [ ] CHANGELOG entry not needed (generated from commits by Changesets)

---

## Code Style

Formatting is handled by **Prettier** and linting by **ESLint** (TypeScript) and **Stylelint** (CSS). Both run on save if you use the recommended VS Code extensions.

To format manually:

```bash
pnpm format          # Prettier on all files
pnpm lint:fix        # ESLint auto-fix
```

Key style points:
- 2-space indentation
- Single quotes for strings in TypeScript
- Trailing commas in multi-line expressions
- `type` imports where possible (`import type { Foo } from '...'`)
- No `any` — use `unknown` and narrow

---

## Questions?

- Open a [GitHub Discussion](https://github.com/systema/systema/discussions) for questions
- Open a [GitHub Issue](https://github.com/systema/systema/issues) for bugs
- Check existing issues and discussions before opening a new one

Thank you for contributing!
