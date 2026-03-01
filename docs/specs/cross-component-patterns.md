# Cross-Component Patterns & Consistency Specification

This is the definitive consistency guide for Systema. Read this document before implementing or modifying any component. It codifies every naming convention, behavioral contract, composition pattern, and structural requirement that all `sys-*` components must follow. No component specification may deviate from the rules defined here.

---

## 1. Canonical Component Template

### 1.1 File Structure

Every component lives in its own directory under `src/components/`. The directory name matches the component name (without the `sys-` prefix).

```
src/components/
  button/
    button.ts              # Component class (behavior + template)
    button.styles.ts       # Styles as tagged template literal (css`...`)
    button.test.ts         # Tests (Vitest + @open-wc/testing)
    index.ts               # Public exports
  dialog/
    dialog.ts
    dialog.styles.ts
    dialog.test.ts
    index.ts
```

**Compound components** (components with child sub-elements) add files for each sub-element in the same directory:

```
src/components/
  menu/
    menu.ts                # sys-menu
    menu-item.ts           # sys-menu-item
    menu-group.ts          # sys-menu-group
    menu-separator.ts      # sys-menu-separator
    menu.styles.ts         # Shared styles (or split per sub-element)
    menu-item.styles.ts
    menu.test.ts
    index.ts               # Exports all sub-elements
```

### 1.2 index.ts Pattern

The barrel file exports the component class and re-exports types:

```typescript
export { SysButton } from './button.js';
export type { SysButtonVariant, SysButtonSize } from './button.js';
```

Importing the module registers the custom element as a side effect (via `@customElement` in the class file).

### 1.3 Class Structure

Every component class follows this exact section order. Do not reorder sections.

```typescript
// ─── Imports ───────────────────────────────────────────
import { LitElement, html, nothing } from 'lit';
import { customElement, property, state, query } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { styles } from './button.styles.js';

// ─── Types ─────────────────────────────────────────────
export type SysButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type SysButtonSize = 'sm' | 'md' | 'lg';

// ─── Component ─────────────────────────────────────────
@customElement('sys-button')
export class SysButton extends LitElement {

  // ── Static ──────────────────────────────────────────
  static readonly formAssociated = true;            // Only for form components
  static override styles = styles;

  // ── ElementInternals ────────────────────────────────
  readonly #internals = this.attachInternals();      // Only for form components

  // ── Reactive Properties (@property) ─────────────────
  @property({ reflect: true })
  accessor variant: SysButtonVariant = 'primary';

  @property({ reflect: true })
  accessor size: SysButtonSize = 'md';

  @property({ type: Boolean, reflect: true })
  accessor disabled = false;

  @property({ type: Boolean, reflect: true })
  accessor loading = false;

  // ── Internal State (@state) ─────────────────────────
  @state()
  private accessor _hasIconStart = false;

  @state()
  private accessor _hasIconEnd = false;

  // ── Queries (@query) ────────────────────────────────
  @query('[part="button"]')
  private accessor _buttonEl!: HTMLButtonElement;

  // ── Lifecycle ───────────────────────────────────────
  override connectedCallback(): void {
    super.connectedCallback();
    // Set up event listeners, observers, or external integrations.
    // Always call super.connectedCallback() first.
  }

  override disconnectedCallback(): void {
    // Tear down event listeners, observers, or external integrations.
    // Always call super.disconnectedCallback() last.
    super.disconnectedCallback();
  }

  override firstUpdated(): void {
    // One-time DOM setup after the first render.
  }

  override updated(changed: Map<string, unknown>): void {
    // React to specific property changes.
  }

  // ── Form Callbacks (form-associated only) ───────────
  formResetCallback(): void { /* ... */ }
  formStateRestoreCallback(state: string): void { /* ... */ }
  formDisabledCallback(disabled: boolean): void { /* ... */ }

  // ── Public Methods ──────────────────────────────────
  focus(options?: FocusOptions): void {
    this._buttonEl?.focus(options);
  }

  // ── Private Methods ─────────────────────────────────
  #handleClick(event: Event): void { /* ... */ }

  #handleSlotChange(event: Event): void {
    const slot = event.target as HTMLSlotElement;
    this._hasIconStart = slot.assignedNodes().length > 0;
  }

  // ── Render ──────────────────────────────────────────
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

// ── Declaration ──────────────────────────────────────
declare global {
  interface HTMLElementTagNameMap {
    'sys-button': SysButton;
  }
}
```

### 1.4 Standard Decorators

| Decorator | Usage |
|-----------|-------|
| `@customElement('sys-*')` | Registers the custom element. One per file. |
| `@property({ reflect: true })` | Public reactive attributes. Use `reflect: true` for attributes that should appear in HTML. |
| `@property({ type: Boolean })` | Boolean attributes. Lit handles boolean attribute presence automatically. |
| `@property({ type: Number })` | Numeric attributes. Lit handles string-to-number conversion. |
| `@property({ attribute: 'kebab-name' })` | When the attribute name differs from the property name (e.g., `error-message` vs `errorMessage`). |
| `@state()` | Private reactive state. Never reflected to attributes. Prefixed with `_`. |
| `@query('selector')` | Cached reference to a shadow DOM element. Prefixed with `_`. |
| `@queryAssignedElements({ slot: 'name' })` | References to elements assigned to a named slot. |

### 1.5 Shadow DOM Configuration

All components use open shadow DOM. Use `delegatesFocus` when the host element should delegate focus to an internal interactive element:

```typescript
// In the class declaration (before the constructor runs):
static override shadowRootOptions = {
  ...LitElement.shadowRootOptions,
  delegatesFocus: true,  // For input, textarea, select, combobox
};
```

Components that use `delegatesFocus`: `sys-input`, `sys-textarea`, `sys-select`, `sys-combobox`, `sys-slider`.

### 1.6 Styles File Pattern

```typescript
// button.styles.ts
import { css } from 'lit';

export const styles = css`
  :host {
    display: inline-flex;
    /* Component-level custom property defaults */
  }

  :host([disabled]) {
    pointer-events: none;
  }

  [part="button"] {
    /* Base button styles consuming custom properties */
  }
`;
```

### 1.7 Component Spec Document Template

Every component specification document MUST use the following section order. Sections that are not applicable to a component (e.g., Keyboard Interactions for a non-interactive component) should include a brief statement explaining why they are omitted rather than being silently skipped.

1. **Description**
2. **HTML API**
3. **Slots**
4. **Parts**
5. **CSS Custom Properties**
6. **Events**
7. **ARIA**
8. **Keyboard Interactions**
9. **States**
10. **Forced Colors**
11. **RTL Considerations**
12. **Reduced Motion**
13. **Usage Examples**
14. **Behavior Details**

Required table formats:

```markdown
<!-- HTML API -->
| Attribute | Property | Type | Default | Description |

<!-- Slots -->
| Slot | Description | Default content |

<!-- Parts -->
| Part | Element | Description |

<!-- CSS Custom Properties -->
| Property | @property syntax | Default | Description |

<!-- Events -->
| Event | Detail Type | Bubbles | Composed | When Fired |

<!-- ARIA -->
| ARIA Attribute | Condition | Value |

<!-- Keyboard Interactions -->
| Key | Action |

<!-- States -->
| State | Description |
```

All custom events MUST have `bubbles: true` and `composed: true` unless there is a documented reason otherwise.

---

## 2. Naming Conventions (Strict Rules)

These are strict rules. No exceptions.

### 2.1 Element Names

```
sys-[component]
```

- Always lowercase, kebab-case.
- Always the `sys-` prefix. No other prefix.
- Sub-elements of compound components: `sys-[parent]-[child]` (e.g., `sys-menu-item`, `sys-tab-panel`, `sys-accordion-item`, `sys-radio-group`, `sys-toast-provider`, `sys-avatar-group`).

### 2.2 HTML Attributes

```
kebab-case
```

- Multi-word attributes use hyphens: `page-size`, `max-length`, `error-message`, `close-on-escape`, `delay-open`, `flip-rtl`, `show-value`, `auto-resize`, `aria-valuetext`.
- Boolean attributes are present (true) or absent (false): `disabled`, `required`, `loading`, `checked`, `open`, `multiple`, `searchable`, `pill`.
- Enumerated attributes use lowercase string values: `variant="primary"`, `size="md"`, `orientation="horizontal"`, `placement="bottom-start"`, `trigger="click"`, `activation="auto"`.

