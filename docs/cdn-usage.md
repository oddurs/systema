# Using Systema from a CDN

Systema packages are published to npm and can be loaded directly from CDN in browsers without any build step.

The [`@systema/cdn`](../packages/cdn/) package is a single ESM entry point that registers all components and icons. You can load it directly from any npm-compatible CDN.

Example HTML files for each CDN provider live in [`packages/cdn/examples/`](../packages/cdn/examples/).

## Quick Start

The fastest way to try Systema is with a single HTML file:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Systema CDN Quick Start</title>

  <!-- Systema CSS (tokens, reset, utilities, themes) -->
  <link rel="stylesheet" href="https://esm.sh/@systema/css@latest/src/index.css" />
</head>
<body>
  <!-- Use Systema components as custom elements -->
  <sys-button variant="primary">Hello from CDN</sys-button>
  <sys-button variant="secondary">Secondary</sys-button>

  <script type="importmap">
    {
      "imports": {
        "lit": "https://esm.sh/lit@3",
        "lit/": "https://esm.sh/lit@3/",
        "@lit/reactive-element": "https://esm.sh/@lit/reactive-element@2",
        "@systema/core": "https://esm.sh/@systema/core@latest",
        "@systema/tokens": "https://esm.sh/@systema/tokens@latest",
        "@systema/components": "https://esm.sh/@systema/components@latest",
        "@systema/icons": "https://esm.sh/@systema/icons@latest",
        "@systema/cdn": "https://esm.sh/@systema/cdn@latest"
      }
    }
  </script>

  <script type="module">import '@systema/cdn'</script>
</body>
</html>
```

## ESM via esm.sh

[esm.sh](https://esm.sh) serves npm packages as native ES modules. It handles transitive dependencies automatically.

### Basic import

```html
<script type="module">
  import '@systema/components';
</script>
```

### With an import map (recommended)

Import maps let you control which versions of shared dependencies (like `lit`) are loaded, avoiding duplicate bundles.

```html
<script type="importmap">
  {
    "imports": {
      "lit": "https://esm.sh/lit@3",
      "lit/": "https://esm.sh/lit@3/",
      "@lit/reactive-element": "https://esm.sh/@lit/reactive-element@2",
      "@systema/core": "https://esm.sh/@systema/core@0.0.1",
      "@systema/tokens": "https://esm.sh/@systema/tokens@0.0.1",
      "@systema/components": "https://esm.sh/@systema/components@0.0.1",
      "@systema/icons": "https://esm.sh/@systema/icons@0.0.1"
    }
  }
</script>

<script type="module">
  import '@systema/components';
  import '@systema/icons';
</script>
```

### Pinning to a specific version (recommended for production)

```html
<script type="importmap">
  {
    "imports": {
      "lit": "https://esm.sh/lit@3.2.0",
      "@systema/components": "https://esm.sh/@systema/components@1.0.0"
    }
  }
</script>
```

### Loading individual components

```html
<script type="module">
  // Load only what you need
  import 'https://esm.sh/@systema/components@latest/src/button/sys-button.js';
  import 'https://esm.sh/@systema/components@latest/src/input/sys-input.js';
</script>
```

## ESM via jsDelivr

[jsDelivr](https://www.jsdelivr.com) is a global CDN with excellent caching and uptime guarantees.

### With an import map

```html
<script type="importmap">
  {
    "imports": {
      "lit": "https://cdn.jsdelivr.net/npm/lit@3/+esm",
      "lit/": "https://cdn.jsdelivr.net/npm/lit@3/",
      "@lit/reactive-element": "https://cdn.jsdelivr.net/npm/@lit/reactive-element@2/+esm",
      "@systema/core": "https://cdn.jsdelivr.net/npm/@systema/core@latest/+esm",
      "@systema/tokens": "https://cdn.jsdelivr.net/npm/@systema/tokens@latest/+esm",
      "@systema/components": "https://cdn.jsdelivr.net/npm/@systema/components@latest/+esm"
    }
  }
