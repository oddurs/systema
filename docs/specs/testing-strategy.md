# Testing Strategy Specification

This document defines the complete testing strategy for Systema. It covers tooling, conventions, patterns, CI integration, and coverage requirements. Every component must satisfy the criteria defined here before merging.

---

## 1. Testing Philosophy

**Test the public API, not the internals.** Tests exercise the component as a consumer would: set attributes, read properties, dispatch events, slot content, submit forms. Private methods, internal state variables, and shadow DOM structure details are implementation concerns -- they change freely without breaking tests.

**Test in real browsers.** jsdom does not support Shadow DOM, `ElementInternals`, `<dialog>`, Popover API, or Constructable Stylesheets. All component tests run in Chromium, Firefox, and WebKit via Playwright. There are no fake-DOM shortcuts.

**Tests are documentation.** A new contributor should be able to read `button.test.ts` and understand the component's full behavioral contract: what it renders, how it responds to input, what ARIA semantics it exposes, how it participates in forms.

**Accessibility is first-class.** Every component test file includes an axe-core audit block. Keyboard navigation and ARIA attribute tests are not optional extras -- they are required test categories with 100% coverage targets.

---

## 2. Test Stack

| Layer | Tool | Scope |
|---|---|---|
| Component tests | Web Test Runner + Playwright browsers | Custom element behavior in real Chromium, Firefox, WebKit |
| Component assertions | `@open-wc/testing` (`fixture`, `html`, `expect`, `oneEvent`, `aTimeout`) | DOM fixtures, Chai matchers, async helpers |
| Accessibility audits | axe-core via `@open-wc/testing` `accessible()` matcher | Automated WCAG 2.2 AA checks on every fixture |
| Keyboard simulation | `@web/test-runner-commands` (`sendKeys`) | Real browser keyboard events |
| Spies / stubs | Sinon.JS | Event handler verification |
| Unit tests | Vitest | Pure logic: color engine, token pipeline, utilities, CLI |
| Visual regression | Playwright Test (`toHaveScreenshot`) | Screenshot comparison across browsers and themes |
| Performance benchmarks | Tachometer | Statistically rigorous render timing |
| Memory leak detection | Playwright + `queryObjects` / `performance.measureUserAgentSpecificMemory()` | Detached DOM, leaked listeners |
| Bundle size | size-limit | Per-component and full-bundle gzip budgets |
| Coverage | c8 (via WTR and Vitest) | Line, branch, function thresholds enforced in CI |

---

## 3. Test File Organization

### 3.1 Co-location

Test files live next to the source files they cover:

```
packages/components/src/
  button/
    button.ts              # Component class
    button.styles.ts       # Styles
    button.test.ts         # Component tests (WTR)
    index.ts               # Public exports
  dialog/
    dialog.ts
    dialog.styles.ts
    dialog.test.ts
    index.ts
```

Compound components keep all tests in a single file per parent:

```
packages/components/src/
  menu/
    menu.ts
    menu-item.ts
    menu.test.ts           # Tests for sys-menu + sys-menu-item + sys-menu-group
    index.ts
```

Unit test files for non-component packages follow the same co-location rule:

```
packages/tokens/src/
  build.ts
  build.test.ts            # Vitest
tools/color-engine/src/
  palette.ts
  palette.test.ts          # Vitest
```

Visual regression tests live in a dedicated directory:

```
tests/visual/
  button.visual.ts
  dialog.visual.ts
  __screenshots__/         # Baseline images (committed to VCS)
```

### 3.2 Describe / It Conventions

Every component test file uses consistent top-level `describe` blocks that map to test categories:

```typescript
describe('sys-button', () => {
  describe('rendering', () => { ... });
  describe('attributes and properties', () => { ... });
  describe('events', () => { ... });
  describe('slots', () => { ... });
  describe('keyboard navigation', () => { ... });
  describe('disabled state', () => { ... });
  describe('loading state', () => { ... });
  describe('form participation', () => { ... });  // form-associated components only
  describe('accessibility', () => { ... });
  describe('css custom properties', () => { ... });
});
```

Test descriptions use present tense and describe observable behavior:

```typescript
// Good
it('reflects the variant attribute to the property', ...);
it('dispatches sys-change when value changes via user interaction', ...);
it('traps focus within the dialog when modal', ...);

// Bad
it('should set the variant', ...);
it('test click handler', ...);
```

---

## 4. Component Test Patterns

All examples use the `@open-wc/testing` + `@web/test-runner-commands` stack.

### 4.1 Rendering

```typescript
import { html, fixture, expect } from '@open-wc/testing';
import type { SysButton } from './button.js';
import './button.js';

it('renders a shadow root with a native button', async () => {
  const el = await fixture<SysButton>(html`<sys-button>Save</sys-button>`);
  expect(el.shadowRoot).to.exist;

  const button = el.shadowRoot!.querySelector('button');
  expect(button).to.exist;
});

it('renders default property values', async () => {
  const el = await fixture<SysButton>(html`<sys-button>Save</sys-button>`);
  expect(el.variant).to.equal('primary');
  expect(el.size).to.equal('md');
  expect(el.disabled).to.be.false;
  expect(el.loading).to.be.false;
});
```

### 4.2 Attributes and Properties

```typescript
it('reflects the variant attribute to the property', async () => {
  const el = await fixture<SysButton>(
    html`<sys-button variant="secondary">Save</sys-button>`
  );
  expect(el.variant).to.equal('secondary');
  expect(el.getAttribute('variant')).to.equal('secondary');
});

it('updates the attribute when the property is set', async () => {
  const el = await fixture<SysButton>(html`<sys-button>Save</sys-button>`);
  el.variant = 'danger';
  await el.updateComplete;
  expect(el.getAttribute('variant')).to.equal('danger');
});

it('handles boolean attributes correctly', async () => {
  const el = await fixture<SysButton>(
    html`<sys-button disabled>Save</sys-button>`
  );
  expect(el.disabled).to.be.true;

  el.removeAttribute('disabled');
  await el.updateComplete;
  expect(el.disabled).to.be.false;
});
```

### 4.3 Events

```typescript
import { oneEvent } from '@open-wc/testing';
import sinon from 'sinon';

it('dispatches click when the inner button is clicked', async () => {
  const el = await fixture<SysButton>(html`<sys-button>Save</sys-button>`);
  const button = el.shadowRoot!.querySelector('button')!;

  setTimeout(() => button.click());
  const event = await oneEvent(el, 'click');
  expect(event).to.exist;
  expect(event.composed).to.be.true;
});

it('does not dispatch click when disabled', async () => {
  const handler = sinon.spy();
  const el = await fixture<SysButton>(
    html`<sys-button disabled @click=${handler}>Save</sys-button>`
  );
  el.click();
  expect(handler).not.to.have.been.called;
});
```

### 4.4 Slots