### 2.3 JavaScript Properties

```
camelCase
```

- Properties map automatically from kebab-case attributes via Lit's `@property` decorator: `error-message` attribute maps to `errorMessage` property, `close-on-escape` to `closeOnEscape`, `show-value` to `showValue`.
- Boolean properties are `true`/`false` (not strings): `this.disabled`, `this.loading`, `this.checked`.
- Use the `attribute` option when the mapping is non-standard: `@property({ attribute: 'error-message' })`.

### 2.4 CSS Custom Properties

Three tiers, from most specific to most general:

```
Component + variant + state:  --sys-[component]-[variant]-[property]-[state]
Component:                    --sys-[component]-[property]
Semantic:                     --sys-[category]-[name]
```

**Examples by tier:**

| Tier | Example | Used in |
|------|---------|---------|
| Component + variant + state | `--sys-button-primary-bg-hover` | button.styles.ts |
| Component + variant | `--sys-button-primary-bg` | button.styles.ts |
| Component | `--sys-button-radius` | button.styles.ts |
| Semantic | `--sys-color-primary` | tokens.css |
| Primitive | `--sys-spacing-md` | tokens.css |

**Naming rules for component properties:**

- `bg` for background color (not `background`)
- `text` for text/foreground color (not `color`, to avoid confusion with the CSS property)
- `border` or `border-color` for border color
- `radius` for border-radius
- `padding-x` / `padding-y` for padding (not `padding-inline` / `padding-block` -- the custom property names are simplified; the CSS implementation uses logical properties)
- `shadow` for box-shadow
- `gap` for spacing between child elements
- `font-size`, `font-weight`, `font-family`, `line-height` for typography
- `size` for width=height dimensions (icons, avatars, checkboxes, radios)
- `height` for single-axis height
- `width` for single-axis width
- `min-height`, `max-height`, `min-inline-size`, `max-inline-size` for constraints
- State suffixes: `-hover`, `-active`, `-focus`, `-disabled`, `-checked`, `-selected`, `-open`
- Variant infixes: `-primary-`, `-secondary-`, `-ghost-`, `-danger-`, `-success-`, `-warning-`, `-error-`, `-info-`, `-outline-`

**Design token fallback chain:**

Component custom properties fall back to semantic tokens, which fall back to primitive tokens:

```css
/* Component token -> Semantic token -> Primitive token */
background: var(--sys-button-primary-bg, var(--sys-color-primary, oklch(0.58 0.22 260)));
```

This three-level fallback means:
1. Consumers can override at the component level (`--sys-button-primary-bg`).
2. Brand themes can override at the semantic level (`--sys-color-primary`).
3. The primitive provides a safe final fallback.

### 2.5 CSS Parts

```
[descriptive-name]
```

- Short, descriptive, kebab-case names.
- The root interactive or structural element typically shares the component name: `button`, `input`, `dialog`, `menu`, `tab`, `card`, `badge`, `avatar`, `separator`, `tooltip`, `toast`.
- Structural wrappers: `wrapper`, `container`.
- Content areas: `label`, `body`, `header`, `footer`, `media`, `actions`.
- Indicators and decorations: `icon`, `indicator`, `spinner`, `arrow`, `progress`, `thumb`, `track`, `fill`.
- Slots: `prefix`, `suffix`, `icon-start`, `icon-end`.
- Compound parts: `close-button`, `clear-button`, `password-toggle`, `value-display`, `fallback-icon`, `required-indicator`, `header-prefix`, `header-content`, `header-suffix`, `group-label`.

### 2.6 Custom Events

```
sys-[action]
```

- Always the `sys-` prefix.
- Always `CustomEvent` with a `detail` object (even if empty: `{ detail: {} }`).
- Always `bubbles: true` and `composed: true` (crosses shadow DOM boundaries).
- Action verbs in present tense: `sys-change`, `sys-input`, `sys-open`, `sys-close`, `sys-dismiss`, `sys-select`, `sys-toggle`, `sys-focus`, `sys-blur`, `sys-cancel`, `sys-press`.
- Component-scoped events use a longer name: `sys-icon-loaded`, `sys-icon-error`, `sys-card-click`, `sys-toast-show`, `sys-toast-dismiss`, `sys-toast-action`, `sys-avatar-error`.

### 2.7 Slot Names

```
kebab-case
```

- The unnamed default slot is the primary content area.
- Named slots use short, descriptive, kebab-case names.
- Directional names are function-based, not position-based: `icon-start` / `icon-end` (not `icon-left` / `icon-right`) for correct RTL behavior.
- Standard slot names are reused across components for consistency. See Section 6 for the full slot name table.

### 2.8 Design Token References

```
--sys-[category]-[variant]-[property]
```

**Category examples:**

| Category | Example tokens |
|----------|----------------|
| `color` | `--sys-color-primary`, `--sys-color-on-primary`, `--sys-color-surface`, `--sys-color-on-surface`, `--sys-color-danger`, `--sys-color-border`, `--sys-color-focus-ring` |
| `spacing` | `--sys-spacing-xs`, `--sys-spacing-sm`, `--sys-spacing-md`, `--sys-spacing-lg`, `--sys-spacing-xl` |
| `radius` | `--sys-radius-sm`, `--sys-radius-default`, `--sys-radius-md`, `--sys-radius-lg`, `--sys-radius-full` |
| `shadow` | `--sys-shadow-sm`, `--sys-shadow-md`, `--sys-shadow-lg`, `--sys-shadow-xl` |
| `font-size` | `--sys-font-size-xs`, `--sys-font-size-sm`, `--sys-font-size-md`, `--sys-font-size-lg` |
| `font-weight` | `--sys-font-weight-medium`, `--sys-font-weight-semibold` |
| `font-family` | `--sys-font-family-sans`, `--sys-font-family-body` |
| `line-height` | `--sys-line-height-tight` |
| `duration` | `--sys-duration-fast`, `--sys-duration-normal`, `--sys-duration-slow` |
| `ease` | `--sys-ease-default` |

---

## 3. Composition Patterns

### 3.1 Component Composition Map

```
sys-field
  wraps -------> sys-input
                 sys-textarea
                 sys-select
                 sys-combobox
                 sys-checkbox
                 sys-radio-group
                 sys-switch
                 sys-slider

sys-dialog
  contains ----> (any content via slots)
                 sys-button (in footer slot)

sys-menu
  composes ----> sys-popover (for positioning via Popover API)
  contains ----> sys-menu-item
                 sys-menu-group
                 sys-menu-separator
  trigger  ----> sys-button (in trigger slot)

sys-tooltip
  wraps -------> (any trigger element in trigger slot)
  composes ----> sys-popover (positioning pattern, not element)

sys-popover
  wraps -------> (any trigger element in trigger slot)

sys-tabs
  contains ----> sys-tab (in tab slot)
                 sys-tab-panel (in default slot)

sys-accordion
  contains ----> sys-accordion-item

sys-radio-group
  contains ----> sys-radio

sys-toggle-group
  contains ----> sys-toggle-item

sys-avatar-group
  contains ----> sys-avatar

sys-tag-group
  contains ----> sys-tag

sys-select
  contains ----> sys-option

sys-combobox
  contains ----> sys-option

sys-toast-provider
  manages  ----> sys-toast (created imperatively, not slotted)

sys-breadcrumb
  contains ----> sys-breadcrumb-item

sys-avatar
  overlays ----> sys-badge (in badge slot)
```

### 3.2 Slot Forwarding Patterns (Nested Slots)

When a parent component wraps a child component, slots may need to be forwarded. Systema uses two strategies:

**Strategy 1: Direct slotting (preferred).** The child component lives in the parent's light DOM via a slot, so the child's own slots remain accessible to the consumer:

```html
<!-- Consumer writes: -->
<sys-field label="Email">
  <sys-input type="email" name="email">
    <sys-icon slot="prefix" name="mail"></sys-icon>
  </sys-input>
</sys-field>
```

The `sys-field` component slots in the `sys-input` via its default slot. The `sys-icon` is slotted into `sys-input`'s `prefix` slot. No forwarding needed -- the consumer composes both directly.

**Strategy 2: `exportparts` for style forwarding.** When a parent component renders a child in its shadow DOM (not via slots), use `exportparts` to expose the child's parts for external styling:

```html
<!-- Inside parent's shadow DOM template -->
<sys-popover exportparts="surface: menu">
  <slot name="trigger" slot="trigger"></slot>
  <div role="menu">
    <slot></slot>
  </div>
</sys-popover>
```

**Rule:** Prefer Strategy 1. Only use Strategy 2 when the parent must control the child's lifecycle (e.g., `sys-menu` composing `sys-popover` internally).

### 3.3 Event Bubbling Through Composed Components

All `sys-*` events are dispatched with `composed: true`, meaning they cross shadow DOM boundaries. This allows a parent component to listen for events from deeply nested children:

```javascript
// A sys-change from a sys-input inside a sys-field inside a form
// bubbles up through all shadow boundaries to the form element.
form.addEventListener('sys-change', (e) => {
  console.log(e.target);  // The sys-input element
  console.log(e.detail);  // { value: '...' }
});
```

**Event re-dispatching rule:** If a parent component needs to modify or augment a child's event, it should:
1. Listen for the child's event.
2. Prevent the child's event from propagating if needed (`stopPropagation`).
3. Dispatch a new event from the parent with the augmented detail.

**Never swallow events silently.** If a parent intercepts a child event, it must re-dispatch an equivalent event from itself.

---

## 4. Behavioral Patterns

### 4.1 Disabled State

Every interactive component supports a `disabled` boolean attribute.

**Visual treatment:**

```css
:host([disabled]) {
  opacity: var(--sys-[component]-disabled-opacity, 0.5);
  pointer-events: none;
}
```

The `cursor: not-allowed` is applied on a visible wrapper element (since `pointer-events: none` prevents the cursor from displaying). The pattern is:

```css
:host([disabled]) {
  pointer-events: none;
}

/* Wrapper receives cursor so it shows on hover of the disabled area */
:host([disabled]) [part="wrapper"],
:host([disabled]) [part="button"] {
  cursor: not-allowed;
  pointer-events: auto;  /* Re-enable to show cursor, but JS prevents actions */
}
```

**ARIA:** Use `aria-disabled="true"` on the internal interactive element. This is preferred over the native HTML `disabled` attribute because `aria-disabled` keeps the element in the tab order so screen reader users can discover it and understand why it is disabled. The native `disabled` attribute removes elements from the tab order entirely.

**Focus:** The element remains focusable (`tabindex="0"`) when `aria-disabled="true"`.

**Event suppression:** When disabled, the component intercepts `click` and `keydown` (Enter/Space) events via `preventDefault()` and `stopImmediatePropagation()`. Custom `sys-*` events are not dispatched.

**Components with disabled state:** `sys-button`, `sys-input`, `sys-textarea`, `sys-select`, `sys-combobox`, `sys-checkbox`, `sys-radio` (individual), `sys-radio-group` (group-wide), `sys-switch`, `sys-slider`, `sys-toggle-item`, `sys-toggle-group`, `sys-menu-item`, `sys-tab`, `sys-accordion-item`, `sys-tag` (when removable), `sys-pagination`.

### 4.2 Loading State

Components that support loading: `sys-button`, `sys-input`, `sys-select`, `sys-combobox`, `sys-card` (via skeleton), `sys-skeleton`.

**Visual treatment:**

```css
:host([loading]) [part="label"] {
  visibility: hidden;  /* Preserve width, prevent layout shift */
}

:host([loading]) [part="spinner"] {
  display: flex;
  position: absolute;
  inset: 0;
  align-items: center;
  justify-content: center;
}

:host([loading]) {
  pointer-events: none;
}
```

**ARIA:**
- `aria-busy="true"` on the interactive element.
- `aria-disabled="true"` to prevent activation.
- An `aria-live="polite"` region announces "Loading" when the loading state begins.

**Button-specific behavior:**
- The label remains in the DOM with `visibility: hidden` to maintain the button's intrinsic width, preventing layout shift.
- A spinner (CSS animation or inline SVG) renders centered over the hidden label.
- Icon slots are also hidden during loading.
- Width is locked to the pre-loading measurement.

**Skeleton:** The `sys-skeleton` component represents an entire loading state -- it is a placeholder shape (rectangle, circle, text lines) that pulses to indicate content is loading.

### 4.3 Error State

Form components with error state: `sys-input`, `sys-textarea`, `sys-select`, `sys-combobox`, `sys-slider`.

**Visual treatment:**

```css
:host([error]) [part="wrapper"],
:host([error]) [part="input"] {
  border-color: var(--sys-[component]-error-color, var(--sys-color-danger));
}
```

**ARIA:**
- `aria-invalid="true"` on the interactive element.
- `aria-errormessage` pointing to the ID of the error text element (when managed by `sys-field`).
- `aria-describedby` includes the error message ID alongside any description ID.

**Validation via ElementInternals:**

```typescript
// Setting validity
this.#internals.setValidity(
  { valueMissing: true },
  'This field is required.',
  this._inputEl  // Anchor element for native validation UI
);

// Checking validity
this.#internals.checkValidity();   // Returns boolean
this.#internals.reportValidity();  // Returns boolean + shows native UI

// Clearing validity
this.#internals.setValidity({});
```

**sys-field coordination:** When a form control is wrapped in `sys-field`, the field component manages the error message display and ARIA linkage. The field generates unique IDs for its error container (`role="alert"`) and wires `aria-describedby` / `aria-errormessage` on the slotted control.

### 4.4 Focus Management

**Visible focus indicator -- consistent across every interactive element:**

```css
:focus-visible {
  outline: 2px solid var(--sys-color-focus-ring);
  outline-offset: 2px;
}

:focus:not(:focus-visible) {
  outline: none;
}
```

The `:focus-visible` selector ensures focus rings appear only for keyboard navigation, not mouse clicks.

**Focus trapping:**
- `sys-dialog` (modal): Native `<dialog>` with `showModal()` traps focus automatically. Tab/Shift+Tab wrap within the dialog.
- `sys-menu`: Focus is scoped to the menu surface while open. Escape closes and returns focus.

**Focus restoration:**
- `sys-dialog`: Stores `document.activeElement` before opening; restores focus on close.
- `sys-popover`: Returns focus to trigger element on close.
- `sys-menu`: Returns focus to trigger button on close (Escape or item activation).
- `sys-tooltip`: No focus management (tooltip is not interactive).

**One-tab-stop principle:**
Composite widgets present as a single tab stop. `Tab` enters/exits the widget. Arrow keys navigate within.

| Component | Internal navigation | Wraps? |
|-----------|-------------------|--------|
| `sys-radio-group` | Arrow keys (up/down or left/right) | Yes |
| `sys-toggle-group` | Arrow keys | Yes |
| `sys-tabs` | Arrow keys (direction matches orientation) | Yes |
| `sys-menu` | Arrow keys (up/down) | Yes |

Implementation: **Roving tabindex.** One child has `tabindex="0"`, all others have `tabindex="-1"`. Arrow keys move the `0` and call `focus()`.

**Exception -- accordion:** Accordion headers are individual tab stops (no roving tabindex). Each header button participates in the normal tab order. This follows the W3C APG accordion pattern.

**`delegatesFocus`:**
Used on components where the host element should forward focus to an internal element (typically an `<input>`). Components using it: `sys-input`, `sys-textarea`, `sys-select`, `sys-combobox`, `sys-slider`.

### 4.5 Animation Patterns

**Entry animations** use `@starting-style` for CSS-only transitions from `display: none`:

```css
[popover]:popover-open {
  opacity: 1;
  transform: translateY(0);

  @starting-style {
    opacity: 0;
    transform: translateY(8px);
  }
}
```

**Exit animations** use `transition-behavior: allow-discrete` to transition `display` and `overlay`:

```css
[popover] {
  transition:
    opacity var(--sys-duration-normal) var(--sys-ease-default),
    transform var(--sys-duration-normal) var(--sys-ease-default),
    overlay var(--sys-duration-normal) allow-discrete,
    display var(--sys-duration-normal) allow-discrete;
}
```

**Height animations** for accordion panels and collapsible content use `interpolate-size: allow-keywords` (where supported) to animate between `height: 0` and `height: auto`. Fallback: measure `scrollHeight` in JS and animate to a concrete pixel value.

**Reduced motion:**

```css
@media (prefers-reduced-motion: reduce) {
  :root {
    --sys-duration-fast: 0ms;
    --sys-duration-normal: 0ms;
    --sys-duration-slow: 0ms;
  }
}
```

