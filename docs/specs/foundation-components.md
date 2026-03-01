# Foundation Components Specification

This document specifies the three Tier 1 foundation components: `sys-button`, `sys-icon`, and `sys-visually-hidden`. Each component is built with Lit 3, follows the W3C ARIA Authoring Practices Guide, and exposes styling hooks via CSS custom properties and `::part()`.

---

## sys-button

### Description

A polymorphic interactive control that renders as a `<button>` or `<a>` element depending on configuration. Handles click actions, form submission, navigation, toggle state, and disclosure patterns.

**When to use:**
- Triggering an action (save, delete, submit)
- Toggling a state (bold on/off, mute/unmute)
- Controlling a disclosure (show/hide a panel)
- Navigating to a URL (link-like button)

**Variants:**
- `primary` -- High-emphasis action. Solid background with contrasting text.
- `secondary` -- Medium-emphasis action. Outlined or toned background.
- `ghost` -- Low-emphasis action. Transparent background, text-only.
- `danger` -- Destructive action. Uses the danger color scale.

### HTML API

| Attribute | Property | Type | Default | Description |
|-----------|----------|------|---------|-------------|
| `variant` | `variant` | `'primary' \| 'secondary' \| 'ghost' \| 'danger'` | `'primary'` | Visual variant of the button. |
| `size` | `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | Size preset controlling padding, font-size, and min-height. |
| `disabled` | `disabled` | `boolean` | `false` | Disables the button. Uses `aria-disabled` internally to preserve focusability. The HTML `disabled` attribute is set on the inner `<button>` to prevent form submission, but `tabindex` remains `0` so screen readers can discover it. |
| `loading` | `loading` | `boolean` | `false` | Shows a spinner, hides the label visually (preserves width), and prevents interaction. Announces "loading" via `aria-busy`. |
| `type` | `type` | `'button' \| 'submit' \| 'reset'` | `'button'` | The form button type. When `'submit'`, triggers the associated form's submit event. |
| `href` | `href` | `string \| undefined` | `undefined` | When set, renders an `<a>` element internally instead of `<button>`. The component retains button styling. |
| `target` | `target` | `'_self' \| '_blank' \| '_parent' \| '_top'` | `undefined` | Link target. Only applicable when `href` is set. |
| `rel` | `rel` | `string` | `undefined` | Link relationship. Automatically set to `'noopener noreferrer'` when `target="_blank"`. Only applicable when `href` is set. |
| `download` | `download` | `string \| undefined` | `undefined` | Prompts download of the linked URL. Only applicable when `href` is set. |
| `name` | `name` | `string` | `undefined` | Name for form participation via `ElementInternals`. |
| `value` | `value` | `string` | `undefined` | Value submitted with the form when this button is the submitter. |
| `form` | `form` | `string` | `undefined` | ID of the form element to associate with (overrides ancestor form). |
| `formaction` | `formAction` | `string` | `undefined` | Overrides the form's `action` when this button submits. |
| `formmethod` | `formMethod` | `string` | `undefined` | Overrides the form's `method` when this button submits. |
| `formnovalidate` | `formNoValidate` | `boolean` | `false` | Bypasses form validation when this button submits. |
| `formtarget` | `formTarget` | `string` | `undefined` | Overrides the form's `target` when this button submits. |
| `pressed` | `pressed` | `boolean \| undefined` | `undefined` | When set (including to `false`), the button becomes a toggle button with `aria-pressed`. |
| `expanded` | `expanded` | `boolean \| undefined` | `undefined` | When set, the button becomes a disclosure button with `aria-expanded`. The consumer is responsible for wiring this to the controlled element. |
| `controls` | `controls` | `string \| undefined` | `undefined` | ID of the element controlled by this button. Maps to `aria-controls`. |
| `aria-label` | `ariaLabel` | `string \| undefined` | `undefined` | Accessible label. Required for icon-only buttons. |

### Slots

| Slot | Description | Default content |
|------|-------------|-----------------|
| (default) | Label text content. Placed inside the `<span part="label">` wrapper. | None |
| `icon-start` | Icon placed before the label. | None |
| `icon-end` | Icon placed after the label. | None |

### Parts

| Part | Element | Description |
|------|---------|-------------|
| `button` | `<button>` or `<a>` | The root interactive element. Primary target for `::part()` styling. |
| `label` | `<span>` | Wraps the default slot content. Hidden visually (but not from a11y tree) during loading state to preserve width. |
| `icon-start` | `<span>` | Container for the `icon-start` slot. Only rendered when the slot has content (via `slotchange`). |
| `icon-end` | `<span>` | Container for the `icon-end` slot. Only rendered when the slot has content (via `slotchange`). |
| `spinner` | `<span>` | Loading spinner element. Only present in the DOM when `loading` is `true`. Contains an SVG or CSS animation. |

### CSS Custom Properties

#### Layout & Sizing

| Property | `@property` syntax | Default | Description |
|----------|-------------------|---------|-------------|
| `--sys-button-padding-x` | `<length>` | `var(--sys-spacing-md)` | Inline (horizontal) padding. |
| `--sys-button-padding-y` | `<length>` | `var(--sys-spacing-sm)` | Block (vertical) padding. |
| `--sys-button-gap` | `<length>` | `var(--sys-spacing-xs)` | Gap between icon and label. |
| `--sys-button-min-height` | `<length>` | `2.5rem` | Minimum touch target height. |
| `--sys-button-border-width` | `<length>` | `1px` | Border width. |
| `--sys-button-border-style` | `<custom-ident>` | `solid` | Border style. |
| `--sys-button-radius` | `<length>` | `var(--sys-radius-default)` | Border radius. |

#### Typography

| Property | `@property` syntax | Default | Description |
|----------|-------------------|---------|-------------|
| `--sys-button-font-size` | `<length>` | `var(--sys-font-size-sm)` | Font size. |
| `--sys-button-font-weight` | `<number>` | `var(--sys-font-weight-medium)` | Font weight. |
| `--sys-button-font-family` | `*` | `var(--sys-font-family-sans)` | Font family. |
| `--sys-button-line-height` | `<number>` | `var(--sys-line-height-tight)` | Line height. |
| `--sys-button-letter-spacing` | `<length>` | `0` | Letter spacing. |
| `--sys-button-text-transform` | `<custom-ident>` | `none` | Text transform. |

#### Primary Variant

| Property | `@property` syntax | Default | Description |
|----------|-------------------|---------|-------------|
| `--sys-button-primary-bg` | `<color>` | `var(--sys-color-primary)` | Background color. |
| `--sys-button-primary-text` | `<color>` | `var(--sys-color-on-primary)` | Text/icon color. |
| `--sys-button-primary-border` | `<color>` | `transparent` | Border color. |
| `--sys-button-primary-bg-hover` | `<color>` | `color-mix(in oklch, var(--sys-color-primary) 85%, black)` | Background on hover. |
| `--sys-button-primary-text-hover` | `<color>` | `var(--sys-color-on-primary)` | Text color on hover. |
| `--sys-button-primary-border-hover` | `<color>` | `transparent` | Border color on hover. |
| `--sys-button-primary-bg-active` | `<color>` | `color-mix(in oklch, var(--sys-color-primary) 75%, black)` | Background on active/press. |
| `--sys-button-primary-text-active` | `<color>` | `var(--sys-color-on-primary)` | Text color on active/press. |

#### Secondary Variant

| Property | `@property` syntax | Default | Description |
|----------|-------------------|---------|-------------|
| `--sys-button-secondary-bg` | `<color>` | `transparent` | Background color. |
| `--sys-button-secondary-text` | `<color>` | `var(--sys-color-primary)` | Text/icon color. |
| `--sys-button-secondary-border` | `<color>` | `var(--sys-color-primary)` | Border color. |
| `--sys-button-secondary-bg-hover` | `<color>` | `color-mix(in oklch, var(--sys-color-primary) 10%, transparent)` | Background on hover. |
| `--sys-button-secondary-text-hover` | `<color>` | `var(--sys-color-primary)` | Text color on hover. |
| `--sys-button-secondary-border-hover` | `<color>` | `color-mix(in oklch, var(--sys-color-primary) 85%, black)` | Border color on hover. |
| `--sys-button-secondary-bg-active` | `<color>` | `color-mix(in oklch, var(--sys-color-primary) 15%, transparent)` | Background on active/press. |
| `--sys-button-secondary-text-active` | `<color>` | `var(--sys-color-primary)` | Text color on active/press. |

#### Ghost Variant

| Property | `@property` syntax | Default | Description |
|----------|-------------------|---------|-------------|
| `--sys-button-ghost-bg` | `<color>` | `transparent` | Background color. |
| `--sys-button-ghost-text` | `<color>` | `var(--sys-color-on-surface)` | Text/icon color. |
| `--sys-button-ghost-border` | `<color>` | `transparent` | Border color. |
| `--sys-button-ghost-bg-hover` | `<color>` | `color-mix(in oklch, var(--sys-color-on-surface) 8%, transparent)` | Background on hover. |
| `--sys-button-ghost-text-hover` | `<color>` | `var(--sys-color-on-surface)` | Text color on hover. |
| `--sys-button-ghost-bg-active` | `<color>` | `color-mix(in oklch, var(--sys-color-on-surface) 12%, transparent)` | Background on active/press. |
| `--sys-button-ghost-text-active` | `<color>` | `var(--sys-color-on-surface)` | Text color on active/press. |

#### Danger Variant

| Property | `@property` syntax | Default | Description |
|----------|-------------------|---------|-------------|
| `--sys-button-danger-bg` | `<color>` | `var(--sys-color-danger)` | Background color. |
| `--sys-button-danger-text` | `<color>` | `var(--sys-color-on-danger)` | Text/icon color. |
| `--sys-button-danger-border` | `<color>` | `transparent` | Border color. |
| `--sys-button-danger-bg-hover` | `<color>` | `color-mix(in oklch, var(--sys-color-danger) 85%, black)` | Background on hover. |
| `--sys-button-danger-text-hover` | `<color>` | `var(--sys-color-on-danger)` | Text color on hover. |
| `--sys-button-danger-bg-active` | `<color>` | `color-mix(in oklch, var(--sys-color-danger) 75%, black)` | Background on active/press. |
| `--sys-button-danger-text-active` | `<color>` | `var(--sys-color-on-danger)` | Text color on active/press. |

#### Focus

| Property | `@property` syntax | Default | Description |
|----------|-------------------|---------|-------------|
| `--sys-button-focus-ring-color` | `<color>` | `var(--sys-color-focus-ring)` | Focus ring color. |
| `--sys-button-focus-ring-width` | `<length>` | `2px` | Focus ring width (outline-width). |
| `--sys-button-focus-ring-offset` | `<length>` | `2px` | Focus ring offset (outline-offset). |

#### Disabled

| Property | `@property` syntax | Default | Description |
|----------|-------------------|---------|-------------|
| `--sys-button-disabled-opacity` | `<number>` | `0.5` | Opacity when disabled. |
| `--sys-button-disabled-cursor` | `<custom-ident>` | `not-allowed` | Cursor when disabled. |

#### Size Presets

Sizes override padding, font-size, min-height, and gap:

| Size | `--sys-button-padding-x` | `--sys-button-padding-y` | `--sys-button-font-size` | `--sys-button-min-height` | `--sys-button-gap` |
|------|--------------------------|--------------------------|--------------------------|---------------------------|---------------------|
| `sm` | `var(--sys-spacing-sm)` | `var(--sys-spacing-xs)` | `var(--sys-font-size-xs)` | `2rem` | `var(--sys-spacing-2xs)` |
| `md` | `var(--sys-spacing-md)` | `var(--sys-spacing-sm)` | `var(--sys-font-size-sm)` | `2.5rem` | `var(--sys-spacing-xs)` |
| `lg` | `var(--sys-spacing-lg)` | `var(--sys-spacing-md)` | `var(--sys-font-size-md)` | `3rem` | `var(--sys-spacing-sm)` |

### Events

| Event | Detail Type | Bubbles | Composed | When Fired |
|-------|-------------|---------|----------|------------|
| `click` | `MouseEvent` | Yes | Yes | Native click. Suppressed when `disabled` or `loading`. |
| `sys-press` | `{ value?: string }` | Yes | Yes | Fired on activation (click, Enter, Space) unless `disabled` or `loading`. Includes button `value` if set. Preferred over `click` for cross-framework consistency. |
| `sys-toggle` | `{ pressed: boolean }` | Yes | Yes | Fired when a toggle button's `pressed` state changes. Detail contains the new state. |

**Event suppression:** When `disabled` or `loading` is `true`, the component calls `event.preventDefault()` and `event.stopImmediatePropagation()` on `click` and `keydown` (Enter/Space). The `sys-press` and `sys-toggle` events are not dispatched.

### ARIA

#### Roles

- **Default (no `href`):** The inner `<button>` element has an implicit `button` role. No explicit `role` attribute is needed.
- **Link mode (`href` set):** The inner element becomes `<a>` with an implicit `link` role. The component adds `role="button"` only if the consumer explicitly sets `role="button"` on the host (for cases where link semantics are wrong but anchor navigation is desired). By default, `<a>` semantics apply.

#### States and Properties

| ARIA Attribute | Condition | Value |
|----------------|-----------|-------|
| `aria-disabled` | `disabled` or `loading` is `true` | `'true'` |
| `aria-busy` | `loading` is `true` | `'true'` |
| `aria-pressed` | `pressed` property is not `undefined` | `'true'` or `'false'` |
| `aria-expanded` | `expanded` property is not `undefined` | `'true'` or `'false'` |
| `aria-controls` | `controls` is set | The ID string |
| `aria-label` | `ariaLabel` is set (required for icon-only) | The label string |
| `aria-live` | `loading` transitions | `'polite'` on a status region that announces loading start/stop |

#### Disabled Strategy

The component uses `aria-disabled="true"` on the inner element and prevents default behavior via JS. This keeps the button in the tab order so screen reader users can discover it and understand why it is disabled. The native `disabled` attribute is **not** set on the inner `<button>` (which would remove it from tab order), except during form submission where the HTML `disabled` attribute is temporarily applied to prevent double-submit.

### Keyboard Interactions

| Key | Action |
|-----|--------|
| `Enter` | Activates the button. If the button is a toggle, toggles `pressed`. If `type="submit"`, submits the associated form. If `href` is set, navigates. |
| `Space` | Activates the button on key-up (not key-down, per APG). Prevents page scroll. If the button is a toggle, toggles `pressed`. |
| `Tab` | Moves focus to the next focusable element. |
| `Shift+Tab` | Moves focus to the previous focusable element. |

**Note:** When `disabled` or `loading` is `true`, `Enter` and `Space` are intercepted and have no effect. The button remains focusable.

### States

| State | primary | secondary | ghost | danger |
|-------|---------|-----------|-------|--------|
| **Idle** | Solid primary bg, on-primary text | Transparent bg, primary border, primary text | Transparent bg, on-surface text | Solid danger bg, on-danger text |
| **Hover** | Darkened primary bg | Tinted primary bg, darkened border | Tinted on-surface bg | Darkened danger bg |
| **Active** | Further darkened primary bg | Further tinted primary bg | Further tinted on-surface bg | Further darkened danger bg |
| **Focus-visible** | Focus ring around button | Focus ring around button | Focus ring around button | Focus ring around button |
| **Disabled** | Reduced opacity (0.5), not-allowed cursor | Reduced opacity (0.5), not-allowed cursor | Reduced opacity (0.5), not-allowed cursor | Reduced opacity (0.5), not-allowed cursor |
| **Loading** | Spinner replaces/overlays label, reduced opacity, no pointer events | Same | Same | Same |
| **Pressed (toggle)** | Inverted: on-primary bg, primary text | Filled: primary bg, on-primary text | Tinted bg, bold text | N/A (danger buttons should not be toggles) |

### Usage Examples

#### Basic Buttons

```html
<sys-button variant="primary">Save</sys-button>
<sys-button variant="secondary">Cancel</sys-button>
<sys-button variant="ghost">Skip</sys-button>
<sys-button variant="danger">Delete</sys-button>
```

#### Sizes

```html
<sys-button size="sm">Small</sys-button>
<sys-button size="md">Medium</sys-button>
<sys-button size="lg">Large</sys-button>
```

#### With Icons

```html
<sys-button variant="primary">
  <sys-icon slot="icon-start" name="save"></sys-icon>
  Save Changes