```typescript
it('renders slotted text content', async () => {
  const el = await fixture<SysButton>(html`<sys-button>Save</sys-button>`);
  const slot = el.shadowRoot!.querySelector<HTMLSlotElement>('slot')!;
  const nodes = slot.assignedNodes({ flatten: true });
  const text = nodes.map((n) => n.textContent).join('').trim();
  expect(text).to.equal('Save');
});

it('renders named slot content', async () => {
  const el = await fixture<SysButton>(html`
    <sys-button>
      <sys-icon slot="icon-start" name="save"></sys-icon>
      Save
    </sys-button>
  `);
  const slot = el.shadowRoot!.querySelector<HTMLSlotElement>(
    'slot[name="icon-start"]'
  )!;
  const assigned = slot.assignedElements();
  expect(assigned).to.have.lengthOf(1);
  expect(assigned[0].tagName.toLowerCase()).to.equal('sys-icon');
});
```

### 4.5 Keyboard Navigation

```typescript
import { sendKeys } from '@web/test-runner-commands';

it('activates on Enter', async () => {
  const handler = sinon.spy();
  const el = await fixture<SysButton>(
    html`<sys-button @click=${handler}>Save</sys-button>`
  );
  el.focus();
  await sendKeys({ press: 'Enter' });
  expect(handler).to.have.been.calledOnce;
});

it('activates on Space', async () => {
  const handler = sinon.spy();
  const el = await fixture<SysButton>(
    html`<sys-button @click=${handler}>Save</sys-button>`
  );
  el.focus();
  await sendKeys({ press: ' ' });
  expect(handler).to.have.been.calledOnce;
});

it('does not activate on Enter when disabled', async () => {
  const handler = sinon.spy();
  const el = await fixture<SysButton>(
    html`<sys-button disabled @click=${handler}>Save</sys-button>`
  );
  el.focus();
  await sendKeys({ press: 'Enter' });
  expect(handler).not.to.have.been.called;
});
```

### 4.6 Form Participation

For form-associated components (`sys-input`, `sys-select`, `sys-checkbox`, `sys-radio-group`, `sys-switch`, `sys-textarea`, `sys-slider`):

```typescript
it('submits its value with form data', async () => {
  const form = await fixture<HTMLFormElement>(html`
    <form>
      <sys-input name="email" value="ada@example.com"></sys-input>
    </form>
  `);
  const formData = new FormData(form);
  expect(formData.get('email')).to.equal('ada@example.com');
});

it('participates in constraint validation', async () => {
  const form = await fixture<HTMLFormElement>(html`
    <form>
      <sys-input name="email" required></sys-input>
    </form>
  `);
  const input = form.querySelector('sys-input')!;
  expect(input.checkValidity()).to.be.false;
  expect(form.checkValidity()).to.be.false;

  input.value = 'ada@example.com';
  await input.updateComplete;
  expect(input.checkValidity()).to.be.true;
});

it('resets to the initial value on form reset', async () => {
  const form = await fixture<HTMLFormElement>(html`
    <form>
      <sys-input name="email" value="initial"></sys-input>
    </form>
  `);
  const input = form.querySelector('sys-input')!;
  input.value = 'changed';
  form.reset();
  await input.updateComplete;
  expect(input.value).to.equal('initial');
});

it('restores form state (bfcache / autofill)', async () => {
  const el = await fixture(html`<sys-input name="email"></sys-input>`);
  el.formStateRestoreCallback('restored@example.com', 'restore');
  await el.updateComplete;
  expect(el.value).to.equal('restored@example.com');
});
```

### 4.7 Accessibility (axe-core)

```typescript
it('passes axe audit with default props', async () => {
  const el = await fixture(
    html`<sys-button variant="primary">Save</sys-button>`
  );
  await expect(el).to.be.accessible();
});

it('passes axe audit when disabled', async () => {
  const el = await fixture(
    html`<sys-button disabled>Save</sys-button>`
  );
  await expect(el).to.be.accessible();
});

it('passes axe audit for every variant', async () => {
  for (const variant of ['primary', 'secondary', 'ghost', 'danger']) {
    const el = await fixture(
      html`<sys-button variant=${variant}>Label</sys-button>`
    );
    await expect(el).to.be.accessible();
  }
});
```

### 4.8 CSS Custom Properties

```typescript
it('applies size token to padding', async () => {
  const el = await fixture<SysButton>(
    html`<sys-button size="lg">Save</sys-button>`
  );
  const button = el.shadowRoot!.querySelector('button')!;
  const padding = getComputedStyle(button).paddingInline;
  // Verify the token resolved to a non-zero value
  expect(parseFloat(padding)).to.be.greaterThan(0);
});

it('responds to custom property overrides', async () => {
  const el = await fixture<SysButton>(html`
    <sys-button style="--sys-button-border-radius: 0px">Save</sys-button>
  `);
  const button = el.shadowRoot!.querySelector('button')!;
  const radius = getComputedStyle(button).borderRadius;
  expect(radius).to.equal('0px');
});
```

---

## 5. Visual Regression

### 5.1 Approach

Playwright Test captures screenshots of every component in every visual state. Screenshots are compared against committed baselines. Any pixel diff beyond the threshold fails the test.

### 5.2 Screenshot Matrix

Each component is captured across a matrix of:

| Dimension | Values |
|---|---|
| Variant | All variants (`primary`, `secondary`, `ghost`, `danger`, etc.) |
| Size | `sm`, `md`, `lg` |
| State | default, hover, focus-visible, active, disabled, loading |
| Theme | light, dark |
| Direction | LTR, RTL |
| Color scheme | `prefers-color-scheme: light`, `prefers-color-scheme: dark` |

Not every cell in the matrix is captured individually. Components use a fixture page that renders all variants in a grid, then state-specific tests target individual elements.

### 5.3 Playwright Config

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

### 5.4 Visual Test Example

```typescript
// tests/visual/button.visual.ts
import { test, expect } from '@playwright/test';

test.describe('sys-button visual regression', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/tests/fixtures/button.html');
    await page.waitForSelector('sys-button:defined');
  });

  test('all variants — default state', async ({ page }) => {
    await expect(page).toHaveScreenshot('button-all-variants.png', {
      fullPage: true,
    });
  });

  test('primary — hover state', async ({ page }) => {
    const button = page.locator('sys-button[variant="primary"]').first();
    await button.hover();
    await expect(button).toHaveScreenshot('button-primary-hover.png');
  });

  test('primary — focus-visible state', async ({ page }) => {
    const button = page.locator('sys-button[variant="primary"]').first();
    await button.focus();
    await expect(button).toHaveScreenshot('button-primary-focus.png');
  });

  test('dark theme — all variants', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await expect(page).toHaveScreenshot('button-all-variants-dark.png', {
      fullPage: true,
    });
  });

  test('RTL — all variants', async ({ page }) => {
    await page.evaluate(() => {
      document.documentElement.setAttribute('dir', 'rtl');
    });
    await expect(page).toHaveScreenshot('button-all-variants-rtl.png', {
      fullPage: true,
    });
  });

  test('forced-colors mode', async ({ page }) => {
    await page.emulateMedia({ forcedColors: 'active' });
    await expect(page).toHaveScreenshot('button-forced-colors.png', {
      fullPage: true,
    });
  });
});
```

