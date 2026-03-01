# Build Process: How We Actually Build Systema

## The Problem With Most Design System Projects

Most design system projects die from one of three things:
1. **Design forever, build never** -- perfect specs, no components
2. **Hack it together, regret later** -- fast but fragile, every token change breaks everything
3. **Boil the ocean** -- try to build every component at once, finish nothing

We avoid all three with a disciplined process: **spec-driven, phase-gated, test-first, team-built.**

---

## 1. Philosophy

- **Spec-driven development**: Every task references a specific spec document. No guessing, no improvising. The specs in `docs/specs/` are the source of truth for what gets built. If the spec does not define it, do not build it. If the spec is wrong, fix the spec first.
- **Test-first**: Write tests before implementation. Tests are documentation. Tests are acceptance criteria made executable. A component without tests is not a component.
- **Small, complete units**: Each task produces a working, tested artifact. No half-built components. No "I'll add the disabled state later." Every task ships something that passes all quality gates on its own.
- **Quality gates**: Hard pass/fail criteria between phases. No moving forward with broken builds. No exceptions. No "we'll fix it in the next phase."
- **Parallel by default**: Structure work so multiple agents can build simultaneously. Different agents work on different packages or different components. Directory-level isolation prevents conflicts.

---

## 2. Task Template

Every task in the roadmap follows this template. No task is assigned without ALL fields filled in.

```
Task ID:            [Phase number + letter, e.g., 1A]
Title:              [Imperative verb phrase]
Phase:              [0-7]
Spec Reference:     [Which spec doc(s) to read]
Depends On:         [Blocking task IDs]
Blocks:             [Task IDs that depend on this]

Inputs:
  - [Spec files to read]
  - [Existing code to understand]

Outputs:
  - [Files created/modified]
  - [Tests written]
  - [Documentation updated]

Acceptance Criteria:
  [ ] [Specific, testable criterion]
  [ ] [Another criterion]
  [ ] Tests pass
  [ ] axe-core zero violations (for components)
  [ ] TypeScript compiles with no errors
  [ ] Bundle size within budget

Test Requirements:
  - Unit tests for [specific behaviors]
  - Accessibility tests (axe-core)
  - Edge cases: [list specific cases]
```

### Task Sizing Rules

**Too big**: "Implement all form components" -- break into one task per component.

**Too small**: "Add the disabled CSS to sys-button" -- this is part of implementing sys-button.

**Right size**: "Implement sys-button with all variants, sizes, states, form participation, and tests" -- 2-4 hours of focused work.

**Rule of thumb**: A task should produce 200-800 lines of implementation code + 200-500 lines of tests.

A good task is:
- **Completable in 2-4 hours of agent work** (one focused session)
- **Independently testable** (has its own tests, can be verified without running the whole system)
- **Spec-referenced** (points at a specific section of a spec doc)
- **Clear acceptance criteria** (an agent knows when it is done)

### Example Task: Implement sys-button