</sys-button>

<sys-button variant="secondary">
  Next
  <sys-icon slot="icon-end" name="arrow-right"></sys-icon>
</sys-button>
```

#### Icon-Only Button

```html
<sys-button variant="ghost" aria-label="Close dialog">
  <sys-icon slot="icon-start" name="x"></sys-icon>
</sys-button>
```

#### Loading State

```html
<sys-button variant="primary" loading>
  Saving...
</sys-button>
```

#### As Link

```html
<sys-button variant="primary" href="/dashboard">
  Go to Dashboard
</sys-button>

<sys-button variant="secondary" href="https://example.com" target="_blank">
  Open External Link
  <sys-icon slot="icon-end" name="external-link"></sys-icon>
</sys-button>
```

#### Toggle Button

```html
<sys-button variant="secondary" pressed="false" aria-label="Bold">
  <sys-icon slot="icon-start" name="bold"></sys-icon>
</sys-button>

<script>
  const btn = document.querySelector('sys-button[aria-label="Bold"]');
  btn.addEventListener('sys-toggle', (e) => {
    console.log('Bold is now:', e.detail.pressed);
  });
</script>
```

#### Disclosure Button

```html
<sys-button variant="ghost" expanded="false" controls="details-panel">
  Show Details
  <sys-icon slot="icon-end" name="chevron-down"></sys-icon>
