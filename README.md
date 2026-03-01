# Systema

> A bleeding-edge design system built on the modern web platform.

[![npm](https://img.shields.io/npm/v/@systema/components?label=%40systema%2Fcomponents)](https://www.npmjs.com/package/@systema/components)
[![CI](https://img.shields.io/github/actions/workflow/status/systema/systema/ci.yml?label=CI)](https://github.com/systema/systema/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

Systema is an open-source, company-agnostic design system built entirely on web standards — Web Components, W3C DTCG tokens, modern CSS, and the browser's native platform APIs.

---

## Features

- **OKLCH-native color system** — Perceptually uniform palettes with P3 gamut support and algorithmic contrast guarantees
- **40+ accessible Web Components** — Built with Lit 3, full ARIA / keyboard navigation, works in any framework or plain HTML
- **W3C DTCG design tokens** — Single source of truth that generates CSS, Figma variables, and platform-specific outputs
- **CSS cascade layers** — Zero-specificity component styles that never fight with your application CSS
- **Popover API & CSS Anchor Positioning** — No more z-index wars or JavaScript positioning libraries
- **Light DOM layout primitives** — Every Layout patterns as composable Web Components
- **React wrappers** — Full TypeScript types via `@lit/react`, zero boilerplate
- **Open code CLI** — shadcn-style `add` command: copy components into your project and own the code
- **TypeScript-first** — Complete type definitions for all components and tokens

---

## Quick Start

### npm / pnpm / yarn

```bash
# Install core package
npm install @systema/components @systema/tokens

# Or install everything at once
npm install systema
```

```html
<!-- Load tokens and components -->
<link rel="stylesheet" href="node_modules/@systema/tokens/dist/css/tokens.css" />
<script type="module" src="node_modules/@systema/components/dist/index.js"></script>
```

```html
<!-- Use components -->
<sys-button variant="primary">Get started</sys-button>
<sys-input label="Email" type="email"></sys-input>
<sys-dialog id="my-dialog">
  <p>Hello from Systema</p>
</sys-dialog>
```

### CDN (no build step)

```html
<!doctype html>
<html>
  <head>
    <script type="importmap">
      {
        "imports": {
          "lit": "https://esm.sh/lit@3",
          "@systema/tokens": "https://esm.sh/@systema/tokens",
          "@systema/core": "https://esm.sh/@systema/core",
          "@systema/components": "https://esm.sh/@systema/components"
        }
      }
    </script>
    <link rel="stylesheet" href="https://esm.sh/@systema/tokens/dist/css/tokens.css" />
  </head>
  <body>
    <sys-button variant="primary">Hello</sys-button>
    <script type="module">
      import '@systema/components'
    </script>
  </body>
</html>
```

### React

```bash
npm install @systema/react @systema/tokens react
```

```tsx
import '@systema/tokens/css'
import { SysButton, SysInput, SysDialog } from '@systema/react'

export function LoginForm() {
  return (
    <form>
      <SysInput label="Email" type="email" required />
      <SysInput label="Password" type="password" required />
      <SysButton variant="primary" type="submit">
        Sign in
      </SysButton>
    </form>
  )
}
```

### CLI (open code model)

```bash
# Initialize Systema in your project
npx @systema/cli init

# Add a component — copies source into your project
npx @systema/cli add button
npx @systema/cli add dialog popover toast

# Generate a custom theme from your brand color
npx @systema/cli theme --primary "#0066ff"
```

---

## Packages

| Package | Description | Version |
|---|---|---|
| [`@systema/components`](./packages/components) | All `sys-*` Web Components | [![npm](https://img.shields.io/npm/v/@systema/components)](https://www.npmjs.com/package/@systema/components) |
| [`@systema/tokens`](./packages/tokens) | DTCG source tokens + CSS/JS output | [![npm](https://img.shields.io/npm/v/@systema/tokens)](https://www.npmjs.com/package/@systema/tokens) |
| [`@systema/react`](./packages/react) | React wrappers via `@lit/react` | [![npm](https://img.shields.io/npm/v/@systema/react)](https://www.npmjs.com/package/@systema/react) |
| [`@systema/core`](./packages/core) | Base class, mixins, utilities | [![npm](https://img.shields.io/npm/v/@systema/core)](https://www.npmjs.com/package/@systema/core) |
| [`@systema/icons`](./packages/icons) | SVG icon library as Lit components | [![npm](https://img.shields.io/npm/v/@systema/icons)](https://www.npmjs.com/package/@systema/icons) |
| [`@systema/icons-react`](./packages/icons-react) | React icon components | [![npm](https://img.shields.io/npm/v/@systema/icons-react)](https://www.npmjs.com/package/@systema/icons-react) |
| [`@systema/css`](./packages/css) | Standalone CSS — tokens, reset, utilities | [![npm](https://img.shields.io/npm/v/@systema/css)](https://www.npmjs.com/package/@systema/css) |
| [`@systema/cli`](./packages/cli) | CLI tool: `init`, `add`, `theme` | [![npm](https://img.shields.io/npm/v/@systema/cli)](https://www.npmjs.com/package/@systema/cli) |
| [`systema`](./packages/systema) | Meta-package — re-exports everything | [![npm](https://img.shields.io/npm/v/systema)](https://www.npmjs.com/package/systema) |

---

## Components

### Form
`sys-button` · `sys-checkbox` · `sys-combobox` · `sys-field` · `sys-input` · `sys-radio-group` · `sys-radio` · `sys-select` · `sys-option` · `sys-slider` · `sys-switch` · `sys-textarea` · `sys-toggle-group` · `sys-toggle-item`

### Overlay
`sys-dialog` · `sys-menu` · `sys-menu-item` · `sys-menu-group` · `sys-menu-separator` · `sys-popover` · `sys-toast` · `sys-toast-provider` · `sys-tooltip`

### Navigation
`sys-accordion` · `sys-accordion-item` · `sys-breadcrumb` · `sys-breadcrumb-item` · `sys-pagination` · `sys-tabs` · `sys-tab` · `sys-tab-panel`

### Data Display
`sys-avatar` · `sys-avatar-group` · `sys-badge` · `sys-card` · `sys-tag` · `sys-tag-group`

### Layout
`sys-stack` · `sys-cluster` · `sys-grid` · `sys-container` · `sys-center` · `sys-sidebar` · `sys-switcher` · `sys-cover` · `sys-frame`

### Feedback
`sys-alert` · `sys-progress` · `sys-separator` · `sys-skeleton`

### Utility
`sys-visually-hidden`

---

## Design Tokens

Systema's tokens follow the [W3C Design Token Community Group](https://tr.designtokens.org/) (DTCG) format. The token hierarchy:

```
primitive → semantic → component
```

```json
{
  "primitive": {
    "color": {
      "$type": "color",
      "blue": {
        "500": { "$value": "oklch(0.58 0.16 250)" }
      }
    }
  },
  "semantic": {
    "color": {
      "$type": "color",
      "primary": {
        "default": { "$value": "{primitive.color.blue.500}" }
      }
    }
  }
}
```

Tokens compile to CSS custom properties via Style Dictionary 5:

```css
:root {
  --sys-color-primary-default: oklch(0.58 0.16 250);
  --sys-spacing-4: 1rem;
  --sys-radius-md: 0.5rem;
}
```

---

## Theming

Override any token at the `:root` level — or scope overrides to a subtree:

```css
:root {
  /* Swap the primary color */
  --sys-color-primary-default: oklch(0.55 0.22 145);

  /* Adjust radius for a sharper look */
  --sys-radius-md: 2px;
  --sys-radius-lg: 4px;
}

/* Dark mode via color-scheme */
@media (prefers-color-scheme: dark) {
  :root {
    --sys-color-surface-default: oklch(0.12 0.008 260);
    --sys-color-on-surface-default: oklch(0.95 0.005 260);
  }
}
```

---

## Browser Support

Systema targets modern browsers:

| Browser | Minimum Version |
|---|---|
| Chrome / Edge | 120+ |
| Firefox | 128+ |
| Safari | 17.4+ |

---

## Documentation

Full documentation lives at **[systema.dev](https://systema.dev)** (coming soon).

Docs source is in [`apps/docs/`](./apps/docs/) — built with Astro Starlight.

---

## Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](./CONTRIBUTING.md) to learn how to set up your development environment and submit a pull request.

---

## Code of Conduct

This project adheres to the [Contributor Covenant](./CODE_OF_CONDUCT.md). By participating, you agree to uphold this code.

---

## License

MIT — see [LICENSE](./LICENSE) for details.