All motion uses system-level duration tokens. When reduced motion is preferred, durations resolve to `0ms`, making transitions instant. Opacity fades are preserved (they do not trigger vestibular issues). Only spatial movement (`translate`, `scale`, `rotate`) is eliminated.

**Standard durations:**

| Token | Value | Use case |
|-------|-------|----------|
| `--sys-duration-fast` | `100ms` | Hover states, focus rings, color transitions |
| `--sys-duration-normal` | `200ms` | Open/close overlays, expand/collapse panels |
| `--sys-duration-slow` | `300ms`-`400ms` | Page transitions, complex sequences |

**Standard easings:**

| Use case | Easing | Description |
|----------|--------|-------------|
| General purpose | `--sys-ease-default` (`cubic-bezier(0.2, 0, 0, 1)`) | Default for all transitions |
| Entries | ease-out | Elements appearing on screen |
| Exits | ease-in | Elements leaving the screen |

### 4.6 Size Variants

Standard sizes across components: `sm`, `md` (default), `lg`.

**Size mapping table:**

| Token | `sm` | `md` | `lg` |
|-------|------|------|------|
| font-size | `0.75rem` (`--sys-font-size-xs`) | `0.875rem` (`--sys-font-size-sm`) | `1rem` (`--sys-font-size-md`) |
| height / min-height | `1.75rem`-`2rem` | `2.25rem`-`2.5rem` | `2.75rem`-`3rem` |
| padding-x | `0.5rem` (`--sys-spacing-sm`) | `0.75rem` (`--sys-spacing-md`) | `1rem` (`--sys-spacing-lg`) |
| padding-y | `0.25rem` (`--sys-spacing-xs`) | `0.375rem` (`--sys-spacing-sm`) | `0.5rem` (`--sys-spacing-md`) |
| icon-size | `1rem` | `1.25rem` | `1.5rem` |
| gap | `0.25rem` (`--sys-spacing-2xs`) | `0.375rem` (`--sys-spacing-xs`) | `0.5rem` (`--sys-spacing-sm`) |
| border-radius | Uses same token per component | Uses same token per component | Uses same token per component |

**Components with size variants:** `sys-button`, `sys-input`, `sys-textarea`, `sys-select`, `sys-combobox`, `sys-tag`, `sys-badge`, `sys-avatar`, `sys-toggle-item`, `sys-switch`, `sys-pagination`.

**Size inheritance:** A parent component can propagate size to children. For example:
- `sys-field` sets a `size` that propagates to the slotted `sys-input` or `sys-select`.
- `sys-avatar-group` sets `size` on all child `sys-avatar` elements.
- `sys-toggle-group` propagates `size` to `sys-toggle-item` children.

### 4.7 Variant / Color Mapping

**Standard visual variants** (used by action-oriented components):

| Variant | Use case | Background | Text | Border |
|---------|----------|------------|------|--------|
| `primary` | Main actions, emphasis | `--sys-color-primary` | `--sys-color-on-primary` | `transparent` |
| `secondary` | De-emphasized actions | `transparent` | `--sys-color-primary` | `--sys-color-primary` |
| `ghost` | Minimal chrome | `transparent` | `--sys-color-on-surface` | `transparent` |
| `danger` / `destructive` | Delete, remove, danger | `--sys-color-danger` | `--sys-color-on-danger` | `transparent` |
| `outline` | Medium emphasis | `transparent` | `--sys-color-on-surface` | `--sys-color-border` |

Components using visual variants: `sys-button` (`primary`, `secondary`, `ghost`, `danger`), `sys-card` (`elevated`, `outlined`, `filled`).

**Color/semantic variants** (used by status-oriented components):

| Variant | Semantic meaning | Accent token |
|---------|-----------------|--------------|
| `default` | Neutral | `--sys-color-neutral-subtle` |
| `primary` | Brand/emphasis | `--sys-color-primary-subtle` |
| `secondary` | De-emphasized | `--sys-color-secondary-subtle` |
| `success` | Positive, complete | `--sys-color-success-subtle` |
| `warning` | Caution, attention | `--sys-color-warning-subtle` |
| `danger` / `error` | Negative, destructive | `--sys-color-danger-subtle` |
| `info` | Informational | `--sys-color-info-subtle` |
| `outline` | Bordered, minimal fill | `transparent` bg, `--sys-color-border` |

Components using color variants: `sys-badge`, `sys-alert`, `sys-tag`, `sys-progress`, `sys-avatar` (auto-generated from name hash).

**Toast variants** map to a subset: `info`, `success`, `warning`, `error`.

---

## 5. Form Participation Pattern

Every form-associated component in Systema follows this identical pattern. Copy this template when creating a new form component.

### 5.1 Complete Code Template