</sys-button>
<div id="details-panel" hidden>
  <p>Additional details here.</p>
</div>
```

#### Button Group

```html
<div role="group" aria-label="Text alignment">
  <sys-button variant="secondary" pressed="true" aria-label="Align left">
    <sys-icon slot="icon-start" name="align-left"></sys-icon>
  </sys-button>
  <sys-button variant="secondary" pressed="false" aria-label="Align center">
    <sys-icon slot="icon-start" name="align-center"></sys-icon>
  </sys-button>
  <sys-button variant="secondary" pressed="false" aria-label="Align right">
    <sys-icon slot="icon-start" name="align-right"></sys-icon>
  </sys-button>
</div>
```

#### Form Submission

```html
<form action="/api/users" method="post">
  <sys-input name="email" required></sys-input>
  <sys-button type="submit" variant="primary">
    Create Account
  </sys-button>
  <sys-button type="reset" variant="ghost">
    Reset
  </sys-button>
</form>
```

#### Form with formaction Override

```html
<form action="/api/draft" method="post">
  <sys-textarea name="content"></sys-textarea>
  <sys-button type="submit" variant="secondary">
    Save Draft
  </sys-button>
  <sys-button type="submit" variant="primary" formaction="/api/publish" formmethod="post">
    Publish
  </sys-button>