### 5.5 CI Integration

- Baselines in `__screenshots__/` are committed to version control.
- CI runs visual tests inside the official Playwright Docker image (`mcr.microsoft.com/playwright`) for pixel-identical rendering across environments.
- On failure, diff images are uploaded as CI artifacts for review.
- PR comments show before/after/diff images when screenshots change.

### 5.6 Updating Baselines

```bash
# Update all baselines
pnpm test:visual --update-snapshots

# Update baselines for a single component
pnpm test:visual --grep "sys-button" --update-snapshots
```

Baseline updates require explicit approval in PR review. The `__screenshots__/` diff in the PR must be reviewed by at least one maintainer.

---

## 6. Cross-Browser Testing

### 6.1 Browser Matrix

| Browser | Engine | Tested Via |
|---|---|---|
| Chrome (latest 2) | Blink | WTR Playwright Chromium |
| Firefox (latest 2) | Gecko | WTR Playwright Firefox |
| Safari (latest 2) | WebKit | WTR Playwright WebKit |
| Edge (latest 2) | Blink | Covered by Chromium (same engine) |

All component tests run in all three engines on every CI run.

### 6.2 Browser-Specific Concerns

**Firefox:**
- `ElementInternals` form association: verify `formData`, `checkValidity`, `reportValidity` work correctly (Firefox shipped full support in v126).
- `:host-context()` is not supported -- confirm no styles depend on it.
- `popover` attribute: verify show/hide behavior matches Chromium.

**WebKit (Safari):**
- `@property` registration for custom properties with syntax and initial values -- verify CSS animation of OKLCH tokens.
- `Constructable Stylesheets` (`adoptedStyleSheets`) -- verify Lit's polyfill path works correctly in older WebKit versions.
- `dialog::backdrop` styling -- verify backdrop tokens apply.

**All browsers:**
- Focus delegation (`delegatesFocus: true`) -- verify focus ring appears on the correct internal element.
- `Declarative Shadow DOM` -- verify SSR output parses correctly.
- Slot change events fire in the correct order.

### 6.3 Browser-Specific Test Annotations

When a test targets a known browser difference, annotate it:

```typescript
it('supports popover auto-dismiss on outside click', async function () {
  // Firefox and WebKit may differ in popover light-dismiss timing
  const el = await fixture(html`<sys-tooltip>...</sys-tooltip>`);
  // ...
});
```

---

## 7. Accessibility Testing

Accessibility testing has three tiers. All three are required.

### 7.1 Tier 1: Automated (axe-core)

Every component test file includes `await expect(el).to.be.accessible()` for every fixture. This catches:

- Missing ARIA roles, states, and properties
- Color contrast violations (against token-resolved values)
- Missing labels and descriptions
- Invalid ARIA attribute values
- Focus order issues detectable by static analysis

For targeted audits with specific rules:

```typescript
import { axeReport } from '@open-wc/testing';

it('satisfies color-contrast rule for danger variant', async () => {
  const el = await fixture(
    html`<sys-button variant="danger">Delete</sys-button>`
  );
  await axeReport(el, {
    rules: { 'color-contrast': { enabled: true } },
  });
});
```

### 7.2 Tier 2: Automated Keyboard Scripts (Playwright)

Playwright tests verify full keyboard interaction flows that go beyond individual `sendKeys` calls:

```typescript
// tests/a11y/tabs-keyboard.a11y.ts
import { test, expect } from '@playwright/test';

test('sys-tabs keyboard navigation follows APG pattern', async ({ page }) => {
  await page.goto('/tests/fixtures/tabs.html');
  await page.waitForSelector('sys-tabs:defined');

  // Tab into the tablist (one tab stop)
  await page.keyboard.press('Tab');
  const activeTab = page.locator('[role="tab"][aria-selected="true"]');
  await expect(activeTab).toBeFocused();

  // Right arrow moves to next tab
  await page.keyboard.press('ArrowRight');
  const secondTab = page.locator('[role="tab"]:nth-child(2)');
  await expect(secondTab).toBeFocused();
  await expect(secondTab).toHaveAttribute('aria-selected', 'true');

  // Home jumps to first tab
  await page.keyboard.press('Home');
  const firstTab = page.locator('[role="tab"]:nth-child(1)');
  await expect(firstTab).toBeFocused();

  // Tab exits the tablist into the panel
  await page.keyboard.press('Tab');
  const panel = page.locator('[role="tabpanel"]').first();
  await expect(panel).toBeFocused();
});
```

### 7.3 Tier 3: Manual Screen Reader Testing

Automated tests cannot verify what a screen reader actually announces. Manual testing is required before every release.

| Screen Reader | Browser | OS | Priority |
|---|---|---|---|
| NVDA 2024.4+ | Chrome | Windows 10/11 | P0 -- Required |
| VoiceOver | Safari | macOS 15+ | P0 -- Required |
| JAWS 2024+ | Chrome | Windows 10/11 | P0 -- Enterprise |
| VoiceOver | Safari | iOS 18+ | P0 -- Mobile |
| TalkBack | Chrome | Android 14+ | P1 |
| Narrator | Edge | Windows 11 | P2 |

**Manual test protocol for each component:**

1. Navigate to the component using `Tab` / `Shift+Tab`.
2. Verify the screen reader announces the role, name, and state (e.g., "Save, button" or "Email, edit, required").
3. Activate using `Enter` and/or `Space`. Verify the screen reader announces the result.
4. For composite widgets (tabs, menus, radio groups), verify arrow key navigation and selection change announcements.
5. For dialogs and popovers, verify focus moves into the overlay and the screen reader announces the title.
6. Verify `Escape` returns focus to the trigger and the screen reader announces the return context.
7. Verify `aria-live` regions announce dynamic content changes.

Results are recorded in a per-component checklist stored in `tests/a11y/manual/` and reviewed during the release process.

---

## 8. Performance Testing

### 8.1 Tachometer Benchmarks

Tachometer provides statistically rigorous comparisons. Benchmarks run weekly in CI and before every release -- not on every commit.

```typescript
// benchmarks/button-render.bench.ts
import { html, render } from 'lit';
import '@systema/components/button';

export function run() {
  const container = document.createElement('div');
  document.body.appendChild(container);

  // Render 100 button instances
  const template = html`
    ${Array.from({ length: 100 }, (_, i) =>
      html`<sys-button variant="primary">Button ${i}</sys-button>`
    )}
  `;
  render(template, container);
}
```