</script>

<script type="module">
  import '@systema/components';
</script>
```

### CSS via jsDelivr

```html
<!-- Full Systema CSS -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@systema/css@latest/src/index.css" />

<!-- Individual CSS files -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@systema/css@latest/src/reset.css" />
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@systema/css@latest/src/tokens.css" />
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@systema/css@latest/src/theme-light.css" />
```

## Generating a Single Bundle File (systema.min.js)

For deployments where you want to self-host a pre-bundled file, use [esbuild](https://esbuild.github.io) to bundle `@systema/cdn` and its dependencies into a single file.

### Setup

```bash
# Install esbuild
pnpm add -D esbuild
```

### Build and bundle

```bash
# 1. Build all packages
pnpm build

# 2. Generate dist/cdn/systema.min.js
pnpm bundle:cdn

# 3. Or generate with lit excluded (smaller, load lit from CDN separately)
pnpm bundle:cdn:external-lit
```

The bundle script lives at [`scripts/bundle-cdn.mjs`](../scripts/bundle-cdn.mjs). It outputs:

| File | Description |
|------|-------------|
| `dist/cdn/systema.min.js` | All components + icons, minified |
| `dist/cdn/systema.min.js.map` | Source map |
| `dist/cdn/systema-icons.min.js` | Icons only, minified |

### Using the self-hosted bundle

See [`packages/cdn/examples/self-hosted.html`](../packages/cdn/examples/self-hosted.html) for a complete example.

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <link rel="stylesheet" href="/assets/systema.css" />
</head>
<body>
  <sys-button variant="primary">Click me</sys-button>
  <!-- No import map needed — lit is bundled in -->
  <script type="module" src="/assets/systema.min.js"></script>
</body>
</html>
```

## Package Reference

| Package | Description | CDN URL (esm.sh) |
|---------|-------------|------------------|
| `@systema/cdn` | All components + icons (single import) | `https://esm.sh/@systema/cdn` |
| `@systema/components` | Web components only | `https://esm.sh/@systema/components` |
| `@systema/css` | Standalone CSS | `https://esm.sh/@systema/css` |
| `@systema/icons` | SVG icon components | `https://esm.sh/@systema/icons` |
| `@systema/core` | Base classes (transitive dep) | `https://esm.sh/@systema/core` |
| `@systema/tokens` | Design tokens (transitive dep) | `https://esm.sh/@systema/tokens` |

For jsDelivr, replace `https://esm.sh/` with `https://cdn.jsdelivr.net/npm/` and append `/+esm`.
For unpkg, replace `https://esm.sh/` with `https://unpkg.com/` and use the package's dist path directly.

## Browser Support

Systema uses Web Components (Custom Elements v1, Shadow DOM v1) and CSS Custom Properties, which are supported in all modern browsers:

- Chrome/Edge 67+
- Firefox 63+
- Safari 12.1+

Import maps require Chrome/Edge 89+, Firefox 108+, Safari 16.4+. For older browsers, use the pre-bundled file approach with a module shim like [es-module-shims](https://github.com/guybedford/es-module-shims).

```html
<!-- Polyfill import maps for older browsers -->
<script async src="https://ga.jspm.io/npm:es-module-shims@1.10.1/dist/es-module-shims.js"></script>

<script type="importmap">
  { "imports": { "@systema/components": "https://esm.sh/@systema/components@latest" } }
</script>
```

## TypeScript / Lit in Your Own Project

When authoring your own Lit components alongside Systema, align your `lit` version with the one Systema uses (currently `^3.2.0`) to avoid loading multiple copies.

```ts
// Your component
import { LitElement, html } from 'lit';
import { customElement } from 'lit/decorators.js';
import '@systema/components'; // register sys-* elements

@customElement('my-card')
class MyCard extends LitElement {
  render() {
    return html`<sys-button>Inside my card</sys-button>`;
  }
}
```