</form>
```

### Behavior Details

#### Loading State

- Sets `aria-busy="true"` and `aria-disabled="true"` on the interactive element.
- Renders the `spinner` part (CSS animation or inline SVG) centered over the label.
- The label remains in the DOM with `visibility: hidden` to preserve the button's intrinsic width, preventing layout shift.
- Icon slots are also hidden during loading.
- All pointer events are suppressed via `pointer-events: none` and JS event interception.
- Announces "Loading" to screen readers via an `aria-live="polite"` status region inside the shadow DOM.

#### Link Mode

- When `href` is set, the internal element switches from `<button>` to `<a>`.
- All button styling is preserved via the shared `button` part name.
- `target`, `rel`, and `download` attributes are forwarded to the `<a>`.
- When `target="_blank"`, `rel` defaults to `"noopener noreferrer"` unless explicitly overridden.
- `type`, `name`, `value`, `form*` attributes are ignored when `href` is set.
- Keyboard: `Enter` navigates (native anchor behavior). `Space` also navigates (added via JS for consistency with button behavior).

#### Form Participation

- Uses `static formAssociated = true` and `ElementInternals` for native form integration.
- When `type="submit"`, clicking the button submits the associated form.
- When `type="reset"`, clicking the button resets the associated form.
- `name` and `value` are submitted with the form when the button is the submitter.
- `formaction`, `formmethod`, `formnovalidate`, and `formtarget` override the form's attributes when this button is the submitter.
- The `form` attribute associates the button with a form by ID, even if the button is not a descendant.

#### Icon-Only Buttons

- When the default slot is empty (no text label), the component requires `aria-label` to be set.
- At development time, if `aria-label` is missing and the default slot is empty, the component logs a console warning: `"sys-button: icon-only buttons require an aria-label attribute."`.
- The `label` part receives `display: none` when the default slot is empty, allowing the icon to center.

#### Button Group Composition

- `sys-button` does not implement group behavior internally. Groups are composed by wrapping buttons in a `<div role="group" aria-label="...">`.
- Consumers can use CSS to remove border-radius on adjacent buttons:
  ```css
  [role="group"] sys-button:not(:first-child)::part(button) {
    border-start-start-radius: 0;
    border-end-start-radius: 0;
  }
  [role="group"] sys-button:not(:last-child)::part(button) {
    border-start-end-radius: 0;
    border-end-end-radius: 0;
  }
  ```
- For toggle button groups (mutually exclusive), the consumer manages `pressed` state to enforce single-selection semantics.

#### Forced Colors (Windows High Contrast)

```css
@media (forced-colors: active) {
  [part="button"] {
    border: 2px solid ButtonText;
    background: ButtonFace;
    color: ButtonText;
  }
  [part="button"]:hover {
    border-color: Highlight;
    color: Highlight;
  }
  [part="button"]:disabled,
  [part="button"][aria-disabled="true"] {
    border-color: GrayText;
    color: GrayText;
  }
  [part="button"][aria-pressed="true"] {
    background: Highlight;
    color: HighlightText;
  }
}
```

---

## sys-icon

### Description

A wrapper component for SVG icons. It provides consistent sizing, color inheritance, accessibility labeling, and a standard API across the design system. It does not bundle an icon set -- consumers provide SVG content via the default slot or reference icons from a sprite sheet.

**When to use:**
- Displaying an icon alongside text (inside buttons, menu items, etc.)
- Standalone decorative icons
- Standalone meaningful icons (with accessible label)

**Icon sourcing strategies:**
1. **Inline SVG slot** -- paste SVG markup into the default slot.
2. **SVG sprite `<use>`** -- reference a symbol from a sprite sheet via the `name` attribute.
3. **External URL** -- the component can load an SVG from a URL (optional, progressive enhancement).

### HTML API

| Attribute | Property | Type | Default | Description |
|-----------|----------|------|---------|-------------|
| `name` | `name` | `string \| undefined` | `undefined` | Icon name. Used to reference a symbol from a registered SVG sprite sheet. When set, the component renders `<svg><use href="#sys-icon-{name}"></use></svg>` internally. Ignored if the default slot has content. |
| `src` | `src` | `string \| undefined` | `undefined` | URL to an external SVG file. Fetched and injected inline. Lower priority than `name` and slotted content. Should be used sparingly (network request per icon). |
| `size` | `size` | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| string` | `'md'` | Icon size. Preset values map to design tokens. A raw CSS length value (e.g., `'2rem'`) is also accepted. |
| `label` | `label` | `string \| undefined` | `undefined` | Accessible label. When set, the icon is exposed to assistive technology with `role="img"` and `aria-label`. When absent, the icon is decorative (`aria-hidden="true"`). |
| `flip-rtl` | `flipRtl` | `boolean` | `false` | When `true`, the icon is horizontally flipped in RTL contexts via `transform: scaleX(-1)` inside `:dir(rtl)`. Use for directional icons (arrows, chevrons). |