```json
{
  "benchmarks": [
    {
      "name": "sys-button render x100",
      "url": "/benchmarks/button-render.html",
      "browser": { "name": "chrome", "headless": true },
      "measurement": [{ "mode": "performance", "entryName": "render-buttons" }],
      "sampleSize": 50,
      "timeout": 5
    }
  ]
}
```

### 8.2 Memory Leak Detection

```typescript
// tests/performance/memory-leak.test.ts
import { test, expect } from '@playwright/test';

test('sys-dialog does not leak after open/close cycles', async ({ page }) => {
  await page.goto('/tests/fixtures/dialog.html');

  // Warm up
  for (let i = 0; i < 3; i++) {
    await page.click('#open-dialog');
    await page.keyboard.press('Escape');
  }

  // Measure baseline
  const before = await page.evaluate(() =>
    performance.measureUserAgentSpecificMemory()
  );

  // 50 open/close cycles
  for (let i = 0; i < 50; i++) {
    await page.click('#open-dialog');
    await page.keyboard.press('Escape');
  }

  // Force GC and measure
  await page.evaluate(() => {
    // @ts-ignore
    window.gc?.();
  });
  const after = await page.evaluate(() =>
    performance.measureUserAgentSpecificMemory()
  );

  // Allow 10% growth tolerance
  expect(after.bytes).to.be.lessThan(before.bytes * 1.1);
});
```

### 8.3 Bundle Size (size-limit)

size-limit enforces per-component and total bundle budgets. Configuration lives in `package.json`:

```json
{
  "size-limit": [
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
    }
  ]
}
```

CI runs `pnpm size-limit` on every PR. The `andresz1/size-limit-action` posts a table showing current size vs. budget and the delta from the base branch. A budget overrun fails the build.

---

## 9. Token Testing

### 9.1 Contract Tests

Every token defined in the DTCG source must exist in the generated output and have the correct type. These are Vitest unit tests against the token build pipeline.

```typescript
// packages/tokens/src/contract.test.ts
import { describe, it, expect } from 'vitest';
import tokens from '../dist/tokens.json';

describe('token contracts', () => {
  it('defines all required color tokens', () => {
    const required = [
      'sys.color.primary',
      'sys.color.on-primary',
      'sys.color.surface',
      'sys.color.on-surface',
      'sys.color.danger',
      'sys.color.focus-ring',
    ];
    for (const path of required) {
      const token = getToken(tokens, path);
      expect(token, `Missing token: ${path}`).to.exist;
      expect(token.$type).to.equal('color');
    }
  });

  it('defines all required spacing tokens', () => {
    const sizes = ['xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl'];
    for (const size of sizes) {
      const token = getToken(tokens, `sys.spacing.${size}`);
      expect(token, `Missing spacing token: ${size}`).to.exist;
      expect(token.$type).to.equal('dimension');
    }
  });

  it('defines all required typography tokens', () => {
    const scales = ['xs', 'sm', 'md', 'lg', 'xl', '2xl'];
    for (const scale of scales) {
      const token = getToken(tokens, `sys.typography.${scale}`);
      expect(token, `Missing typography token: ${scale}`).to.exist;
      expect(token.$type).to.equal('typography');
    }
  });

  it('uses only valid DTCG $type values', () => {
    const validTypes = [
      'color', 'dimension', 'fontFamily', 'fontWeight', 'duration',
      'cubicBezier', 'number', 'strokeStyle', 'border', 'transition',
      'shadow', 'gradient', 'typography', 'fontStyle',
    ];
    walkTokens(tokens, (path, token) => {
      if (token.$type) {
        expect(validTypes, `Invalid $type at ${path}: ${token.$type}`)
          .to.include(token.$type);
      }
    });
  });
});
```

### 9.2 Contrast Verification

The color engine's palette output is verified against WCAG 2.2 AA contrast requirements at build time. Tests confirm the verification catches failures:

```typescript
// tools/color-engine/src/contrast.test.ts
import { describe, it, expect } from 'vitest';
import { checkContrast, generatePalette } from './palette.js';

describe('contrast verification', () => {
  it('verifies AA contrast for all text/background pairs', () => {
    const palette = generatePalette({ primary: 'oklch(0.55 0.15 250)' });
    const results = checkContrast(palette);

    for (const pair of results.textPairs) {
      expect(pair.ratio, `${pair.foreground} on ${pair.background}`)
        .to.be.greaterThanOrEqual(4.5);
    }
  });

  it('verifies 3:1 contrast for UI elements', () => {
    const palette = generatePalette({ primary: 'oklch(0.55 0.15 250)' });
    const results = checkContrast(palette);

    for (const pair of results.uiPairs) {
      expect(pair.ratio, `${pair.foreground} on ${pair.background}`)
        .to.be.greaterThanOrEqual(3.0);
    }
  });

  it('rejects palettes that fail AA', () => {
    expect(() =>
      generatePalette({ primary: 'oklch(0.95 0.02 250)' }) // Too light
    ).to.throw(/contrast/i);
  });
});
```

### 9.3 No Hardcoded Values

A lint rule (enforced by Stylelint) rejects hardcoded color, spacing, and typography values in component styles. Tests verify the rule catches violations:

```typescript
// tools/stylelint-plugin/src/no-hardcoded-values.test.ts
import { describe, it, expect } from 'vitest';
import { lint } from 'stylelint';

describe('no-hardcoded-values rule', () => {
  it('rejects hardcoded hex colors in component styles', async () => {
    const result = await lint({
      code: ':host { color: #ff0000; }',
      config: {
        plugins: ['./dist/index.js'],
        rules: { 'systema/no-hardcoded-values': true },
      },
    });
    expect(result.results[0].warnings).to.have.lengthOf(1);
    expect(result.results[0].warnings[0].rule)
      .to.equal('systema/no-hardcoded-values');
  });

  it('accepts token-based custom properties', async () => {
    const result = await lint({
      code: ':host { color: var(--sys-color-on-surface); }',
      config: {
        plugins: ['./dist/index.js'],
        rules: { 'systema/no-hardcoded-values': true },
      },
    });
    expect(result.results[0].warnings).to.have.lengthOf(0);
  });
});
```

---

## 10. Integration Testing

Integration tests verify that components work correctly when composed together. These run in Web Test Runner (real browsers).

### 10.1 Components Composing Together

```typescript
describe('sys-field + sys-input composition', () => {
  it('wires aria-describedby from field to input', async () => {
    const el = await fixture(html`
      <sys-field label="Email" helper-text="We will not share your email">
        <sys-input type="email" name="email"></sys-input>
      </sys-field>
    `);
    const input = el.querySelector('sys-input')!;
    const innerInput = input.shadowRoot!.querySelector('input')!;
    const describedBy = innerInput.getAttribute('aria-describedby');
    expect(describedBy).to.exist;

    const helperId = describedBy!;
    const helper = el.shadowRoot!.getElementById(helperId);
    expect(helper).to.exist;
    expect(helper!.textContent).to.include('We will not share');
  });
});
```

### 10.2 Slot Forwarding

