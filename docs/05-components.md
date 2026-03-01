# Components

## Technology

Components are built with **Lit 3** (~5.8 KB gzipped) and compile to standard Web Components (custom elements with shadow DOM). They work in any framework or no framework.

### Why Lit

- Smallest runtime of any WC library (~5.8 KB vs ~42 KB React+ReactDOM)
- Tagged template literals for rendering — no virtual DOM diffing
- Reactive properties with decorators
- Context protocol support
- Mature ecosystem (Google, Adobe, IBM, ING use Lit in production)

### Why Web Components

- **Framework-agnostic**: Works in React 19+, Vue, Svelte, Solid, Angular, HTMX, plain HTML
- **Platform-native**: Custom elements are part of the HTML spec
- **Encapsulated**: Shadow DOM prevents style leaks in both directions
- **Future-proof**: Frameworks change; `<sys-button>` will work in 2035

## Component Anatomy

Every component has:

```
src/components/button/
  ├── button.ts         # Lit component class (behavior + ARIA)
  ├── button.css        # Default theme styles (optional import)
  └── button.test.ts    # Tests (a11y + behavior + keyboard)
```

### Example: Button

```typescript
import { LitElement, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';

@customElement('sys-button')
export class SysButton extends LitElement {
  @property({ type: String }) variant: 'primary' | 'secondary' | 'ghost' = 'primary';
  @property({ type: Boolean }) disabled = false;

  render() {
    return html`
      <button
        part="button"
        ?disabled=${this.disabled}
        aria-disabled=${this.disabled ? 'true' : 'false'}
      >
        <span part="label"><slot></slot></span>
      </button>
    `;
  }
}
```

Usage:

```html
<sys-button variant="primary">Save</sys-button>
<sys-button variant="secondary" disabled>Cancel</sys-button>
```

## Framework Compatibility

### React 19+

React 19 scores 100% on Custom Elements Everywhere. Properties are set correctly, events work:

```jsx
<sys-button variant="primary" onCustomEvent={handleEvent}>
  Save
</sys-button>
```

**Known friction**: TypeScript needs manual JSX type declarations. SSR hydration with Declarative Shadow DOM has an open issue (React #26071).

### Vue, Svelte, Solid, Angular

All have first-class custom element support. No adapters needed:

```html
<!-- Vue -->
<sys-button :variant="variant" @click="handleClick">Save</sys-button>

<!-- Svelte -->
<sys-button variant={variant} on:click={handleClick}>Save</sys-button>
```

### Plain HTML

```html
<script type="module" src="systema/components/button.js"></script>
<sys-button variant="primary">Save</sys-button>
```

## Form Participation

Form-associated components use `ElementInternals` to participate in native `<form>` elements:

```typescript
export class SysInput extends LitElement {
  static formAssociated = true;
  #internals: ElementInternals;

  constructor() {
    super();
    this.#internals = this.attachInternals();
  }

  // Value participates in form submission
  set value(v: string) {
    this.#internals.setFormValue(v);
  }

  // Native constraint validation
  checkValidity() { return this.#internals.checkValidity(); }
  reportValidity() { return this.#internals.reportValidity(); }

  // Form lifecycle
  formResetCallback() { this.#internals.setFormValue(''); }
  formStateRestoreCallback(state: string) { this.#internals.setFormValue(state); }
}
```

This means `<sys-input>` works inside a regular `<form>`:

```html
<form action="/submit" method="post">
  <sys-input name="email" required></sys-input>
  <sys-button type="submit">Submit</sys-button>
</form>
```

**Browser support**: ElementInternals is at 94.85% global support (Chrome 77+, Firefox 93+, Safari 16.4+).

## Native Platform Integration

Components leverage native HTML where possible, reducing JS and improving accessibility:

| Component | Native Platform Feature Used |
|-----------|----------------------------|
| Dialog | `<dialog>` element + `showModal()` |
| Tooltip, Popover, Dropdown | Popover API (`popover` attribute) |
| Dropdown positioning | CSS anchor positioning |
| Toast | `aria-live` region |
| Switch, Checkbox, Radio | Form-associated custom elements |

### Example: Dialog Using Native `<dialog>`

```typescript
@customElement('sys-dialog')
export class SysDialog extends LitElement {
  @property({ type: Boolean }) open = false;

  render() {
    return html`
      <dialog part="dialog" @close=${this.#onClose}>
        <header part="header"><slot name="header"></slot></header>
        <div part="body"><slot></slot></div>
        <footer part="footer"><slot name="footer"></slot></footer>
      </dialog>
    `;
  }

  show() {
    this.shadowRoot.querySelector('dialog').showModal();
    this.open = true;
  }

  close() {
    this.shadowRoot.querySelector('dialog').close();
    this.open = false;
  }
}
```

Native `<dialog>` provides for free:
- Focus trapping
- Escape key handling
- `::backdrop` pseudo-element
- `aria-modal` semantics
- Top layer rendering (no z-index issues)

### Example: Tooltip Using Popover API + Anchor Positioning

```html
<sys-tooltip>
  <button slot="trigger">Help</button>
  <span slot="content">This is a helpful tooltip</span>
</sys-tooltip>
```

Internally uses:
```html
<slot name="trigger" part="trigger"></slot>
<div popover part="content"
     style="position-anchor: --trigger; position-area: top;">
  <slot name="content"></slot>
</div>
```

Zero JavaScript for positioning and dismissal.

## Composition via Slots

Components use named slots for composition:

```html
<sys-card>
  <img slot="media" src="photo.jpg" alt="Description">
  <h3 slot="title">Card Title</h3>
  <p>Card body content goes in the default slot.</p>
  <sys-button slot="actions">Action</sys-button>
</sys-card>
```

### Key Slot Patterns

- **Default slot**: Catch-all for primary content
- **Named slots**: Specific placement (`header`, `footer`, `media`, `actions`, `icon`)
- **`slotchange` event**: Components react to slotted content dynamically

### Constraints

- Slotted elements live in the light DOM (styled by page CSS, not shadow CSS)
- `::slotted()` only selects direct children, not deeper descendants
- Slots cannot be forwarded across nested shadow DOMs

## Component Catalog (Initial Set)

### Tier 1: Foundations
- `sys-button` — Button, icon button, toggle button
- `sys-icon` — Icon wrapper (SVG slot)
- `sys-visually-hidden` — Screen reader only content

### Tier 2: Forms
- `sys-input` — Text input, email, password, URL, tel
- `sys-textarea` — Multi-line text input
- `sys-select` — Single/multi select
- `sys-checkbox` — Checkbox
- `sys-radio-group` — Radio group
- `sys-switch` — Toggle switch
- `sys-slider` — Range slider
- `sys-field` — Form field wrapper (label + input + help text + error)

### Tier 3: Layout & Navigation
- `sys-tabs` — Tab group
- `sys-accordion` — Expandable sections
- `sys-menu` — Dropdown menu
- `sys-dialog` — Modal dialog
- `sys-popover` — Non-modal popover
- `sys-tooltip` — Tooltip
- `sys-toast` — Toast notification

### Tier 4: Data Display
- `sys-badge` — Status badge
- `sys-avatar` — User avatar
- `sys-card` — Content card
- `sys-separator` — Visual divider

Each component documents its slots, parts, custom properties, events, and keyboard interactions.