### Slots

| Slot | Description | Default content |
|------|-------------|-----------------|
| (default) | Inline SVG markup. Takes highest priority over `name` and `src`. | None. If empty and `name` is set, a `<use>` element is rendered. |

### Parts

| Part | Element | Description |
|------|---------|-------------|
| `svg` | `<svg>` | The SVG element, whether from slotted content, `<use>`, or fetched `src`. Target for `::part()` styling (fill, stroke, transform). |
| `icon` | `<span>` | The outer container element. Controls sizing and alignment. |

### CSS Custom Properties

| Property | `@property` syntax | Default | Description |
|----------|-------------------|---------|-------------|
| `--sys-icon-size` | `<length>` | `1.25rem` (md) | Width and height of the icon. Both dimensions are set to this value (icons are square). |
| `--sys-icon-color` | `<color>` | `currentColor` | Fill color of the SVG. Inherits text color by default. |
| `--sys-icon-stroke` | `<color>` | `none` | Stroke color, for stroke-based icon sets. |
| `--sys-icon-stroke-width` | `<length>` | `0` | Stroke width, for stroke-based icon sets. |

#### Size Presets

| Size | `--sys-icon-size` value |
|------|-------------------------|
| `xs` | `0.75rem` (12px) |
| `sm` | `1rem` (16px) |
| `md` | `1.25rem` (20px) |
| `lg` | `1.5rem` (24px) |
| `xl` | `2rem` (32px) |