```typescript
describe('nested slot forwarding', () => {
  it('forwards icon slot through sys-button into sys-menu trigger', async () => {
    const el = await fixture(html`
      <sys-menu>
        <sys-button slot="trigger">
          <sys-icon slot="icon-end" name="chevron-down"></sys-icon>
          Options
        </sys-button>
        <sys-menu-item>Edit</sys-menu-item>
        <sys-menu-item>Delete</sys-menu-item>
      </sys-menu>
    `);
    const button = el.querySelector('sys-button')!;
    const icon = button.querySelector('sys-icon')!;
    expect(icon).to.exist;
    expect(icon.getAttribute('slot')).to.equal('icon-end');
  });
});
```

### 10.3 Event Bubbling Through Composed Boundaries

```typescript
describe('event bubbling', () => {
  it('sys-change bubbles from sys-input through sys-field to form', async () => {
    const handler = sinon.spy();
    const form = await fixture(html`
      <form @sys-change=${handler}>
        <sys-field label="Name">
          <sys-input name="name"></sys-input>
        </sys-field>
      </form>
    `);
    const input = form.querySelector('sys-input')!;
    input.value = 'Ada';
    input.dispatchEvent(
      new CustomEvent('sys-change', {
        detail: { value: 'Ada' },
        bubbles: true,
        composed: true,
      })
    );
    expect(handler).to.have.been.calledOnce;
    expect(handler.firstCall.args[0].detail.value).to.equal('Ada');
  });
});
```

### 10.4 Theme Propagation

```typescript
describe('theme propagation', () => {
  it('components inherit dark theme from parent', async () => {
    const el = await fixture(html`
      <div data-theme="dark">
        <sys-button variant="primary">Save</sys-button>
        <sys-input label="Name"></sys-input>
      </div>
    `);
    const button = el.querySelector('sys-button')!;
    const buttonEl = button.shadowRoot!.querySelector('button')!;
    const bg = getComputedStyle(buttonEl).backgroundColor;
    // Dark theme should produce a different background than light
    expect(bg).to.not.equal('rgb(255, 255, 255)');
  });
});
```

### 10.5 SSR Hydration

```typescript
// tests/integration/ssr-hydration.test.ts
import { test, expect } from '@playwright/test';

test.describe('SSR hydration', () => {
  test('sys-button hydrates without re-render or layout shift', async ({ page }) => {
    // Load the SSR'd HTML (contains DSD <template shadowrootmode="open">)
    await page.goto('/tests/fixtures/ssr-button.html');

    // The shadow root should exist before JS loads (DSD)
    const hasShadowBeforeJS = await page.evaluate(() => {
      const btn = document.querySelector('sys-button');
      return btn?.shadowRoot !== null;
    });
    expect(hasShadowBeforeJS).to.be.true;

    // Wait for Lit hydration
    await page.waitForSelector('sys-button:defined');

    // Verify no CLS occurred
    const cls = await page.evaluate(() =>
      new Promise<number>((resolve) => {
        let clsValue = 0;
        const observer = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            // @ts-ignore
            clsValue += entry.value;
          }
        });
        observer.observe({ type: 'layout-shift', buffered: true });
        requestAnimationFrame(() => resolve(clsValue));
      })
    );
    expect(cls).to.equal(0);
  });

  test('sys-button is interactive after hydration', async ({ page }) => {
    await page.goto('/tests/fixtures/ssr-button.html');
    await page.waitForSelector('sys-button:defined');

    const button = page.locator('sys-button').first();
    const clicked = page.evaluate(() =>
      new Promise<boolean>((resolve) => {
        document.querySelector('sys-button')!
          .addEventListener('click', () => resolve(true), { once: true });
      })
    );
    await button.click();
    expect(await clicked).to.be.true;
  });
});
```

---

## 11. CI Pipeline

### 11.1 Workflow Structure

All tests run on every PR and push to `main`. Jobs are parallelized where possible.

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
  # ── Fast checks (no browser install) ──────────────────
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
      - run: pnpm lint
      - run: pnpm lint:css
      - run: pnpm format:check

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
      - run: pnpm typecheck

  # ── Unit tests (no browser) ───────────────────────────
  test-unit:
    name: Unit Tests (Vitest)
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm test:unit --coverage
      - uses: actions/upload-artifact@v4
        with:
          name: coverage-unit
          path: coverage/

  # ── Component tests (real browsers) ───────────────────
  test-components:
    name: Component Tests (WTR)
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
      - run: pnpm test:components
      - uses: actions/upload-artifact@v4
        with:
          name: coverage-components
          path: coverage/

  # ── Build (needed by downstream jobs) ─────────────────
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

  # ── Bundle size (depends on build) ────────────────────
  bundle-size:
    name: Bundle Size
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

  # ── Visual regression (depends on build) ──────────────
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

  # ── Accessibility audit (depends on build) ────────────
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
```

### 11.2 Caching

- `pnpm` store is cached via `actions/setup-node`'s built-in `cache: pnpm`.
- Playwright browser binaries are cached by the `playwright install` step's built-in caching. For the Docker container job, browsers are pre-installed in the image.
- Build artifacts are shared between jobs via `actions/upload-artifact` / `actions/download-artifact` to avoid rebuilding.

### 11.3 Failure Reporting

- Failed component tests report which browser(s) failed in the test summary.
- Visual regression failures upload diff images as artifacts and post before/after comparisons in PR comments.
- Bundle size overruns are reported via `size-limit-action` as a PR comment with a table.
- Coverage drops are reported by the coverage upload step and block the PR.

### 11.4 Performance Tests (Weekly)

Tachometer benchmarks and memory leak detection run on a weekly schedule, not on every commit:

```yaml
# .github/workflows/performance.yml
name: Performance

on:
  schedule:
    - cron: '0 6 * * 1'  # Monday 06:00 UTC
  workflow_dispatch:

jobs:
  benchmarks:
    name: Tachometer Benchmarks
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
      - run: npx playwright install --with-deps chromium
      - run: pnpm bench
      - uses: actions/upload-artifact@v4
        with:
          name: benchmark-results
          path: benchmarks/results/
