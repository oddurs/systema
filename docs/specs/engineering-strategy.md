# Engineering Strategy

This document is the engineering blueprint for Systema. It defines how the system is built, tested, packaged, released, and maintained. Every decision here serves the core philosophy: platform-native, tokens-first, accessible by construction, zero runtime CSS.

---

## Table of Contents

1. [Server-Side Rendering (SSR)](#1-server-side-rendering-ssr)
2. [Testing Strategy](#2-testing-strategy)
3. [Performance Budgets](#3-performance-budgets)
4. [Bundle Strategy](#4-bundle-strategy)
5. [Versioning & Release](#5-versioning--release)
6. [Browser Support](#6-browser-support)
7. [Custom Element Registry](#7-custom-element-registry)
8. [Developer Experience (DX)](#8-developer-experience-dx)
9. [Framework Integration](#9-framework-integration)
10. [CI/CD Pipeline](#10-cicd-pipeline)
11. [Monorepo Structure](#11-monorepo-structure)

---

## 1. Server-Side Rendering (SSR)

Web Components have historically been a client-side-only technology. Declarative Shadow DOM (DSD) changes that. Systema treats SSR as a first-class concern.

### 1.1 Declarative Shadow DOM Strategy

Every Systema component renders its shadow DOM declaratively using `<template shadowrootmode="open">`. The browser attaches the shadow root during HTML parsing, before any JavaScript executes.

```html
<!-- Server-rendered sys-button -->
<sys-button variant="primary">
  <template shadowrootmode="open">
    <style>
      :host { display: inline-flex; }
      button { /* token-based styles */ }
    </style>
    <button part="button">
      <span part="label"><slot></slot></span>
    </button>
  </template>
  Save
</sys-button>
```

Principles:

- The DSD template contains the full rendered output of the component's `render()` method.
- Styles are included inside the template so the component is visually complete before hydration.
- The `shadowrootmode="open"` attribute is used (not the deprecated `shadowroot`).
- The server output is identical to what the client would produce, ensuring zero layout shift.

### 1.2 @lit-labs/ssr Integration

Systema uses `@lit-labs/ssr` to render components on the server.

```typescript
// server/render-component.ts
import '@lit-labs/ssr-client/lit-element-hydrate-support.js';
import { render } from '@lit-labs/ssr';
import { collectResult } from '@lit-labs/ssr/lib/render-result.js';
import { html } from 'lit';

import '@systema/components/button';

export async function renderButton(variant: string, label: string): Promise<string> {
  const template = html`<sys-button variant="${variant}">${label}</sys-button>`;
  const ssrResult = render(template);
  return collectResult(ssrResult);
}
```

Server rendering pipeline:

1. Import component definitions on the server (Node.js).
2. Call `render()` with Lit `html` templates containing Systema components.
3. The renderer calls each component's `render()` method and serializes the shadow DOM into a `<template shadowrootmode="open">` element.
4. Styles are serialized inline within the template (constructable stylesheets become `<style>` tags).
5. The output is streamable HTML.

Requirements for component authors:

- All rendering logic must be synchronous within `render()`. No async rendering in the initial paint.
- No DOM APIs (`document.querySelector`, `window.*`) may be called during `render()`. Use Lit's reactive lifecycle.
- Side effects (event listeners, observers) must be deferred to `connectedCallback()` or `firstUpdated()`.
- Components must produce deterministic output: same properties yield same HTML.

> `@lit-labs/ssr` is a Lit Labs package. Pin to exact minor versions and test upgrades in CI before adopting.

### 1.3 Hydration Approach

Hydration upgrades a server-rendered DSD into a fully interactive Lit component on the client.

```html
<!-- Page head: hydration support MUST load before any Lit component module -->
<script type="module">
  import '@lit-labs/ssr-client/lit-element-hydrate-support.js';
</script>

<!-- Component modules load after hydration support -->
<script type="module" src="/systema/button.js"></script>
```

**Load order is critical.** `lit-element-hydrate-support.js` patches `LitElement.prototype` to recognize existing shadow roots created by DSD. If a component module loads first, it will blow away the SSR'd shadow root and re-render from scratch.

Hydration behavior:

1. The browser parses the HTML and attaches shadow roots from `<template shadowrootmode="open">` during parsing. The component is visible and styled immediately.
2. When JavaScript loads, Lit's hydration support detects the existing shadow root.
3. Instead of calling `render()` and replacing the DOM, Lit "adopts" the existing DOM nodes, wiring up event listeners and reactive bindings.
4. The component becomes interactive with no visual change and no layout shift.

### 1.4 What Works Without JS vs. What Requires JS

| Without JS (DSD only) | Requires JS |
|---|---|
| Visual structure (shadow DOM content renders) | Event handlers (`@click`, custom events) |
| Scoped styles (shadow DOM CSS applies) | Reactive property updates |
| Slotted content projection | Form participation (`ElementInternals`) |
| CSS custom properties / theming | Focus management and keyboard navigation |
| `::part()` styling from outer page | State management (context, stores) |
| `<dialog>` open/close via form method | Popover API programmatic control |

### 1.5 Framework-Specific SSR

#### Astro (Primary SSR Target)

Astro has the best DSD support of any framework via `@astrojs/lit`.

```bash
npx astro add lit
```

```javascript
// astro.config.mjs
import { defineConfig } from 'astro/config';
import lit from '@astrojs/lit';

export default defineConfig({
  integrations: [lit()],
});
```

```astro
---
// src/pages/index.astro
import '../components/systema-imports.ts';
---
<html>
  <body>
    <!-- SSR'd with DSD at build time, hydrated on client -->
    <sys-button client:visible variant="primary">Save</sys-button>

    <!-- Static: no JS loaded, DSD renders structure + styles -->
    <sys-button variant="secondary">Cancel</sys-button>
  </body>
</html>
```

`@astrojs/lit` calls `@lit-labs/ssr` during the build, emitting `<template shadowrootmode="open">` into the HTML. The `client:visible` directive tells Astro to hydrate when the component enters the viewport. Without a `client:*` directive, the component renders as static HTML with DSD and no JS is shipped.

#### Next.js (App Router)

React does not natively handle `<template shadowrootmode>` during SSR ([React#26071](https://github.com/facebook/react/issues/26071)). Web components in Next.js are client-only.

```tsx
// components/SysButton.tsx
'use client';

import { useEffect, useRef } from 'react';
import '@lit-labs/ssr-client/lit-element-hydrate-support.js';
import '@systema/components/button';

export function SysButton({
  variant = 'primary',
  children,
  onClick,
}: {
  variant?: string;
  children: React.ReactNode;
  onClick?: () => void;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (onClick && ref.current) {
      ref.current.addEventListener('click', onClick);
      return () => ref.current?.removeEventListener('click', onClick);
    }
  }, [onClick]);

  return (
    <sys-button ref={ref} variant={variant}>
      {children}
    </sys-button>
  );
}
```

The component shell (`<sys-button>Save</sys-button>`) appears in the HTML immediately. Styles can be applied via external CSS targeting the host element. The shadow DOM renders on hydration, which for small components is imperceptible.

CSS token files load normally:

```tsx
// app/layout.tsx
import '@systema/css/tokens.css';
import '@systema/css/reset.css';
```

#### Nuxt 3

```typescript
// nuxt.config.ts
export default defineNuxtConfig({
  vue: {
    compilerOptions: {
      isCustomElement: (tag) => tag.startsWith('sys-'),
    },
  },
});
```

```typescript
// plugins/systema.client.ts
import '@lit-labs/ssr-client/lit-element-hydrate-support.js';
import '@systema/components/button';
```

Vue 3 has native custom element support. No wrappers needed. Mark `sys-*` tags as custom elements in the Vue compiler to prevent "unknown component" warnings.

#### SvelteKit

```svelte
<script>
  import { onMount } from 'svelte';
  onMount(() => {
    import('@systema/components/button');
  });
</script>

<sys-button variant="primary">Save</sys-button>
```

Svelte treats custom elements natively. No configuration needed. Component imports should use `onMount` or be guarded with a `browser` check if they access DOM APIs on import.

#### SSR Recommendation Summary

| Framework | DSD SSR | Recommendation |
|---|---|---|
| **Astro** | Full support via `@astrojs/lit` | Primary SSR target. Use `client:visible` for interactive components. |
| **Next.js** | No native support | Use `'use client'` wrapper components. Accept client-only rendering. |
| **Nuxt 3** | Partial | Client plugin for hydration. Vue handles custom elements natively. |
| **SvelteKit** | Partial (via custom render hooks) | Use Svelte's custom element interop; DSD not needed. |
| **Plain Node** | Full support via `@lit-labs/ssr` | Use `render()` + `collectResult()` directly. |

### 1.6 DSD Polyfill

DSD is supported in Chrome 111+, Firefox 123+, Safari 16.4+, and Edge 111+. For older browsers, a small ponyfill is required.

```html
<!-- Add to page, before closing </body> tag -->
<script>
  if (!HTMLTemplateElement.prototype.hasOwnProperty('shadowRootMode')) {
    document.querySelectorAll('template[shadowrootmode]').forEach(t => {
      t.parentElement.attachShadow({ mode: t.getAttribute('shadowrootmode') });
      t.parentElement.shadowRoot.append(t.content);
      t.remove();
    });
  }
</script>
```

- Fewer than 1 KB uncompressed.
- Runs only once at page load, only if DSD is not natively supported.
- Shipped as `@systema/core/dsd-ponyfill.js`.
- Handles nested DSD (shadow roots within shadow roots).
- No polyfill is provided for streaming DSD parsing (a limitation of the ponyfill approach).

### 1.7 CLS Optimization

Cumulative Layout Shift from Web Component hydration is a known problem. Systema eliminates it.

| CLS Source | Prevention |
|---|---|
| Component not defined yet (empty box) | DSD renders the shadow DOM during HTML parsing. No JS needed for layout. |
| Styles load after markup | Styles are inlined in the DSD template. |
| Component re-renders on hydration | Lit's hydration adopts the existing DOM. No re-render occurs. |
| `:defined` selector causes reflow | Base styles applied via `:host` inside DSD. `:defined` used only for interaction-dependent styles. |
| Font loading causes reshift | Token CSS includes `font-display: swap` and explicit `size-adjust`. |

Additional measures:

- Every component declares explicit `display` and `min-height` on `:host` to reserve space.
- The `sys-skeleton` component can be used as a placeholder for heavy components loaded via `import()`.
- Lighthouse CLS is measured in CI for every component's SSR output.

---

## 2. Testing Strategy

Every component must be correct: accessible, interactive, keyboard-navigable, form-participating, visually consistent, and performant.

### 2.1 Test Stack

| Layer | Tool | Purpose |
|---|---|---|
| Unit tests | Vitest | Pure functions, utilities, token logic, color engine |
| Component tests | Web Test Runner (WTR) + Playwright | Custom element behavior in real browsers |
| Accessibility tests | axe-core via `@open-wc/testing` | Automated a11y checks on every component test |
| Visual regression | Playwright screenshots or Chromatic | Catch unintended visual changes |
| Performance tests | Tachometer / custom benchmarks | Render speed, memory, reflow detection |
| Type checking | `tsc --noEmit` | Static type correctness |

### 2.2 Unit Testing: Vitest

Vitest tests pure logic that does not require a browser DOM: color engine (palette generation, contrast calculation, gamut mapping), token build pipeline (Style Dictionary transforms, DTCG parsing), utilities (string helpers, type guards, mixin logic), and CLI tool (command parsing, file generation).

```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: [
      'packages/tokens/**/*.test.ts',
      'tools/**/*.test.ts',
      'packages/cli/**/*.test.ts',
    ],
    coverage: {
      provider: 'v8',
      thresholds: {
        lines: 95,
        branches: 90,
        functions: 95,
        statements: 95,
      },
    },
  },
});
```

### 2.3 Component Testing: Web Test Runner

Web Test Runner runs tests in real browsers via Playwright. This is essential because jsdom does not support Shadow DOM, custom elements v1, `ElementInternals`, `<dialog>`, Popover API, or Constructable Stylesheets.

```javascript
// web-test-runner.config.mjs
import { playwrightLauncher } from '@web/test-runner-playwright';

export default {
  files: 'packages/components/src/**/*.test.ts',
  nodeResolve: true,
  rootDir: '.',

  browsers: [
    playwrightLauncher({ product: 'chromium' }),
    playwrightLauncher({ product: 'firefox' }),
    playwrightLauncher({ product: 'webkit' }),
  ],

  plugins: [
    {
      name: 'ts-transform',
      async transform(context) {
        if (context.path.endsWith('.ts')) {
          const { transform } = await import('esbuild');
          const result = await transform(context.body, {
            loader: 'ts',
            sourcemap: 'inline',
          });
          return { body: result.code };
        }
      },
    },
  ],

  coverageConfig: {
    include: ['packages/components/src/**/*.ts'],
    exclude: ['**/*.test.ts', '**/*.d.ts'],
    threshold: {
      statements: 95,
      branches: 90,
      functions: 95,
      lines: 95,
    },
  },

  testRunnerHtml: (testFramework) => `
    <html>
      <head>
        <link rel="stylesheet" href="/packages/css/dist/tokens.css">
      </head>
      <body>
        <script type="module" src="${testFramework}"></script>
      </body>
    </html>
  `,
};
```

### 2.4 Test File Conventions

Test files are co-located with the components they test:

```
packages/components/src/button/
  button.ts           # Component implementation
  button.css          # Component styles
  button.test.ts      # Component tests (behavior + a11y + keyboard)
  button.stories.ts   # Storybook stories
```

Naming convention: `<component-name>.test.ts`.

Each test file follows this structure:

```typescript
// src/components/button/button.test.ts
import { html, fixture, expect, oneEvent, aTimeout } from '@open-wc/testing';
import { sendKeys } from '@web/test-runner-commands';
import sinon from 'sinon';
import type { SysButton } from './button.js';
import './button.js';

describe('sys-button', () => {
  // --- Rendering ---

  it('renders with default attributes', async () => {
    const el = await fixture<SysButton>(html`<sys-button>Click me</sys-button>`);
    expect(el).to.exist;
    expect(el.variant).to.equal('primary');
    expect(el.disabled).to.be.false;

    const button = el.shadowRoot!.querySelector('button')!;
    expect(button).to.exist;
    expect(button.textContent?.trim()).to.include('Click me');
  });

  it('reflects variant attribute to property', async () => {
    const el = await fixture<SysButton>(
      html`<sys-button variant="secondary">Test</sys-button>`
    );
    expect(el.variant).to.equal('secondary');
    expect(el.getAttribute('variant')).to.equal('secondary');
  });

  it('renders slotted content', async () => {
    const el = await fixture<SysButton>(html`
      <sys-button>
        <span class="icon">*</span>
        Save
      </sys-button>
    `);
    const slot = el.shadowRoot!.querySelector('slot')!;
    const assigned = slot.assignedNodes({ flatten: true });
    expect(assigned.length).to.be.greaterThan(0);
  });

  // --- Disabled State ---

  it('sets disabled on inner button', async () => {
    const el = await fixture<SysButton>(
      html`<sys-button disabled>Disabled</sys-button>`
    );
    const button = el.shadowRoot!.querySelector('button')!;
    expect(button.disabled).to.be.true;
    expect(button.getAttribute('aria-disabled')).to.equal('true');
  });

  it('does not fire click when disabled', async () => {
    const handler = sinon.spy();
    const el = await fixture<SysButton>(
      html`<sys-button disabled @click=${handler}>Disabled</sys-button>`
    );
    el.click();
    expect(handler).not.to.have.been.called;
  });

  // --- Events ---

  it('dispatches click event', async () => {
    const el = await fixture<SysButton>(html`<sys-button>Click</sys-button>`);
    const button = el.shadowRoot!.querySelector('button')!;
    setTimeout(() => button.click());
    const event = await oneEvent(el, 'click');
    expect(event).to.exist;
  });

  // --- Keyboard Navigation ---

  it('activates on Enter key', async () => {
    const handler = sinon.spy();
    const el = await fixture<SysButton>(
      html`<sys-button @click=${handler}>Enter</sys-button>`
    );
    el.shadowRoot!.querySelector('button')!.focus();
    await sendKeys({ press: 'Enter' });
    expect(handler).to.have.been.calledOnce;
  });

  it('activates on Space key', async () => {
    const handler = sinon.spy();
    const el = await fixture<SysButton>(
      html`<sys-button @click=${handler}>Space</sys-button>`
    );
    el.shadowRoot!.querySelector('button')!.focus();
    await sendKeys({ press: ' ' });
    expect(handler).to.have.been.calledOnce;
  });

  // --- Accessibility (axe-core) ---

  it('passes axe accessibility audit', async () => {
    const el = await fixture<SysButton>(
      html`<sys-button variant="primary">Accessible</sys-button>`
    );
    await expect(el).to.be.accessible();
  });

  it('passes axe audit when disabled', async () => {
    const el = await fixture<SysButton>(
      html`<sys-button disabled>Disabled</sys-button>`
    );
    await expect(el).to.be.accessible();
  });
});
```

### 2.5 Accessibility Testing

Every component test includes an axe-core audit. This is non-negotiable.

The `@open-wc/testing` `accessible()` matcher runs axe-core against the fixture. It checks color contrast, ARIA roles/states/properties, label associations, focus management, and heading hierarchy.

```typescript
it('passes axe checks', async () => {
  const el = await fixture(html`<sys-input label="Email" type="email"></sys-input>`);
  await expect(el).to.be.accessible();
});
```

For deeper axe configuration:

```typescript
// tests/a11y/axe-runner.ts
import { axeReport } from '@open-wc/testing';

export async function runAxe(el: HTMLElement, rules?: string[]) {
  return axeReport(el, {
    rules: rules
      ? Object.fromEntries(rules.map((r) => [r, { enabled: true }]))
      : undefined,
  });
}
```

Additional manual a11y test cases for every component:

- **Screen reader announcements**: Verify `aria-live` regions update correctly.
- **Focus order**: Tab through the component and verify logical order.
- **Reduced motion**: Verify `prefers-reduced-motion: reduce` disables animations.
- **Forced colors mode**: Verify component is usable in Windows High Contrast Mode.
- **RTL**: Verify layout mirrors correctly with `dir="rtl"`.

### 2.6 Visual Regression Testing

Visual regression tests catch unintended visual changes across commits.

**Primary tool**: Playwright screenshots.

```typescript
// tests/visual/button.visual.ts
import { test, expect } from '@playwright/test';

test.describe('sys-button visual regression', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/tests/fixtures/button.html');
    await page.waitForSelector('sys-button:defined');
  });

  test('primary variant', async ({ page }) => {
    const button = page.locator('sys-button[variant="primary"]');
    await expect(button).toHaveScreenshot('button-primary.png', {
      maxDiffPixelRatio: 0.01,
    });
  });

  test('hover state', async ({ page }) => {
    const button = page.locator('sys-button[variant="primary"]');
    await button.hover();
    await expect(button).toHaveScreenshot('button-hover.png');
  });

  test('focus state', async ({ page }) => {
    const button = page.locator('sys-button[variant="primary"]');
    await button.focus();
    await expect(button).toHaveScreenshot('button-focus.png');
  });

  test('all variants at once', async ({ page }) => {
    await expect(page).toHaveScreenshot('button-all-variants.png', {
      fullPage: true,
    });
  });
});
```

Playwright config for visual tests:

```typescript
// playwright.config.ts
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/visual',
  snapshotPathTemplate: '{testDir}/__screenshots__/{testFilePath}/{arg}{ext}',
  updateSnapshots: 'missing',

  expect: {
    toHaveScreenshot: {
      maxDiffPixelRatio: 0.01,
      threshold: 0.2,
    },
  },

  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],

  webServer: {
    command: 'pnpm docs:dev',
    port: 4321,
    reuseExistingServer: true,
  },
});
```

Screenshot management:

- Baseline images stored in `__screenshots__/` directories alongside test files, committed to version control.
- CI runs screenshots in Playwright's official Docker image for consistent rendering.
- PR comments include visual diff images for any changed screenshots.

**Alternative: Chromatic** for teams wanting a hosted solution, integrating with Storybook for hosted visual regression, baseline management, and review workflows.

### 2.7 Cross-Browser Testing Matrix

| Browser | Engine | Tested In |
|---|---|---|
| Chrome (latest 2) | Blink | WTR Playwright Chromium |
| Firefox (latest 2) | Gecko | WTR Playwright Firefox |
| Safari (latest 2) | WebKit | WTR Playwright WebKit |
| Edge (latest 2) | Blink | Covered by Chromium (same engine) |

All component tests run in all three browser engines on every CI run. Visual regression tests run in Chromium (with WebKit for spot checks).

### 2.8 Screen Reader Testing Matrix (Manual)

Automated tests cannot replace manual screen reader testing.

| Screen Reader | Browser | OS | Priority |
|---|---|---|---|
| NVDA 2024.4+ | Chrome | Windows 10/11 | P0 |
| JAWS 2024+ | Chrome | Windows 10/11 | P0 |
| VoiceOver | Safari | macOS 15+ | P0 |
| VoiceOver | Safari | iOS 18+ | P0 |
| TalkBack | Chrome | Android 14+ | P1 |
| Narrator | Edge | Windows 11 | P2 |

Testing protocol for each component:

1. Navigate to the component using Tab / Shift+Tab.
2. Verify the SR announces the role, name, and state (e.g., "Save, button" or "Email, edit, required").
3. Activate using Enter and/or Space. Verify the SR announces the result.
4. For composite widgets (tabs, radio groups, menus), verify arrow key navigation and SR announces selection changes.
5. For dialogs/popovers, verify focus moves into the overlay and SR announces the dialog title.
6. Verify Escape returns focus to the trigger and SR announces the return context.

### 2.9 Form Participation Testing

Form-associated components (`sys-input`, `sys-select`, `sys-checkbox`, `sys-radio-group`, `sys-switch`, `sys-textarea`, `sys-slider`) have additional test requirements.

```typescript
describe('form participation', () => {
  it('submits value with form data', async () => {
    const form = await fixture<HTMLFormElement>(html`
      <form>
        <sys-input name="email" value="ada@example.com"></sys-input>
      </form>
    `);
    const formData = new FormData(form);
    expect(formData.get('email')).to.equal('ada@example.com');
  });

  it('participates in form validation', async () => {
    const form = await fixture<HTMLFormElement>(html`
      <form>
        <sys-input name="email" required></sys-input>
      </form>
    `);
    const input = form.querySelector<SysInput>('sys-input')!;
    expect(input.checkValidity()).to.be.false;
    expect(form.checkValidity()).to.be.false;

    input.value = 'ada@example.com';
    await input.updateComplete;
    expect(input.checkValidity()).to.be.true;
  });

  it('resets to initial value on form reset', async () => {
    const form = await fixture<HTMLFormElement>(html`
      <form>
        <sys-input name="email" value="initial"></sys-input>
      </form>
    `);
    const input = form.querySelector<SysInput>('sys-input')!;
    input.value = 'changed';
    form.reset();
    await input.updateComplete;
    expect(input.value).to.equal('initial');
  });

  it('restores form state', async () => {
    const el = await fixture<SysInput>(html`<sys-input name="email"></sys-input>`);
    el.formStateRestoreCallback('restored@example.com', 'restore');
    await el.updateComplete;
    expect(el.value).to.equal('restored@example.com');
  });
});
```

### 2.10 Performance Testing

Performance tests are part of the release process and run weekly in CI, not on every commit.

**Render benchmarks** measure time to create and render batches of component instances. **Memory leak detection** verifies that components clean up on disconnect: no detached DOM nodes, all event listeners removed, all IntersectionObservers / ResizeObservers / MutationObservers disconnected.

Component authors must implement proper cleanup:

```typescript
disconnectedCallback() {
  super.disconnectedCallback();
  this.#resizeObserver?.disconnect();
  this.#mutationObserver?.disconnect();
  this.#abortController?.abort();
}
```

### 2.11 Coverage Requirements

| Package | Line Coverage | Branch Coverage | Function Coverage |
|---|---|---|---|
| `packages/components` | 95% | 90% | 95% |
| `packages/core` | 95% | 90% | 95% |
| `packages/tokens` | 90% | 85% | 90% |
| `tools/color-engine` | 95% | 90% | 95% |
| `packages/cli` | 85% | 80% | 85% |

Coverage is enforced in CI. A build that drops below these thresholds fails.

---

## 3. Performance Budgets

Systema is infrastructure. It must be fast enough that nobody thinks about it.

### 3.1 Size Targets

| Metric | Budget | Notes |
|---|---|---|
| Individual component JS (behavior only) | < 3 KB gzipped | e.g., `sys-button` ~1.5 KB, `sys-dialog` ~2.5 KB |
| Individual component + default theme CSS | < 5 KB gzipped | Behavior JS + scoped styles |
| Lit core (`lit` + `lit-html` + `lit-element`) | ~5.8 KB gzipped | Shared across all components, loaded once |
| Total CSS (all themes, all components) | < 15 KB gzipped | Tokens + reset + base + all component themes |
| Design tokens CSS | < 4 KB gzipped | All `@property` declarations + custom properties |
| Full bundle (all components + Lit core) | < 45 KB gzipped | Everything imported at once |

Component size breakdown (targets):

| Component | JS Budget (gzip) | Rationale |
|---|---|---|
| `sys-button` | < 2 KB | Minimal logic, native `<button>` inside |
| `sys-input` | < 3 KB | Form association, validation |
| `sys-dialog` | < 3 KB | Thin wrapper over native `<dialog>` |
| `sys-select` | < 5 KB | Complex: listbox, keyboard nav, filtering |
| `sys-tabs` | < 4 KB | Tab management, ARIA, roving tabindex |
| `sys-tooltip` | < 2 KB | Popover API, minimal JS |
| `sys-accordion` | < 3 KB | Collapsible sections, ARIA |

### 3.2 Runtime Performance Targets

| Metric | Budget | Measurement |
|---|---|---|
| First Contentful Paint impact | < 50 ms | Lighthouse CI, median of 5 runs |
| Component upgrade time | < 5 ms per component | `performance.measure()` around `customElements.define()` |
| Interaction to Next Paint (INP) | < 100 ms | For event handlers in any component |
| Time to Interactive overhead | < 100 ms | Total Systema JS parse + execute |
| First paint (any component) | < 100 ms | From custom element registered to first paint |
| Interaction response | < 50 ms | From user input to visual response |
| Hydration time | < 20 ms | Per component, measured via `performance.mark()` |

### 3.3 Size-Limit Configuration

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
      "path": "packages/components/dist/button/button.js",
      "import": "{ SysButton }",
      "limit": "2 KB",
      "gzip": true
    },
    {
      "name": "sys-dialog (standalone)",
      "path": "packages/components/dist/dialog/dialog.js",
      "import": "{ SysDialog }",
      "limit": "3 KB",
      "gzip": true
    },
    {
      "name": "sys-input (standalone)",
      "path": "packages/components/dist/input/input.js",
      "import": "{ SysInput }",
      "limit": "3 KB",
      "gzip": true
    },
    {
      "name": "sys-select (standalone)",
      "path": "packages/components/dist/select/select.js",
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

CI integration: size-limit outputs a table on every PR showing the current size vs. budget and fails the build if any budget is exceeded. PR comments include the size diff from the base branch.

### 3.4 Tree-Shaking Enforcement

Every component must be individually importable with zero side effects beyond custom element registration.

```json
{
  "sideEffects": false
}
```

Validation: the CI `bundle-size` job imports a single component and verifies only that component's code (+ Lit core) appears in the output. If `sys-button` pulls in `sys-dialog`, the build fails.

### 3.5 Runtime Performance Rules

All component authors must follow these rules.

**DOM operations:**

- Never read layout properties (`offsetWidth`, `getBoundingClientRect`) and then write styles in the same synchronous block. This causes forced synchronous layout (layout thrashing).
- Batch DOM writes. Use Lit's reactive update cycle (`requestUpdate()`) instead of direct DOM manipulation.
- Use `requestAnimationFrame()` for any animation or visual update not handled by CSS transitions.

**Event listeners:**

- Use passive event listeners for scroll and touch events: `{ passive: true }`.
- Use `AbortController` for listener cleanup instead of manual `removeEventListener`.

```typescript
#abortController = new AbortController();

connectedCallback() {
  super.connectedCallback();
  window.addEventListener('resize', this.#onResize, {
    signal: this.#abortController.signal,
    passive: true,
  });
}

disconnectedCallback() {
  super.disconnectedCallback();
  this.#abortController.abort();
  this.#abortController = new AbortController();
}
```

**CSS:**

- Prefer `transform` and `opacity` for animations (compositor-only properties).
- Use `will-change` sparingly and only on elements that are about to animate.
- Use `contain: content` on components that do not affect external layout.
- Use `content-visibility: auto` for off-screen components in large lists.

**Memory:**

- No detached DOM nodes. Every element created in `connectedCallback()` or `render()` must be cleaned up in `disconnectedCallback()`.
- No leaking closures. Event listeners and callbacks must not hold references to detached elements.
- No unbounded caches. Any internal caches must have a maximum size or be cleared on disconnect.

---

## 4. Bundle Strategy

Systema ships as ESM-only packages optimized for modern bundlers and native browser module loading.

### 4.1 ESM-Only

No CommonJS. No UMD. No IIFE wrappers.

- ESM is tree-shakeable by default.
- All target browsers support ESM natively.
- All modern bundlers (Vite, Rollup, webpack 5, esbuild) handle ESM natively.
- Node.js 18+ supports ESM natively.
- Dual CJS/ESM packages cause version duplication and subtle bugs.

### 4.2 Package Exports Map

```json
{
  "name": "@systema/components",
  "version": "0.1.0",
  "type": "module",
  "sideEffects": false,
  "main": "./dist/index.js",
  "module": "./dist/index.js",
  "types": "./dist/index.d.ts",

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
    "./dialog": {
      "types": "./dist/components/dialog/dialog.d.ts",
      "default": "./dist/components/dialog/dialog.js"
    },
    "./input": {
      "types": "./dist/components/input/input.d.ts",
      "default": "./dist/components/input/input.js"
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
    "./themes/default.css": "./dist/themes/default.css",
    "./themes/tokens.css": "./dist/themes/tokens.css",
    "./themes/reset.css": "./dist/themes/reset.css"
  }
}
```

The `./button/class` subpath exports only the class without registration, for consumers using scoped custom element registries (see section 7.3).

### 4.3 Consumer Import Patterns

**Individual component (recommended):**

```typescript
// Tree-shakes: only sys-button code (~2 KB) + shared Lit core (~5.8 KB)
import '@systema/components/button';
```

**Multiple specific components:**

```typescript
import '@systema/components/button';
import '@systema/components/dialog';
import '@systema/components/input';
```

**Full bundle (convenience, not recommended for production):**

```typescript
import '@systema/components';
```

**Theme CSS:**

```css
@import '@systema/css/tokens.css';
@import '@systema/css/reset.css';
```

```html
<link rel="stylesheet" href="node_modules/@systema/css/dist/tokens.css">
```

### 4.4 CDN Usage

**Using import maps (recommended for CDN usage without bundler):**

```html
<script type="importmap">
{
  "imports": {
    "lit": "https://esm.sh/lit@3?bundle",
    "lit/": "https://esm.sh/lit@3/",
    "@lit/reactive-element": "https://esm.sh/@lit/reactive-element@2?bundle",
    "@lit/reactive-element/": "https://esm.sh/@lit/reactive-element@2/",
    "lit-html": "https://esm.sh/lit-html@3?bundle",
    "lit-html/": "https://esm.sh/lit-html@3/",
    "lit-element/": "https://esm.sh/lit-element@4/",
    "@systema/components/": "https://esm.sh/@systema/components@latest/"
  }
}
</script>

<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@systema/css@latest/dist/tokens.css" />
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@systema/css@latest/dist/reset.css" />

<script type="module">
  import '@systema/components/button';
  import '@systema/components/input';
</script>

<sys-button variant="primary">Save</sys-button>
<sys-input label="Email" type="email"></sys-input>
```

**Using esm.sh directly (simplest, no import map):**

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@systema/css/dist/tokens.css" />

<script type="module">
  import 'https://esm.sh/@systema/components@latest/button?bundle';
</script>

<sys-button variant="primary">Save</sys-button>
```

| CDN | URL Pattern | Notes |
|---|---|---|
| esm.sh | `https://esm.sh/@systema/components/button` | Resolves dependencies, bundles on the fly |
| jsdelivr | `https://cdn.jsdelivr.net/npm/@systema/components/dist/button/button.js` | Static file serving, ESM support |
| unpkg | `https://unpkg.com/@systema/components/dist/button/button.js` | Static file serving |

### 4.5 CSS Distribution

Theme CSS is distributed as separate files, not bundled with JS:

```
dist/
  themes/
    default.css      # Full default theme (reset + tokens + base + components)
    tokens.css       # Just CSS custom properties
    reset.css        # Just the reset layer
  components/
    button/
      button.js      # Component JS (shadow DOM styles are inline)
      button.d.ts
    ...
```

Component-internal styles (inside shadow DOM) are embedded in the component JS via Lit's `static styles`. Theme-level styles (targeting `::part()`, host elements) live in the external CSS files.

CSS files in `@systema/css`:

| File | Purpose | Size Budget |
|---|---|---|
| `tokens.css` | All CSS custom properties (primitive + semantic) | < 4 KB gzip |
| `reset.css` | Box-sizing, margin reset, base styles | < 2 KB gzip |
| `utilities.css` | Utility classes (visually-hidden, sr-only, etc.) | < 1 KB gzip |
| `properties.css` | `@property` declarations for animatable tokens | < 3 KB gzip |
| `layers.css` | Layer order declaration | < 0.1 KB gzip |
| `index.css` | All of the above combined | < 15 KB gzip |

### 4.6 Build Pipeline

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ES2022",
    "moduleResolution": "bundler",
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "outDir": "dist",
    "rootDir": "src",
    "strict": true,
    "experimentalDecorators": true,
    "useDefineForClassFields": false,
    "skipLibCheck": true
  },
  "include": ["src/**/*.ts"],
  "exclude": ["src/**/*.test.ts"]
}
```

Build commands:

```json
{
  "scripts": {
    "build:ts": "tsc",
    "build:css": "lightningcss --minify --bundle themes/default/*.css -o dist/themes/default.css",
    "build:tokens": "node src/tokens/build.ts",
    "build:cem": "cem analyze --litelement --globs 'src/components/**/*.ts' --exclude '**/*.test.ts'",
    "build": "pnpm build:tokens && pnpm build:ts && pnpm build:css && pnpm build:cem"
  }
}
```

### 4.7 Dependency Strategy

**Zero runtime dependencies beyond Lit.**

```
@systema/components
  +-- lit (5.8 KB gzip, the ONLY runtime dependency)

@systema/core
  +-- lit

@systema/react
  +-- @lit/react (tiny wrapper)
  +-- react (peer dependency)

@systema/css
  +-- (no dependencies -- pure CSS)

@systema/tokens
  +-- (no dependencies -- JSON files)
```

Build-time dependencies (not shipped to consumers): Style Dictionary 5, Lightning CSS, Vite, @custom-elements-manifest/analyzer.

Every dependency is an attack vector, a versioning constraint, and a bundle cost. Lit is the single exception because it provides the reactive rendering layer that would be expensive and error-prone to replicate.

---

## 5. Versioning & Release

### 5.1 Semantic Versioning Rules for Web Components

| Change Type | Semver | Examples |
|---|---|---|
| **Breaking** (major) | `X.0.0` | Removing a public attribute/property. Renaming a custom event. Removing a `::part()` name. Removing a named slot. Changing custom element tag name. Removing a CSS custom property from the public API. Changing `ElementInternals` form value format. |
| **Feature** (minor) | `0.X.0` | Adding a new attribute/property. Adding a new `::part()`. Adding a new named slot. Adding a new custom event. Adding a new component. Adding a new CSS custom property. Token value refinements (subtle color adjustment). |
| **Fix** (patch) | `0.0.X` | Bug fix in behavior. Accessibility fix (ARIA corrections). Visual fix in default theme. Performance improvement with no API change. |

Edge cases:

- **Token value changes**: Changing `--sys-color-primary` from `oklch(0.58 0.22 260)` to `oklch(0.60 0.20 262)` is **minor** (subtle refinement). Changing it from blue to green is **major**.
- **Visual changes**: Adding a new CSS transition is **minor**. Changing the default border-radius from `4px` to `8px` is **major** (visual breaking change).
- **Adding required attributes**: Adding a new `required` attribute to a component is **major** because existing usage without the attribute may now be invalid.

### 5.2 Changesets

```bash
pnpm add -Dw @changesets/cli @changesets/changelog-github
pnpm changeset init
```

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
  "ignore": []
}
```

Developer workflow:

1. After making changes, run `pnpm changeset`.
2. Select changed packages, bump type (major/minor/patch), and write a summary.
3. A `.changeset/<random-name>.md` file is committed with the PR.
4. The Changesets GitHub bot comments on the PR with expected version bumps.
5. On merge to `main`, a "Version Packages" PR is created that bumps versions and updates changelogs.
6. Merging the "Version Packages" PR triggers automated publishing to npm.

### 5.3 Monorepo Package Versioning

Each package is versioned independently. `@systema/components@2.3.0` does not require `@systema/tokens@2.3.0`.

Inter-package dependencies use caret ranges:

```json
{
  "name": "@systema/components",
  "dependencies": {
    "@systema/core": "^1.2.0",
    "lit": "^3.0.0"
  }
}
```

### 5.4 Release Channels

| Channel | npm Tag | Branch | Purpose |
|---|---|---|---|
| **Stable** | `latest` | `main` | Production releases |
| **Beta** | `beta` | `beta` | Pre-release testing (feature-complete, not yet stable) |
| **Canary** | `canary` | `main` (every merge) | Bleeding-edge, auto-published on every merge |

```bash
# Stable
pnpm add @systema/components

# Beta
pnpm add @systema/components@beta

# Canary (specific commit)
pnpm add @systema/components@canary
```

Canary releases use a commit-hash-based version: `0.0.0-canary-<short-hash>`.

### 5.5 Deprecation Policy

- A feature marked as deprecated will include a console warning in development mode.
- Deprecated features are removed no earlier than **2 minor versions** after the deprecation notice.
- Deprecation warnings include the recommended replacement and a link to the migration guide.

```typescript
export function deprecated(oldName: string, newName: string, removeIn: string): void {
  if (import.meta.env?.DEV !== false) {
    console.warn(
      `[Systema] "${oldName}" is deprecated and will be removed in v${removeIn}. ` +
      `Use "${newName}" instead.`
    );
  }
}
```

The `import.meta.env?.DEV` guard ensures deprecation warnings are stripped in production builds by bundlers that replace this value (Vite, Rollup with `@rollup/plugin-replace`).

### 5.6 Migration Codemods

For breaking changes in major versions, provide jscodeshift codemods:

```
codemods/
  v1-to-v2/
    rename-danger-to-destructive.ts
    rename-sys-toggle-to-sys-switch.ts
    transform.ts    # Orchestrator that runs all transforms
```

```bash
npx jscodeshift --transform codemods/v1-to-v2/transform.ts --extensions ts,tsx,js,jsx src/
```

Migration guide requirements:

- Enumerate every breaking change with before/after code examples.
- Provide codemods for mechanical changes (renames, import path changes).
- Include a step-by-step upgrade path.
- Estimate upgrade effort (e.g., "most projects: < 1 hour").
- Published in the documentation site and included in the GitHub release notes.

### 5.7 CHANGELOG Generation

Changesets automatically generates `CHANGELOG.md` for each package:

```markdown
# @systema/components

## 1.3.0

### Minor Changes

- Add `sys-avatar` component with image, initials, and fallback icon variants. (#142)
- Add `loading` property to `sys-button` for async action states. (#138)

### Patch Changes

- Fix `sys-input` not announcing error messages to screen readers. (#145)
- Fix `sys-dialog` focus trap not restoring focus on close in Safari. (#143)
```

---

## 6. Browser Support

### 6.1 Baseline Target

**Systema targets "Widely Available" baseline** as defined by the Web Platform Baseline initiative. This means features that have been supported in all major browsers for at least 30 months.

| Browser | Minimum Version | Engine | Notes |
|---|---|---|---|
| Chrome | 120+ | Blink | Full support for all features |
| Edge | 120+ | Blink | Same as Chrome |
| Firefox | 128+ | Gecko | Stable ESR channel covers this |
| Safari | 17.4+ | WebKit | ElementInternals shipped in 16.4, DSD in 16.4 |
| iOS Safari | 17.4+ | WebKit | Same engine as desktop Safari |
| Samsung Internet | 25+ | Blink | Follows Chrome releases ~6 weeks behind |

This covers approximately 95%+ of global browser usage.

### 6.2 Browserslist Configuration

```
# .browserslistrc
last 2 Chrome versions
last 2 Firefox versions
last 2 Safari versions
last 2 Edge versions
```

### 6.3 Feature Tiers

#### Required Features (93%+ global support)

Must work. Hard dependency. No fallback code.

| Feature | Global Support | Used For |
|---|---|---|
| Custom Elements v1 | ~97% | All components |
| Shadow DOM v1 | ~97% | Component encapsulation |
| CSS Custom Properties | ~97% | Design tokens |
| CSS `@layer` | ~96% | Cascade control |
| CSS Nesting | ~95% | Component styles |
| `@property` | ~95% | Typed, animatable tokens |
| `:has()` | ~93% | Conditional styling |
| `<dialog>` element | ~96% | Modal dialogs |
| Container Queries | ~93% | Responsive components |
| `color-mix()` | ~92% | Runtime color manipulation |
| Subgrid | ~97% | Grid alignment |
| `ElementInternals` | ~95% | Form participation |
| Constructable Stylesheets | ~93% | Shared styles in shadow DOM |
| Declarative Shadow DOM | ~93% | SSR |

#### Enhanced Features (77%+ global support)

Functional without, better with. Use `@supports` to progressively enhance.

| Feature | Global Support | Fallback Strategy |
|---|---|---|
| CSS Anchor Positioning | ~77% | JavaScript positioning via `@oddbird/css-anchor-positioning` polyfill or Floating UI |
| `light-dark()` | ~82% | Media query based `prefers-color-scheme` |
| Popover API | ~86% | Dialog-based fallback or JS |
| Scroll-driven Animations | ~78% | No animation (static state) |

Implementation pattern:

```css
.dropdown-content {
  /* Fallback: positioned via JS-set custom properties */
  position: fixed;
  top: var(--js-top, 0);
  left: var(--js-left, 0);

  /* Enhancement: native anchor positioning */
  @supports (anchor-name: --trigger) {
    position: absolute;
    position-anchor: --trigger;
    position-area: block-end span-inline-end;
    top: unset;
    left: unset;
  }
}
```

#### Experimental Features (71%+ global support)

Pure visual enhancement. Zero degradation if absent.

| Feature | Global Support | Behavior When Unsupported |
|---|---|---|
| `@starting-style` | ~78% | Entry animations don't play; element appears instantly |
| `transition-behavior: allow-discrete` | ~78% | Exit animations don't play; element disappears instantly |
| `field-sizing: content` | ~71% | Textarea has fixed height, standard resize handle |
| View Transitions | ~73% | No cross-document transition animation |

### 6.4 Anchor Positioning Polyfill

Anchor positioning is the only "Enhanced" tier feature that warrants a polyfill, because tooltip/dropdown/popover positioning is core functionality.

```typescript
// src/utils/anchor-polyfill.ts
export async function loadAnchorPolyfill(): Promise<void> {
  if (!CSS.supports('position-anchor', '--test')) {
    const { default: polyfill } = await import(
      '@oddbird/css-anchor-positioning/fn'
    );
    polyfill();
  }
}
```

```typescript
// In components that use anchor positioning (tooltip, popover, menu)
@customElement('sys-tooltip')
export class SysTooltip extends LitElement {
  connectedCallback() {
    super.connectedCallback();
    loadAnchorPolyfill(); // No-op if native support exists
  }
}
```

### 6.5 Progressive Enhancement Strategy

1. **Content is always accessible.** A `sys-button` is a `<button>` inside a shadow root. Even if the JS fails, the DSD renders the button. Even if the DSD fails, the light DOM content is visible.
2. **Interactivity degrades, not disappears.** Without CSS anchor positioning, a dropdown still opens and closes via a JS fallback. Without `@starting-style`, the dropdown appears instantly instead of animating.
3. **CSS features are never polyfilled** (except anchor positioning). CSS polyfills are fragile, performance-heavy, and incomplete. Systema uses `@supports` queries to layer enhancements.
4. **No user is blocked.** The system works in a 93% browser. It is enhanced in a 97% browser. It is delightful in a 100% browser.

### 6.6 Polyfill Summary

| Polyfill | Shipped | Rationale |
|---|---|---|
| Declarative Shadow DOM ponyfill | Yes (< 1 KB) | Required for SSR in older browsers. |
| `@oddbird/css-anchor-positioning` | Conditional | Loaded only by components that need positioning, only if unsupported. |
| Scoped Custom Element Registry | No | Spec not finalized. Use lazy registration pattern instead. |
| CSS polyfills (any) | No | Performance cost exceeds benefit. Use `@supports` fallbacks. |
| `ElementInternals` polyfill | No | 95% support is sufficient. Older browsers get degraded form behavior. |

### 6.7 iOS Safari Considerations

- **Touch targets**: All interactive elements must be at least 44x44px (Apple HIG). Enforced via component CSS `min-width`/`min-height`.
- **Position: fixed** behaves differently during scroll and keyboard appearance. Popovers and tooltips should use `position: absolute` relative to a scrollable container.
- **100vh** does not account for the dynamic toolbar. Use `dvh` units in component layout.

---

## 7. Custom Element Registry

### 7.1 `sys-` Prefix

All Systema components use the `sys-` prefix. It is short (3 characters), unlikely to conflict with other libraries (`md-`, `sl-`, `fast-`, `ion-` are taken), and clearly identifies Systema components in any codebase.

The CEM analyzer config validates that all exported custom elements use the `sys-` prefix. The CI pipeline fails if a component is found without it.

```javascript
// custom-elements-manifest.config.mjs
export default {
  litelement: true,
  globs: ['src/components/**/*.ts'],
  exclude: ['**/*.test.ts'],
  plugins: [
    {
      name: 'systema-prefix-enforcer',
      analyzePhase({ ts, node, moduleDoc }) {
        if (ts.isClassDeclaration(node)) {
          const decorator = node.modifiers?.find(
            (m) => ts.isDecorator(m) && ts.isCallExpression(m.expression) &&
            ts.isIdentifier(m.expression.expression) &&
            m.expression.expression.text === 'customElement'
          );
          if (decorator) {
            const arg = decorator.expression.arguments[0];
            if (ts.isStringLiteral(arg) && !arg.text.startsWith('sys-')) {
              throw new Error(
                `Component "${arg.text}" must use "sys-" prefix. Found in ${moduleDoc.path}`
              );
            }
          }
        }
      },
    },
  ],
};
```

### 7.2 Element Name Collision Prevention

If a consumer already has a `<sys-button>`, they have two options:

1. **Use Scoped Custom Element Registries** (see 7.3).
2. **Fork the component**: Copy the source, change the tag name. MIT license allows this.

Runtime detection:

```typescript
const tagName = 'sys-button';
if (!customElements.get(tagName)) {
  customElements.define(tagName, SysButton);
} else {
  console.warn(
    `[Systema] <${tagName}> is already defined. ` +
    `Systema's version was not registered. This may cause issues.`
  );
}
```

### 7.3 Scoped Custom Element Registries

Scoped registries allow each shadow root to have its own registry, preventing global namespace collisions. Critical for micro-frontends where multiple versions of Systema might coexist.

Systema's approach: do not require scoped registries. Register globally by default. Provide a `define`-less export (`./button/class`) for consumers who want to use scoped registries themselves:

```typescript
// @systema/components/button — default: auto-registers globally
export { SysButton } from './button-class.js';
import { SysButton } from './button-class.js';
customElements.define('sys-button', SysButton);

// @systema/components/button/class — export only, no registration
export { SysButton } from './button-class.js';
```

Consumer using scoped registries:

```typescript
import { SysButton } from '@systema/components/button/class';

class MyApp extends LitElement {
  static shadowRootOptions = {
    ...LitElement.shadowRootOptions,
    customElements: new CustomElementRegistry(),
  };

  connectedCallback() {
    this.shadowRoot.customElements.define('sys-button', SysButton);
    super.connectedCallback();
  }
}
```

### 7.4 Lazy Registration Pattern

For CDN usage or large applications that include many components but only use a few per page:

```typescript
// @systema/components/lazy — lazy registration entrypoint
const registry = new Map<string, () => Promise<CustomElementConstructor>>();

registry.set('sys-button', () =>
  import('./components/button/button-class.js').then(m => m.SysButton));
registry.set('sys-dialog', () =>
  import('./components/dialog/dialog-class.js').then(m => m.SysDialog));
registry.set('sys-input', () =>
  import('./components/input/input-class.js').then(m => m.SysInput));
// ... all components

const observer = new MutationObserver((mutations) => {
  for (const mutation of mutations) {
    for (const node of mutation.addedNodes) {
      if (node instanceof HTMLElement) {
        upgradeTree(node);
      }
    }
  }
});

function upgradeTree(root: HTMLElement) {
  const elements = root.querySelectorAll<HTMLElement>(':not(:defined)');
  for (const el of elements) {
    const tagName = el.tagName.toLowerCase();
    if (registry.has(tagName) && !customElements.get(tagName)) {
      const loader = registry.get(tagName)!;
      registry.delete(tagName);
      loader().then((ctor) => {
        if (!customElements.get(tagName)) {
          customElements.define(tagName, ctor);
        }
      });
    }
  }
}

upgradeTree(document.body);
observer.observe(document.body, { childList: true, subtree: true });
```

Usage:

```html
<!-- Single script tag, components load on demand -->
<script type="module" src="https://esm.sh/@systema/components/lazy"></script>

<!-- These trigger their own lazy imports -->
<sys-button variant="primary">Save</sys-button>
<sys-dialog>...</sys-dialog>
<!-- sys-input is NOT imported because it's not in the DOM -->
```

### 7.5 Version Coexistence

Multiple major versions of Systema on the same page:

1. **First-registration wins**: If two versions of `sys-button` try to register, the first one wins. The second import is a no-op. Enforced by checking `customElements.get()` before registering.
2. **Scoped registries** (when available): Each version registers in its own scope.
3. **Different prefixes** (nuclear option): `sys-button` (v1) and `sys2-button` (v2). Requires consumer coordination.

### 7.6 Registration Utilities

Two patterns are supported:

**Auto-registration via side-effect import** (recommended):

```typescript
import '@systema/components/button';
```

**Manual registration via class export** (advanced):

```typescript
import { SysButton } from '@systema/components/button/class';

// Register with default tag name
customElements.define('sys-button', SysButton);

// Register with custom tag name
customElements.define('my-button', SysButton);

// Register on a scoped registry (future)
myShadowRoot.customElements.define('sys-button', SysButton);
```

---

## 8. Developer Experience (DX)

### 8.1 TypeScript

Systema is written in TypeScript with strict mode enabled.

```json
{
  "compilerOptions": {
    "strict": true,
    "target": "ES2022",
    "module": "ES2022",
    "moduleResolution": "bundler",
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "experimentalDecorators": true,
    "useDefineForClassFields": false,
    "isolatedModules": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "exactOptionalPropertyTypes": true
  }
}
```

All public APIs export TypeScript types. The `HTMLElementTagNameMap` declaration enables type-safe `document.querySelector('sys-button')` returning `SysButton`, not `HTMLElement`.

```typescript
declare global {
  interface HTMLElementTagNameMap {
    'sys-button': SysButton;
  }
}
```

### 8.2 Custom Elements Manifest (CEM)

The CEM is the single source of truth for component metadata. Generated by `@custom-elements-manifest/analyzer`:

```javascript
// custom-elements-manifest.config.mjs
export default {
  litelement: true,
  globs: ['src/components/**/*.ts'],
  exclude: ['**/*.test.ts', '**/*.stories.ts'],
  outdir: '.',
  plugins: [
    // Prefix enforcer (section 7.1)
  ],
};
```

The CEM drives:

| Consumer | What It Uses From CEM |
|---|---|
| VS Code custom data | Tag names, attributes, descriptions |
| WebStorm web-types | Tag names, attributes, slots, parts |
| Storybook | Auto-generated args tables, controls |
| Documentation site | Component API reference pages |
| React wrappers | Property names, types, event names |
| CHANGELOG validation | Detect breaking changes (removed attributes, etc.) |

```
src/components/**/*.ts
    |
    +---> CEM Analyzer ---> custom-elements.json
                               |
                               +---> VS Code custom data (.vscode/*.json)
                               +---> JetBrains web-types (web-types.json)
                               +---> React type declarations (dist/react.d.ts)
                               +---> Vue type declarations (dist/vue.d.ts)
                               +---> Svelte type declarations (dist/svelte.d.ts)
                               +---> Storybook auto-generated args
                               +---> Documentation site API tables
```

All IDE integrations, framework type declarations, and documentation are generated from the same source. No manual documentation to keep in sync.

### 8.3 IDE Support: VS Code

Generate VS Code custom data from the CEM for attribute/slot/part autocomplete:

```javascript
// custom-elements-manifest.config.mjs
import { generateCustomData } from 'custom-element-vs-code-integration';

export default {
  litelement: true,
  globs: ['src/components/**/*.ts'],
  exclude: ['**/*.test.ts'],
  plugins: [
    generateCustomData({
      outdir: '.vscode',
      cssFileName: 'systema-css-custom-data.json',
      htmlFileName: 'systema-html-custom-data.json',
      cssPropertiesDocs: true,
      cssPartsDocs: true,
    }),
  ],
};
```

```json
// .vscode/settings.json
{
  "html.customData": [".vscode/systema-html-custom-data.json"],
  "css.customData": [".vscode/systema-css-custom-data.json"]
}
```

For consumers: Ship the custom data files in the npm package under `vscode/`. Document how consumers add them to their workspace settings.

### 8.4 IDE Support: WebStorm / JetBrains

```javascript
import { generateJetBrainsWebTypes } from 'custom-element-jet-brains-integration';

export default {
  litelement: true,
  globs: ['src/components/**/*.ts'],
  exclude: ['**/*.test.ts'],
  plugins: [
    generateJetBrainsWebTypes({
      outdir: '.',
      fileName: 'web-types.json',
      cssPropertiesDocs: true,
      cssPartsDocs: true,
    }),
  ],
};
```

Reference in `package.json`:

```json
{
  "web-types": "web-types.json"
}
```

JetBrains IDEs automatically discover `web-types.json` from `node_modules` and provide autocomplete for tag names, attributes, events, slots, CSS parts, and CSS custom properties.

### 8.5 Framework Type Declarations

**React:**

```typescript
// src/react.d.ts (shipped as dist/react.d.ts)
import type { SysButton } from './components/button/button.js';
import type { SysInput } from './components/input/input.js';

type SysButtonAttributes = Partial<Pick<SysButton, 'variant' | 'disabled'>> & {
  children?: React.ReactNode;
  class?: string;
  style?: React.CSSProperties | string;
  onClick?: (e: Event) => void;
  'aria-label'?: string;
};

declare module 'react/jsx-runtime' {
  namespace JSX {
    interface IntrinsicElements {
      'sys-button': SysButtonAttributes;
      // ... all components
    }
  }
}
```

Consumer usage: `/// <reference types="@systema/components/react" />`

**Vue:**

```typescript
// src/vue.d.ts
declare module 'vue' {
  interface GlobalComponents {
    'sys-button': typeof import('./components/button/button.js').SysButton;
    // ... all components
  }
}
```

**Svelte:**

```typescript
// src/svelte.d.ts
declare namespace svelteHTML {
  interface IntrinsicElements {
    'sys-button': {
      variant?: 'primary' | 'secondary' | 'ghost';
      disabled?: boolean;
    };
    // ... all components
  }
}
```

### 8.6 Storybook Integration

```javascript
// .storybook/main.js
export default {
  stories: ['../packages/components/src/**/*.stories.ts'],
  framework: '@storybook/web-components-vite',
  addons: [
    '@storybook/addon-a11y',
    '@storybook/addon-docs',
  ],
};
```

```typescript
// src/components/button/button.stories.ts
import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import './button.js';

const meta: Meta = {
  title: 'Components/Button',
  component: 'sys-button',
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'secondary', 'ghost'],
    },
    disabled: { control: 'boolean' },
  },
};

export default meta;

export const Primary: StoryObj = {
  args: { variant: 'primary', disabled: false },
  render: (args) => html`
    <sys-button variant=${args.variant} ?disabled=${args.disabled}>
      Button
    </sys-button>
  `,
};

export const AllVariants: StoryObj = {
  render: () => html`
    <div style="display: flex; gap: 1rem; align-items: center;">
      <sys-button variant="primary">Primary</sys-button>
      <sys-button variant="secondary">Secondary</sys-button>
      <sys-button variant="ghost">Ghost</sys-button>
      <sys-button disabled>Disabled</sys-button>
    </div>
  `,
};
```

Storybook uses the CEM for auto-generated documentation (args tables, property descriptions). The a11y addon runs axe-core on every story.

### 8.7 Documentation Site

Built with **Astro Starlight**.

- Astro renders static HTML (fast, SEO-friendly).
- Starlight provides documentation structure out of the box (sidebar, search, versioning).
- Astro has first-class Lit/Web Component support via `@astrojs/lit`.
- Components render with DSD in the docs (dogfooding SSR).
- Interactive examples use `client:load` for hydration.

### 8.8 CLI Tool

The `@systema/cli` package provides scaffolding and generation utilities.

```bash
# Initialize Systema in a project
npx @systema/cli init

# Generate a custom theme from seed colors
npx @systema/cli theme --primary "#2563eb" --neutral "#64748b"

# Build tokens from DTCG source
npx @systema/cli tokens build

# Generate a new component scaffold
npx @systema/cli component create my-widget

# Run migrations between major versions
npx @systema/cli migrate --from 1 --to 2
```

### 8.9 Development Mode

Systema has a development mode with extra validation, warnings, and deprecation notices. These are tree-shaken out of production builds.

```typescript
// DEV mode constant -- replaced by bundlers
declare const DEV: boolean;

if (DEV) {
  if (!this.hasAttribute('label') && !this.getAttribute('aria-label')) {
    console.warn(
      '[sys-input] Missing accessible label. ' +
      'Provide a "label" attribute or "aria-label". ' +
      'See: https://systema.dev/components/input#accessibility'
    );
  }
}
```

Bundler configuration for production:

```typescript
// vite.config.ts
export default defineConfig({
  define: {
    DEV: JSON.stringify(process.env.NODE_ENV !== 'production'),
  },
});
```

Development mode checks include:

- Missing accessible labels.
- Invalid property values (e.g., `variant="invalid"`).
- Deprecated property usage with migration guidance.
- Missing required slots.
- Form components used outside a `<form>` element (warning, not error).
- Multiple versions of Systema detected on the page.

---

## 9. Framework Integration

### 9.1 React Wrapper Generation

React < 19 does not set properties on custom elements correctly. React 19+ fixes this, but TypeScript JSX types still need help. Systema provides `@systema/react` wrappers generated using `@lit/react`.

```typescript
// packages/react/src/button.ts
import { createComponent } from '@lit/react';
import { SysButton as SysButtonElement } from '@systema/components/button';
import React from 'react';

export const SysButton = createComponent({
  tagName: 'sys-button',
  elementClass: SysButtonElement,
  react: React,
  events: {
    onSysClick: 'sys-click',
    onSysFocus: 'sys-focus',
    onSysBlur: 'sys-blur',
  },
});
```

Usage:

```tsx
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
      <SysButton variant="primary" type="submit">Log In</SysButton>
    </form>
  );
}
```

React wrapper generation is automated: the CEM is parsed to extract component classes, properties, and events, and a script generates `@lit/react` wrapper files for each component.

```json
{
  "name": "@systema/react",
  "exports": {
    "./button": {
      "types": "./dist/button.d.ts",
      "default": "./dist/button.js"
    },
    "./input": {
      "types": "./dist/input.d.ts",
      "default": "./dist/input.js"
    }
  },
  "peerDependencies": {
    "react": "^18.0.0 || ^19.0.0",
    "@systema/components": "^1.0.0"
  }
}
```

### 9.2 Vue Integration

Vue 3 has native custom element support. No wrapper package needed.

```typescript
// vite.config.ts (Vue project)
import vue from '@vitejs/plugin-vue';

export default {
  plugins: [
    vue({
      template: {
        compilerOptions: {
          isCustomElement: (tag) => tag.startsWith('sys-'),
        },
      },
    }),
  ],
};
```

```vue
<script setup>
import '@systema/components/button';
import '@systema/components/input';
import { ref } from 'vue';

const email = ref('');
</script>

<template>
  <form @submit.prevent="handleSubmit">
    <sys-input
      label="Email"
      type="email"
      :value="email"
      @sys-change="email = $event.detail.value"
    />
    <sys-button variant="primary">Log In</sys-button>
  </form>
</template>
```

Notes: use `:prop` syntax for property binding. `v-model` does not work directly with custom elements; use `:value` + `@sys-change` instead.

### 9.3 Svelte Integration

Svelte treats custom elements as native HTML. No configuration needed.

```svelte
<script>
  import '@systema/components/button';
  import '@systema/components/input';

  let email = $state('');
</script>

<form onsubmit={handleSubmit}>
  <sys-input
    label="Email"
    type="email"
    value={email}
    onsys-change={(e) => email = e.detail.value}
  />
  <sys-button variant="primary">Log In</sys-button>
</form>
```

Svelte 5 uses `onsys-change` syntax (not `on:sys-change` from Svelte 4). Properties are set directly.

### 9.4 Angular Integration

Angular requires a schema declaration to allow custom element tags.

```typescript
@Component({
  selector: 'app-login',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <form (ngSubmit)="handleSubmit()">
      <sys-input
        label="Email"
        type="email"
        [value]="email"
        (sys-change)="email = $event.detail.value"
      ></sys-input>
      <sys-button variant="primary">Log In</sys-button>
    </form>
  `,
})
export class LoginComponent {
  email = '';
}
```

`CUSTOM_ELEMENTS_SCHEMA` suppresses Angular's template checker for unknown elements. Use `[property]` for property binding, `(event-name)` for event listening.

### 9.5 Event Handling Across Frameworks

| Framework | Listening to `sys-change` | Property Binding |
|---|---|---|
| React (wrapper) | `onSysChange={(e) => ...}` | `value={val}` |
| React 19 (no wrapper) | `onSys-change={(e) => ...}` | `value={val}` |
| Vue | `@sys-change="handler"` | `:value="val"` |
| Svelte 5 | `onsys-change={(e) => ...}` | `value={val}` |
| Angular | `(sys-change)="handler($event)"` | `[value]="val"` |
| Vanilla JS | `el.addEventListener('sys-change', handler)` | `el.value = val` |

All Systema events:

- Are `CustomEvent` instances with a typed `detail` property.
- Bubble by default.
- Are composed (cross shadow DOM boundaries).
- Follow the naming convention `sys-<action>` (e.g., `sys-change`, `sys-open`, `sys-close`).

### 9.6 SSR Considerations Per Framework

| Framework | DSD SSR | Notes |
|---|---|---|
| **Astro** | Full support via `@astrojs/lit` | Primary SSR target. Best DSD story. |
| **Next.js** | No native support | Use `'use client'` wrapper components. Client-only rendering. |
| **Nuxt 3** | Partial | Client plugin for hydration. |
| **SvelteKit** | Partial (via custom render hooks) | Use Svelte's custom element interop. |
| **Angular SSR** | No native support | Angular Universal integration is client-only for WC. |

---

## 10. CI/CD Pipeline

### 10.1 CI Workflow (Every PR and Push to main)

```yaml
# .github/workflows/ci.yml
name: CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: true

jobs:
  lint:
    name: Lint & Format
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm lint          # ESLint (flat config)
      - run: pnpm lint:css      # Stylelint
      - run: pnpm format:check  # Prettier --check

  typecheck:
    name: Type Check
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm typecheck     # tsc --noEmit

  test-unit:
    name: Unit Tests
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm test:unit     # Vitest
      - uses: actions/upload-artifact@v4
        with:
          name: coverage-unit
          path: coverage/

  test-components:
    name: Component Tests
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: npx playwright install --with-deps chromium firefox webkit
      - run: pnpm test:components  # Web Test Runner + Playwright
      - uses: actions/upload-artifact@v4
        with:
          name: coverage-components
          path: coverage/

  build:
    name: Build
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm build
      - uses: actions/upload-artifact@v4
        with:
          name: build-output
          path: packages/*/dist/

  bundle-size:
    name: Bundle Size Check
    needs: build
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - uses: actions/download-artifact@v4
        with:
          name: build-output
      - run: pnpm size-limit
      - uses: andresz1/size-limit-action@v1
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}

  a11y:
    name: Accessibility Audit
    needs: build
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: npx playwright install --with-deps chromium
      - run: pnpm test:a11y

  visual-regression:
    name: Visual Regression
    needs: build
    runs-on: ubuntu-latest
    container:
      image: mcr.microsoft.com/playwright:v1.48.0-jammy
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm test:visual
      - uses: actions/upload-artifact@v4
        if: failure()
        with:
          name: visual-regression-diffs
          path: test-results/

  cem:
    name: Custom Elements Manifest
    needs: build
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm cem
      - run: pnpm cem:validate
```

### 10.2 Release Workflow

```yaml
# .github/workflows/release.yml
name: Release

on:
  push:
    branches: [main]

concurrency:
  group: ${{ github.workflow }}-${{ github.ref }}

permissions:
  contents: write
  pull-requests: write
  id-token: write

jobs:
  release:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: pnpm
          registry-url: 'https://registry.npmjs.org'
      - run: pnpm install --frozen-lockfile
      - run: pnpm build
      - run: pnpm test

      - name: Check bundle size
        run: pnpm size-limit

      - name: Create Release PR or Publish
        id: changesets
        uses: changesets/action@v1
        with:
          publish: pnpm changeset publish
          title: 'chore: version packages'
          commit: 'chore: version packages'
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
          NPM_TOKEN: ${{ secrets.NPM_TOKEN }}
          NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}

      - name: Tag release
        if: steps.changesets.outputs.published == 'true'
        run: |
          VERSION=$(node -p "require('./packages/components/package.json').version")
          git tag "v${VERSION}"
          git push origin "v${VERSION}"
```

npm provenance (`--provenance`) is enabled via the `id-token: write` permission for supply chain security.

### 10.3 Canary Workflow

```yaml
# .github/workflows/canary.yml
name: Canary Release

on:
  push:
    branches: [main]

jobs:
  canary:
    name: Publish Canary
    runs-on: ubuntu-latest
    if: "!contains(github.event.head_commit.message, 'Version Packages')"
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: pnpm
          registry-url: 'https://registry.npmjs.org'
      - run: pnpm install --frozen-lockfile
      - run: pnpm build
      - run: pnpm changeset version --snapshot canary
      - run: pnpm changeset publish --tag canary --no-git-tag
        env:
          NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}
```

### 10.4 Preview Deployment Workflow

```yaml
# .github/workflows/preview.yml
name: Preview Deployment

on:
  pull_request:
    branches: [main]

jobs:
  deploy-preview:
    name: Deploy Docs Preview
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm build
      - run: pnpm docs:build
      - name: Deploy to preview
        uses: cloudflare/pages-action@v1
        with:
          apiToken: ${{ secrets.CLOUDFLARE_API_TOKEN }}
          accountId: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}
          projectName: systema-docs
          directory: docs/dist
```

### 10.5 Pipeline Summary

| Step | Tool | Blocking? | When |
|---|---|---|---|
| Lint (JS/TS) | ESLint (flat config) | Yes | Every PR |
| Lint (CSS) | Stylelint | Yes | Every PR |
| Format | Prettier `--check` | Yes | Every PR |
| Type check | `tsc --noEmit` | Yes | Every PR |
| Unit tests | Vitest | Yes | Every PR |
| Component tests | WTR + Playwright | Yes | Every PR |
| Build | Vite library mode | Yes | Every PR |
| Bundle size | size-limit | Yes | Every PR |
| a11y audit | axe-core via WTR | Yes | Every PR |
| CEM generation | @custom-elements-manifest/analyzer | Yes | Every PR |
| Visual regression | Playwright screenshots | Yes (reviewable) | Every PR |
| Docs preview | Astro build + deploy | No (informational) | Every PR |
| Publish stable | Changesets + npm | -- | On release merge |
| Publish canary | Changesets snapshot | -- | On every main merge |

### 10.6 Tool Configuration

**ESLint (flat config):**

```javascript
// eslint.config.js
import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';
import litPlugin from 'eslint-plugin-lit';
import wcPlugin from 'eslint-plugin-wc';

export default tseslint.config(
  eslint.configs.recommended,
  ...tseslint.configs.strictTypeChecked,
  litPlugin.configs['flat/recommended'],
  wcPlugin.configs['flat/best-practice'],
  {
    rules: {
      '@typescript-eslint/explicit-module-boundary-types': 'error',
      '@typescript-eslint/no-floating-promises': 'error',
      'wc/tag-name-matches-class': 'error',
    },
  }
);
```

**Stylelint:**

```javascript
// stylelint.config.js
export default {
  extends: ['stylelint-config-standard'],
  rules: {
    'at-rule-no-unknown': [true, {
      ignoreAtRules: ['layer', 'property', 'starting-style'],
    }],
    'color-function-notation': 'modern',
    'no-descending-specificity': null,
  },
};
```

**Prettier:**

```json
{
  "singleQuote": true,
  "trailingComma": "all",
  "printWidth": 100,
  "tabWidth": 2,
  "semi": true
}
```

---

## 11. Monorepo Structure

### 11.1 Directory Layout

```
systema/
|-- packages/
|   |-- core/                    @systema/core
|   |   |-- src/
|   |   |   |-- sys-element.ts       # Base class extending LitElement
|   |   |   |-- mixins/
|   |   |   |   |-- form-mixin.ts        # Form association (ElementInternals)
|   |   |   |   |-- focus-mixin.ts       # Focus delegation and management
|   |   |   |   |-- roving-tabindex.ts   # Roving tabindex for composite widgets
|   |   |   |   +-- aria-mixin.ts        # ARIA attribute management
|   |   |   |-- controllers/
|   |   |   |   |-- slot-controller.ts   # Slot change observation
|   |   |   |   |-- resize-controller.ts # Container resize observation
|   |   |   |   +-- media-controller.ts  # Media query matching
|   |   |   |-- utils/
|   |   |   |   |-- dom.ts               # Shadow DOM querying utilities
|   |   |   |   |-- events.ts            # Event creation helpers
|   |   |   |   +-- a11y.ts              # ARIA helpers
|   |   |   |-- dsd-ponyfill.ts      # Declarative Shadow DOM ponyfill
|   |   |   +-- index.ts
|   |   |-- package.json
|   |   +-- tsconfig.json
|   |
|   |-- tokens/                  @systema/tokens
|   |   |-- primitive/
|   |   |   |-- colors.tokens.json
|   |   |   |-- spacing.tokens.json
|   |   |   |-- typography.tokens.json
|   |   |   |-- radius.tokens.json
|   |   |   +-- motion.tokens.json
|   |   |-- semantic/
|   |   |   |-- colors.tokens.json
|   |   |   |-- spacing.tokens.json
|   |   |   +-- typography.tokens.json
|   |   |-- component/
|   |   |   |-- button.tokens.json
|   |   |   |-- dialog.tokens.json
|   |   |   +-- input.tokens.json
|   |   |-- themes/
|   |   |   |-- light.tokens.json
|   |   |   +-- dark.tokens.json
|   |   +-- package.json
|   |
|   |-- components/              @systema/components
|   |   |-- src/
|   |   |   |-- button/
|   |   |   |   |-- button.ts
|   |   |   |   |-- button.css
|   |   |   |   |-- button.test.ts
|   |   |   |   +-- button.stories.ts
|   |   |   |-- input/
|   |   |   |-- dialog/
|   |   |   |-- select/
|   |   |   |-- tabs/
|   |   |   |-- tooltip/
|   |   |   |-- accordion/
|   |   |   |-- menu/
|   |   |   |-- popover/
|   |   |   |-- toast/
|   |   |   |-- checkbox/
|   |   |   |-- radio-group/
|   |   |   |-- switch/
|   |   |   |-- slider/
|   |   |   |-- textarea/
|   |   |   |-- field/
|   |   |   |-- badge/
|   |   |   |-- avatar/
|   |   |   |-- card/
|   |   |   |-- separator/
|   |   |   |-- icon/
|   |   |   +-- visually-hidden/
|   |   |-- custom-elements.json     # Generated CEM
|   |   |-- vscode.html-custom-data.json  # Generated
|   |   |-- web-types.json           # Generated
|   |   |-- package.json
|   |   +-- tsconfig.json
|   |
|   |-- react/                   @systema/react
|   |   |-- src/
|   |   |   |-- button.ts           # Generated @lit/react wrapper
|   |   |   |-- input.ts
|   |   |   +-- ...
|   |   |-- package.json
|   |   +-- tsconfig.json
|   |
|   |-- css/                     @systema/css
|   |   |-- src/
|   |   |   |-- layers.css
|   |   |   |-- reset.css
|   |   |   |-- tokens.css           # Generated from @systema/tokens
|   |   |   |-- properties.css       # @property declarations
|   |   |   |-- utilities.css
|   |   |   +-- index.css            # All combined
|   |   |-- dist/                    # Built output
|   |   +-- package.json
|   |
|   |-- cli/                     @systema/cli
|   |   |-- src/
|   |   |   |-- commands/
|   |   |   |   |-- init.ts
|   |   |   |   |-- theme.ts
|   |   |   |   |-- tokens.ts
|   |   |   |   |-- component.ts
|   |   |   |   +-- migrate.ts
|   |   |   +-- index.ts
|   |   |-- package.json
|   |   +-- tsconfig.json
|   |
|   +-- icons/                   @systema/icons
|       |-- src/
|       |   |-- icons/               # SVG source files
|       |   +-- index.ts
|       |-- package.json
|       +-- tsconfig.json
|
|-- tools/
|   |-- color-engine/            OKLCH palette generator
|   |   |-- src/
|   |   |   |-- palette.ts
|   |   |   |-- contrast.ts
|   |   |   |-- gamut.ts
|   |   |   +-- index.ts
|   |   +-- package.json
|   |
|   +-- token-builder/           Style Dictionary config
|       |-- src/
|       |   |-- config.ts
|       |   |-- transforms/
|       |   +-- formats/
|       +-- package.json
|
|-- docs/                        Documentation site (Astro Starlight)
|   |-- astro.config.mjs
|   |-- src/
|   |   |-- content/
|   |   |   +-- docs/
|   |   +-- components/          # Doc-specific interactive examples
|   +-- package.json
|
|-- .github/
|   +-- workflows/
|       |-- ci.yml
|       |-- release.yml
|       |-- canary.yml
|       +-- preview.yml
|
|-- .size-limit.js
|-- .browserslistrc
|-- eslint.config.js
|-- stylelint.config.js
|-- .prettierrc
|-- cem.config.mjs
|-- web-test-runner.config.mjs
|-- vitest.config.ts
|-- turbo.json
|-- pnpm-workspace.yaml
+-- package.json
```

### 11.2 Package Manager: pnpm

pnpm is required.

- **Strict dependency isolation**: Phantom dependencies are not accessible.
- **Disk-efficient**: Hard links shared packages across projects.
- **Workspace protocol**: `workspace:*` for inter-package dependencies.
- **Fast**: Faster installs than npm or yarn.

```yaml
# pnpm-workspace.yaml
packages:
  - 'packages/*'
  - 'tools/*'
  - 'docs'
```

Inter-package dependencies use the workspace protocol:

```json
{
  "name": "@systema/components",
  "dependencies": {
    "@systema/core": "workspace:*",
    "lit": "^3.0.0"
  }
}
```

### 11.3 Build Tool: Vite

**Library mode** for packages:

```typescript
// packages/components/vite.config.ts
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    lib: {
      entry: {
        'button/button': 'src/button/button.ts',
        'input/input': 'src/input/input.ts',
        'dialog/dialog': 'src/dialog/dialog.ts',
      },
      formats: ['es'],
    },
    rollupOptions: {
      external: ['lit', 'lit/decorators.js', 'lit/directives/class-map.js', /^@systema\//],
    },
    outDir: 'dist',
    sourcemap: true,
    minify: false,
  },
});
```

**Standard mode** for docs site via Astro.

### 11.4 Task Runner: Turborepo

```json
// turbo.json
{
  "$schema": "https://turbo.build/schema.json",
  "tasks": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**"],
      "inputs": ["src/**", "package.json", "tsconfig.json", "vite.config.*"]
    },
    "typecheck": {
      "dependsOn": ["^build"]
    },
    "test:unit": {
      "dependsOn": ["build"]
    },
    "test:components": {
      "dependsOn": ["build"]
    },
    "test:visual": {
      "dependsOn": ["build"]
    },
    "lint": {},
    "lint:css": {},
    "format:check": {},
    "cem": {
      "dependsOn": ["build"],
      "outputs": ["custom-elements.json", "vscode.html-custom-data.json", "web-types.json"]
    },
    "docs:build": {
      "dependsOn": ["build", "cem"],
      "outputs": ["dist/**"]
    }
  }
}
```

Build order (enforced by `dependsOn: ["^build"]`):

1. `tools/color-engine` (no dependencies)
2. `tools/token-builder` (no dependencies)
3. `packages/tokens` (uses token-builder)
4. `packages/css` (uses tokens)
5. `packages/core` (depends on lit)
6. `packages/components` (depends on core)
7. `packages/react` (depends on components)
8. `packages/icons` (no inter-package dependencies)
9. `packages/cli` (depends on tokens, color-engine)
10. `docs` (depends on components, css)

Turborepo caches build outputs. If a package's source files have not changed, its build step is skipped entirely. In CI, remote caching via Vercel shares build caches across PRs.

### 11.5 Root package.json Scripts

```json
{
  "scripts": {
    "build": "turbo build",
    "typecheck": "turbo typecheck",
    "lint": "eslint .",
    "lint:css": "stylelint 'packages/**/*.css'",
    "format": "prettier --write .",
    "format:check": "prettier --check .",
    "test:unit": "turbo test:unit",
    "test:components": "web-test-runner",
    "test:visual": "playwright test --config playwright.visual.config.ts",
    "test:a11y": "web-test-runner --config wtr.a11y.config.mjs",
    "test": "turbo test:unit test:components",
    "cem": "turbo cem",
    "size-limit": "size-limit",
    "docs:dev": "turbo docs:dev --filter=docs",
    "docs:build": "turbo docs:build --filter=docs",
    "changeset": "changeset",
    "release": "changeset publish"
  }
}
```

---

## Summary

This engineering strategy ensures that Systema is:

- **Correct**: Every component is tested for behavior, accessibility, keyboard interaction, and form participation across three browser engines. 95%+ coverage enforced in CI.
- **Small**: Per-component budgets enforced via size-limit. Zero dependencies beyond Lit. < 5 KB gzipped per component, < 15 KB total CSS.
- **Fast**: Runtime performance rules prevent layout thrashing. CLS-free SSR via Declarative Shadow DOM. Compositor-only animations.
- **Portable**: ESM-only, tree-shakeable, CDN-ready with import maps, framework-agnostic with first-class React wrappers.
- **Maintainable**: Monorepo with Turborepo caching, independent versioning per package, automated releases via Changesets, 2-version deprecation policy.
- **Developer-friendly**: TypeScript strict mode, IDE completions for VS Code and WebStorm, Storybook, CEM as single source of truth, actionable dev-mode warnings stripped in production.
- **Future-proof**: Progressive enhancement for CSS features. Scoped registry readiness. No CSS polyfills. Platform-native APIs everywhere.

This is the blueprint. Build to this spec.