### Events

| Event | Detail Type | Bubbles | Composed | When Fired |
|-------|-------------|---------|----------|------------|
| `sys-icon-loaded` | `{ name?: string, src?: string }` | Yes | Yes | Fired after an icon referenced by `name` (sprite) or `src` (fetch) is successfully resolved and rendered. Not fired for inline slotted SVGs. |
| `sys-icon-error` | `{ name?: string, src?: string, error: Error }` | Yes | Yes | Fired when an icon referenced by `src` fails to load (network error, invalid SVG). |

### ARIA

| Condition | `role` | `aria-hidden` | `aria-label` |
|-----------|--------|---------------|--------------|
| `label` is set | `img` | -- | Value of `label` |
| `label` is NOT set | -- | `true` | -- |

- When the icon is **decorative** (no `label`), it is fully hidden from the accessibility tree with `aria-hidden="true"`. Screen readers skip it entirely.
- When the icon is **meaningful** (has `label`), it receives `role="img"` and `aria-label` so screen readers announce it.
- Inside a `sys-button` with a text label, icons should always be decorative (no `label`). The button text provides the accessible name.
- Inside a `sys-button` without a text label (icon-only), the `aria-label` should be on the `sys-button`, not the `sys-icon`.

### Keyboard Interactions

`sys-icon` is not interactive and does not participate in the tab order. It has no keyboard interactions. Focus management is the responsibility of the parent component (e.g., `sys-button`).

### States

| State | Description |
|-------|-------------|
| **Idle** | Icon rendered at specified size and color. |
| **Loading** | (Only for `src` mode) Icon container is empty or shows a placeholder while the SVG is fetched. The container preserves the configured size to prevent layout shift. |
| **Error** | (Only for `src` mode) Icon failed to load. Container remains at configured size. A `sys-icon-error` event is dispatched. No fallback content is rendered. |
| **RTL flipped** | When `flip-rtl` is `true` and the document direction is RTL, the icon is mirrored horizontally. |

### Usage Examples

#### Inline SVG (Recommended)

```html
<sys-icon label="Warning">
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
    <path d="M12 9v4m0 4h.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z"/>
  </svg>
</sys-icon>
```

#### SVG Sprite Reference

```html
<!-- Register a sprite sheet once -->
<svg hidden>
  <symbol id="sys-icon-check" viewBox="0 0 24 24">
    <polyline points="20 6 9 17 4 12" fill="none" stroke="currentColor" stroke-width="2"/>
  </symbol>
  <symbol id="sys-icon-x" viewBox="0 0 24 24">
    <line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" stroke-width="2"/>
    <line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" stroke-width="2"/>
  </symbol>
</svg>

<!-- Use by name -->
<sys-icon name="check" label="Success"></sys-icon>
<sys-icon name="x"></sys-icon>
```

#### Size Variants

```html
<sys-icon name="star" size="xs"></sys-icon>
<sys-icon name="star" size="sm"></sys-icon>
<sys-icon name="star" size="md"></sys-icon>
<sys-icon name="star" size="lg"></sys-icon>
<sys-icon name="star" size="xl"></sys-icon>
```

#### Custom Size

```html
<sys-icon name="logo" size="3rem"></sys-icon>
```

#### Inside a Button

```html
<sys-button variant="primary">
  <sys-icon slot="icon-start" name="save"></sys-icon>
  Save
</sys-button>
```

#### Decorative vs. Meaningful

```html
<!-- Decorative: hidden from screen readers, label is on the button -->
<sys-button aria-label="Close">
  <sys-icon slot="icon-start" name="x"></sys-icon>
</sys-button>

<!-- Meaningful: standalone icon with accessible label -->
<sys-icon name="warning" label="Warning: unsaved changes"></sys-icon>
```

#### RTL Flipping

```html
<!-- Arrow icon flips in RTL layouts -->
<sys-icon name="arrow-right" flip-rtl></sys-icon>
```

#### Custom Color

```html
<sys-icon name="heart" style="--sys-icon-color: var(--sys-color-danger);"></sys-icon>
```

### Behavior Details

#### SVG Handling

- **Slotted SVG (default slot):** The component wraps slotted SVG in the `icon` part container. It applies `width`, `height`, `fill`, and `aria-hidden` to the slotted `<svg>` element via `slotchange` listener. The slotted SVG must have a `viewBox` attribute for correct scaling.
- **Sprite reference (`name`):** Renders `<svg part="svg" aria-hidden="true"><use href="#sys-icon-{name}"></use></svg>`. The sprite sheet must be present in the document (usually a hidden `<svg>` with `<symbol>` elements).
- **External URL (`src`):** Fetches the SVG via `fetch()`, sanitizes it (strips `<script>`, event handler attributes), and injects it inline. Caches responses in a module-level `Map` so the same URL is only fetched once per page. Fires `sys-icon-loaded` on success and `sys-icon-error` on failure.