```

---

## 12. Coverage Requirements

### 12.1 Thresholds by Package

| Package | Line | Branch | Function |
|---|---|---|---|
| `packages/components` | 95% | 90% | 95% |
| `packages/core` | 95% | 90% | 95% |
| `packages/tokens` | 90% | 85% | 90% |
| `tools/color-engine` | 95% | 90% | 95% |
| `packages/cli` | 85% | 80% | 85% |

### 12.2 Critical Path: 100% Coverage

The following areas require 100% line and branch coverage. No exceptions.

- **Keyboard navigation**: Every key binding defined in the accessibility spec (Enter, Space, Arrow keys, Home, End, Escape, Tab) must have a test that verifies the expected behavior.
- **ARIA attributes**: Every ARIA attribute set by the component (roles, states, properties) must have a test that verifies the correct value in every relevant state.
- **Form callbacks**: `formResetCallback`, `formStateRestoreCallback`, `formDisabledCallback`, and `formAssociatedCallback` for every form-associated component.

### 12.3 Enforcement

Coverage is enforced in CI. A build that drops below the thresholds defined above fails. Coverage reports are uploaded as artifacts and merged across the unit test and component test jobs.

```javascript
// web-test-runner.config.mjs (coverage section)
coverageConfig: {
  include: ['packages/components/src/**/*.ts'],
  exclude: ['**/*.test.ts', '**/*.d.ts', '**/*.styles.ts'],
  threshold: {
    statements: 95,
    branches: 90,
    functions: 95,
    lines: 95,
  },
},
```

```typescript
// vitest.config.ts (coverage section)
coverage: {
  provider: 'v8',
  include: [
    'packages/tokens/src/**/*.ts',
    'tools/color-engine/src/**/*.ts',
    'packages/cli/src/**/*.ts',
  ],
  exclude: ['**/*.test.ts', '**/*.d.ts'],
  thresholds: {
    lines: 95,
    branches: 90,
    functions: 95,
    statements: 95,
  },
},
```

---

## 13. Testing Utilities

Custom test helpers live in `packages/components/src/test-utils/` and are imported by component tests.

### 13.1 `createFixture`

Wraps `@open-wc/testing`'s `fixture` with token CSS injection so design tokens are always available:

```typescript
// packages/components/src/test-utils/create-fixture.ts
import { fixture, html as testHtml } from '@open-wc/testing';
import type { TemplateResult } from 'lit';

/**
 * Creates a fixture with Systema design tokens loaded.
 * Ensures token CSS custom properties resolve correctly in tests.
 */
export async function createFixture<T extends HTMLElement>(
  template: TemplateResult,
): Promise<T> {
  // Ensure tokens stylesheet is loaded
  if (!document.querySelector('link[data-systema-tokens]')) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = '/packages/css/dist/tokens.css';
    link.setAttribute('data-systema-tokens', '');
    document.head.appendChild(link);
    await new Promise((resolve) => {
      link.onload = resolve;
    });
  }
  return fixture<T>(template);
}
```

### 13.2 `pressKey`

Convenience wrapper around `sendKeys` for common key sequences:

```typescript
// packages/components/src/test-utils/press-key.ts
import { sendKeys } from '@web/test-runner-commands';

type KeyName =
  | 'Enter'
  | 'Space'
  | 'Escape'
  | 'Tab'
  | 'ArrowUp'
  | 'ArrowDown'
  | 'ArrowLeft'
  | 'ArrowRight'
  | 'Home'
  | 'End'
  | 'Backspace'
  | 'Delete';

/**
 * Focuses the element and presses a key.
 * Handles the common pattern of focus-then-press in a single call.
 */
export async function pressKey(el: HTMLElement, key: KeyName): Promise<void> {
  el.focus();
  await sendKeys({ press: key === 'Space' ? ' ' : key });
}

/**
 * Presses Tab with optional Shift modifier.
 */
export async function pressTab(options?: { shift?: boolean }): Promise<void> {
  if (options?.shift) {
    await sendKeys({ down: 'Shift' });
    await sendKeys({ press: 'Tab' });
    await sendKeys({ up: 'Shift' });
  } else {
    await sendKeys({ press: 'Tab' });
  }
}
```

### 13.3 `checkA11y`

Runs an axe-core audit with Systema-specific rule configuration:

```typescript
// packages/components/src/test-utils/check-a11y.ts
import { expect } from '@open-wc/testing';
import { axeReport } from '@open-wc/testing';

interface A11yOptions {
  /** Specific axe rules to enable (runs only these rules). */
  rules?: string[];
  /** Axe rules to disable. */
  disabledRules?: string[];
}

/**
 * Runs axe-core against an element with Systema defaults.
 * Throws on any violation.
 */
export async function checkA11y(
  el: HTMLElement,
  options?: A11yOptions,
): Promise<void> {
  if (options?.rules) {
    await axeReport(el, {
      rules: Object.fromEntries(
        options.rules.map((r) => [r, { enabled: true }]),
      ),
    });
  } else if (options?.disabledRules) {
    await axeReport(el, {
      rules: Object.fromEntries(
        options.disabledRules.map((r) => [r, { enabled: false }]),
      ),
    });
  } else {
    await expect(el).to.be.accessible();
  }
}
```

### 13.4 `waitForAnimation`

Waits for CSS transitions and animations to complete on an element:

```typescript
// packages/components/src/test-utils/wait-for-animation.ts

/**
 * Returns a promise that resolves when all CSS animations and
 * transitions on the element have finished.
 * Falls back to a timeout if no animations are running.
 */
export function waitForAnimation(
  el: HTMLElement,
  timeout = 1000,
): Promise<void> {
  return new Promise((resolve) => {
    const animations = el.getAnimations({ subtree: true });
    if (animations.length === 0) {
      resolve();
      return;
    }

    const timer = setTimeout(resolve, timeout);
    Promise.allSettled(animations.map((a) => a.finished)).then(() => {
      clearTimeout(timer);
      resolve();
    });
  });
}
```

### 13.5 `getComputedTokenValue`

Reads the resolved value of a CSS custom property (design token) from an element:

```typescript
// packages/components/src/test-utils/get-computed-token-value.ts

/**
 * Gets the computed value of a CSS custom property on an element.
 * Works across shadow DOM boundaries by accepting either the host
 * or an inner element.
 */
export function getComputedTokenValue(
  el: HTMLElement,
  tokenName: string,
): string {
  return getComputedStyle(el).getPropertyValue(tokenName).trim();
}

/**
 * Asserts that a token resolves to a non-empty value on the element.
 */
export function assertTokenResolved(
  el: HTMLElement,
  tokenName: string,
): void {
  const value = getComputedTokenValue(el, tokenName);
  if (!value) {
    throw new Error(
      `Token ${tokenName} did not resolve to a value on ${el.tagName}`,
    );
  }
}
```

---

## Complete Example: `sys-button.test.ts`

This is the full reference test file for `sys-button`, demonstrating every test category.

```typescript
// packages/components/src/button/button.test.ts
import { html, fixture, expect, oneEvent, aTimeout } from '@open-wc/testing';
import { sendKeys } from '@web/test-runner-commands';
import sinon from 'sinon';
import type { SysButton } from './button.js';
import './button.js';