```typescript
import { LitElement, html } from 'lit';
import { customElement, property, state, query } from 'lit/decorators.js';
import { styles } from './my-control.styles.js';

@customElement('sys-my-control')
export class SysMyControl extends LitElement {

  // ── Form Association ────────────────────────────────
  static readonly formAssociated = true;
  static override styles = styles;

  readonly #internals = this.attachInternals();

  // ── Properties ──────────────────────────────────────
  @property()
  accessor name = '';

  @property()
  accessor value = '';

  @property({ type: Boolean, reflect: true })
  accessor disabled = false;

  @property({ type: Boolean, reflect: true })
  accessor required = false;

  @property({ type: Boolean, reflect: true })
  accessor error = false;

  @property({ attribute: 'error-message' })
  accessor errorMessage = '';

  // ── Internal State ──────────────────────────────────
  @state()
  private accessor _dirty = false;  // Has the user interacted?

  #defaultValue = '';  // Stored at parse time for formResetCallback

  // ── Queries ─────────────────────────────────────────
  @query('[part="input"]')
  private accessor _inputEl!: HTMLInputElement;

  // ── Lifecycle ───────────────────────────────────────
  override connectedCallback(): void {
    super.connectedCallback();
    this.#defaultValue = this.value;
  }

  override updated(changed: Map<string, unknown>): void {
    if (changed.has('value')) {
      this.#internals.setFormValue(this.value);
      this.#validate();
    }
  }

  // ── Form Callbacks ──────────────────────────────────

  /** Called when the parent <form> is reset. */
  formResetCallback(): void {
    this.value = this.#defaultValue;
    this.error = false;
    this.errorMessage = '';
    this._dirty = false;
    this.#internals.setValidity({});
  }

  /** Called when the browser restores form state (bfcache, autofill). */
  formStateRestoreCallback(state: string): void {
    this.value = state;
  }

  /** Called when a parent <fieldset> is disabled/enabled. */
  formDisabledCallback(disabled: boolean): void {
    this.disabled = disabled;
  }

  // ── Validation ──────────────────────────────────────
  #validate(): void {
    if (this.required && !this.value) {
      this.#internals.setValidity(
        { valueMissing: true },
        'Please fill out this field.',
        this._inputEl
      );
    } else {
      this.#internals.setValidity({});
    }
  }

  /** Public: check validity without showing UI. */
  checkValidity(): boolean {
    return this.#internals.checkValidity();
  }

  /** Public: check validity and show native constraint UI. */
  reportValidity(): boolean {
    return this.#internals.reportValidity();
  }

  // ── Labels ──────────────────────────────────────────
  /** Access associated <label> elements via internals. */
  get labels(): NodeList {
    return this.#internals.labels;
  }

  // ── Event Handlers ──────────────────────────────────
  #handleInput(e: Event): void {
    const target = e.target as HTMLInputElement;
    this.value = target.value;
    this._dirty = true;

    this.dispatchEvent(new CustomEvent('sys-input', {
      detail: { value: this.value },
      bubbles: true,
      composed: true,
    }));

    // Re-validate on input after first blur (dirty state)
    if (this._dirty) {
      this.#validate();
    }
  }

  #handleChange(): void {
    this.dispatchEvent(new CustomEvent('sys-change', {
      detail: { value: this.value },
      bubbles: true,
      composed: true,
    }));
  }

  #handleBlur(): void {
    this._dirty = true;
    this.#validate();

    this.dispatchEvent(new CustomEvent('sys-blur', {
      detail: {},
      bubbles: true,
      composed: true,
    }));
  }

  #handleFocus(): void {
    this.dispatchEvent(new CustomEvent('sys-focus', {
      detail: {},
      bubbles: true,
      composed: true,
    }));
  }

  // ── Render ──────────────────────────────────────────
  override render() {
    return html`
      <div part="wrapper">
        <input
          part="input"
          .value=${this.value}
          ?required=${this.required}
          ?disabled=${this.disabled}
          aria-invalid=${this.error ? 'true' : 'false'}
          aria-required=${this.required ? 'true' : 'false'}
          aria-disabled=${this.disabled ? 'true' : 'false'}
          @input=${this.#handleInput}
          @change=${this.#handleChange}
          @blur=${this.#handleBlur}
          @focus=${this.#handleFocus}
        />
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sys-my-control': SysMyControl;
  }
}
```

### 5.2 Standard Methods

Every form-associated component MUST implement:

| Method/Callback | Purpose |
|----------------|---------|
| `static formAssociated = true` | Declares the element as form-associated |
| `this.attachInternals()` | Creates the `ElementInternals` instance |
| `setFormValue()` | Called on every value change to report value to the form |
| `setValidity()` | Called to set/clear validation state |
| `checkValidity()` | Public method: check validity without UI |
| `reportValidity()` | Public method: check validity with native UI |
| `formResetCallback()` | Called when the parent form is reset |
| `formStateRestoreCallback(state)` | Called for bfcache/autofill restoration |
| `formDisabledCallback(disabled)` | Called when a parent `<fieldset>` is disabled/enabled |

### 5.3 Validation Timing

All form components follow this consistent timing strategy:

1. **Before first interaction (pristine):** No validation errors shown.
2. **On blur (first interaction):** Validation runs. If invalid, error state and message are displayed.
3. **After first blur (dirty):** Validation re-runs on every `sys-input` event to provide real-time feedback as the user corrects the error.
4. **On form submit:** All controls validate. The first invalid control receives focus. `sys-invalid` events fire on all invalid controls.

This "validate on blur, then validate on input" pattern avoids showing errors before the user has had a chance to enter a value, while still providing responsive feedback once they have interacted.

### 5.4 Form-Associated Components

The following components implement `static formAssociated = true` and the full `ElementInternals` pattern:

| Component | Value type | Validity flags |
|-----------|-----------|----------------|
| `sys-input` | `string` | `valueMissing`, `tooShort`, `tooLong`, `patternMismatch`, `typeMismatch` |
| `sys-textarea` | `string` | `valueMissing`, `tooShort`, `tooLong` |
| `sys-select` | `string \| string[]` (via `FormData` for multiple) | `valueMissing` |
| `sys-combobox` | `string` | `valueMissing` |
| `sys-checkbox` | `string` (value) or `null` (unchecked) | `valueMissing` |
| `sys-radio-group` | `string` or `null` (none selected) | `valueMissing` |
| `sys-switch` | `string` (value) or `null` (unchecked) | `valueMissing` |
| `sys-slider` | `string` (numeric value as string) | (none -- value is always valid within range) |
| `sys-button` | `string` (name/value as submitter) | (none) |

### 5.5 Error Message Display

Error messages flow through two channels:

1. **Control-level:** The `error` and `error-message` attributes on the control itself (e.g., `sys-input`).
2. **Field-level:** The `error-message` attribute on the wrapping `sys-field`.

When both are set, the `sys-field` error takes precedence for display. The control's `error` boolean still affects the control's visual state (red border).

For native constraint validation (via `ElementInternals`), the validation message is derived from the constraint that failed (e.g., "Please fill out this field" for `valueMissing`). Custom messages via `error-message` override the native message.

### 5.6 Form Reset Behavior

When a `<form>` is reset (via a reset button or `form.reset()`), all form-associated Systema components:

1. Receive `formResetCallback` from the browser.
2. Reset their value to the initial value (the attribute value at parse time).
3. Clear all validation state and error display.
4. Return to the pristine state (no validation runs until next interaction).

---

## 6. Slot Patterns

### 6.1 Slot Name Convention Table

| Slot name | Purpose | Used by |
|-----------|---------|---------|
| (default) | Primary content | All components |
| `icon-start` | Icon before primary content | `sys-button` |
| `icon-end` | Icon after primary content | `sys-button` |
| `prefix` | Content before the input/label | `sys-input`, `sys-select`, `sys-option`, `sys-menu-item`, `sys-tab` |
| `suffix` | Content after the input/label | `sys-input`, `sys-option`, `sys-menu-item`, `sys-tab` |
| `icon` | Leading icon (single icon slot) | `sys-badge` |
| `header` | Header content area | `sys-dialog`, `sys-accordion-item` |
| `header-prefix` | Content before header text | `sys-accordion-item` |
| `header-suffix` | Content after header text | `sys-accordion-item` |
| `footer` | Footer content area | `sys-dialog` |
| `actions` | Action buttons/links area | `sys-card` |
| `media` | Media content (images, video) | `sys-card` |
| `trigger` | Element that triggers an overlay | `sys-popover`, `sys-tooltip`, `sys-menu` |
| `tab` | Tab button elements | `sys-tabs` |
| `badge` | Notification badge overlay | `sys-avatar` |
| `submenu` | Nested menu | `sys-menu-item` |
| `separator` | Custom separator content | `sys-breadcrumb` |
| `arrow` | Custom arrow element | `sys-popover` |

### 6.2 Slot Change Detection

Components detect whether a slot has content by listening to the `slotchange` event. This enables conditional rendering -- hiding wrapper elements when their slot is empty to prevent unwanted spacing:

```typescript
@state()
private accessor _hasPrefix = false;

// In render():
html`
  <span part="prefix" ?hidden=${!this._hasPrefix}>
    <slot name="prefix" @slotchange=${this.#handlePrefixSlotChange}></slot>
  </span>
`;

// Handler:
#handlePrefixSlotChange(e: Event): void {
  const slot = e.target as HTMLSlotElement;
  this._hasPrefix = slot.assignedNodes({ flatten: true }).length > 0;
}
```

**Rule:** Every named slot wrapper element MUST be hidden when its slot has no assigned content. This prevents empty `<span>` elements from contributing padding or gap to the layout.

### 6.3 Conditional Rendering Based on Slot Presence

For slots where the wrapper should not exist at all (not just hidden), use Lit's `nothing` sentinel:

```typescript
override render() {
  return html`
    ${this._hasMedia ? html`
      <div part="media">
        <slot name="media" @slotchange=${this.#handleMediaSlotChange}></slot>
      </div>
    ` : nothing}
  `;
}
```

---

## 7. Event Patterns

### 7.1 Event Construction Rules

All custom events follow these rules:

1. Event name: `sys-` prefix, kebab-case action verb.
2. Type: Always `CustomEvent` with a `detail` object.
3. Bubbles: Always `true`.
4. Composed: Always `true` (crosses shadow DOM boundaries).
5. Cancelable: Only when the consumer can prevent the default behavior.

```typescript
this.dispatchEvent(new CustomEvent('sys-change', {
  detail: { value: this.value },
  bubbles: true,
  composed: true,
  cancelable: false,  // Most events are not cancelable
}));
```

### 7.2 Standard Event Detail Shapes

| Event | Detail shape | Emitted by |
|-------|-------------|------------|
| `sys-change` | `{ value: T }` | `sys-input`, `sys-textarea`, `sys-select`, `sys-combobox`, `sys-radio-group`, `sys-slider`, `sys-toggle-group`, `sys-tabs`, `sys-accordion` (`{ value: string[] }`) |
| `sys-change` | `{ checked: boolean }` | `sys-checkbox`, `sys-switch` |
| `sys-change` | `{ item, checked, value, name }` | `sys-menu` (checkbox/radio items) |
| `sys-input` | `{ value: string }` | `sys-input`, `sys-textarea`, `sys-combobox` |
| `sys-input` | `{ query: string }` | `sys-select` (searchable) |
| `sys-input` | `{ value: number }` | `sys-slider` |
| `sys-open` | `{}` | `sys-dialog`, `sys-popover`, `sys-tooltip`, `sys-menu` |
| `sys-close` | `{ returnValue?: string }` | `sys-dialog` |
| `sys-close` | `{}` | `sys-popover`, `sys-tooltip`, `sys-menu` |
| `sys-dismiss` | `{}` | `sys-alert`, `sys-toast`, `sys-tag` |
| `sys-cancel` | `{}` | `sys-dialog` (before close, on Escape/backdrop click) |
| `sys-select` | `{ value: T, item: Element }` | `sys-menu` |
| `sys-toggle` | `{ pressed: boolean }` | `sys-button` (toggle) |
| `sys-toggle` | `{ value: string, open: boolean }` | `sys-accordion-item` |
| `sys-press` | `{ value?: string }` | `sys-button` |
| `sys-focus` | `{}` | `sys-input`, `sys-textarea`, `sys-select`, `sys-combobox`, `sys-slider`, `sys-radio-group`, `sys-checkbox`, `sys-switch` |
| `sys-blur` | `{}` | `sys-input`, `sys-textarea`, `sys-select`, `sys-combobox`, `sys-slider`, `sys-radio-group`, `sys-checkbox`, `sys-switch` |
| `sys-invalid` | `{ message: string }` | `sys-input`, `sys-textarea`, `sys-select`, `sys-combobox`, `sys-checkbox`, `sys-radio-group`, `sys-switch` |
| `sys-icon-loaded` | `{ name?, src? }` | `sys-icon` |
| `sys-icon-error` | `{ name?, src?, error }` | `sys-icon` |
| `sys-card-click` | `{ href?: string }` | `sys-card` (interactive, no href) |
| `sys-avatar-error` | `{ src: string }` | `sys-avatar` |
| `sys-toast-show` | `{ id, variant, message }` | `sys-toast-provider` |
| `sys-toast-dismiss` | `{ id, reason }` | `sys-toast-provider` |
| `sys-toast-action` | `{ id }` | `sys-toast-provider` |

### 7.3 Cancelable Events

Only events where the consumer can prevent the default behavior are cancelable:

| Event | Component | What prevention does |
|-------|-----------|---------------------|
| `sys-cancel` | `sys-dialog` | Prevents the dialog from closing (on Escape or backdrop click) |
| `sys-dismiss` | `sys-alert`, `sys-toast`, `sys-tag` | Prevents the element from being dismissed/removed |
| `sys-close` | `sys-dialog`, `sys-popover`, `sys-menu` | Prevents the overlay from closing |

To prevent default:

```javascript
dialog.addEventListener('sys-cancel', (e) => {
  if (hasUnsavedChanges) {
    e.preventDefault();  // Dialog stays open
  }
});
```

### 7.4 Event Naming: sys-* vs Native

Systema prefixes events to avoid collision with native events that fire from internal elements within shadow DOM:

| Systema Event | Native Equivalent | Why prefixed |
|---------------|-------------------|-------------|
| `sys-input` | `input` | Prevents double-firing from internal `<input>` in shadow DOM |
| `sys-change` | `change` | Consistent `detail` payload; avoids native bubbling conflicts |
| `sys-focus` | `focus` | Consistent detail and bubbling behavior |
| `sys-blur` | `blur` | Consistent detail and bubbling behavior |
| `sys-invalid` | `invalid` | Custom error message in detail |

Native events (`click`, `keydown`, etc.) are NOT prefixed. The `sys-` prefix is only for events that Systema defines with custom detail payloads.

---

## 8. Naming Glossary

This alphabetical glossary covers every attribute, property, CSS custom property, part, slot, and event across all Systema components. Use it as the canonical reference when naming anything new. If a name already exists in this glossary, you MUST use it rather than inventing an alternative.

### 8.1 Attributes / Properties

| Attribute | Property | Type | Components |
|-----------|----------|------|------------|
| `activation` | `activation` | `'auto' \| 'manual'` | `sys-tabs` |
| `alt` | `alt` | `string` | `sys-avatar` |
| `aria-label` | `ariaLabel` | `string` | `sys-button`, any component needing accessible label |
| `aria-valuetext` | `ariaValuetext` | `string` | `sys-slider` |
| `arrow` | `arrow` | `boolean` | `sys-popover` |
| `auto-resize` | `autoResize` | `boolean` | `sys-textarea` |
| `autocomplete` | `autocomplete` | `string` | `sys-input` |
| `autofocus` | `autofocus` | `boolean` | `sys-input` |
| `checked` | `checked` | `boolean` | `sys-checkbox`, `sys-switch`, `sys-menu-item` |
| `close-on-escape` | `closeOnEscape` | `boolean` | `sys-dialog` |
| `close-on-overlay-click` | `closeOnOverlayClick` | `boolean` | `sys-dialog` |
| `controls` | `controls` | `string` | `sys-button` |
| `danger` | `danger` | `boolean` | `sys-menu-item` |
| `decorative` | `decorative` | `boolean` | `sys-separator` |
| `delay-close` | `delayClose` | `number` | `sys-tooltip` |
| `delay-open` | `delayOpen` | `number` | `sys-tooltip` |
| `disabled` | `disabled` | `boolean` | `sys-button`, `sys-input`, `sys-textarea`, `sys-select`, `sys-combobox`, `sys-checkbox`, `sys-radio-group`, `sys-radio`, `sys-switch`, `sys-slider`, `sys-menu-item`, `sys-tab`, `sys-accordion-item`, `sys-option` |
| `download` | `download` | `string` | `sys-button` |
| `duration` | `duration` | `number` | `sys-toast-provider` |
| `error` | `error` | `boolean` | `sys-input`, `sys-textarea`, `sys-select`, `sys-combobox` |
| `error-message` | `errorMessage` | `string` | `sys-input`, `sys-field` |
| `expanded` | `expanded` | `boolean` | `sys-button` |
| `flip` | `flip` | `boolean` | `sys-popover` |
| `flip-rtl` | `flipRtl` | `boolean` | `sys-icon` |
| `focusable` | `focusable` | `boolean` | `sys-visually-hidden` |
| `form` | `form` | `string` | `sys-button` |
| `formaction` | `formAction` | `string` | `sys-button` |
| `formmethod` | `formMethod` | `string` | `sys-button` |
| `formnovalidate` | `formNoValidate` | `boolean` | `sys-button` |
| `formtarget` | `formTarget` | `string` | `sys-button` |
| `href` | `href` | `string` | `sys-button`, `sys-card`, `sys-menu-item` |
| `indeterminate` | `indeterminate` | `boolean` | `sys-checkbox` |
| `initial-focus` | `initialFocus` | `string` | `sys-dialog` |
| `interactive` | `interactive` | `boolean` | `sys-card` |
| `label` | `label` | `string` | `sys-icon`, `sys-field`, `sys-option`, `sys-radio`, `sys-menu-item`, `sys-menu-group` |
| `loading` | `loading` | `boolean` | `sys-button`, `sys-input`, `sys-select`, `sys-combobox` |
| `max` | `max` | `number` | `sys-slider`, `sys-avatar-group`, `sys-toast-provider` |
| `maxlength` | `maxlength` | `number` | `sys-input`, `sys-textarea` |
| `min` | `min` | `number` | `sys-slider` |
| `minlength` | `minlength` | `number` | `sys-input`, `sys-textarea` |
| `modal` | `modal` | `boolean` | `sys-dialog` |
| `multiple` | `multiple` | `boolean` | `sys-select`, `sys-accordion` |
| `name` | `name` | `string` | `sys-input`, `sys-textarea`, `sys-select`, `sys-checkbox`, `sys-radio-group`, `sys-switch`, `sys-slider`, `sys-button`, `sys-icon`, `sys-avatar`, `sys-menu-item` |
| `offset` | `offset` | `number` | `sys-popover` |
| `open` | `open` | `boolean` | `sys-dialog`, `sys-popover`, `sys-menu`, `sys-accordion-item` |
| `orientation` | `orientation` | `'horizontal' \| 'vertical'` | `sys-radio-group`, `sys-slider`, `sys-tabs`, `sys-separator` |
| `pattern` | `pattern` | `string` | `sys-input` |
| `pill` | `pill` | `boolean` | `sys-badge` |
| `placeholder` | `placeholder` | `string` | `sys-input`, `sys-textarea`, `sys-select` |
| `placement` | `placement` | `string` | `sys-popover`, `sys-tooltip`, `sys-menu` |
| `position` | `position` | `string` | `sys-toast-provider` |
| `pressed` | `pressed` | `boolean` | `sys-button` |
| `readonly` | `readonly` | `boolean` | `sys-input`, `sys-textarea` |
| `rel` | `rel` | `string` | `sys-button` |
| `required` | `required` | `boolean` | `sys-input`, `sys-textarea`, `sys-select`, `sys-checkbox`, `sys-radio-group`, `sys-switch`, `sys-field` |
| `resize` | `resize` | `'none' \| 'vertical' \| 'horizontal' \| 'both'` | `sys-textarea` |
| `rows` | `rows` | `number` | `sys-textarea` |
| `searchable` | `searchable` | `boolean` | `sys-select` |
| `shape` | `shape` | `'circle' \| 'square'` | `sys-avatar` |
| `show-value` | `showValue` | `boolean` | `sys-slider` |
| `size` | `size` | `'sm' \| 'md' \| 'lg'` (or extended) | `sys-button`, `sys-input`, `sys-select`, `sys-switch`, `sys-badge`, `sys-avatar`, `sys-icon`, `sys-avatar-group` |
| `src` | `src` | `string` | `sys-icon`, `sys-avatar` |
| `step` | `step` | `number` | `sys-slider` |
| `target` | `target` | `string` | `sys-button` |
| `trigger` | `trigger` | `string` | `sys-popover` |
| `type` | `type` | varies | `sys-button` (`'button' \| 'submit' \| 'reset'`), `sys-input` (`'text' \| 'email' \| ...`), `sys-menu-item` (`'normal' \| 'checkbox' \| 'radio'`) |
| `value` | `value` | varies | `sys-input`, `sys-textarea`, `sys-select`, `sys-checkbox`, `sys-radio-group`, `sys-radio`, `sys-switch`, `sys-slider`, `sys-button`, `sys-option`, `sys-menu-item`, `sys-tabs`, `sys-tab`, `sys-tab-panel`, `sys-accordion`, `sys-accordion-item` |
| `variant` | `variant` | `string` | `sys-button`, `sys-badge`, `sys-card`, `sys-alert`, `sys-tag`, `sys-progress` |

### 8.2 CSS Custom Properties

**System-level tokens** (not component-scoped):

| Property | Category |
|----------|----------|
| `--sys-color-primary`, `--sys-color-on-primary` | Color |
| `--sys-color-secondary`, `--sys-color-on-secondary` | Color |
| `--sys-color-surface`, `--sys-color-on-surface` | Color |
| `--sys-color-on-surface-muted`, `--sys-color-on-surface-disabled` | Color |
| `--sys-color-surface-hover`, `--sys-color-surface-strong`, `--sys-color-surface-container` | Color |
| `--sys-color-danger`, `--sys-color-on-danger` | Color |
| `--sys-color-success`, `--sys-color-warning`, `--sys-color-info` | Color |
| `--sys-color-success-subtle`, `--sys-color-warning-subtle`, `--sys-color-danger-subtle`, `--sys-color-info-subtle` | Color |
| `--sys-color-on-success-subtle`, `--sys-color-on-warning-subtle`, `--sys-color-on-danger-subtle` | Color |
| `--sys-color-neutral-subtle`, `--sys-color-on-neutral-subtle` | Color |
| `--sys-color-primary-subtle`, `--sys-color-secondary-subtle` | Color |
| `--sys-color-border`, `--sys-color-outline`, `--sys-color-outline-variant` | Color |
| `--sys-color-focus-ring` | Color |
| `--sys-color-inverse-surface`, `--sys-color-inverse-on-surface` | Color |
| `--sys-spacing-2xs`, `--sys-spacing-xs`, `--sys-spacing-sm`, `--sys-spacing-md`, `--sys-spacing-lg`, `--sys-spacing-xl` | Spacing |
| `--sys-radius-sm`, `--sys-radius-default`, `--sys-radius-md`, `--sys-radius-lg`, `--sys-radius-full` | Radius |
| `--sys-shadow-sm`, `--sys-shadow-md`, `--sys-shadow-lg`, `--sys-shadow-xl` | Shadow |
| `--sys-font-size-xs`, `--sys-font-size-sm`, `--sys-font-size-md`, `--sys-font-size-lg` | Typography |
| `--sys-font-weight-medium`, `--sys-font-weight-semibold` | Typography |
| `--sys-font-family-sans`, `--sys-font-family-body` | Typography |
| `--sys-line-height-tight` | Typography |
| `--sys-duration-fast`, `--sys-duration-normal`, `--sys-duration-slow` | Motion |
| `--sys-ease-default` | Motion |

**Component-scoped properties** (prefix: `--sys-[component]-`):

| Component | Properties (shorthand -- each prefixed with `--sys-[component]-`) |
|-----------|-----------|
| `sys-button` | `padding-x`, `padding-y`, `gap`, `min-height`, `border-width`, `border-style`, `radius`, `font-size`, `font-weight`, `font-family`, `line-height`, `letter-spacing`, `text-transform`, `{variant}-bg`, `{variant}-text`, `{variant}-border`, `{variant}-bg-hover`, `{variant}-text-hover`, `{variant}-border-hover`, `{variant}-bg-active`, `{variant}-text-active`, `focus-ring-color`, `focus-ring-width`, `focus-ring-offset`, `disabled-opacity`, `disabled-cursor` |
| `sys-icon` | `size`, `color`, `stroke`, `stroke-width` |
| `sys-visually-hidden` | `focus-bg`, `focus-text`, `focus-padding`, `focus-radius`, `focus-z-index` |
| `sys-input` | `height`, `font-size`, `font-family`, `padding-x`, `padding-y`, `bg`, `text-color`, `placeholder-color`, `border-color`, `border-width`, `border-radius`, `focus-ring-color`, `focus-ring-width`, `focus-ring-offset`, `error-color`, `disabled-opacity` |
| `sys-textarea` | `font-size`, `font-family`, `padding-x`, `padding-y`, `bg`, `text-color`, `placeholder-color`, `border-color`, `border-width`, `border-radius`, `focus-ring-color`, `error-color`, `disabled-opacity`, `min-height`, `max-height` |
| `sys-select` | `height`, `font-size`, `padding-x`, `bg`, `text-color`, `placeholder-color`, `border-color`, `border-radius`, `focus-ring-color`, `error-color`, `disabled-opacity`, `listbox-bg`, `listbox-border-color`, `listbox-border-radius`, `listbox-shadow`, `listbox-max-height`, `option-padding`, `option-hover-bg`, `option-selected-bg` |
| `sys-checkbox` | `size`, `border-color`, `border-width`, `border-radius`, `checked-bg`, `checked-color`, `focus-ring-color`, `disabled-opacity`, `gap`, `label-color` |
| `sys-radio` | `size`, `border-color`, `border-width`, `selected-color`, `indicator-size`, `focus-ring-color`, `disabled-opacity`, `gap`, `group-gap`, `label-color` |
| `sys-switch` | `width`, `height`, `thumb-size`, `track-bg`, `track-bg-checked`, `thumb-bg`, `thumb-shadow`, `focus-ring-color`, `disabled-opacity`, `gap`, `transition-duration` |
| `sys-slider` | `track-height`, `track-bg`, `fill-bg`, `thumb-size`, `thumb-bg`, `thumb-border`, `thumb-shadow`, `focus-ring-color`, `disabled-opacity`, `value-font-size` |
| `sys-field` | `gap`, `label-font-size`, `label-font-weight`, `label-color`, `description-font-size`, `description-color`, `error-font-size`, `error-color`, `required-color` |
| `sys-dialog` | `inline-size`, `max-block-size`, `padding`, `radius`, `shadow`, `bg`, `color`, `backdrop-color`, `backdrop-blur`, `header-gap`, `footer-gap` |
| `sys-popover` | `bg`, `color`, `padding`, `radius`, `shadow`, `border`, `max-inline-size`, `arrow-size` |
| `sys-tooltip` | `bg`, `color`, `padding`, `radius`, `font-size`, `max-inline-size`, `arrow-size` |
| `sys-menu` | `bg`, `color`, `padding`, `radius`, `shadow`, `border`, `min-inline-size`, `max-inline-size`, `max-block-size`, `item-padding`, `item-radius`, `item-hover-bg`, `item-danger-color`, `separator-color`, `group-label-color` |
| `sys-tabs` | `gap`, `border`, `tab-padding`, `tab-color`, `tab-color-active`, `tab-color-hover`, `tab-color-disabled`, `tab-font-weight`, `tab-font-weight-active`, `tab-indicator-color`, `tab-indicator-size`, `tab-indicator-radius`, `tab-panel-padding` |
| `sys-accordion` | `border`, `radius`, `item-gap`, `header-padding`, `header-font-weight`, `header-color`, `header-hover-bg`, `header-disabled-color`, `panel-padding`, `indicator-color`, `indicator-size`, `transition-duration` |
| `sys-toast` | `inline-size`, `max-inline-size`, `padding`, `radius`, `shadow`, `gap`, `bg`, `color`, `border`, `info-accent`, `success-accent`, `warning-accent`, `error-accent`, `progress-height`, `z-index`, `offset` |
| `sys-badge` | `bg`, `text`, `border`, `radius`, `font-size`, `font-weight`, `padding-x`, `padding-y`, `gap`, `dot-size`, `min-height` |
| `sys-avatar` | `size`, `radius`, `bg`, `text`, `font-size`, `font-weight`, `border-width`, `border-color`, `badge-size`, `badge-offset` |
| `sys-avatar-group` | `offset`, `ring-width`, `ring-color` |
| `sys-card` | `bg`, `text`, `border-color`, `border-width`, `radius`, `shadow`, `padding`, `gap`, `media-height`, `hover-shadow`, `hover-translate-y` |
| `sys-separator` | `color`, `thickness`, `style`, `spacing`, `label-color`, `label-font-size`, `label-gap`, `label-bg` |

### 8.3 Parts

| Part name | Components |
|-----------|-----------|
| `accordion` | `sys-accordion` |
| `action` | `sys-toast` (internal) |
| `actions` | `sys-card` |
| `arrow` | `sys-popover`, `sys-tooltip` |
| `avatar` | `sys-avatar` |
| `badge` | `sys-badge`, `sys-avatar` (badge slot wrapper) |
| `body` | `sys-dialog`, `sys-card` |
| `button` | `sys-button` |
| `card` | `sys-card` |
| `check` | `sys-option` |
| `clear-button` | `sys-input`, `sys-select` |
| `close-button` | `sys-dialog` |
| `container` | `sys-visually-hidden`, `sys-toast-provider` |
| `control` | `sys-checkbox`, `sys-radio`, `sys-field` |
| `description` | `sys-field` |
| `dialog` | `sys-dialog` |
| `dismiss` | `sys-toast` (internal) |
| `error` | `sys-field` |
| `fallback-icon` | `sys-avatar` |
| `fill` | `sys-slider` |
| `footer` | `sys-dialog`, `sys-card` |
| `group` | `sys-menu-group`, `sys-avatar-group` |
| `group-label` | `sys-menu-group` |
| `header` | `sys-dialog`, `sys-card`, `sys-accordion-item` |
| `header-content` | `sys-accordion-item` |
| `header-prefix` | `sys-accordion-item` |
| `header-suffix` | `sys-accordion-item` |
| `icon` | `sys-icon`, `sys-badge`, `sys-toast` (internal) |
| `icon-end` | `sys-button` |
| `icon-start` | `sys-button` |
| `image` | `sys-avatar` |
| `indicator` | `sys-checkbox`, `sys-radio`, `sys-select`, `sys-tabs`, `sys-accordion-item` |
| `initials` | `sys-avatar` |
| `input` | `sys-input` |
| `item` | `sys-menu-item`, `sys-accordion-item` |
| `label` | `sys-button`, `sys-checkbox`, `sys-radio`, `sys-option`, `sys-menu-item`, `sys-tab`, `sys-field` |
| `listbox` | `sys-select` |
| `media` | `sys-card` |
| `menu` | `sys-menu` |
| `message` | `sys-toast` (internal) |
| `option` | `sys-option` |
| `overflow` | `sys-avatar-group` |
| `panel` | `sys-tab-panel`, `sys-accordion-item` |
| `panels` | `sys-tabs` |
| `password-toggle` | `sys-input` |
| `prefix` | `sys-input`, `sys-menu-item`, `sys-tab` |
| `progress` | `sys-toast` (internal) |
| `required-indicator` | `sys-field` |
| `separator` | `sys-separator`, `sys-menu-separator` |
| `spinner` | `sys-button` |
| `suffix` | `sys-input`, `sys-menu-item`, `sys-tab` |
| `surface` | `sys-popover` |
| `svg` | `sys-icon` |
| `tab` | `sys-tab` |
| `tablist` | `sys-tabs` |
| `textarea` | `sys-textarea` |
| `thumb` | `sys-slider`, `sys-switch` |
| `toast` | `sys-toast` (internal) |
| `tooltip` | `sys-tooltip` |
| `track` | `sys-slider`, `sys-switch` |
| `trigger` | `sys-popover`, `sys-tooltip`, `sys-menu`, `sys-accordion-item` |
| `value-display` | `sys-select`, `sys-slider` |
| `wrapper` | `sys-input`, `sys-textarea`, `sys-select`, `sys-checkbox`, `sys-radio`, `sys-radio-group`, `sys-switch`, `sys-slider`, `sys-field` |

### 8.4 Events

| Event name | Detail type | Components |
|------------|------------|-----------|
| `sys-avatar-error` | `{ src: string }` | `sys-avatar` |
| `sys-blur` | `{}` | `sys-input`, `sys-textarea`, `sys-select`, `sys-combobox`, `sys-slider`, `sys-radio-group`, `sys-checkbox`, `sys-switch` |
| `sys-cancel` | `{}` | `sys-dialog` |
| `sys-card-click` | `{ href?: string }` | `sys-card` |
| `sys-change` | `{ value: T }` or `{ checked: boolean }` | `sys-input`, `sys-textarea`, `sys-select`, `sys-combobox`, `sys-checkbox`, `sys-radio-group`, `sys-switch`, `sys-slider`, `sys-tabs`, `sys-accordion`, `sys-menu`, `sys-toggle-group` |
| `sys-close` | `{ returnValue?: string }` or `{}` | `sys-dialog`, `sys-popover`, `sys-tooltip`, `sys-menu` |
| `sys-dismiss` | `{}` | `sys-alert`, `sys-toast`, `sys-tag` |
| `sys-focus` | `{}` | `sys-input`, `sys-textarea`, `sys-select`, `sys-combobox`, `sys-slider`, `sys-radio-group`, `sys-checkbox`, `sys-switch` |
| `sys-icon-error` | `{ name?, src?, error }` | `sys-icon` |
| `sys-icon-loaded` | `{ name?, src? }` | `sys-icon` |
| `sys-input` | `{ value: string }` or `{ query: string }` or `{ value: number }` | `sys-input`, `sys-textarea`, `sys-combobox`, `sys-select` (searchable), `sys-slider` |
| `sys-invalid` | `{ message: string }` | `sys-input`, `sys-textarea`, `sys-select`, `sys-combobox`, `sys-checkbox`, `sys-radio-group`, `sys-switch` |
| `sys-open` | `{}` | `sys-dialog`, `sys-popover`, `sys-tooltip`, `sys-menu` |
| `sys-press` | `{ value?: string }` | `sys-button` |
| `sys-select` | `{ value: T, item: Element }` | `sys-menu` |
| `sys-toast-action` | `{ id: string }` | `sys-toast-provider` |
| `sys-toast-dismiss` | `{ id, reason }` | `sys-toast-provider` |
| `sys-toast-show` | `{ id, variant, message }` | `sys-toast-provider` |
| `sys-toggle` | `{ pressed: boolean }` or `{ value, open }` | `sys-button`, `sys-accordion` |

### 8.5 Slots

| Slot name | Components |
|-----------|-----------|
| (default) | All components (primary content) |
| `actions` | `sys-card` |
| `arrow` | `sys-popover` |
| `badge` | `sys-avatar` |
| `footer` | `sys-dialog` |
| `header` | `sys-dialog`, `sys-accordion-item` |
| `header-prefix` | `sys-accordion-item` |
| `header-suffix` | `sys-accordion-item` |
| `icon` | `sys-badge` |
| `icon-end` | `sys-button` |
| `icon-start` | `sys-button` |
| `media` | `sys-card` |
| `prefix` | `sys-input`, `sys-select`, `sys-option`, `sys-menu-item`, `sys-tab` |
| `separator` | `sys-breadcrumb` |
| `submenu` | `sys-menu-item` |
| `suffix` | `sys-input`, `sys-option`, `sys-menu-item`, `sys-tab` |
| `tab` | `sys-tabs` |
| `trigger` | `sys-popover`, `sys-tooltip`, `sys-menu` |