#### Priority Order

When multiple icon sources are provided, the component uses this priority:
1. Default slot (inline SVG) -- highest
2. `name` (sprite reference)
3. `src` (external URL) -- lowest

#### Color Inheritance

The SVG `fill` attribute is set to `currentColor` by default, which means the icon inherits the text color of its parent. This works automatically inside `sys-button` where the button's text color applies to both label and icon. The `--sys-icon-color` custom property can override this behavior.

#### Sizing

The `icon` part is a flex container with `display: inline-flex; align-items: center; justify-content: center;`. Its `width` and `height` are both set to `--sys-icon-size`. The inner SVG is set to `width: 100%; height: 100%`.

#### Forced Colors (Windows High Contrast)

```css
@media (forced-colors: active) {
  [part="svg"] {
    fill: currentColor;
    stroke: currentColor;
  }
}
```

Icons inherit system colors (CanvasText, ButtonText, etc.) from their parent context.

---

## sys-visually-hidden

### Description

A utility component that visually hides its content while keeping it accessible to screen readers and other assistive technologies. Content is removed from the visual flow but remains in the accessibility tree.

**When to use:**
- Providing descriptive labels for icon-only controls (alternative to `aria-label` when richer content is needed).
- Adding context for screen reader users that is redundant visually (e.g., "Currently selected:" before an active tab label).
- Skip navigation links that become visible on focus.
- Table captions or figure descriptions that should not be visible but provide semantic context.

**When NOT to use:**
- When `aria-label` or `aria-labelledby` is sufficient. Prefer native ARIA attributes over hidden content for simple labels.
- To hide interactive elements. Hidden interactive elements can trap keyboard focus.

### HTML API

| Attribute | Property | Type | Default | Description |
|-----------|----------|------|---------|-------------|
| `focusable` | `focusable` | `boolean` | `false` | When `true`, the content becomes visible when any focusable element inside it receives focus. Used for skip links and similar patterns where the content should appear on focus. |

### Slots

| Slot | Description | Default content |
|------|-------------|-----------------|
| (default) | The content to visually hide. Can contain text, inline elements, or (when `focusable` is `true`) interactive elements like links. | None |

### Parts

| Part | Element | Description |
|------|---------|-------------|
| `container` | `<span>` | The wrapper element that receives the visually-hidden styles. Target for `::part()` if consumers need to adjust the hiding technique. |

### CSS Custom Properties

| Property | `@property` syntax | Default | Description |
|----------|-------------------|---------|-------------|
| `--sys-visually-hidden-focus-bg` | `<color>` | `var(--sys-color-surface)` | Background color when the component becomes visible on focus (only applies when `focusable` is `true`). |
| `--sys-visually-hidden-focus-text` | `<color>` | `var(--sys-color-on-surface)` | Text color when the component becomes visible on focus. |
| `--sys-visually-hidden-focus-padding` | `<length>` | `var(--sys-spacing-sm)` | Padding when the component becomes visible on focus. |
| `--sys-visually-hidden-focus-radius` | `<length>` | `var(--sys-radius-default)` | Border radius when the component becomes visible on focus. |
| `--sys-visually-hidden-focus-z-index` | `<integer>` | `9999` | Z-index when the component becomes visible on focus, ensuring it appears above other content. |

### Events

`sys-visually-hidden` does not fire any custom events.

### ARIA

- The component does not add any ARIA roles, states, or properties. Its content is already in the accessibility tree by virtue of being in the DOM.
- The component must NOT use `aria-hidden`, `role="presentation"`, or `role="none"` -- these would defeat its purpose.
- The component does not use `display: none` or `visibility: hidden` -- both of these remove content from the accessibility tree.

### Keyboard Interactions

- **Without `focusable`:** The component is not interactive and does not participate in tab order. Any focusable elements inside it SHOULD be avoided (they would receive focus while invisible, confusing keyboard users).
- **With `focusable`:** When a focusable element inside the component (e.g., a skip link) receives focus via `Tab`, the component becomes visible. When focus leaves, it returns to visually-hidden state.

| Key | Action (when `focusable` is `true`) |
|-----|--------------------------------------|
| `Tab` | Focuses the next focusable element inside. The container becomes visible. |
| `Shift+Tab` | Focuses the previous focusable element. The container becomes visible if it contains the focused element. |
| `Enter` | Activates the focused element (e.g., follows a skip link). |

### States

| State | Visibility | In a11y tree? | Description |
|-------|------------|---------------|-------------|
| **Hidden (default)** | Not visible | Yes | Content is visually hidden using the clip-rect technique. Remains accessible to screen readers. |
| **Visible on focus** | Visible | Yes | When `focusable` is `true` and a child receives focus, the component becomes visible with background, padding, and elevated z-index. |

### Usage Examples

#### Screen-Reader-Only Label

```html
<sys-button variant="ghost">
  <sys-icon slot="icon-start" name="search"></sys-icon>
  <sys-visually-hidden>Search</sys-visually-hidden>
</sys-button>
```

