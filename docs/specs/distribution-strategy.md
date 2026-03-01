# Distribution & Packaging Strategy

This document defines how Systema is packaged, published, and consumed. Every decision here serves the core philosophy: make it trivial to adopt, impossible to misuse, and effortless to upgrade. Systema ships as ESM-only packages optimized for modern bundlers, CDN usage without a build step, and an optional "open code" CLI for teams that want full ownership.

---

## Table of Contents

1. [Package Architecture](#1-package-architecture)
2. [Package.json Configuration](#2-packagejson-configuration)
3. [ESM Distribution](#3-esm-distribution)
4. [CDN Strategy](#4-cdn-strategy)
5. [The "Open Code" Model (shadcn-inspired)](#5-the-open-code-model-shadcn-inspired)
6. [Framework Integration Packages](#6-framework-integration-packages)
7. [CSS-Only Distribution (@systema/css)](#7-css-only-distribution-systemacss)
8. [Token Distribution (@systema/tokens)](#8-token-distribution-systematokens)
9. [Install Patterns](#9-install-patterns)
10. [Dependency Strategy](#10-dependency-strategy)
11. [Registry & Publishing](#11-registry--publishing)
12. [Size Budgets](#12-size-budgets)

---

## 1. Package Architecture

### 1.1 Monorepo Package Map

Systema is a pnpm workspace monorepo managed with Turborepo. Each package has a single responsibility and clear boundaries.

| Package | Purpose | Runtime Deps | Published |
|---|---|---|---|
| `@systema/core` | Base classes, mixins, utilities, DSD ponyfill | `lit` | Yes |
| `@systema/tokens` | Design tokens (DTCG source + built CSS/JS/platform outputs) | None | Yes |
| `@systema/components` | All `sys-*` Web Components (one package, tree-shakeable) | `lit`, `@systema/core`, `@systema/tokens` | Yes |
| `@systema/icons` | SVG icon library as Lit components | `lit`, `@systema/core` | Yes |
| `@systema/icons-react` | React wrappers for icons | `@systema/icons`, `@lit/react` | Yes |
| `@systema/react` | React wrappers for all components via `@lit/react` | `@systema/components`, `@lit/react` | Yes |
| `@systema/css` | Standalone CSS: tokens, reset, utilities, themes (no JS) | None | Yes |
| `@systema/cli` | CLI tool: `init`, `add`, `theme`, `tokens build`, `migrate` | `@systema/tokens` | Yes |
| `systema` | Meta-package that re-exports everything | All `@systema/*` | Yes |

Internal tooling (not published):

| Package | Purpose |
|---|---|
| `@systema/color-engine` | OKLCH palette generation, contrast verification, gamut mapping |
| `@systema/build-tools` | Style Dictionary config, CEM plugins, codegen scripts |
| `@systema/docs` | Astro Starlight documentation site |
| `@systema/storybook` | Storybook configuration and stories |

### 1.2 Package Dependency Graph

```
systema (meta-package)
  +-- @systema/components
  |     +-- @systema/core
  |     |     +-- lit
  |     +-- @systema/tokens (CSS custom properties consumed at runtime)
  |     +-- lit
  +-- @systema/react
  |     +-- @systema/components (peer)
  |     +-- @lit/react
  |     +-- react (peer)
  +-- @systema/icons
  |     +-- @systema/core
  |     +-- lit
  +-- @systema/icons-react
  |     +-- @systema/icons (peer)
  |     +-- @lit/react
  |     +-- react (peer)
  +-- @systema/css (zero deps -- pure CSS files)
  +-- @systema/tokens (zero runtime deps -- JSON + built outputs)
  +-- @systema/cli
        +-- @systema/tokens
```

Visualized as a directed acyclic graph:

```
                    systema
                   /   |   \
                  /    |    \
    @systema/react  @systema/components  @systema/css
         |          /        |
    @lit/react   @systema/core  @systema/tokens
         |          |
       react       lit
```

### 1.3 Versioning Strategy

**Independent versioning.** Each package is versioned independently via Changesets. `@systema/components@2.3.0` does not require `@systema/tokens@2.3.0`. This allows:

- Token-only updates without bumping component versions.
- React wrapper updates without bumping core component versions.
- CSS-only releases for teams not using the JS components.

Inter-package dependencies use **caret ranges** to allow compatible updates:

```json
{
  "name": "@systema/components",
  "dependencies": {
    "@systema/core": "^1.2.0",
    "lit": "^3.0.0"
  }
}
```

The `systema` meta-package pins exact minor versions to guarantee a tested combination:

```json
{
  "name": "systema",
  "dependencies": {
    "@systema/components": "^2.3.0",
    "@systema/css": "^2.1.0",
    "@systema/tokens": "^2.0.0",
    "@systema/icons": "^1.5.0"
  }
}
```

Changesets `updateInternalDependencies: "patch"` ensures that when `@systema/core` gets a patch release, `@systema/components` (which depends on it) also gets a patch release with the updated dependency range. This prevents consumers from being stuck on stale internal dependencies.

---

## 2. Package.json Configuration

### 2.1 Complete `@systema/components` Package Configuration

```json
{
  "name": "@systema/components",
  "version": "2.0.0",
  "type": "module",
  "description": "Systema Web Components -- accessible, token-driven, Lit-based custom elements",
  "license": "MIT",
  "repository": {
    "type": "git",
    "url": "https://github.com/systema-org/systema.git",
    "directory": "packages/components"
  },
  "homepage": "https://systema.dev/components",
  "bugs": "https://github.com/systema-org/systema/issues",

  "main": "./dist/index.js",
  "module": "./dist/index.js",
  "types": "./dist/index.d.ts",

  "customElements": "custom-elements.json",
  "web-types": "web-types.json",

  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "default": "./dist/index.js"
    },
    "./button": {
      "types": "./dist/components/button/button.d.ts",
      "default": "./dist/components/button/button.js"
    },
    "./button/class": {
      "types": "./dist/components/button/button-class.d.ts",
      "default": "./dist/components/button/button-class.js"
    },
    "./input": {
      "types": "./dist/components/input/input.d.ts",
      "default": "./dist/components/input/input.js"
    },
    "./input/class": {
      "types": "./dist/components/input/input-class.d.ts",
      "default": "./dist/components/input/input-class.js"
    },
    "./textarea": {
      "types": "./dist/components/textarea/textarea.d.ts",
      "default": "./dist/components/textarea/textarea.js"
    },
    "./select": {
      "types": "./dist/components/select/select.d.ts",
      "default": "./dist/components/select/select.js"
    },
    "./checkbox": {
      "types": "./dist/components/checkbox/checkbox.d.ts",
      "default": "./dist/components/checkbox/checkbox.js"
    },
    "./radio-group": {
      "types": "./dist/components/radio-group/radio-group.d.ts",
      "default": "./dist/components/radio-group/radio-group.js"
    },
    "./switch": {
      "types": "./dist/components/switch/switch.d.ts",
      "default": "./dist/components/switch/switch.js"
    },
    "./slider": {
      "types": "./dist/components/slider/slider.d.ts",
      "default": "./dist/components/slider/slider.js"
    },
    "./field": {
      "types": "./dist/components/field/field.d.ts",
      "default": "./dist/components/field/field.js"
    },
    "./dialog": {
      "types": "./dist/components/dialog/dialog.d.ts",
      "default": "./dist/components/dialog/dialog.js"
    },
    "./tabs": {
      "types": "./dist/components/tabs/tabs.d.ts",
      "default": "./dist/components/tabs/tabs.js"
    },
    "./accordion": {
      "types": "./dist/components/accordion/accordion.d.ts",
      "default": "./dist/components/accordion/accordion.js"
    },
    "./menu": {
      "types": "./dist/components/menu/menu.d.ts",
      "default": "./dist/components/menu/menu.js"
    },
    "./popover": {
      "types": "./dist/components/popover/popover.d.ts",
      "default": "./dist/components/popover/popover.js"
    },
    "./tooltip": {
      "types": "./dist/components/tooltip/tooltip.d.ts",
      "default": "./dist/components/tooltip/tooltip.js"
    },
    "./toast": {
      "types": "./dist/components/toast/toast.d.ts",
      "default": "./dist/components/toast/toast.js"
    },
    "./badge": {
      "types": "./dist/components/badge/badge.d.ts",
      "default": "./dist/components/badge/badge.js"
    },
    "./avatar": {
      "types": "./dist/components/avatar/avatar.d.ts",
      "default": "./dist/components/avatar/avatar.js"
    },
    "./card": {
      "types": "./dist/components/card/card.d.ts",
      "default": "./dist/components/card/card.js"
    },
    "./separator": {
      "types": "./dist/components/separator/separator.d.ts",
      "default": "./dist/components/separator/separator.js"
    },
    "./icon": {
      "types": "./dist/components/icon/icon.d.ts",
      "default": "./dist/components/icon/icon.js"
    },
    "./visually-hidden": {
      "types": "./dist/components/visually-hidden/visually-hidden.d.ts",
      "default": "./dist/components/visually-hidden/visually-hidden.js"
    },
    "./skeleton": {
      "types": "./dist/components/skeleton/skeleton.d.ts",
      "default": "./dist/components/skeleton/skeleton.js"
    },
    "./lazy": {
      "types": "./dist/lazy.d.ts",
      "default": "./dist/lazy.js"
    },
    "./themes/default.css": "./dist/themes/default.css",
    "./themes/tokens.css": "./dist/themes/tokens.css",
    "./themes/reset.css": "./dist/themes/reset.css",
    "./custom-elements.json": "./custom-elements.json",
    "./vscode/*": "./vscode/*",
    "./package.json": "./package.json"
  },

  "sideEffects": [
    "./dist/components/*/!(*.class).js",
    "./dist/index.js",
    "./dist/lazy.js"
  ],

  "files": [
    "dist/",
    "custom-elements.json",
    "web-types.json",
    "vscode/",
    "CHANGELOG.md",
    "LICENSE"
  ],

  "engines": {
    "node": ">=20.0.0"
  },

  "dependencies": {
    "@systema/core": "^1.0.0",
    "lit": "^3.0.0"
  },

  "devDependencies": {
    "@custom-elements-manifest/analyzer": "^0.10.0",
    "typescript": "^5.6.0"
  },

  "publishConfig": {
    "access": "public",
    "provenance": true
  },

  "keywords": [
    "web-components",
    "custom-elements",
    "design-system",
    "lit",
    "accessible",
    "oklch",
    "design-tokens"
  ]
}
```

### 2.2 Exports Field Design Principles

The `exports` map follows these rules, derived from Node.js documentation and current best practices:

1. **Condition ordering matters.** `"types"` always comes first (for TypeScript resolution), `"default"` always comes last (as the generic fallback). Earlier entries take higher priority.

2. **No `"require"` condition.** Systema is ESM-only. There is no CommonJS build. Including a `"require"` condition would suggest CJS support that does not exist.

3. **No `"import"` condition needed.** Since `"type": "module"` marks the entire package as ESM, the `"default"` condition is sufficient. Adding `"import"` alongside `"default"` is redundant for ESM-only packages.

4. **Every subpath is explicit.** No wildcard exports (`"./*"`) because they prevent bundlers from statically analyzing the package's public API. Each component gets a named subpath.

5. **`/class` subpaths for unregistered exports.** `./button` auto-registers the custom element (side effect). `./button/class` exports only the class constructor without registration, enabling scoped custom element registries and custom tag names.

6. **CSS files are direct exports.** Theme CSS files are exported as bare paths without conditions, since CSS files do not need type resolution.

### 2.3 Side Effects Configuration

Web Components have an inherent side effect: `customElements.define()` mutates a global registry. Systema declares this precisely:

```json
{
  "sideEffects": [
    "./dist/components/*/!(*.class).js",
    "./dist/index.js",
    "./dist/lazy.js"
  ]
}
```

**What has side effects:**
- `./dist/components/button/button.js` -- calls `customElements.define('sys-button', SysButton)`.
- `./dist/index.js` -- imports and registers all components.
- `./dist/lazy.js` -- installs a MutationObserver for lazy component registration.

**What does NOT have side effects:**
- `./dist/components/button/button-class.js` -- exports `SysButton` class only, no registration.
- All utility files, mixins, and type declarations.

This distinction is critical. When a bundler sees `import { SysButton } from '@systema/components/button/class'`, it knows the import can be tree-shaken if `SysButton` is unused. But `import '@systema/components/button'` is preserved because it has a side effect (registration).

### 2.4 Main Entry Points

```json
{
  "main": "./dist/index.js",
  "module": "./dist/index.js",
  "types": "./dist/index.d.ts"
}
```

- `"main"` and `"module"` point to the same ESM file. Older bundlers that do not support `"exports"` fall back to `"main"`. Setting `"module"` to the same value prevents legacy bundlers from requesting a CJS entry.
- `"types"` provides TypeScript resolution for consumers not yet on `"exports"` support in `tsc`.
- The `"exports"` field is the canonical entry point resolution. All modern tools (Node 16+, TypeScript 5+, Vite, webpack 5, Rollup 3+, esbuild) use it.

### 2.5 `customElements` Field

```json
{
  "customElements": "custom-elements.json"
}
```

The `customElements` field in `package.json` is a community convention that points to the Custom Elements Manifest (CEM). Tools like VS Code, WebStorm, Storybook, and the Lit Analyzer use this field to discover component metadata. As Dave Rupert has noted, the CEM is "the killer feature of Web Components" -- it is the most important thing you can ship in your library besides the components themselves.

### 2.6 Peer Dependencies Strategy

**Lit is a direct dependency, not a peer dependency.** This matches the approach taken by Shoelace/Web Awesome and follows Lit's own publishing guidelines.

Rationale:

- Lit is small (~5.8 KB gzipped) and architecturally central. It is not something consumers choose independently.
- Making Lit a peer dependency forces consumers to explicitly install it, adds friction, and produces confusing peer dependency warnings when version ranges do not align.
- npm, pnpm, and yarn all deduplicate Lit correctly when multiple packages depend on it with compatible caret ranges (`^3.0.0`).

Exceptions where peer dependencies ARE used:

```json
// @systema/react
{
  "peerDependencies": {
    "react": "^18.0.0 || ^19.0.0",
    "@systema/components": "^2.0.0"
  }
}

// @systema/icons-react
{
  "peerDependencies": {
    "react": "^18.0.0 || ^19.0.0",
    "@systema/icons": "^1.0.0"
  }
}
```

React is a peer dependency because consumers already have React installed and version conflicts would be catastrophic. `@systema/components` is a peer dependency of `@systema/react` because the React wrappers are lightweight facades that should not pull in a second copy of the component code.

### 2.7 Engines Field

```json
{
  "engines": {
    "node": ">=20.0.0"
  }
}
```

Node 20 is the active LTS as of 2025. Requiring it ensures:
- Native ESM support without flags.
- `import.meta.resolve()` available.
- `fetch()` available globally (used by the CLI).
- Full `package.json` `exports` support.

---

## 3. ESM Distribution

### 3.1 Target Language Level

Systema ships **ES2022+** JavaScript. No downleveling to ES5, ES6, or ES2015.

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ES2022",
    "moduleResolution": "bundler"
  }
}
```

ES2022 includes everything Systema uses: private class fields (`#field`), `Array.at()`, top-level `await`, `Object.hasOwn()`, and class static blocks. All target browsers (Chrome 120+, Firefox 128+, Safari 17.4+) support ES2022 natively.

Following Lit's publishing guidelines: "Publishing JavaScript modules in standard ES2021 syntax is recommended, as this is supported on all evergreen browsers. Users of your package can always use a compiler to support older browsers, but they can't transform legacy JavaScript to modern syntax if you pre-compile your code before publishing."

Systema targets ES2022 (one year newer than Lit's recommendation) because our browser baseline is more aggressive and ES2022 features are used pervasively.

### 3.2 Module Format

- **ESM only.** No CommonJS compilation. `import`/`export` statements are preserved in the output.
- **File extensions in imports.** All internal imports use explicit `.js` extensions for compatibility with import maps and direct browser loading:

```typescript
// Correct:
import { SysBase } from '../core/base.js';

// Incorrect (would fail in browsers and import maps):
import { SysBase } from '../core/base';
```

This follows Lit's recommendation to "author with file extensions on imports" for optimal compatibility with import maps.

### 3.3 TypeScript Declarations

TypeScript declaration files (`.d.ts`) ship alongside every JavaScript file:

```
dist/
  components/
    button/
      button.js          # ES2022 JavaScript
      button.d.ts        # TypeScript declarations
      button.d.ts.map    # Declaration source maps
      button-class.js
      button-class.d.ts
      button-class.d.ts.map
```

Declaration maps (`.d.ts.map`) are included so that "Go to Definition" in editors navigates to the original TypeScript source rather than the generated `.d.ts` file. This requires shipping source files (see 3.5).

### 3.4 Source Maps

**Ship source maps.** The `.js.map` files are included in the published package.

Pros:
- Consumers can debug into Systema source in browser DevTools.
- Error stack traces point to meaningful locations.
- Bundle analyzers can attribute code to specific source files.

Cons:
- Adds ~30-40% to download size from npm (but not to browser bundles -- bundlers strip source maps by default).
- Exposes source code (Systema is MIT-licensed and open source, so this is a non-issue).

The `files` field ensures source maps are published:

```json
{
  "files": ["dist/", "src/"]
}
```

The `src/` directory is included for declaration map resolution. Consumers who do not want source files can use npm's `--ignore-scripts` or rely on their bundler to exclude them.

### 3.5 Minification Strategy

**Do not minify.** Published JavaScript is unminified.

This follows the Lit publishing guideline: "Bundling and other optimizations are application concerns. Bundling a reusable component before publishing to npm can also introduce multiple versions of Lit into a user's application since npm can't deduplicate the packages."

The same principle applies to minification:
- Application bundlers (Vite, esbuild, webpack) perform minification with full application context, achieving better compression than per-package minification.
- Unminified code is debuggable, readable in `node_modules`, and produces better source maps.
- CDN providers (esm.sh, jsdelivr) perform minification at the edge when serving to browsers.

Exception: CSS files in `@systema/css` ARE minified via Lightning CSS, because CSS files are often loaded directly via `<link>` tags without a build step.

---

## 4. CDN Strategy

### 4.1 Primary CDN: esm.sh

esm.sh is the primary CDN for zero-build usage. It automatically converts npm packages to browser-ready ESM, resolves dependencies, and serves them from a global edge network.

```html
<!-- Single component, zero config -->
<script type="module">
  import 'https://esm.sh/@systema/components@2.0.0/button?bundle';
</script>
<sys-button variant="primary">Click me</sys-button>
```

The `?bundle` parameter tells esm.sh to inline all dependencies (Lit, `@systema/core`) into a single file, eliminating waterfall requests. Without `?bundle`, esm.sh serves each dependency as a separate module, which is better for caching but worse for initial load.

### 4.2 Secondary CDNs

| CDN | URL Pattern | Best For |
|---|---|---|
| esm.sh | `https://esm.sh/@systema/components@2.0.0/button` | Zero-build development, import maps |
| jsdelivr | `https://cdn.jsdelivr.net/npm/@systema/components@2.0.0/dist/components/button/button.js` | Static file serving, CSS files, SRI hashes |
| unpkg | `https://unpkg.com/@systema/components@2.0.0/dist/components/button/button.js` | Quick prototyping, CodePen/JSFiddle |

jsdelivr and unpkg serve files directly from the npm package without transformation. This means consumers must handle dependency resolution themselves (via import maps) or use the pre-bundled CDN files.

### 4.3 Import Maps for Zero-Bundler Usage

Import maps allow bare module specifiers (`import 'lit'`) to work in browsers without a bundler. This is the recommended CDN pattern for anything beyond a single-component demo:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Systema -- No Build Step</title>

  <!-- Performance: preconnect to CDN -->
  <link rel="preconnect" href="https://esm.sh" crossorigin>

  <!-- Tokens CSS (loaded as regular stylesheet) -->
  <link rel="stylesheet" href="https://esm.sh/@systema/css@2.0.0/dist/tokens.css">
  <link rel="stylesheet" href="https://esm.sh/@systema/css@2.0.0/dist/reset.css">

  <!-- Import map: resolve bare specifiers to CDN URLs -->
  <script type="importmap">
  {
    "imports": {
      "lit": "https://esm.sh/lit@3.2.0?bundle",
      "lit/": "https://esm.sh/lit@3.2.0/",
      "@lit/reactive-element": "https://esm.sh/@lit/reactive-element@2.1.0?bundle",
      "@lit/reactive-element/": "https://esm.sh/@lit/reactive-element@2.1.0/",
      "lit-html": "https://esm.sh/lit-html@3.3.0?bundle",
      "lit-html/": "https://esm.sh/lit-html@3.3.0/",
      "lit-element/": "https://esm.sh/lit-element@4.2.0/",
      "@systema/core": "https://esm.sh/@systema/core@1.0.0?bundle",
      "@systema/core/": "https://esm.sh/@systema/core@1.0.0/",
      "@systema/components/": "https://esm.sh/@systema/components@2.0.0/"
    }
  }
  </script>

  <!-- Preload critical components -->
  <link rel="modulepreload" href="https://esm.sh/lit@3.2.0?bundle">
</head>
<body>
  <script type="module">
    import '@systema/components/button';
    import '@systema/components/input';
  </script>

  <sys-button variant="primary">Save</sys-button>
  <sys-input label="Email" type="email"></sys-input>
</body>
</html>
```

Import maps are supported in Chrome 89+, Firefox 108+, Safari 16.4+, and Edge 89+ -- well within Systema's browser baseline. No polyfill is needed.

### 4.4 CDN Usage Without Import Maps

For the simplest possible usage (demos, prototypes, embedded widgets), a single `<script>` tag with esm.sh's `?bundle` parameter works without an import map:

```html
<link rel="stylesheet" href="https://esm.sh/@systema/css@2.0.0/dist/tokens.css">

<script type="module">
  import 'https://esm.sh/@systema/components@2.0.0/button?bundle';
  import 'https://esm.sh/@systema/components@2.0.0/input?bundle';
</script>

<sys-button variant="primary">Click me</sys-button>
<sys-input label="Name"></sys-input>
```

This approach bundles all dependencies inline. It is simple but does not deduplicate Lit across multiple component imports. For more than 3-4 components, use import maps.

### 4.5 Version Pinning

**Always pin versions on CDN.** Never use `@latest` in production.

```html
<!-- Good: pinned version -->
<script type="module" src="https://esm.sh/@systema/components@2.3.1/button?bundle"></script>

<!-- Bad: floating version (may break without warning) -->
<script type="module" src="https://esm.sh/@systema/components/button?bundle"></script>
```

esm.sh supports semver ranges (`@^2.0.0`, `@~2.3.0`) but exact versions are recommended for reproducible builds.

### 4.6 Subresource Integrity (SRI)

For security-sensitive deployments, use SRI hashes with jsdelivr (which provides stable, content-addressed URLs):

```html
<link
  rel="stylesheet"
  href="https://cdn.jsdelivr.net/npm/@systema/css@2.0.0/dist/tokens.css"
  integrity="sha384-<hash>"
  crossorigin="anonymous"
>

<script
  type="module"
  src="https://cdn.jsdelivr.net/npm/@systema/components@2.0.0/dist/components/button/button.js"
  integrity="sha384-<hash>"
  crossorigin="anonymous"
></script>
```

SRI hashes are generated during the release process and published in the GitHub release notes. esm.sh does not support SRI because it transforms packages on the fly (content is not static). Use jsdelivr for SRI.

### 4.7 Performance Optimizations

```html
<head>
  <!-- 1. Preconnect to CDN origin (saves DNS + TLS handshake) -->
  <link rel="preconnect" href="https://esm.sh" crossorigin>
  <link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>

  <!-- 2. Modulepreload critical dependencies (starts fetch + parse early) -->
  <link rel="modulepreload" href="https://esm.sh/lit@3.2.0?bundle">

  <!-- 3. CSS loaded as stylesheet (non-blocking with media attribute) -->
  <link rel="stylesheet" href="https://esm.sh/@systema/css@2.0.0/dist/tokens.css">
</head>
```

`<link rel="modulepreload">` fetches and parses the module in parallel with HTML parsing. Unlike `<link rel="preload">`, it also parses the module's dependency graph. This is particularly effective for Lit, which is shared across all components.

### 4.8 Pre-Bundled CDN Distribution

Following the Shoelace/Web Awesome model, Systema publishes two distribution directories:

```
dist/          # Unbundled ESM -- for npm consumers with bundlers
cdn/           # Pre-bundled ESM -- for CDN consumers without bundlers
```

The `cdn/` directory contains each component as a self-contained bundle with all dependencies inlined (including Lit). This eliminates the need for import maps when loading from a CDN:

```html
<!-- cdn/ version: zero configuration, zero import maps -->
<script type="module" src="https://cdn.jsdelivr.net/npm/@systema/components@2.0.0/cdn/button.js"></script>
```

The `dist/` files do NOT come pre-bundled, allowing consumer bundlers to deduplicate dependencies efficiently. The `cdn/` files ARE pre-bundled with dependencies inlined for standalone usage.

This is the same approach used by Shoelace since v2.5.0, which introduced the split to address issues with CDN consumers loading multiple copies of Lit.

---

## 5. The "Open Code" Model (shadcn-inspired)

### 5.1 Concept

shadcn/ui pioneered a distribution model where a CLI copies component source code directly into your project instead of installing an npm package. The key insight: the top layer of component code should be open for modification. You own the code, you control the updates.

Systema offers BOTH models:

1. **npm package (default):** `npm install @systema/components` -- versioned, auto-updated, tree-shakeable.
2. **Open code (opt-in):** `npx @systema/cli add button` -- copies source into your project, full ownership.

### 5.2 When to Use Each Model

| Scenario | Recommended Model |
|---|---|
| Rapid prototyping, MVPs | npm package |
| Standard applications | npm package |
| Enterprise design system fork | Open code |
| Heavily customized components | Open code |
| Embedded widget (isolated from host) | npm package |
| Agency building for multiple clients | Open code per client |
| Open source project depending on Systema | npm package |

### 5.3 The `add` Command

```bash
# Add a single component
npx @systema/cli add button

# Add multiple components
npx @systema/cli add button input dialog

# Add all components
npx @systema/cli add --all

# Specify output directory
npx @systema/cli add button --dir src/components/systema

# Add without the default theme CSS
npx @systema/cli add button --no-styles
```

What the CLI copies:

```
src/components/systema/
  button/
    button.ts               # Component source (TypeScript)
    button.css               # Default theme styles
    button.test.ts           # Tests (optional, via --with-tests)
  _core/
    base.ts                  # SysBase class (shared dependency)
    mixins/
      form-associated.ts     # FormAssociated mixin (if needed)
  _tokens/
    tokens.css               # Design token CSS custom properties
```

The CLI:

1. Reads the component's dependency graph from the CEM.
2. Copies the component source and all internal dependencies (`@systema/core` base classes, mixins).
3. Rewrites import paths from `@systema/core/...` to relative paths (`../_core/...`).
4. Copies the token CSS file if not already present.
5. Does NOT copy Lit (it remains an npm dependency).
6. Generates a `systema.json` manifest tracking which components were added and from which version:

```json
{
  "$schema": "https://systema.dev/schemas/systema.json",
  "version": "2.3.0",
  "componentsDir": "src/components/systema",
  "components": ["button", "input", "dialog"],
  "typescript": true
}
```

### 5.4 How Dependencies Are Handled

```bash
npx @systema/cli add dialog
```

If `sys-dialog` internally uses `sys-button` (for close buttons), the CLI:

1. Detects the dependency from the CEM.
2. Prompts: "sys-dialog depends on sys-button. Add it too? (Y/n)"
3. Copies both components.
4. Rewrites cross-component imports to relative paths.

Lit remains as an npm dependency -- it is never copied:

```json
// The CLI adds this to your package.json if not already present
{
  "dependencies": {
    "lit": "^3.0.0"
  }
}
```

### 5.5 Updating Open Code Components

Open code components do not receive automatic updates. The CLI provides a `diff` command to show what changed between your local copy and the latest version:

```bash
# Show diff between your button and the latest published version
npx @systema/cli diff button

# Show diff against a specific version
npx @systema/cli diff button --version 2.5.0
```

This outputs a standard unified diff that the developer can apply selectively. It is explicitly NOT an automatic update -- the developer reviews and applies changes manually.

### 5.6 Pros and Cons

**Pros of the open code model:**
- Full ownership and customization.
- No version lock-in or upgrade pressure.
- Can modify component internals (shadow DOM structure, ARIA patterns, internal event handling).
- Components become part of your codebase, tested with your tests, linted with your linter.

**Cons of the open code model:**
- No automatic security patches or bug fixes.
- Code drift: your copy diverges from upstream over time.
- Maintenance burden shifts entirely to the consumer.
- Must manually track which version you forked from.
- Cannot use multiple versions of the same component.

### 5.7 Web Components vs. React: Open Code Differences

For Web Components (the primary model), open code copies TypeScript source that compiles to custom elements. The consumer can modify the shadow DOM template, change ARIA attributes, add new properties, or alter event behavior.

For React projects using `@systema/react`, the open code model is less useful because the React wrappers are thin facades over the Web Components. Copying a React wrapper gives you very little to customize. Instead:

- Copy the Web Component source (via `npx @systema/cli add button`).
- The React wrapper continues to work with your local copy because it imports from `@systema/components/button/class`, which you can alias to your local file.

```json
// tsconfig.json or vite.config.ts path alias
{
  "paths": {
    "@systema/components/*": ["./src/components/systema/*"]
  }
}
```

---

## 6. Framework Integration Packages

### 6.1 `@systema/react`: React Wrappers

React < 19 does not set properties on custom elements correctly (it sets attributes as strings). React 19 fixes property setting but TypeScript JSX types still do not understand custom element attributes. `@systema/react` provides ergonomic, type-safe wrappers generated via `@lit/react`.

**What a wrapper looks like:**

```typescript
// packages/react/src/button.ts
import { createComponent } from '@lit/react';
import { SysButton as SysButtonElement } from '@systema/components/button/class';
import React from 'react';

export const SysButton = createComponent({
  tagName: 'sys-button',
  elementClass: SysButtonElement,
  react: React,
  events: {
    onSysClick: 'sys-click' as EventName<CustomEvent<void>>,
    onSysFocus: 'sys-focus' as EventName<CustomEvent<void>>,
    onSysBlur: 'sys-blur' as EventName<CustomEvent<void>>,
  },
});
```

**How `@lit/react` `createComponent` works:**

1. Creates a React component that renders the custom element tag.
2. Sets properties (not attributes) on the underlying element via refs.
3. Maps React-style event handlers (`onSysClick`) to `addEventListener('sys-click', ...)`.
4. Forwards refs to the underlying custom element.
5. Generates proper TypeScript types from the element class.

**Event handling (CustomEvent to React):**

```tsx
import { SysSelect } from '@systema/react/select';

function MyForm() {
  const handleChange = (e: CustomEvent<{ value: string }>) => {
    console.log('Selected:', e.detail.value);
  };

  return (
    <SysSelect
      label="Country"
      onSysChange={handleChange}
    >
      <option value="no">Norway</option>
      <option value="se">Sweden</option>
    </SysSelect>
  );
}
```

The `onSysChange` prop is mapped to `addEventListener('sys-change', handler)`. The handler receives the native `CustomEvent` with its `detail` payload. No synthetic event wrapping.

**Ref forwarding:**

```tsx
import { SysInput } from '@systema/react/input';
import { useRef } from 'react';

function AutoFocusInput() {
  const inputRef = useRef<HTMLElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  return <SysInput ref={inputRef} label="Name" />;
}
```

The ref points to the actual `<sys-input>` custom element, not a wrapper div.

**React Server Components compatibility:**

`@systema/react` components are client components. They must be used within a `'use client'` boundary because they render custom elements that require browser APIs.

```tsx
// components/ui/button.tsx
'use client';
export { SysButton } from '@systema/react/button';
```

The CSS tokens can be imported in server components (layout files):

```tsx
// app/layout.tsx
import '@systema/css/tokens.css';
import '@systema/css/reset.css';
```

**Auto-generation from CEM:**

React wrappers are auto-generated from the Custom Elements Manifest. A build script parses `custom-elements.json`, extracts component classes with their properties, attributes, events, and slots, and generates `@lit/react` wrapper files. This is based on the approach used by `cem-plugin-react-wrapper` and `@wc-toolkit/react-wrappers`.

```json
// packages/react/package.json
{
  "name": "@systema/react",
  "type": "module",
  "exports": {
    "./button": {
      "types": "./dist/button.d.ts",
      "default": "./dist/button.js"
    },
    "./input": {
      "types": "./dist/input.d.ts",
      "default": "./dist/input.js"
    },
    "./dialog": {
      "types": "./dist/dialog.d.ts",
      "default": "./dist/dialog.js"
    }
  },
  "peerDependencies": {
    "react": "^18.0.0 || ^19.0.0",
    "@systema/components": "^2.0.0"
  },
  "dependencies": {
    "@lit/react": "^1.0.0"
  }
}
```

### 6.2 Vue: Native Support

Vue 3 has native custom element support. No wrapper package is needed. Systema provides type declarations for Vue template intellisense:

```typescript
// packages/components/dist/vue.d.ts (shipped with @systema/components)
declare module 'vue' {
  interface GlobalComponents {
    'sys-button': typeof import('./components/button/button.js').SysButton;
    'sys-input': typeof import('./components/input/input.js').SysInput;
    // ... all components
  }
}
```

Consumer setup:

```typescript
// vite.config.ts
import vue from '@vitejs/plugin-vue';

export default {
  plugins: [
    vue({
      template: {
        compilerOptions: {
          isCustomElement: (tag: string) => tag.startsWith('sys-'),
        },
      },
    }),
  ],
};
```

Usage requires no imports beyond the component registration side effect:

```vue
<script setup>
import '@systema/components/button';
</script>

<template>
  <sys-button variant="primary" @sys-click="handleClick">
    Save
  </sys-button>
</template>
```

Vue binds properties with `:prop` syntax and listens to custom events with `@event-name`. No wrapper needed.

### 6.3 Svelte: Native Support

Svelte treats custom elements as native HTML elements. No configuration or wrapper needed.

```svelte
<script>
  import '@systema/components/button';
  import '@systema/components/input';
</script>

<sys-button variant="primary" onsys-click={handleClick}>
  Save
</sys-button>
```

Systema ships Svelte type declarations for intellisense:

```typescript
// packages/components/dist/svelte.d.ts
declare namespace svelteHTML {
  interface IntrinsicElements {
    'sys-button': {
      variant?: 'primary' | 'secondary' | 'ghost' | 'destructive';
      disabled?: boolean;
      loading?: boolean;
      'onsys-click'?: (e: CustomEvent) => void;
    };
    // ... all components
  }
}
```

### 6.4 Angular: Native Support

Angular requires a schema declaration but no wrapper:

```typescript
@Component({
  selector: 'app-login',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <sys-input label="Email" type="email" (sys-change)="onEmailChange($event)"></sys-input>
    <sys-button variant="primary" (sys-click)="onSubmit()">Log In</sys-button>
  `,
})
export class LoginComponent {
  onEmailChange(event: CustomEvent<{ value: string }>) {
    this.email = event.detail.value;
  }
}
```

`CUSTOM_ELEMENTS_SCHEMA` tells Angular to allow unknown element tags. Systema ships Angular-compatible type declarations via the web-types.json file.

### 6.5 When to Use Wrappers vs. Native Custom Elements

| Framework | Wrapper Needed? | Why |
|---|---|---|
| React < 19 | Yes (`@systema/react`) | React < 19 does not set properties on custom elements |
| React 19+ | Optional but recommended | Properties work, but TypeScript types are still better with wrappers |
| Vue 3 | No | Native custom element support with property binding |
| Svelte 5 | No | Treats custom elements as native HTML |
| Angular 17+ | No | `CUSTOM_ELEMENTS_SCHEMA` handles it |
| Astro | No | First-class Lit support via `@astrojs/lit` |
| Vanilla JS/HTML | No | Custom elements are a web standard |

---

## 7. CSS-Only Distribution (`@systema/css`)

### 7.1 Purpose

`@systema/css` is for teams that want Systema's design tokens, CSS reset, and utility classes without any JavaScript components. It is pure CSS with zero dependencies.

Use cases:
- Server-rendered applications that do not use Web Components.
- Teams using a different component library but want Systema's token system.
- Static sites that need a CSS foundation.
- Tailwind v4 projects that want Systema's tokens as their `@theme`.

### 7.2 Package Contents

```
@systema/css/
  dist/
    tokens.css          # All CSS custom properties (primitive + semantic)
    reset.css           # Box-sizing, margin reset, base element styles
    utilities.css       # Utility classes (visually-hidden, sr-only, etc.)
    properties.css      # @property declarations for animatable tokens
    layers.css          # @layer order declaration
    index.css           # All of the above combined
    themes/
      light.css         # Light theme token values
      dark.css          # Dark theme token values
      auto.css          # Automatic light/dark via prefers-color-scheme
```

### 7.3 Import Patterns

**Via npm + bundler (Vite, webpack, etc.):**

```css
/* Import individual files */
@import '@systema/css/tokens.css';
@import '@systema/css/reset.css';
@import '@systema/css/utilities.css';

/* Or import everything */
@import '@systema/css';
```

**Via CDN `<link>` tag:**

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@systema/css@2.0.0/dist/tokens.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@systema/css@2.0.0/dist/reset.css">
```

**Via CDN `@import` (in your CSS):**

```css
@import 'https://cdn.jsdelivr.net/npm/@systema/css@2.0.0/dist/tokens.css';
```

### 7.4 Tailwind v4 Integration

Tailwind CSS v4 replaces the JavaScript configuration file with a CSS-first `@theme` directive. Systema tokens integrate directly:

```css
/* your-app.css */
@import "tailwindcss";
@import "@systema/css/tokens.css";

@theme {
  /* Map Systema tokens to Tailwind utilities */
  --color-primary: var(--sys-color-primary);
  --color-primary-hover: var(--sys-color-primary-hover);
  --color-secondary: var(--sys-color-secondary);
  --color-surface: var(--sys-color-surface);
  --color-on-surface: var(--sys-color-on-surface);

  --spacing-xs: var(--sys-spacing-xs);
  --spacing-sm: var(--sys-spacing-sm);
  --spacing-md: var(--sys-spacing-md);
  --spacing-lg: var(--sys-spacing-lg);
  --spacing-xl: var(--sys-spacing-xl);

  --radius-sm: var(--sys-radius-sm);
  --radius-md: var(--sys-radius-md);
  --radius-lg: var(--sys-radius-lg);
  --radius-full: var(--sys-radius-full);

  --font-sans: var(--sys-font-family-sans);
  --font-mono: var(--sys-font-family-mono);
}
```

This produces Tailwind utility classes like `bg-primary`, `p-md`, `rounded-lg` that resolve to Systema token values. The tokens are live CSS custom properties, so they respond to theme changes (dark mode, custom themes) at runtime.

Systema also ships a pre-built Tailwind theme file:

```css
/* @systema/css/dist/tailwind-theme.css -- ready to use */
@import "@systema/css/tokens.css";

@theme {
  /* Pre-mapped Systema tokens to Tailwind conventions */
  /* ... */
}
```

### 7.5 Package Configuration

```json
{
  "name": "@systema/css",
  "version": "2.0.0",
  "type": "module",
  "description": "Systema design tokens, CSS reset, and utilities -- no JavaScript required",
  "main": "./dist/index.css",
  "style": "./dist/index.css",
  "exports": {
    ".": "./dist/index.css",
    "./tokens.css": "./dist/tokens.css",
    "./reset.css": "./dist/reset.css",
    "./utilities.css": "./dist/utilities.css",
    "./properties.css": "./dist/properties.css",
    "./layers.css": "./dist/layers.css",
    "./themes/light.css": "./dist/themes/light.css",
    "./themes/dark.css": "./dist/themes/dark.css",
    "./themes/auto.css": "./dist/themes/auto.css",
    "./tailwind-theme.css": "./dist/tailwind-theme.css"
  },
  "files": ["dist/", "CHANGELOG.md", "LICENSE"],
  "publishConfig": {
    "access": "public",
    "provenance": true
  }
}
```

---

## 8. Token Distribution (`@systema/tokens`)

### 8.1 Source Format

Tokens are authored in W3C Design Tokens Community Group (DTCG) format, which reached its first stable version in October 2025. Source files use `.tokens.json` extension with the `application/design-tokens+json` media type:

```json
{
  "color": {
    "primary": {
      "$type": "color",
      "$value": {
        "colorSpace": "oklch",
        "components": [0.58, 0.22, 260],
        "alpha": 1
      },
      "$description": "Primary brand color"
    }
  }
}
```

### 8.2 Built Outputs

Style Dictionary 5 transforms the DTCG source into platform-specific outputs:

```
@systema/tokens/
  src/                              # DTCG source (published for forking)
    primitive/
      colors.tokens.json
      spacing.tokens.json
      typography.tokens.json
      radius.tokens.json
      motion.tokens.json
    semantic/
      colors.tokens.json
      spacing.tokens.json
      typography.tokens.json
    component/
      button.tokens.json
      dialog.tokens.json
      input.tokens.json
    themes/
      light.tokens.json
      dark.tokens.json
  dist/
    css/
      tokens.css                    # CSS custom properties
      properties.css                # @property declarations
    js/
      tokens.js                     # ES module with token constants
      tokens.d.ts                   # TypeScript declarations
    tailwind/
      theme.js                      # Tailwind v4 @theme values
    ios/
      SystemaTokens.swift           # Swift constants
    android/
      tokens.xml                    # Android XML resources
      SystemaTokens.kt              # Jetpack Compose object
    figma/
      tokens.json                   # Figma Variables format
```

### 8.3 Consumer Customization

**Override CSS custom properties (simplest):**

```css
:root {
  --sys-color-primary: oklch(0.65 0.28 150);
  --sys-radius-md: 12px;
}
```

Token overrides cascade naturally. No rebuild needed.

**Fork DTCG source and rebuild (full control):**

```bash
# Copy the DTCG source files into your project
cp -r node_modules/@systema/tokens/src/ ./tokens/

# Edit the source tokens
# Then rebuild
npx @systema/cli tokens build --input ./tokens/ --output ./dist/tokens/
```

This is the recommended approach for organizations that need to deeply customize the token system (different color palette, different spacing scale, different typography).

### 8.4 Token Versioning

Token value changes follow semantic versioning:

| Change | Semver Impact | Example |
|---|---|---|
| Subtle value refinement | Minor | `--sys-color-primary` from `oklch(0.58 0.22 260)` to `oklch(0.60 0.20 262)` |
| Significant visual change | Major | `--sys-color-primary` from blue to green |
| New token added | Minor | Adding `--sys-color-primary-container` |
| Token removed | Major | Removing `--sys-spacing-2xs` |
| Token renamed | Major | `--sys-radius-sm` to `--sys-radius-small` |

The `@systema/tokens` package includes a CI check that compares the current token set against the previous release and flags any changes that would constitute a breaking change.

### 8.5 Package Configuration

```json
{
  "name": "@systema/tokens",
  "version": "2.0.0",
  "type": "module",
  "description": "Systema design tokens in W3C DTCG format with CSS, JS, iOS, Android, and Figma outputs",
  "exports": {
    ".": {
      "types": "./dist/js/tokens.d.ts",
      "default": "./dist/js/tokens.js"
    },
    "./css": "./dist/css/tokens.css",
    "./css/properties": "./dist/css/properties.css",
    "./tailwind": "./dist/tailwind/theme.js",
    "./figma": "./dist/figma/tokens.json",
    "./dtcg/*": "./src/*",
    "./ios/*": "./dist/ios/*",
    "./android/*": "./dist/android/*"
  },
  "files": [
    "src/",
    "dist/",
    "CHANGELOG.md",
    "LICENSE"
  ],
  "publishConfig": {
    "access": "public",
    "provenance": true
  }
}
```

The `"./dtcg/*"` export exposes the raw DTCG source files so consumers can import them programmatically or fork them.

---

## 9. Install Patterns

Every way someone can start using Systema, from simplest to most advanced.

### 9.1 Quickest: CDN, Zero Build Step

No npm, no bundler, no Node.js. Copy and paste into any HTML file:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>My App</title>
  <link rel="stylesheet" href="https://esm.sh/@systema/css@2.0.0/dist/tokens.css">
  <link rel="stylesheet" href="https://esm.sh/@systema/css@2.0.0/dist/reset.css">
</head>
<body>
  <script type="module">
    import 'https://esm.sh/@systema/components@2.0.0/button?bundle';
  </script>

  <sys-button variant="primary">Click me</sys-button>
</body>
</html>
```

Time to first component: ~30 seconds.

### 9.2 Standard: npm + Bundler

The recommended path for production applications.

```bash
npm install @systema/components @systema/css
```

```css
/* app.css */
@import '@systema/css/tokens.css';
@import '@systema/css/reset.css';
```

```typescript
// Import individual components (tree-shakes unused components)
import '@systema/components/button';
import '@systema/components/input';
import '@systema/components/dialog';
```

```html
<sys-button variant="primary">Save</sys-button>
<sys-input label="Email" type="email"></sys-input>
```

### 9.3 React

```bash
npm install @systema/react @systema/css
```

```tsx
import '@systema/css/tokens.css';
import '@systema/css/reset.css';

import { SysButton } from '@systema/react/button';
import { SysInput } from '@systema/react/input';

function LoginForm() {
  const [email, setEmail] = useState('');

  return (
    <form>
      <SysInput
        label="Email"
        type="email"
        value={email}
        onSysChange={(e) => setEmail(e.detail.value)}
      />
      <SysButton variant="primary" type="submit">
        Log In
      </SysButton>
    </form>
  );
}
```

### 9.4 Vue

```bash
npm install @systema/components @systema/css
```

```vue
<script setup>
import '@systema/components/button';
import '@systema/components/input';
</script>

<template>
  <sys-button variant="primary" @sys-click="handleClick">Save</sys-button>
  <sys-input label="Email" type="email" @sys-change="handleChange" />
</template>
```

### 9.5 Svelte

```bash
npm install @systema/components @systema/css
```

```svelte
<script>
  import '@systema/components/button';
  import '@systema/components/input';
</script>

<sys-button variant="primary" onsys-click={handleClick}>Save</sys-button>
<sys-input label="Email" type="email" onsys-change={handleChange} />
```

### 9.6 Angular

```bash
npm install @systema/components @systema/css
```

```typescript
// angular.json: add CSS to styles array
"styles": [
  "node_modules/@systema/css/dist/tokens.css",
  "node_modules/@systema/css/dist/reset.css",
  "src/styles.css"
]
```

```typescript
@Component({
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <sys-button variant="primary" (sys-click)="onSave()">Save</sys-button>
  `,
})
export class SaveComponent {}
```

### 9.7 CLI: Own the Code

```bash
# Initialize Systema in your project
npx @systema/cli init

# Add specific components as source code
npx @systema/cli add button input dialog

# Files are copied to src/components/systema/
# You now own and maintain this code
```

### 9.8 CSS-Only: Tokens + Utilities, No JS

```bash
npm install @systema/css
```

```css
@import '@systema/css/tokens.css';
@import '@systema/css/reset.css';
@import '@systema/css/utilities.css';
```

Use Systema's design tokens without any Web Components:

```html
<button style="
  background: var(--sys-color-primary);
  color: var(--sys-color-on-primary);
  padding: var(--sys-spacing-sm) var(--sys-spacing-md);
  border-radius: var(--sys-radius-md);
  border: none;
  font: var(--sys-font-body-md);
">
  Save
</button>
```

### 9.9 Tokens-Only: Design Token Source Files

```bash
npm install @systema/tokens
```

```typescript
// Use tokens as JavaScript constants
import { colorPrimary, spacingMd, radiusMd } from '@systema/tokens';

// Use DTCG source files for custom builds
import tokens from '@systema/tokens/dtcg/semantic/colors.tokens.json';
```

### 9.10 Everything: Meta-Package

```bash
npm install systema
```

```typescript
// Re-exports everything
import '@systema/components/button';
import '@systema/css/tokens.css';
import { colorPrimary } from '@systema/tokens';
```

The meta-package is for evaluation, prototyping, and small projects. Production applications should import individual packages for precise dependency control.

### 9.11 Lazy Loading: CDN with Auto-Discovery

For CMSes, server-rendered pages, or scenarios where you do not know which components are on the page at build time:

```html
<script type="module" src="https://esm.sh/@systema/components@2.0.0/lazy?bundle"></script>

<!-- Components are loaded on-demand when they appear in the DOM -->
<sys-button variant="primary">Save</sys-button>
<sys-dialog>...</sys-dialog>
<!-- sys-input is NOT loaded because it is not in the DOM -->
```

The lazy loader installs a MutationObserver that watches for `sys-*` elements and dynamically imports their definitions. Only components that appear in the DOM are fetched.

---

## 10. Dependency Strategy

### 10.1 Zero Runtime Dependencies Beyond Lit

Every dependency is an attack vector, a versioning constraint, and a bundle cost. Systema has exactly one runtime dependency: Lit.

```
@systema/components
  +-- lit (5.8 KB gzip -- the ONLY runtime dependency)
  +-- @systema/core (internal, depends on lit)

@systema/css
  +-- (zero dependencies -- pure CSS)

@systema/tokens
  +-- (zero runtime dependencies -- JSON + built outputs)

@systema/react
  +-- @lit/react (~2 KB -- thin React interop layer)
  +-- react (peer dependency -- consumer provides this)
```

### 10.2 Lit as a Direct Dependency

Lit is listed in `dependencies`, not `peerDependencies`. This matches the approach taken by Shoelace/Web Awesome.

Shoelace v2.5.0 switched from a bundled approach (where Lit was inlined into the dist) to an unbundled approach with Lit as a direct dependency. The reason: bundling inlines Lit, and when multiple packages bundle their own copy, the application ends up with duplicate Lit instances that cannot be deduplicated by npm.

With Lit as a direct dependency using `"lit": "^3.0.0"`:

- npm/pnpm/yarn deduplicate Lit correctly when multiple `@systema/*` packages depend on it.
- Only one copy of Lit is loaded at runtime.
- The consumer does not need to know about or install Lit directly.

### 10.3 Internal Dependency Flow

```
@systema/components
  depends on @systema/core (^1.0.0)
  depends on lit (^3.0.0)
  references @systema/tokens CSS at runtime (via CSS custom properties, no JS import)

@systema/core
  depends on lit (^3.0.0)
  exports: SysBase class, mixins (FormAssociated, FocusTrap, etc.), utilities

@systema/icons
  depends on @systema/core (^1.0.0)
  depends on lit (^3.0.0)
```

Note that `@systema/components` does NOT have a JavaScript dependency on `@systema/tokens`. Components reference tokens via CSS custom properties (`var(--sys-color-primary)`), which are defined by the consumer loading `@systema/css/tokens.css`. This is a runtime CSS dependency, not a package dependency.

### 10.4 Lit Deduplication

The risk with multiple packages depending on Lit is loading multiple copies. Systema prevents this through:

1. **Consistent version ranges.** All internal packages use `"lit": "^3.0.0"`. pnpm/npm resolves this to a single version.
2. **No bundling in dist.** Published packages ship unbundled ESM with bare `import 'lit'` specifiers. The consumer's bundler resolves Lit once.
3. **CDN pre-bundles use a single Lit.** The `cdn/` distribution inlines Lit, but each component in `cdn/` shares the same Lit instance through esm.sh's deduplication or through the pre-bundling step.
4. **Import maps for browser usage.** The import map resolves `lit` to a single URL, guaranteeing one copy regardless of how many components import it.

### 10.5 Build-Time Dependencies

These are NOT shipped to consumers. They appear in `devDependencies` only:

| Tool | Purpose |
|---|---|
| Style Dictionary 5 | Token build pipeline (DTCG to CSS/JS/platform outputs) |
| Lightning CSS | CSS minification and bundling |
| TypeScript 5.6+ | Type checking and `.d.ts` generation |
| `@custom-elements-manifest/analyzer` | CEM generation |
| esbuild | CDN pre-bundling |
| Vitest | Unit testing |
| Web Test Runner | Component testing |
| Playwright | Visual regression testing |

---

## 11. Registry & Publishing

### 11.1 Primary Registry: npm

npm is the primary and required registry. All `@systema/*` packages are published under the `@systema` scope with public access.

```json
{
  "publishConfig": {
    "access": "public",
    "provenance": true
  }
}
```

### 11.2 npm Provenance

All releases are published with the `--provenance` flag, generating SLSA-compliant provenance attestations signed by Sigstore.

npm provenance establishes trust by:

1. Linking each published package version to the exact Git commit and build workflow that produced it.
2. Signing the attestation with a short-lived certificate issued by Sigstore's Fulcio CA.
3. Recording the attestation in Sigstore's Rekor transparency ledger.
4. Displaying a "provenance" badge on the npm package page.

Implementation in the GitHub Actions publish workflow:

```yaml
# .github/workflows/publish.yml
name: Publish
on:
  push:
    branches: [main]

permissions:
  contents: read
  id-token: write  # Required for npm provenance

jobs:
  publish:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          registry-url: https://registry.npmjs.org/

      - run: pnpm install --frozen-lockfile
      - run: pnpm build
      - run: pnpm test

      # Changesets handles versioning and publishing
      - uses: changesets/action@v1
        with:
          publish: pnpm changeset publish
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
          NPM_TOKEN: ${{ secrets.NPM_TOKEN }}
          NPM_CONFIG_PROVENANCE: true
```

The `NPM_CONFIG_PROVENANCE: true` environment variable enables provenance for all `npm publish` commands within the workflow. This requires the GitHub Actions workflow to have `id-token: write` permission for OIDC-based signing.

### 11.3 JSR (JavaScript Registry)

**Status: monitor but do not publish yet.**

JSR (jsr.io), created by the Deno team, is a next-generation JavaScript registry that accepts TypeScript source directly, automatically generates type declarations, and works with npm, yarn, and pnpm via a compatibility layer.

Pros of JSR:
- Publish TypeScript source directly (no build step for types).
- Automatic documentation generation from JSDoc/TSDoc.
- Built-in module graph analysis.
- Works with Node.js, Bun, and Deno.

Cons of JSR (as of early 2026):
- Ecosystem adoption is still early. The majority of JavaScript developers use npm exclusively.
- The `@systema` scope may not be available on JSR.
- Publishing to two registries doubles the release complexity.
- Web Components are primarily consumed in browser contexts where npm + bundler is the standard toolchain.

**Decision: revisit in Q3 2026.** If JSR reaches meaningful adoption (tracked by download counts of major packages like Lit publishing there), add it as a secondary registry. The build infrastructure supports it with minimal changes.

### 11.4 GitHub Packages

**Not used as a public registry.** GitHub Packages requires authentication for installs, which is unacceptable for a public open-source project.

GitHub Packages is used internally for:
- Canary releases during CI (pre-merge testing).
- Private fork distributions for enterprise users.

### 11.5 Automated Publishing with Changesets

The release pipeline uses Changesets with the official GitHub Action:

```json
// .changeset/config.json
{
  "$schema": "https://unpkg.com/@changesets/config@3.1.1/schema.json",
  "changelog": [
    "@changesets/changelog-github",
    { "repo": "systema-org/systema" }
  ],
  "commit": false,
  "fixed": [],
  "linked": [],
  "access": "public",
  "baseBranch": "main",
  "updateInternalDependencies": "patch",
  "ignore": [
    "@systema/docs",
    "@systema/storybook",
    "@systema/build-tools"
  ]
}
```

**Developer workflow:**

1. Make changes. Run `pnpm changeset`. Select affected packages, bump type, write summary.
2. A `.changeset/<random-name>.md` file is committed with the PR.
3. The Changesets bot comments on the PR with expected version bumps.
4. On merge to `main`, the Changesets GitHub Action creates a "Version Packages" PR that bumps versions and updates CHANGELOGs.
5. Merging the "Version Packages" PR triggers `pnpm changeset publish`, which publishes all changed packages to npm with provenance.
6. GitHub Releases are created automatically with changelogs.

### 11.6 Canary Releases

Every merge to `main` publishes a canary release for early testing:

```yaml
# .github/workflows/canary.yml
name: Canary Release
on:
  push:
    branches: [main]

jobs:
  canary:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          registry-url: https://registry.npmjs.org/

      - run: pnpm install --frozen-lockfile
      - run: pnpm build

      # Snapshot release: version becomes 0.0.0-canary-<hash>
      - run: pnpm changeset version --snapshot canary
      - run: pnpm changeset publish --tag canary --no-git-tag
        env:
          NPM_TOKEN: ${{ secrets.NPM_TOKEN }}
```

Canary releases:
- Use version format `0.0.0-canary-<timestamp>-<short-hash>`.
- Published under the `canary` npm dist-tag.
- Do NOT create Git tags or GitHub Releases.
- Allow consumers to test unreleased changes: `npm install @systema/components@canary`.

### 11.7 Release Channels

| Channel | npm Tag | Branch | Trigger | Purpose |
|---|---|---|---|---|
| **Stable** | `latest` | `main` | Merge "Version Packages" PR | Production releases |
| **Beta** | `beta` | `beta` | Merge to `beta` branch | Pre-release testing |
| **Canary** | `canary` | `main` | Every merge to `main` | Bleeding-edge, auto-published |

```bash
# Install stable (default)
npm install @systema/components

# Install beta (pre-release)
npm install @systema/components@beta

# Install canary (bleeding-edge)
npm install @systema/components@canary

# Install specific canary
npm install @systema/components@0.0.0-canary-20260215-a1b2c3d
```

### 11.8 Scoped Package Names

All packages use the `@systema/` scope:

- **Discoverability**: `@systema/components` is unambiguous.
- **Namespace safety**: No risk of name collisions on npm.
- **Organization**: Groups all packages under one npm org.
- **Trust**: Consumers see all packages come from the same publisher.

The unscoped `systema` package name is reserved for the meta-package only.

---

## 12. Size Budgets

### 12.1 Per-Component JS Size Targets

Each component's JavaScript size is budgeted both standalone (component code only, excluding shared Lit core) and total (component + its share of Lit core on first load).

| Component | JS Budget (standalone, gzip) | JS Budget (+ Lit core, gzip) | Rationale |
|---|---|---|---|
| `sys-button` | < 2 KB | < 8 KB | Minimal logic, native `<button>` inside |
| `sys-input` | < 3 KB | < 9 KB | Form association, validation |
| `sys-textarea` | < 2.5 KB | < 8.5 KB | Thin wrapper, auto-resize logic |
| `sys-checkbox` | < 2 KB | < 8 KB | Simple toggle, `ElementInternals` |
| `sys-switch` | < 2 KB | < 8 KB | Similar to checkbox |
| `sys-radio-group` | < 3 KB | < 9 KB | Roving tabindex, group management |
| `sys-select` | < 5 KB | < 11 KB | Complex: listbox, keyboard nav, filtering |
| `sys-slider` | < 3 KB | < 9 KB | Range input, dual thumb support |
| `sys-dialog` | < 3 KB | < 9 KB | Thin wrapper over native `<dialog>` |
| `sys-tabs` | < 4 KB | < 10 KB | Tab management, ARIA, roving tabindex |
| `sys-accordion` | < 3 KB | < 9 KB | Collapsible sections, ARIA |
| `sys-tooltip` | < 2 KB | < 8 KB | Popover API, minimal JS |
| `sys-popover` | < 2.5 KB | < 8.5 KB | Anchor positioning, dismiss behavior |
| `sys-menu` | < 4 KB | < 10 KB | Keyboard nav, submenus |
| `sys-toast` | < 2.5 KB | < 8.5 KB | Auto-dismiss, stacking, live region |
| `sys-badge` | < 1 KB | < 7 KB | Minimal: just a styled container |
| `sys-avatar` | < 1.5 KB | < 7.5 KB | Image, initials, fallback |
| `sys-card` | < 1 KB | < 7 KB | Structural container |
| `sys-separator` | < 0.5 KB | < 6.5 KB | `<hr>` with ARIA |
| `sys-icon` | < 1.5 KB | < 7.5 KB | SVG rendering, lazy loading |
| `sys-skeleton` | < 1 KB | < 7 KB | Loading placeholder |
| `sys-visually-hidden` | < 0.5 KB | < 6.5 KB | SR-only utility element |

Note: Lit core (~5.8 KB gzipped) is loaded once and shared across all components. After the first component, each additional component adds only its standalone size.

### 12.2 Total Bundle Size Targets

| Metric | Budget (gzip) | Notes |
|---|---|---|
| Lit core (shared runtime) | ~5.8 KB | Loaded once, amortized across all components |
| Full JS bundle (all components + Lit) | < 45 KB | Everything imported at once |
| `@systema/core` (base + mixins) | < 4 KB | Shared across all components |
| Total CSS (all themes, all tokens) | < 15 KB | `@systema/css` complete |
| Design tokens CSS (`tokens.css`) | < 4 KB | All CSS custom properties |
| Reset CSS (`reset.css`) | < 2 KB | Box-sizing, margin reset, base styles |
| Utilities CSS (`utilities.css`) | < 1 KB | visually-hidden, sr-only, etc. |
| Properties CSS (`properties.css`) | < 3 KB | `@property` declarations |

### 12.3 Comparison with Other Design Systems

| Library | Single Button (gzip) | Full Bundle (gzip) | Framework | Notes |
|---|---|---|---|---|
| **Systema** (target) | ~2 KB (+ 5.8 KB Lit) | < 45 KB | Lit 3 | Targets smallest possible components |
| **Material Web** | 8.1 KB | 70.9 KB | Lit 3 | Includes extensive Material Design CSS |
| **Shoelace/Web Awesome** | ~4-6 KB (+ Lit) | ~80 KB | Lit 3 | Includes localization, Floating UI |
| **Spectrum Web Components** | ~5-8 KB | 100+ KB | Lit 2 | Adobe's full design system, very comprehensive |

Systema achieves smaller sizes through:
- Native platform APIs (Popover API, `<dialog>`, CSS anchor positioning) instead of JavaScript equivalents.
- No runtime CSS-in-JS: styles are static CSS via Lit's `static styles`.
- No bundled positioning library (Floating UI): uses CSS anchor positioning with polyfill fallback.
- No bundled internationalization: consumers handle i18n at the application level.
- Shadow DOM CSS encapsulation eliminates the need for CSS module hashing or scoping runtime.

### 12.4 Size Monitoring in CI

**`size-limit` configuration:**

```json
{
  "size-limit": [
    {
      "name": "Lit core (shared)",
      "path": "dist/lit-core.js",
      "limit": "6 KB",
      "gzip": true
    },
    {
      "name": "sys-button (standalone)",
      "path": "packages/components/dist/components/button/button.js",
      "import": "{ SysButton }",
      "limit": "2 KB",
      "gzip": true
    },
    {
      "name": "sys-select (standalone)",
      "path": "packages/components/dist/components/select/select.js",
      "import": "{ SysSelect }",
      "limit": "5 KB",
      "gzip": true
    },
    {
      "name": "Full bundle (all components)",
      "path": "packages/components/dist/index.js",
      "limit": "45 KB",
      "gzip": true
    },
    {
      "name": "Design tokens CSS",
      "path": "packages/css/dist/tokens.css",
      "limit": "4 KB",
      "gzip": true
    },
    {
      "name": "Full CSS bundle",
      "path": "packages/css/dist/index.css",
      "limit": "15 KB",
      "gzip": true
    }
  ]
}
```

**CI integration:**

- `size-limit` runs on every PR and outputs a table showing current size vs. budget.
- The build fails if any budget is exceeded.
- PR comments include the size diff from the base branch (showing what changed and by how much).
- Bundlephobia badges in the README show download size for each published package.
- BundleMon tracks size trends over time and alerts on regressions.

### 12.5 Tree-Shaking Verification

Tree-shaking is verified in CI with a dedicated test:

```typescript
// tests/tree-shaking/verify.test.ts
import { build } from 'esbuild';
import { readFileSync } from 'node:fs';

test('importing sys-button does not pull in sys-dialog', async () => {
  const result = await build({
    stdin: {
      contents: `import '@systema/components/button';`,
      resolveDir: process.cwd(),
    },
    bundle: true,
    write: false,
    format: 'esm',
    metafile: true,
  });

  const inputs = Object.keys(result.metafile!.inputs);
  const hasDialog = inputs.some((f) => f.includes('dialog'));
  expect(hasDialog).toBe(false);
});

test('importing button/class has no side effects', async () => {
  const result = await build({
    stdin: {
      contents: `import { SysButton } from '@systema/components/button/class';`,
      resolveDir: process.cwd(),
    },
    bundle: true,
    write: false,
    format: 'esm',
    treeShaking: true,
  });

  // If tree-shaking works, the unused import produces empty output
  // (no side effects = nothing to keep)
  const output = result.outputFiles![0].text;
  expect(output).not.toContain('customElements.define');
});
```

This test suite:
1. Bundles a single component import with esbuild.
2. Inspects the metafile to verify no unrelated components were included.
3. Verifies that `/class` imports are fully tree-shakeable (no `customElements.define` call in output).
4. Runs on every PR to catch accidental cross-component dependencies.

### 12.6 Side Effects Verification

A separate CI job verifies that the `sideEffects` field in `package.json` accurately reflects reality:

```typescript
// tests/side-effects/verify.test.ts
import { build } from 'esbuild';

test('files marked as side-effect-free produce no output when unused', async () => {
  const sideEffectFreeFiles = [
    '@systema/components/button/class',
    '@systema/core/mixins/form-associated',
    '@systema/core/utils/dom',
  ];

  for (const file of sideEffectFreeFiles) {
    const result = await build({
      stdin: {
        contents: `import '${file}';`,
        resolveDir: process.cwd(),
      },
      bundle: true,
      write: false,
      format: 'esm',
      treeShaking: true,
    });

    const output = result.outputFiles![0].text.trim();
    // Side-effect-free imports with no used exports should produce minimal output
    expect(output.length).toBeLessThan(100);
  }
});
```

---

## References

### Lit Publishing Guidelines
- [Publishing -- Lit](https://lit.dev/docs/tools/publishing/) -- official guidance on shipping Lit components as npm packages.

### Shoelace / Web Awesome
- [Web Awesome GitHub](https://github.com/shoelace-style/webawesome) -- monorepo structure, CDN/dist split.
- [Shoelace Installation](https://shoelace.style/getting-started/installation) -- CDN vs. npm patterns.
- [Distribute bare module specifiers (#559)](https://github.com/shoelace-style/shoelace/issues/559) -- the migration from bundled to unbundled Lit.

### shadcn/ui Open Code Model
- [shadcn/ui Documentation](https://ui.shadcn.com/docs) -- CLI-based component distribution.
- [shadcn/ui GitHub](https://github.com/shadcn-ui/ui) -- code distribution platform architecture.

### Custom Elements Manifest
- [CEM Specification](https://custom-elements-manifest.open-wc.org/) -- JSON format for web component metadata.
- [The killer feature of Web Components (Dave Rupert)](https://daverupert.com/2025/10/custom-elements-manifest-killer-feature) -- why CEM matters.
- [cem-plugin-react-wrapper](https://github.com/break-stuff/cem-plugin-react-wrapper) -- auto-generating React wrappers from CEM.

### Package.json Exports
- [Node.js Packages Documentation](https://nodejs.org/api/packages.html) -- official `exports` field specification.
- [Guide to package.json exports (Hiroki Osame)](https://hirok.io/posts/package-json-exports) -- comprehensive guide to conditional exports.

### npm Provenance & Supply Chain Security
- [Introducing npm package provenance (GitHub Blog)](https://github.blog/security/supply-chain-security/introducing-npm-package-provenance/) -- SLSA + Sigstore for npm.
- [npm Security 2025: Provenance and Sigstore](https://dev.to/dataformathub/npm-security-2025-why-provenance-and-sigstore-change-everything-2m7j) -- current state of npm supply chain security.

### CDN & Import Maps
- [esm.sh](https://esm.sh/) -- ESM CDN for npm packages.
- [JavaScript Modules in 2025: ESM, Import Maps](https://siddsr0015.medium.com/javascript-modules-in-2025-esm-import-maps-best-practices-7b6996fa8ea3) -- import map patterns and browser support.
- [Buildless workflow through import maps](https://dev.to/matsuuu/buildless-workflow-through-import-maps-featuring-lit-shoelace-and-more-4ill) -- practical import maps with Lit and Shoelace.

### Tailwind CSS v4
- [Tailwind CSS v4.0](https://tailwindcss.com/blog/tailwindcss-v4) -- CSS-first configuration, `@theme` directive.
- [Theme variables -- Tailwind CSS](https://tailwindcss.com/docs/theme) -- defining design tokens as theme variables.

### W3C Design Tokens
- [DTCG Specification Stable Release](https://www.w3.org/community/design-tokens/2025/10/28/design-tokens-specification-reaches-first-stable-version/) -- first stable version of the W3C DTCG spec.
- [Design Tokens Color Module](https://www.designtokens.org/tr/drafts/color/) -- OKLCH color support in DTCG.

### JSR
- [Why JSR? (jsr.io)](https://jsr.io/docs/why) -- motivation for the JavaScript Registry.
- [Beyond NPM: What you need to know about JSR (InfoWorld)](https://www.infoworld.com/article/4124615/beyond-npm-what-you-need-to-know-about-jsr.html) -- adoption and viability analysis.

### Material Web Bundle Sizes
- [Material Web -- Bundle Sizes](https://material-web.dev/about/size/) -- per-component size data for comparison.

### Tree-Shaking & Side Effects
- [Tree Shaking -- webpack](https://webpack.js.org/guides/tree-shaking/) -- `sideEffects` field documentation.
- [Everything you never wanted to know about side effects](https://sgom.es/posts/2020-06-15-everything-you-never-wanted-to-know-about-side-effects/) -- deep dive on side effects in JavaScript modules.

### Changesets
- [Changesets GitHub](https://github.com/changesets/changesets) -- versioning and changelog management for monorepos.
- [Changesets GitHub Action](https://github.com/changesets/action) -- automated publishing workflow.
- [changesets-snapshot-action](https://github.com/the-guild-org/changesets-snapshot-action) -- canary release strategy.

### Size Monitoring
- [Bundlephobia](https://bundlephobia.com/) -- npm package size analysis.
- [size-limit](https://github.com/ai/size-limit) -- CI-integrated bundle size budgets.