```
Task ID:            1A
Title:              Implement sys-button with all variants, sizes, and states
Phase:              1
Spec Reference:     docs/specs/foundation-components.md (sys-button section)
                    docs/specs/cross-component-patterns.md
                    docs/specs/design-token-systems.md
Depends On:         0E (packages/core), 0F (packages/css tokens)
Blocks:             1D (Storybook), 1F (CEM)

Inputs:
  - docs/specs/foundation-components.md -- full sys-button spec
  - docs/specs/cross-component-patterns.md -- naming, events, slots, class structure
  - packages/core/src/ -- base classes, mixins
  - packages/css/dist/tokens.css -- design token custom properties

Outputs:
  - packages/components/src/button/sys-button.ts
  - packages/components/src/button/sys-button.styles.ts
  - packages/components/src/button/sys-button.test.ts
  - packages/components/src/button/index.ts

Acceptance Criteria:
  [ ] Renders all 4 variants (primary, secondary, ghost, danger)
  [ ] Renders all 3 sizes (sm, md, lg)
  [ ] Disabled state uses aria-disabled, stays in tab order
  [ ] Loading state shows spinner, sets aria-busy
  [ ] Toggle mode (pressed) works with aria-pressed
  [ ] Disclosure mode (expanded) works with aria-expanded
  [ ] Link mode (href) renders <a> instead of <button>
  [ ] Form participation via ElementInternals (name, value, submit, reset)
  [ ] Fires sys-press and sys-toggle custom events
  [ ] Suppresses events when disabled or loading
  [ ] All CSS custom properties from spec are implemented
  [ ] All slots (default, icon-start, icon-end) work
  [ ] All parts (button, label, icon-start, icon-end, spinner) exposed
  [ ] Keyboard: Enter and Space activate
  [ ] axe-core zero violations
  [ ] TypeScript compiles with no errors
  [ ] Bundle size < 2 KB gzipped

Test Requirements:
  - Unit tests for every attribute/property
  - Event tests (sys-press, sys-toggle, click suppression)
  - Keyboard tests (Enter, Space)
  - Accessibility tests (axe-core for each variant, disabled, loading)
  - Form participation tests (submit, reset, validation)
  - Slot tests (default, icon-start, icon-end)
  - Edge cases: icon-only with aria-label, target="_blank" auto-rel
```

---

## 3. Team Structure

### For a Phase (2-4 agents)

```
Team Lead (orchestrator)
  |-- Builder Agent A (implementation)
  |   Works on independent components/packages
  |-- Builder Agent B (implementation)
  |   Works on different components/packages in parallel
  |-- Test Agent (optional, for complex phases)
  |   Writes integration tests, cross-component tests, visual regression
  |-- Review Agent (optional)
      Spec compliance, code quality, consistency checks
```

### Role Responsibilities

**Team Lead (Orchestrator):**
- Breaks phase into tasks using the task template
- Assigns tasks to agents based on dependencies
- Modifies shared files (package.json, turbo.json, tsconfig.json)
- Reviews PRs and merges to main
- Runs quality gate checks at phase end
- Resolves spec ambiguities

**Builder Agent:**
- Reads task spec reference documents before writing any code
- Implements component/feature following `cross-component-patterns.md`
- Writes unit tests first (95%+ coverage target)
- Writes Storybook stories for all variants and states
- Runs full quality checks before marking complete (`pnpm build && pnpm test && pnpm lint && pnpm typecheck`)
- Commits with descriptive messages following conventions
- Creates PR when task is complete

**Test Agent:**
- Writes integration tests that span multiple components
- Runs cross-browser tests (Chromium, Firefox, WebKit)
- Runs accessibility audits on all components
- Writes visual regression tests with Playwright screenshots
- Reports failures as new tasks with reproduction steps

**Review Agent:**
- Verifies spec compliance against `docs/specs/` documents
- Checks naming convention consistency against `cross-component-patterns.md`
- Verifies all ARIA attributes, keyboard interactions, and events from spec
- Checks bundle size against performance budgets in `engineering-strategy.md`
- Verifies CSS custom property naming follows the three-tier convention

### Parallel Work Rules

```
CAN run in parallel:
  - Builder A on sys-button + Builder B on sys-icon
    (different component directories, no shared files)
  - Builder on component + Test agent writing integration tests
    (as long as interfaces are agreed upfront)
  - Multiple builders on different packages
    (e.g., packages/tokens and packages/components)

CANNOT run in parallel:
  - Two builders editing the same component directory
  - Two agents modifying shared config files (package.json, turbo.json)
  - Tasks with dependency edges between them
  - Builder implementing + reviewer reviewing the same task
```

---

## 4. Git Workflow with Worktrees

### Why Worktrees

Each agent works in an isolated git worktree so they can:
- Build and test independently without interfering with other agents
- Create focused PRs for individual tasks
- Run the full test suite in their own working directory
- Avoid merge conflicts by working in separate directories

### Worktree Pattern