#### Skip Navigation Link

```html
<sys-visually-hidden focusable>
  <a href="#main-content">Skip to main content</a>
</sys-visually-hidden>

<!-- ... navigation ... -->

<main id="main-content">
  <!-- ... -->
</main>
```

#### Additional Context for Screen Readers

```html
<nav aria-label="Breadcrumb">
  <ol>
    <li><a href="/">Home</a></li>
    <li>
      <sys-visually-hidden>Current page: </sys-visually-hidden>
      <a href="/products" aria-current="page">Products</a>
    </li>
  </ol>
</nav>
```

#### Table Caption

```html
<table>
  <caption>
    <sys-visually-hidden>
      Quarterly revenue by region, Q1-Q4 2025
    </sys-visually-hidden>
  </caption>
  <!-- ... -->
</table>
```

#### Form Help Text

```html
<sys-field>
  <label slot="label">Password</label>
  <sys-input type="password" name="password"></sys-input>
  <sys-visually-hidden>
    Password must be at least 8 characters and include a number.
  </sys-visually-hidden>
</sys-field>
```

### Behavior Details

#### Hiding Technique

The component uses the standard clip-rect technique, which is the most reliable method for visually hiding content while preserving accessibility:

```css
[part="container"] {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
}
```

This approach:
- Removes the element from visual flow without `display: none` (which hides from a11y tree).
- Uses `clip-path: inset(50%)` (modern replacement for the deprecated `clip: rect(0, 0, 0, 0)`).
- Sets `white-space: nowrap` to prevent the 1px-wide box from line-breaking content.
- Preserves content in the accessibility tree for screen readers.

#### Focusable Mode

When `focusable` is `true`, the component listens for `focusin` and `focusout` events on the container:

```css
[part="container"]:focus-within {
  position: static;
  width: auto;
  height: auto;
  padding: var(--sys-visually-hidden-focus-padding);
  margin: 0;
  overflow: visible;
  clip-path: none;
  white-space: normal;
  background: var(--sys-visually-hidden-focus-bg);
  color: var(--sys-visually-hidden-focus-text);
  border-radius: var(--sys-visually-hidden-focus-radius);
  z-index: var(--sys-visually-hidden-focus-z-index);
}
```

The transition from hidden to visible is instantaneous (no animation) to ensure the content is immediately readable when focused.

#### Shadow DOM Consideration

`sys-visually-hidden` uses shadow DOM with a `<slot>`. The slotted content lives in the light DOM, which means:
- The content is in the same DOM context as surrounding content, preserving ARIA reference integrity.
- `aria-labelledby` or `aria-describedby` on sibling elements can reference IDs inside `sys-visually-hidden`.
- Page-level CSS can style the slotted content, but the hiding behavior is encapsulated in the shadow DOM.

#### Forced Colors (Windows High Contrast)

The visually-hidden technique works correctly in forced colors mode because it relies on clipping, not color. When in focusable mode and visible:

```css
@media (forced-colors: active) {
  [part="container"]:focus-within {
    background: Canvas;
    color: CanvasText;
    outline: 2px solid CanvasText;
  }
}
```

---

## Cross-Component Patterns

### Naming Convention

All components use the `sys-` prefix. Attributes use kebab-case. Properties use camelCase. Events use the `sys-` prefix with kebab-case (e.g., `sys-press`, `sys-toggle`, `sys-icon-loaded`).

### Custom Property Naming

All component-level CSS custom properties follow the pattern:

```
--sys-{component}-{property}
--sys-{component}-{variant}-{property}
--sys-{component}-{variant}-{property}-{state}
```

Examples:
- `--sys-button-radius`
- `--sys-button-primary-bg`
- `--sys-button-primary-bg-hover`
- `--sys-icon-size`

### Design Token Fallback Chain

Component custom properties fall back to semantic tokens, which fall back to primitive tokens:

```css
/* Component token → Semantic token → Primitive token */
background: var(--sys-button-primary-bg, var(--sys-color-primary, oklch(0.58 0.22 260)));
```

This three-level fallback means:
1. Consumers can override at the component level (`--sys-button-primary-bg`).
2. Brand themes can override at the semantic level (`--sys-color-primary`).
3. The primitive provides a safe final fallback.

### Reduced Motion

All three foundation components respect `prefers-reduced-motion` via the system-level duration tokens:
- `sys-button`: Hover/active transitions use `var(--sys-duration-fast)`. Loading spinner uses `var(--sys-duration-normal)`.
- `sys-icon`: No motion by default. If consumers add transitions, they should use Systema duration tokens.
- `sys-visually-hidden`: Focus reveal is instantaneous (no motion by default).

### RTL Support

All components use CSS logical properties exclusively:
- `padding-inline-start` / `padding-inline-end` instead of `padding-left` / `padding-right`.
- `margin-inline-start` / `margin-inline-end` instead of `margin-left` / `margin-right`.
- `border-start-start-radius` instead of `border-top-left-radius`.
- Flex layout with `gap` naturally reverses in RTL.
- `sys-icon` with `flip-rtl` uses `:dir(rtl)` for directional icon mirroring.