describe('sys-button', () => {
  // ── Rendering ───────────────────────────────────────────

  describe('rendering', () => {
    it('renders a shadow root with a native button', async () => {
      const el = await fixture<SysButton>(
        html`<sys-button>Save</sys-button>`
      );
      expect(el.shadowRoot).to.exist;

      const button = el.shadowRoot!.querySelector('button');
      expect(button).to.exist;
    });

    it('renders default property values', async () => {
      const el = await fixture<SysButton>(
        html`<sys-button>Save</sys-button>`
      );
      expect(el.variant).to.equal('primary');
      expect(el.size).to.equal('md');
      expect(el.disabled).to.be.false;
      expect(el.loading).to.be.false;
    });

    it('renders slotted text as the button label', async () => {
      const el = await fixture<SysButton>(
        html`<sys-button>Save</sys-button>`
      );
      const slot = el.shadowRoot!.querySelector<HTMLSlotElement>('slot')!;
      const nodes = slot.assignedNodes({ flatten: true });
      const text = nodes.map((n) => n.textContent).join('').trim();
      expect(text).to.equal('Save');
    });
  });

  // ── Attributes and Properties ───────────────────────────

  describe('attributes and properties', () => {
    it('reflects variant attribute to property', async () => {
      const el = await fixture<SysButton>(
        html`<sys-button variant="secondary">Save</sys-button>`
      );
      expect(el.variant).to.equal('secondary');
      expect(el.getAttribute('variant')).to.equal('secondary');
    });

    it('updates attribute when property is set', async () => {
      const el = await fixture<SysButton>(
        html`<sys-button>Save</sys-button>`
      );
      el.variant = 'danger';
      await el.updateComplete;
      expect(el.getAttribute('variant')).to.equal('danger');
    });

    it('reflects size attribute to property', async () => {
      const el = await fixture<SysButton>(
        html`<sys-button size="lg">Save</sys-button>`
      );
      expect(el.size).to.equal('lg');
      expect(el.getAttribute('size')).to.equal('lg');
    });

    it('reflects disabled as a boolean attribute', async () => {
      const el = await fixture<SysButton>(
        html`<sys-button disabled>Save</sys-button>`
      );
      expect(el.disabled).to.be.true;
      expect(el.hasAttribute('disabled')).to.be.true;

      el.disabled = false;
      await el.updateComplete;
      expect(el.hasAttribute('disabled')).to.be.false;
    });

    it('reflects loading as a boolean attribute', async () => {
      const el = await fixture<SysButton>(
        html`<sys-button loading>Save</sys-button>`
      );
      expect(el.loading).to.be.true;
      expect(el.hasAttribute('loading')).to.be.true;
    });
  });

  // ── Disabled State ──────────────────────────────────────

  describe('disabled state', () => {
    it('sets aria-disabled on the inner button', async () => {
      const el = await fixture<SysButton>(
        html`<sys-button disabled>Save</sys-button>`
      );
      const button = el.shadowRoot!.querySelector('button')!;
      expect(button.getAttribute('aria-disabled')).to.equal('true');
    });

    it('does not fire click when disabled', async () => {
      const handler = sinon.spy();
      const el = await fixture<SysButton>(
        html`<sys-button disabled @click=${handler}>Save</sys-button>`
      );
      el.click();
      expect(handler).not.to.have.been.called;
    });

    it('remains focusable when disabled (aria-disabled pattern)', async () => {
      const el = await fixture<SysButton>(
        html`<sys-button disabled>Save</sys-button>`
      );
      el.focus();
      expect(document.activeElement).to.equal(el);
    });
  });

  // ── Loading State ───────────────────────────────────────

  describe('loading state', () => {
    it('sets aria-busy on the inner button', async () => {
      const el = await fixture<SysButton>(
        html`<sys-button loading>Save</sys-button>`
      );
      const button = el.shadowRoot!.querySelector('button')!;
      expect(button.getAttribute('aria-busy')).to.equal('true');
    });

    it('sets aria-disabled when loading', async () => {
      const el = await fixture<SysButton>(
        html`<sys-button loading>Save</sys-button>`
      );
      const button = el.shadowRoot!.querySelector('button')!;
      expect(button.getAttribute('aria-disabled')).to.equal('true');
    });

    it('preserves the button width during loading', async () => {
      const el = await fixture<SysButton>(
        html`<sys-button>Save changes</sys-button>`
      );
      const widthBefore = el.offsetWidth;

      el.loading = true;
      await el.updateComplete;
      const widthDuring = el.offsetWidth;

      expect(widthDuring).to.equal(widthBefore);
    });
  });

  // ── Events ──────────────────────────────────────────────

  describe('events', () => {
    it('dispatches click when the inner button is clicked', async () => {
      const el = await fixture<SysButton>(
        html`<sys-button>Save</sys-button>`
      );
      const button = el.shadowRoot!.querySelector('button')!;

      setTimeout(() => button.click());
      const event = await oneEvent(el, 'click');
      expect(event).to.exist;
    });

    it('dispatches click with composed: true', async () => {
      const el = await fixture<SysButton>(
        html`<sys-button>Save</sys-button>`
      );
      const button = el.shadowRoot!.querySelector('button')!;

      setTimeout(() => button.click());
      const event = await oneEvent(el, 'click');
      expect(event.composed).to.be.true;
    });

    it('does not dispatch click when loading', async () => {
      const handler = sinon.spy();
      const el = await fixture<SysButton>(
        html`<sys-button loading @click=${handler}>Save</sys-button>`
      );
      el.click();
      expect(handler).not.to.have.been.called;
    });
  });

  // ── Slots ───────────────────────────────────────────────

  describe('slots', () => {
    it('renders default slot content', async () => {
      const el = await fixture<SysButton>(
        html`<sys-button>Save</sys-button>`
      );
      const slot = el.shadowRoot!.querySelector<HTMLSlotElement>('slot:not([name])')!;
      const nodes = slot.assignedNodes({ flatten: true });
      expect(nodes.length).to.be.greaterThan(0);
    });

    it('renders icon-start slot', async () => {
      const el = await fixture<SysButton>(html`
        <sys-button>
          <sys-icon slot="icon-start" name="save"></sys-icon>
          Save
        </sys-button>
      `);
      const slot = el.shadowRoot!.querySelector<HTMLSlotElement>(
        'slot[name="icon-start"]'
      )!;
      const assigned = slot.assignedElements();
      expect(assigned).to.have.lengthOf(1);
      expect(assigned[0].tagName.toLowerCase()).to.equal('sys-icon');
    });

    it('renders icon-end slot', async () => {
      const el = await fixture<SysButton>(html`
        <sys-button>
          Submit
          <sys-icon slot="icon-end" name="arrow-right"></sys-icon>
        </sys-button>
      `);
      const slot = el.shadowRoot!.querySelector<HTMLSlotElement>(
        'slot[name="icon-end"]'
      )!;
      const assigned = slot.assignedElements();
      expect(assigned).to.have.lengthOf(1);
    });
  });

  // ── Keyboard Navigation ─────────────────────────────────

  describe('keyboard navigation', () => {
    it('activates on Enter', async () => {
      const handler = sinon.spy();
      const el = await fixture<SysButton>(
        html`<sys-button @click=${handler}>Save</sys-button>`
      );
      el.shadowRoot!.querySelector('button')!.focus();
      await sendKeys({ press: 'Enter' });
      expect(handler).to.have.been.calledOnce;
    });

    it('activates on Space', async () => {
      const handler = sinon.spy();
      const el = await fixture<SysButton>(
        html`<sys-button @click=${handler}>Save</sys-button>`
      );
      el.shadowRoot!.querySelector('button')!.focus();
      await sendKeys({ press: ' ' });
      expect(handler).to.have.been.calledOnce;
    });

    it('does not activate on Enter when disabled', async () => {
      const handler = sinon.spy();
      const el = await fixture<SysButton>(
        html`<sys-button disabled @click=${handler}>Save</sys-button>`
      );
      el.shadowRoot!.querySelector('button')!.focus();
      await sendKeys({ press: 'Enter' });
      expect(handler).not.to.have.been.called;
    });

    it('does not activate on Space when disabled', async () => {
      const handler = sinon.spy();
      const el = await fixture<SysButton>(
        html`<sys-button disabled @click=${handler}>Save</sys-button>`
      );
      el.shadowRoot!.querySelector('button')!.focus();
      await sendKeys({ press: ' ' });
      expect(handler).not.to.have.been.called;
    });

    it('is focusable via Tab', async () => {
      const el = await fixture<SysButton>(html`
        <div>
          <input id="before" />
          <sys-button>Save</sys-button>
        </div>
      `);
      const input = el.querySelector<HTMLInputElement>('#before')!;
      input.focus();
      await sendKeys({ press: 'Tab' });

      const button = el.querySelector('sys-button')!;
      expect(
        document.activeElement === button ||
        button.shadowRoot!.activeElement ===
          button.shadowRoot!.querySelector('button'),
      ).to.be.true;
    });
  });

  // ── Form Participation ──────────────────────────────────

  describe('form participation', () => {
    it('submits the parent form when type is submit', async () => {
      let submitted = false;
      const form = await fixture<HTMLFormElement>(html`
        <form @submit=${(e: Event) => { e.preventDefault(); submitted = true; }}>
          <sys-button type="submit">Submit</sys-button>
        </form>
      `);
      const button = form.querySelector<SysButton>('sys-button')!;
      button.click();
      await aTimeout(0);
      expect(submitted).to.be.true;
    });

    it('resets the parent form when type is reset', async () => {
      const form = await fixture<HTMLFormElement>(html`
        <form>
          <input name="field" value="original" />
          <sys-button type="reset">Reset</sys-button>
        </form>
      `);
      const input = form.querySelector<HTMLInputElement>('input')!;
      input.value = 'changed';

      const button = form.querySelector<SysButton>('sys-button')!;
      button.click();
      await aTimeout(0);
      expect(input.value).to.equal('original');
    });

    it('does not submit when disabled', async () => {
      let submitted = false;
      const form = await fixture<HTMLFormElement>(html`
        <form @submit=${(e: Event) => { e.preventDefault(); submitted = true; }}>
          <sys-button type="submit" disabled>Submit</sys-button>
        </form>
      `);
      const button = form.querySelector<SysButton>('sys-button')!;
      button.click();
      await aTimeout(0);
      expect(submitted).to.be.false;
    });
  });

  // ── Accessibility ───────────────────────────────────────

  describe('accessibility', () => {
    it('passes axe audit — primary variant', async () => {
      const el = await fixture(
        html`<sys-button variant="primary">Save</sys-button>`
      );
      await expect(el).to.be.accessible();
    });

    it('passes axe audit — secondary variant', async () => {
      const el = await fixture(
        html`<sys-button variant="secondary">Cancel</sys-button>`
      );
      await expect(el).to.be.accessible();
    });

    it('passes axe audit — ghost variant', async () => {
      const el = await fixture(
        html`<sys-button variant="ghost">More</sys-button>`
      );
      await expect(el).to.be.accessible();
    });

    it('passes axe audit — danger variant', async () => {
      const el = await fixture(
        html`<sys-button variant="danger">Delete</sys-button>`
      );
      await expect(el).to.be.accessible();
    });

    it('passes axe audit when disabled', async () => {
      const el = await fixture(
        html`<sys-button disabled>Save</sys-button>`
      );
      await expect(el).to.be.accessible();
    });

    it('passes axe audit when loading', async () => {
      const el = await fixture(
        html`<sys-button loading>Save</sys-button>`
      );
      await expect(el).to.be.accessible();
    });

    it('has implicit button role', async () => {
      const el = await fixture<SysButton>(
        html`<sys-button>Save</sys-button>`
      );
      const button = el.shadowRoot!.querySelector('button')!;
      // Native <button> has implicit role="button"
      expect(button.tagName.toLowerCase()).to.equal('button');
    });

    it('exposes aria-pressed for toggle buttons', async () => {
      const el = await fixture<SysButton>(
        html`<sys-button aria-pressed="false">Bold</sys-button>`
      );
      expect(el.getAttribute('aria-pressed')).to.equal('false');
    });

    it('exposes aria-expanded when controlling a disclosure', async () => {
      const el = await fixture<SysButton>(
        html`<sys-button aria-expanded="false" aria-controls="menu-1">
          Options
        </sys-button>`
      );
      expect(el.getAttribute('aria-expanded')).to.equal('false');
    });
  });

  // ── CSS Custom Properties ───────────────────────────────

  describe('css custom properties', () => {
    it('applies variant-specific token to background', async () => {
      const el = await fixture<SysButton>(
        html`<sys-button variant="primary">Save</sys-button>`
      );
      const button = el.shadowRoot!.querySelector('button')!;
      const bg = getComputedStyle(button).backgroundColor;
      // Primary variant should have a non-transparent background
      expect(bg).to.not.equal('rgba(0, 0, 0, 0)');
    });

    it('responds to --sys-button-border-radius override', async () => {
      const el = await fixture<SysButton>(html`
        <sys-button style="--sys-button-border-radius: 0px">Save</sys-button>
      `);
      const button = el.shadowRoot!.querySelector('button')!;
      const radius = getComputedStyle(button).borderRadius;
      expect(radius).to.equal('0px');
    });

    it('uses size token for padding', async () => {
      const sm = await fixture<SysButton>(
        html`<sys-button size="sm">Small</sys-button>`
      );
      const lg = await fixture<SysButton>(
        html`<sys-button size="lg">Large</sys-button>`
      );
      const smPadding = parseFloat(
        getComputedStyle(sm.shadowRoot!.querySelector('button')!).paddingInline,
      );
      const lgPadding = parseFloat(
        getComputedStyle(lg.shadowRoot!.querySelector('button')!).paddingInline,
      );
      expect(lgPadding).to.be.greaterThan(smPadding);
    });

    it('applies reduced opacity when disabled', async () => {
      const el = await fixture<SysButton>(
        html`<sys-button disabled>Save</sys-button>`
      );
      const opacity = parseFloat(getComputedStyle(el).opacity);
      expect(opacity).to.be.lessThan(1);
    });
  });
});
```