```
main branch <-- stable, all quality gates pass
  |-- phase-0/0C-color-engine     (Agent A's worktree)
  |-- phase-0/0D-token-pipeline   (Agent B's worktree)
  |-- phase-0/0E-core-base-class  (Agent C's worktree)
```

### Creating a Worktree

```bash
# From the main repo
git worktree add .claude/worktrees/1A-sys-button -b phase-1/1A-sys-button

# Agent works in: .claude/worktrees/1A-sys-button/
cd .claude/worktrees/1A-sys-button/
pnpm install
```

### Multiple Agents Working Simultaneously

```
Agent A: .claude/worktrees/1A-sys-button/    (packages/components/src/button/)
Agent B: .claude/worktrees/1B-sys-icon/      (packages/icons/ + packages/components/src/icon/)
Agent C: .claude/worktrees/1C-visually-hidden/ (packages/components/src/visually-hidden/)
```

No conflicts because each agent touches different directories.

### Branch Naming Convention

```
phase-{N}/{task-id}-{short-description}
```

Examples:
- `phase-0/0C-color-engine`
- `phase-1/1A-sys-button`
- `phase-2/2A-sys-input`

### Merge Strategy

1. Agent completes task in worktree branch
2. Agent runs all quality checks: `pnpm build && pnpm test && pnpm lint && pnpm typecheck`
3. Agent creates PR against `main`: `gh pr create --base main --head phase-1/1A-sys-button`
4. CI runs the full pipeline (build, test, lint, typecheck, bundle size)
5. Team lead reviews and merges (squash merge)
6. Clean up worktree: `git worktree remove .claude/worktrees/1A-sys-button`
7. Next phase starts only after quality gate passes on main

### Conflict Prevention

- Each agent works on different packages/components (directory-level isolation)
- Shared files (`package.json`, `turbo.json`, `tsconfig.json`) only modified by team lead
- Token files only modified by the token pipeline task
- If two agents need to touch the same file, serialize those tasks -- never parallelize them

---

## 5. Component Implementation Checklist

When implementing ANY `sys-*` component, follow this exact checklist. This is the definitive process. No shortcuts.

### Before Writing Code

- [ ] Read the component spec in `docs/specs/` (e.g., `foundation-components.md` for sys-button)
- [ ] Read `docs/specs/cross-component-patterns.md` (naming conventions, events, slots, class structure, behavioral patterns)
- [ ] Read `docs/specs/design-token-systems.md` (which tokens to use, fallback chain)
- [ ] Read `docs/specs/engineering-strategy.md` Section 3 (performance budgets for this component)
- [ ] Check if this component depends on other components (composition map in patterns spec)
- [ ] Check if this component is form-associated (requires `ElementInternals`)

### File Structure

Every component follows this structure. No exceptions.

```
packages/components/src/[component-name]/
  sys-[name].ts           -- Component class (behavior + template)
  sys-[name].styles.ts    -- Styles (css tagged template)
  sys-[name].test.ts      -- Tests (WTR + @open-wc/testing)
  index.ts                -- Public exports + type re-exports
```

Compound components add files for sub-elements in the same directory:

```
packages/components/src/menu/
  sys-menu.ts
  sys-menu-item.ts
  sys-menu-group.ts
  sys-menu-separator.ts
  sys-menu.styles.ts
  sys-menu-item.styles.ts
  sys-menu.test.ts
  index.ts
```

### Implementation Order

1. **Types and interfaces first** -- Define the public API (properties, events, type unions)
2. **Tests second** -- Write failing tests for every acceptance criterion
3. **Styles third** -- CSS using design tokens, `@layer components`
4. **Component fourth** -- Lit class implementing the spec, following the class structure from `cross-component-patterns.md` Section 1.3
5. **Stories fifth** -- Storybook stories showing all variants, sizes, and states
6. **Documentation sixth** -- Update component documentation if needed

### Code Patterns (Non-Negotiable)

Every component follows this exact class structure from `cross-component-patterns.md`:

```typescript
// --- Imports -----------------------------------------------
import { LitElement, html, nothing } from 'lit';
import { customElement, property, state, query } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { styles } from './sys-[name].styles.js';

// --- Types -------------------------------------------------
export type Sys[Name]Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type Sys[Name]Size = 'sm' | 'md' | 'lg';

// --- Component ---------------------------------------------
@customElement('sys-[name]')
export class Sys[Name] extends LitElement {

  // -- Static -----------------------------------------------
  static readonly formAssociated = true;  // Only for form components
  static override styles = styles;

  // -- ElementInternals (form components only) --------------
  readonly #internals = this.attachInternals();

  // -- Reactive Properties (@property) ----------------------
  @property({ reflect: true })
  accessor variant: Sys[Name]Variant = 'primary';

  @property({ reflect: true })
  accessor size: Sys[Name]Size = 'md';

  @property({ type: Boolean, reflect: true })
  accessor disabled = false;

  @property({ type: Boolean, reflect: true })
  accessor loading = false;

  // -- Internal State (@state) ------------------------------
  @state()
  private accessor _hasIconStart = false;

  // -- Queries (@query) -------------------------------------
  @query('[part="button"]')
  private accessor _buttonEl!: HTMLButtonElement;

  // -- Lifecycle --------------------------------------------
  override connectedCallback(): void {
    super.connectedCallback();
    // Set up event listeners, observers, external integrations.
  }

  override disconnectedCallback(): void {
    // Tear down event listeners, observers, external integrations.
    super.disconnectedCallback();
  }

  override firstUpdated(): void {
    // One-time DOM setup after first render.
  }

  override updated(changed: Map<string, unknown>): void {
    // React to specific property changes.
  }

  // -- Form Callbacks (form-associated only) ----------------
  formResetCallback(): void { /* ... */ }
  formStateRestoreCallback(state: string): void { /* ... */ }
  formDisabledCallback(disabled: boolean): void { /* ... */ }

  // -- Public Methods ---------------------------------------
  focus(options?: FocusOptions): void {
    this._buttonEl?.focus(options);
  }

  // -- Private Methods --------------------------------------
  #handleClick(event: Event): void { /* ... */ }

  #handleSlotChange(event: Event): void {
    const slot = event.target as HTMLSlotElement;
    this._hasIconStart = slot.assignedNodes().length > 0;
  }

  // -- Render -----------------------------------------------
  override render() {
    return html`
      <button
        part="button"
        class=${classMap({ loading: this.loading })}
        ?disabled=${this.disabled}
        aria-disabled=${this.disabled || nothing}
        aria-busy=${this.loading || nothing}
        @click=${this.#handleClick}
      >
        <span part="label">
          <slot></slot>
        </span>
      </button>
    `;
  }
}

// --- Declaration -------------------------------------------
declare global {
  interface HTMLElementTagNameMap {
    'sys-[name]': Sys[Name];
  }
}
```

Key requirements from the class template:
- Use `accessor` keyword with decorators (Lit 3 standard decorators)
- Use `#` private methods (not `_handle` prefix -- true private fields)
- Use `nothing` from Lit for conditional attribute rendering (not empty strings)
- Use `reflect: true` for attributes that should appear in HTML
- Use `override` keyword for lifecycle methods
- Include `HTMLElementTagNameMap` declaration for TypeScript consumers
- `disconnectedCallback` must clean up ALL observers, controllers, and listeners

### Styles Patterns (Non-Negotiable)

```typescript
// sys-[name].styles.ts
import { css } from 'lit';

export const styles = css`
  :host {
    display: inline-flex;
    /* Component-level custom property defaults */
  }

  :host([disabled]) {
    pointer-events: none;
    opacity: var(--sys-[name]-disabled-opacity, 0.5);
    cursor: var(--sys-[name]-disabled-cursor, not-allowed);
  }

  /* Use logical properties for RTL support */
  [part="button"] {
    padding-inline: var(--sys-[name]-padding-x);
    padding-block: var(--sys-[name]-padding-y);
    border-start-start-radius: var(--sys-[name]-radius);
  }

  /* Reduced motion */
  @media (prefers-reduced-motion: reduce) {
    :host {
      transition-duration: 0.01ms !important;
      animation-duration: 0.01ms !important;
    }
  }

  /* Forced colors (Windows High Contrast) */
  @media (forced-colors: active) {
    [part="button"] {
      border: 1px solid ButtonText;
    }
    :host([disabled]) [part="button"] {
      border-color: GrayText;
      color: GrayText;
    }
  }
`;
```

Key requirements:
- Use CSS custom properties from the design token system (three-tier fallback chain)
- Use logical properties exclusively (`padding-inline`, `margin-block`, `inset-inline-start`) -- never physical properties (`padding-left`, `margin-top`)
- Include `@media (prefers-reduced-motion: reduce)` for all animations/transitions
- Include `@media (forced-colors: active)` for Windows High Contrast Mode support
- No `z-index` values outside the defined scale
- No magic numbers -- use tokens

### Test Patterns (Non-Negotiable)

```typescript
import { html, fixture, expect, oneEvent } from '@open-wc/testing';
import { sendKeys } from '@web/test-runner-commands';
import sinon from 'sinon';
import type { SysButton } from './sys-button.js';
import './sys-button.js';

describe('sys-button', () => {

  // --- Rendering ---

  it('renders with default values', async () => {
    const el = await fixture<SysButton>(html`<sys-button>Click me</sys-button>`);
    expect(el).to.exist;
    expect(el.variant).to.equal('primary');
    expect(el.size).to.equal('md');
    expect(el.disabled).to.be.false;
    expect(el.loading).to.be.false;
  });

  // --- Attributes & Properties ---

  it('reflects variant attribute to property', async () => {
    const el = await fixture<SysButton>(
      html`<sys-button variant="secondary">Test</sys-button>`
    );
    expect(el.variant).to.equal('secondary');
    expect(el.getAttribute('variant')).to.equal('secondary');
  });

  // --- Disabled State ---

  it('sets aria-disabled on inner button when disabled', async () => {
    const el = await fixture<SysButton>(
      html`<sys-button disabled>Disabled</sys-button>`
    );
    const button = el.shadowRoot!.querySelector('button')!;
    expect(button.getAttribute('aria-disabled')).to.equal('true');
  });

  it('does not emit events when disabled', async () => {
    const handler = sinon.spy();
    const el = await fixture<SysButton>(
      html`<sys-button disabled @click=${handler}>Disabled</sys-button>`
    );
    el.click();
    expect(handler).not.to.have.been.called;
  });

  // --- Events ---

  it('emits sys-press on click', async () => {
    const el = await fixture<SysButton>(html`<sys-button>Click</sys-button>`);
    const button = el.shadowRoot!.querySelector('button')!;
    setTimeout(() => button.click());
    const event = await oneEvent(el, 'sys-press');
    expect(event).to.exist;
  });

  // --- Keyboard ---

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

  // --- Accessibility ---

  it('has correct ARIA role', async () => {
    const el = await fixture<SysButton>(html`<sys-button>Test</sys-button>`);
    const button = el.shadowRoot!.querySelector('button')!;
    // <button> has implicit role="button" -- no explicit role needed
    expect(button.tagName.toLowerCase()).to.equal('button');
  });

  it('passes axe-core audit', async () => {
    const el = await fixture<SysButton>(
      html`<sys-button variant="primary">Accessible</sys-button>`
    );
    await expect(el).to.be.accessible();
  });

  it('passes axe-core audit when disabled', async () => {
    const el = await fixture<SysButton>(
      html`<sys-button disabled>Disabled</sys-button>`
    );
    await expect(el).to.be.accessible();
  });

  // --- Form Participation (if applicable) ---

  it('submits form data with name and value', async () => {
    const form = await fixture<HTMLFormElement>(html`
      <form>
        <sys-button type="submit" name="action" value="save">Save</sys-button>
      </form>
    `);
    const formData = new FormData(form);
    expect(formData.get('action')).to.equal('save');
  });

  it('resets value on form reset', async () => {
    const form = await fixture<HTMLFormElement>(html`
      <form>
        <sys-button type="submit" name="action" value="initial">Submit</sys-button>
      </form>
    `);
    const button = form.querySelector<SysButton>('sys-button')!;
    button.value = 'changed';
    form.reset();
    await button.updateComplete;
    expect(button.value).to.equal('initial');
  });

  // --- Slots ---

  it('renders slotted content', async () => {
    const el = await fixture<SysButton>(html`
      <sys-button>
        <span slot="icon-start">*</span>
        Save
      </sys-button>
    `);
    const slot = el.shadowRoot!.querySelector('slot[name="icon-start"]') as HTMLSlotElement;
    const assigned = slot.assignedNodes({ flatten: true });
    expect(assigned.length).to.be.greaterThan(0);
  });
});
```

Key testing requirements:
- Every test file must have an axe-core accessibility audit: `await expect(el).to.be.accessible()`
- Test every visual state: default, hover, focus, active, disabled, loading
- Test every variant and size
- Test keyboard interactions using `sendKeys` from `@web/test-runner-commands`
- Test slot content rendering
- Test event emission and suppression
- Test form participation for form-associated components

---

## 6. Session Workflow

### Starting a Session

```
1. Read CLAUDE.md (project context, decisions, conventions)
2. Run `pnpm install && pnpm build` to verify project state
3. Check the roadmap/task list -- find your assigned task or claim the next available one
4. Read the task's spec reference documents (ALWAYS read before writing code)
5. Create a worktree branch: phase-{N}/{task-id}-{description}
6. Begin work following the implementation order in Section 5
```

### During a Session: The Build Loop

```
1. SPEC CHECK -- Read the relevant spec sections. Understand the full API surface.
2. WRITE TESTS FIRST -- Write failing tests for every acceptance criterion.
3. IMPLEMENT -- Write code until tests pass. Reference the spec continuously.
4. SELF-CHECK:
   [ ] All tests pass?              pnpm test
   [ ] Lint clean?                  pnpm lint
   [ ] TypeScript clean?            pnpm typecheck
   [ ] Bundle size within budget?   pnpm size
   [ ] Build succeeds?              pnpm build
5. COMMIT -- Commit with a descriptive message following conventions.
6. REPEAT -- Pick up the next piece of the task or move to the next task.
```

### Ending a Session

```
1. All tests pass? If not, DO NOT stop -- fix them.
2. Lint passes? Fix any issues.
3. Typecheck passes? Fix any issues.
4. Build succeeds? Fix any issues.
5. Commit all work with clear message
6. Push branch
7. Create PR if task is complete
8. Mark task as completed in the roadmap/task list
9. Note any spec deviations or concerns for team lead
```

### Commit Conventions

```
feat(button): implement sys-button with all variants and sizes
test(button): add sys-button accessibility and keyboard tests
fix(input): correct aria-invalid state on validation
chore: scaffold packages/components with Vite library mode
docs(button): add sys-button Storybook stories
refactor(core): extract form mixin from sys-input
style(tokens): regenerate CSS custom properties from DTCG source
perf(dialog): defer focus-trap setup to first open
```

Format: `type(scope): description`

Types: `feat`, `fix`, `test`, `chore`, `docs`, `refactor`, `style`, `perf`

Scope: the component name (without `sys-` prefix) or package name.

Rules:
- Use imperative mood ("implement", not "implemented" or "implements")
- First line under 72 characters
- Reference task ID in the body if helpful: `Task: 1A`

---

## 7. Quality Standards

### Every Component Must Have

- [ ] 95%+ line coverage, 90%+ branch coverage
- [ ] Zero axe-core violations (tested for every variant and state)
- [ ] All keyboard interactions from spec implemented and tested
- [ ] All ARIA attributes from spec implemented and tested
- [ ] All CSS custom properties from spec implemented with three-tier fallback chain
- [ ] All slots from spec implemented and tested
- [ ] All events from spec implemented and tested (including suppression when disabled/loading)
- [ ] All visual states: variants, sizes, disabled, loading, error, focus, hover, active
- [ ] Reduced motion support (`@media (prefers-reduced-motion: reduce)`)
- [ ] RTL support (logical properties only -- no `left`, `right`, `top`, `bottom` in CSS)
- [ ] Forced colors support (`@media (forced-colors: active)`)
- [ ] Storybook stories for every variant, size, and notable state combination
- [ ] TypeScript types exported (component class + type unions)
- [ ] `HTMLElementTagNameMap` declaration for IDE autocompletion
- [ ] Bundle size within budget (see `engineering-strategy.md` Section 3)
- [ ] No `document.querySelector` or `window.*` in `render()` (SSR-safe)
- [ ] Proper cleanup in `disconnectedCallback` (observers, controllers, listeners)

### Every PR Must Pass

- [ ] `pnpm build` -- zero errors
- [ ] `pnpm test` -- zero failures, coverage thresholds met
- [ ] `pnpm lint` -- zero warnings
- [ ] `pnpm typecheck` -- zero errors
- [ ] Bundle size check -- within budget
- [ ] CEM generation -- no API drift (Custom Elements Manifest stays in sync)

### Coverage Thresholds (from engineering-strategy.md)

| Package | Line | Branch | Function |
|---------|------|--------|----------|
| `packages/components` | 95% | 90% | 95% |
| `packages/core` | 95% | 90% | 95% |
| `packages/tokens` | 90% | 85% | 90% |
| `tools/color-engine` | 95% | 90% | 95% |
| `packages/cli` | 85% | 80% | 85% |

### Performance Budgets (from engineering-strategy.md)

| Component | JS Budget (gzipped) |
|-----------|-------------------|
| `sys-button` | < 2 KB |
| `sys-input` | < 3 KB |
| `sys-dialog` | < 3 KB |
| `sys-select` | < 5 KB |
| `sys-tabs` | < 4 KB |
| `sys-tooltip` | < 2 KB |
| `sys-accordion` | < 3 KB |
| Design tokens CSS | < 4 KB |
| Full CSS bundle | < 15 KB |
| Full component bundle | < 45 KB |

---

## 8. Quality Gates

Every phase has a quality gate. You cannot pass without ALL criteria met.

### Gate Structure

```
QUALITY GATE CHECKLIST
-----------------------

[ ] All tests pass (zero failures)
[ ] No known bugs in the backlog for this phase
[ ] All spec items for this phase are implemented
[ ] Coverage thresholds met for all packages
[ ] All public APIs have TypeScript types exported
[ ] Lint clean (zero warnings)
[ ] TypeScript clean (zero errors)
[ ] Build succeeds
[ ] Bundle sizes within budget
[ ] CEM (Custom Elements Manifest) is current
[ ] axe-core zero violations on all components
[ ] Storybook stories exist for all components
[ ] Cross-browser tests pass (Chromium, Firefox, WebKit)
[ ] Spec deviations documented with rationale
```

### Gate Review Process

1. **Self-check** -- Run the full checklist against main branch
2. **Demo** -- Open Storybook and visually verify every component from this phase
3. **Adversarial testing** -- Try to break things: rapid clicks while loading, disabled + form submit, RTL + icon slots, forced colors mode
4. **Spec compliance** -- Walk through each spec doc section, verify every attribute/event/slot/part
5. **Sign-off** -- Only then move to next phase

---

## 9. Dependency Graph for Parallel Work

### Phase 0: Foundation (Infrastructure)

```
0A: Monorepo scaffold (MUST be first)
    |
    |-- 0B: CI setup (depends on 0A)
    |
    |-- 0C: Color engine (can start after 0A)
    |   |
    |   +-- 0D: Token pipeline (depends on 0C for color token generation)
    |       |
    |       +-- 0F: packages/css (depends on 0D for generated tokens)
    |
    +-- 0E: packages/core (can start after 0A, no deps on tokens)
```

Parallel opportunities in Phase 0:
- **0C** (color engine) and **0E** (core package) can run in parallel after 0A
- **0B** (CI) can run in parallel with 0C and 0E
- **0D** (token pipeline) must wait for 0C
- **0F** (CSS package) must wait for 0D

### Phase 1: Foundation Components

```
1A: sys-button (depends on core + tokens)  --|
1B: sys-icon (depends on core + tokens)     --+-- all three parallel
1C: sys-visually-hidden (depends on core)   --|

1D: Storybook setup (after any component exists)
1E: Testing infrastructure (can start with 0E, ready for 1A)
1F: CEM pipeline (after any component exists)
```

Parallel opportunities in Phase 1:
- **1A**, **1B**, and **1C** are fully independent -- three agents, three components
- **1D**, **1E**, **1F** can start as soon as one component exists

### Phase 2: Form Components

```
2A: sys-input (depends on core + tokens)         --|
2B: sys-textarea (depends on core + tokens)       --+-- all parallel
2C: sys-checkbox (depends on core + tokens)       --|
2D: sys-radio-group (depends on core + tokens)    --|
2E: sys-select (depends on core + tokens + icon)  --+-- after sys-icon
2F: sys-switch (depends on core + tokens)         --|
2G: sys-slider (depends on core + tokens)         --|
```

### General Rule

If two tasks touch different directories under `packages/`, they can run in parallel. If they share any files, serialize them.

---

## 10. When Things Go Wrong

### Test Failures

- Fix them. Do not skip tests. Do not use `.skip` or `xit`.
- If a test reveals a spec issue, note the issue and create a task to update the spec. But still fix the test to match current behavior and add a `// TODO: spec issue -- see task X` comment.
- If a test is flaky, fix the flakiness. Do not retry in a loop. Flaky tests are bugs.

### Spec Ambiguity

- Check `docs/specs/cross-component-patterns.md` first -- it codifies the rules all components share.
- Check existing implemented components for precedent.
- Check the W3C ARIA Authoring Practices Guide for the relevant pattern.
- If still unclear, document the ambiguity and make a reasonable choice. Note the decision with a `// Decision: [rationale]` comment. Create a task for the team lead to review.

### Dependency Issues

- If your task depends on something not yet built, stub it.
- Create an interface/type for the dependency so your code compiles.
- Mark the stub clearly: `// TODO: replace when task {task-id} completes`
- Write your tests against the interface, not the stub implementation.
- When the real dependency lands, remove the stub and verify tests still pass.

### Build Failures

- Do not push broken builds. Fix the issue before committing.
- If you cannot fix it, do not commit. Note the problem in your task and ask for help.
- Never `git push --force` to work around a CI failure.
- If CI fails on something that passes locally, investigate the environment difference (browser versions, Node version, platform).

### Merge Conflicts

- If your worktree branch conflicts with main, rebase onto main: `git rebase main`
- Resolve conflicts carefully. Re-run the full test suite after resolving.
- If the conflict is in a shared file (package.json, etc.), coordinate with the team lead.
- Never blindly accept "ours" or "theirs" -- understand what changed.

---

## 11. The Meta-Process

For each phase, the overall process is:

```
1. PLAN    -- Break the phase into tasks using the task template.
             Set dependencies. Write acceptance criteria.
2. ASSIGN  -- Assign tasks to agents based on the dependency graph.
             Maximize parallelism.
3. BUILD   -- Agents execute tasks using the build loop (Section 6).
             Each agent in their own worktree.
4. REVIEW  -- PRs reviewed for spec compliance, quality, consistency.
5. MERGE   -- Squash merge completed tasks to main.
6. GATE    -- Run the full quality gate checklist (Section 8).
7. RETRO   -- What worked? What was unclear in the specs?
             What tests caught real bugs? Update process.
8. NEXT    -- Only after the gate passes, begin the next phase.
```

This is not glamorous. It is not novel. It is disciplined execution of well-specified tasks with hard quality gates. That is how you build a design system that lasts.
