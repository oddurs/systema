# Form Components Specification

This document specifies all form-related components in Systema: `sys-input`, `sys-textarea`, `sys-select`, `sys-checkbox`, `sys-radio-group`, `sys-switch`, `sys-slider`, and `sys-field`.

All form components are built with Lit 3, participate in native `<form>` elements via `ElementInternals`, implement W3C ARIA Authoring Practices Guide patterns, and consume design tokens via CSS custom properties.

---

## sys-input

### Description

A single-line text input component supporting multiple input types. Use `sys-input` for short-form text entry: names, emails, passwords, URLs, phone numbers, search queries, and numeric values.

**Variants by type**: `text`, `email`, `password`, `url`, `tel`, `search`, `number`.

**When to use**:
- Collecting a single line of text from the user.
- Use `type="email"` for email addresses (enables built-in validation and mobile keyboard optimization).
- Use `type="password"` for secrets (renders a visibility toggle).
- Use `type="search"` for search queries (renders a clear button).
- Use `type="number"` for numeric values (renders increment/decrement controls).

Wrap with `sys-field` to add a visible label, description, and error message.

### HTML API

| Attribute | Property | Type | Default | Description |
|-----------|----------|------|---------|-------------|
| `type` | `type` | `'text' \| 'email' \| 'password' \| 'url' \| 'tel' \| 'search' \| 'number'` | `'text'` | The type of input control to render. |
| `value` | `value` | `string` | `''` | The current value of the input. |
| `name` | `name` | `string` | `''` | The name used for form submission. |
| `placeholder` | `placeholder` | `string` | `''` | Placeholder text shown when the input is empty. |
| `disabled` | `disabled` | `boolean` | `false` | Whether the input is disabled. Prevents interaction and form submission. |
| `readonly` | `readonly` | `boolean` | `false` | Whether the input is read-only. Value is submitted but cannot be edited. |
| `required` | `required` | `boolean` | `false` | Whether the input must have a value for form submission. |
| `minlength` | `minlength` | `number \| undefined` | `undefined` | Minimum number of characters required. |
| `maxlength` | `maxlength` | `number \| undefined` | `undefined` | Maximum number of characters allowed. |
| `pattern` | `pattern` | `string \| undefined` | `undefined` | A regular expression the value must match. |
| `autocomplete` | `autocomplete` | `string` | `''` | Hint for the browser's autofill feature (e.g., `'email'`, `'current-password'`). |
| `autofocus` | `autofocus` | `boolean` | `false` | Whether the input should receive focus on page load. |
| `size` | `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | The visual size of the input. |
| `error` | `error` | `boolean` | `false` | Whether the input is in an error state. |
| `error-message` | `errorMessage` | `string` | `''` | Error message text. Displayed and announced to assistive technology when `error` is true. |

### Slots

| Name | Description |
|------|-------------|
| `prefix` | Content rendered before the input (e.g., an icon or currency symbol). |
| `suffix` | Content rendered after the input (e.g., a unit label or icon). |

### Parts

| Name | Element | Description |
|------|---------|-------------|
| `wrapper` | `<div>` | The outer container wrapping the input and decorations. |
| `input` | `<input>` | The native input element. |
| `prefix` | `<span>` | Container for the prefix slot. |
| `suffix` | `<span>` | Container for the suffix slot. |
| `clear-button` | `<button>` | Clear button shown for `type="search"` when the input has a value. |
| `password-toggle` | `<button>` | Visibility toggle button shown for `type="password"`. |

### CSS Custom Properties

| Property | Description | Default |
|----------|-------------|---------|
| `--sys-input-height` | Height of the input. | Derived from `size`. |
| `--sys-input-font-size` | Font size of the input text. | `var(--sys-font-size-md)` |
| `--sys-input-font-family` | Font family. | `var(--sys-font-family-body)` |
| `--sys-input-padding-x` | Horizontal padding. | `var(--sys-spacing-md)` |
| `--sys-input-padding-y` | Vertical padding. | `var(--sys-spacing-sm)` |
| `--sys-input-bg` | Background color. | `var(--sys-color-surface)` |
| `--sys-input-text-color` | Text color. | `var(--sys-color-on-surface)` |
| `--sys-input-placeholder-color` | Placeholder text color. | `var(--sys-color-on-surface-muted)` |
| `--sys-input-border-color` | Border color. | `var(--sys-color-border)` |
| `--sys-input-border-width` | Border width. | `1px` |
| `--sys-input-border-radius` | Border radius. | `var(--sys-radius-default)` |
| `--sys-input-focus-ring-color` | Focus ring color. | `var(--sys-color-focus-ring)` |
| `--sys-input-focus-ring-width` | Focus ring width. | `2px` |
| `--sys-input-focus-ring-offset` | Focus ring offset. | `2px` |
| `--sys-input-error-color` | Border/ring color in error state. | `var(--sys-color-danger)` |
| `--sys-input-disabled-opacity` | Opacity when disabled. | `0.5` |

### Events

| Event | Type | Detail | Description |
|-------|------|--------|-------------|
| `sys-input` | `CustomEvent<{ value: string }>` | `{ value }` | Fired on every keystroke / input change. |
| `sys-change` | `CustomEvent<{ value: string }>` | `{ value }` | Fired when the value is committed (on blur or Enter). |
| `sys-focus` | `CustomEvent<void>` | — | Fired when the input receives focus. |
| `sys-blur` | `CustomEvent<void>` | — | Fired when the input loses focus. |
| `sys-invalid` | `CustomEvent<{ message: string }>` | `{ message }` | Fired when constraint validation fails. |

### ARIA

| Attribute | Value | Condition |
|-----------|-------|-----------|
| `role` | `textbox` (implicit on `<input>`) | Always (via internal `<input>`). |
| `aria-invalid` | `'true'` | When `error` is true or constraint validation fails. |
| `aria-errormessage` | ID of the error message element | When `error-message` is set. |
| `aria-required` | `'true'` | When `required` is true. |
| `aria-disabled` | `'true'` | When `disabled` is true. |
| `aria-readonly` | `'true'` | When `readonly` is true. |
| `aria-placeholder` | Placeholder text | When `placeholder` is set. |
| `aria-describedby` | IDs of description/error elements | When used inside `sys-field`. |

The component uses `delegatesFocus: true` on its shadow root so that focusing the host delegates to the internal `<input>`.

### Keyboard Interactions

| Key | Action |
|-----|--------|
| `Tab` | Moves focus to/from the input. |
| `Escape` | Clears the input value when `type="search"`. |
| `Enter` | Submits the containing form (default `<input>` behavior). For `type="search"`, also fires `sys-change`. |

### Form Participation

`sys-input` is a form-associated custom element:

```typescript
static formAssociated = true;
#internals: ElementInternals;

constructor() {
  super();
  this.#internals = this.attachInternals();
}
```

**`setFormValue`**: Called whenever `value` changes. Passes the current string value to `this.#internals.setFormValue(this.value)`.

**`setValidity`**: Validates against `required`, `minlength`, `maxlength`, `pattern`, and type-specific constraints (email format, URL format, numeric range). Calls `this.#internals.setValidity(flags, message, anchor)` where `anchor` is the internal `<input>` element. Validity flags used:

- `valueMissing` — when `required` and value is empty.
- `tooShort` — when value length is less than `minlength`.
- `tooLong` — when value length exceeds `maxlength`.
- `patternMismatch` — when value does not match `pattern`.
- `typeMismatch` — when value does not match the expected format for `type`.

**`formResetCallback`**: Resets `value` to the initial value (the value attribute at parse time, or `''`). Clears validation state.

**`formStateRestoreCallback(state: string)`**: Restores `value` from the provided state string (used for back/forward cache and autofill).

**`formDisabledCallback(disabled: boolean)`**: Updates the internal disabled state when a parent `<fieldset>` is disabled.

### States

| State | Visual Treatment |
|-------|-----------------|
| Empty | Placeholder text visible, border in default color. |
| Filled | User text visible, placeholder hidden. |
| Focused | Focus ring visible (`--sys-input-focus-ring-color`). Border color may change. |
| Invalid | Border color changes to `--sys-input-error-color`. Error message shown if provided. `aria-invalid="true"` set. |
| Disabled | Reduced opacity (`--sys-input-disabled-opacity`). Cursor changes to `not-allowed`. No interaction. |
| Readonly | Same visual as filled but cursor indicates non-editable. Value is selectable and submitted. |

### Usage Examples

**Basic text input**:
```html
<sys-input placeholder="Enter your name"></sys-input>
```

**Email input with field wrapper**:
```html
<sys-field label="Email address" required>
  <sys-input type="email" name="email" required autocomplete="email"></sys-input>
</sys-field>
```

**Password input**:
```html
<sys-field label="Password" description="At least 8 characters">
  <sys-input type="password" name="password" required minlength="8"></sys-input>
</sys-field>
```

**Search input with prefix icon**:
```html
<sys-input type="search" placeholder="Search...">
  <sys-icon slot="prefix" name="search"></sys-icon>
</sys-input>
```

**Input with validation error**:
```html
<sys-field label="Username" error-message="Username is already taken">
  <sys-input name="username" required error error-message="Username is already taken"></sys-input>
</sys-field>
```

**Input with suffix**:
```html
<sys-input type="number" name="price" placeholder="0.00">
  <span slot="suffix">USD</span>
</sys-input>
```

**In a form**:
```html
<form @submit=${this.handleSubmit}>
  <sys-field label="Email" required>
    <sys-input type="email" name="email" required></sys-input>
  </sys-field>
  <sys-field label="Password" required>
    <sys-input type="password" name="password" required minlength="8"></sys-input>
  </sys-field>
  <sys-button type="submit">Sign In</sys-button>
</form>
```

**Different sizes**:
```html
<sys-input size="sm" placeholder="Small"></sys-input>
<sys-input size="md" placeholder="Medium"></sys-input>
<sys-input size="lg" placeholder="Large"></sys-input>
```

### Behavior Details

- **Validation timing**: Validation runs on blur (not on every keystroke) to avoid premature error display. After the first blur, validation re-runs on each `sys-input` event to provide real-time feedback once the user is aware of the error.
- **Clear button** (`type="search"`): Appears when the input has a value. Clicking it clears the value, fires `sys-input` and `sys-change`, and keeps focus on the input. The clear button has `aria-label="Clear search"`.
- **Password visibility toggle** (`type="password"`): Toggles the internal input between `type="password"` and `type="text"`. Button has `aria-label="Show password"` / `aria-label="Hide password"` and `aria-pressed` reflecting state.
- **Number input**: Does not render native browser spinners (they are hidden via CSS). Custom increment/decrement may be added via suffix slot.
- **Initial value**: The `value` attribute at parse time is stored as the default value for `formResetCallback`.
- **Empty string vs. undefined**: An empty string is a valid value. `setFormValue('')` is called, not `setFormValue(null)`.

---

## sys-textarea

### Description

A multi-line text input component for longer-form text entry. Use `sys-textarea` for comments, descriptions, messages, or any content that may span multiple lines.

**When to use**:
- Collecting multi-line text from the user.
- When the expected input is longer than a single line.
- Use `auto-resize` for textareas that should grow with their content.

### HTML API

| Attribute | Property | Type | Default | Description |
|-----------|----------|------|---------|-------------|
| `value` | `value` | `string` | `''` | The current value of the textarea. |
| `name` | `name` | `string` | `''` | The name used for form submission. |
| `placeholder` | `placeholder` | `string` | `''` | Placeholder text shown when empty. |
| `disabled` | `disabled` | `boolean` | `false` | Whether the textarea is disabled. |
| `readonly` | `readonly` | `boolean` | `false` | Whether the textarea is read-only. |
| `required` | `required` | `boolean` | `false` | Whether a value is required for form submission. |
| `rows` | `rows` | `number` | `3` | The visible number of text lines. |
| `minlength` | `minlength` | `number \| undefined` | `undefined` | Minimum number of characters required. |
| `maxlength` | `maxlength` | `number \| undefined` | `undefined` | Maximum number of characters allowed. |
| `resize` | `resize` | `'none' \| 'vertical' \| 'horizontal' \| 'both'` | `'vertical'` | Which directions the user can resize the textarea. |
| `auto-resize` | `autoResize` | `boolean` | `false` | Whether the textarea automatically grows to fit content. Uses CSS `field-sizing: content` where supported, with a JS fallback. |

### Slots

| Name | Description |
|------|-------------|
| (none) | `sys-textarea` has no slots. Content is entered via the `value` property. |

### Parts

| Name | Element | Description |
|------|---------|-------------|
| `wrapper` | `<div>` | The outer container. |
| `textarea` | `<textarea>` | The native textarea element. |

### CSS Custom Properties

| Property | Description | Default |
|----------|-------------|---------|
| `--sys-textarea-font-size` | Font size. | `var(--sys-font-size-md)` |
| `--sys-textarea-font-family` | Font family. | `var(--sys-font-family-body)` |
| `--sys-textarea-padding-x` | Horizontal padding. | `var(--sys-spacing-md)` |
| `--sys-textarea-padding-y` | Vertical padding. | `var(--sys-spacing-sm)` |
| `--sys-textarea-bg` | Background color. | `var(--sys-color-surface)` |
| `--sys-textarea-text-color` | Text color. | `var(--sys-color-on-surface)` |
| `--sys-textarea-placeholder-color` | Placeholder color. | `var(--sys-color-on-surface-muted)` |
| `--sys-textarea-border-color` | Border color. | `var(--sys-color-border)` |
| `--sys-textarea-border-width` | Border width. | `1px` |
| `--sys-textarea-border-radius` | Border radius. | `var(--sys-radius-default)` |
| `--sys-textarea-focus-ring-color` | Focus ring color. | `var(--sys-color-focus-ring)` |
| `--sys-textarea-error-color` | Error state border color. | `var(--sys-color-danger)` |
| `--sys-textarea-disabled-opacity` | Opacity when disabled. | `0.5` |
| `--sys-textarea-min-height` | Minimum height. | Derived from `rows`. |
| `--sys-textarea-max-height` | Maximum height (useful with `auto-resize`). | `none` |

### Events

| Event | Type | Detail | Description |
|-------|------|--------|-------------|
| `sys-input` | `CustomEvent<{ value: string }>` | `{ value }` | Fired on every keystroke / input change. |
| `sys-change` | `CustomEvent<{ value: string }>` | `{ value }` | Fired when the value is committed (on blur). |
| `sys-focus` | `CustomEvent<void>` | — | Fired when the textarea receives focus. |
| `sys-blur` | `CustomEvent<void>` | — | Fired when the textarea loses focus. |
| `sys-invalid` | `CustomEvent<{ message: string }>` | `{ message }` | Fired when constraint validation fails. |

### ARIA

| Attribute | Value | Condition |
|-----------|-------|-----------|
| `role` | `textbox` (implicit on `<textarea>`) | Always. |
| `aria-multiline` | `'true'` (implicit on `<textarea>`) | Always. |
| `aria-invalid` | `'true'` | When validation fails or `error` is set on the parent `sys-field`. |
| `aria-required` | `'true'` | When `required` is true. |
| `aria-disabled` | `'true'` | When `disabled` is true. |
| `aria-readonly` | `'true'` | When `readonly` is true. |
| `aria-describedby` | IDs of description/error elements | When used inside `sys-field`. |

The component uses `delegatesFocus: true`.

### Keyboard Interactions

| Key | Action |
|-----|--------|
| `Tab` | Moves focus to/from the textarea. |
| `Enter` | Inserts a newline (does not submit the form). |
| `Ctrl+Enter` / `Cmd+Enter` | Can be used as a submit shortcut (application-level, not built-in). |

### Form Participation

Identical pattern to `sys-input`:

- **`setFormValue`**: Called on every value change with the current string value.
- **`setValidity`**: Validates `required`, `minlength`, `maxlength`. Flags: `valueMissing`, `tooShort`, `tooLong`.
- **`formResetCallback`**: Resets to the initial value.
- **`formStateRestoreCallback(state)`**: Restores the value.
- **`formDisabledCallback(disabled)`**: Updates disabled state from parent `<fieldset>`.

### States

| State | Visual Treatment |
|-------|-----------------|
| Empty | Placeholder visible, default border. |
| Filled | User text visible, placeholder hidden. |
| Focused | Focus ring visible. |
| Invalid | Error border color. `aria-invalid="true"`. |
| Disabled | Reduced opacity. `not-allowed` cursor. |
| Readonly | Non-editable but selectable. Value submitted. |

### Usage Examples

**Basic textarea**:
```html
<sys-textarea placeholder="Write a comment..." rows="4"></sys-textarea>
```

**With field wrapper**:
```html
<sys-field label="Description" description="Max 500 characters">
  <sys-textarea name="description" maxlength="500"></sys-textarea>
</sys-field>
```

**Auto-resizing textarea**:
```html
<sys-field label="Message">
  <sys-textarea name="message" auto-resize rows="2"></sys-textarea>
</sys-field>
```

**Non-resizable textarea**:
```html
<sys-textarea name="code" resize="none" rows="10"></sys-textarea>
```

**Required with validation**:
```html
<form>
  <sys-field label="Feedback" required error-message="Please provide feedback">
    <sys-textarea name="feedback" required minlength="10"></sys-textarea>
  </sys-field>
  <sys-button type="submit">Submit</sys-button>
</form>
```

### Behavior Details

- **Auto-resize**: When `auto-resize` is true, the textarea grows vertically as the user types. Uses CSS `field-sizing: content` (experimental, ~71% support). Where not supported, falls back to a JS implementation that sets `height` on the `<textarea>` element based on `scrollHeight`. Growth is capped by `--sys-textarea-max-height` if set. When content is deleted, the textarea shrinks back down.
- **Resize handle**: The `resize` property maps to the CSS `resize` property on the internal `<textarea>`. When `auto-resize` is true, `resize` is automatically set to `none` (the textarea size is controlled by content, not the user).
- **Validation timing**: Same as `sys-input` — validates on blur, then re-validates on input after first blur.
- **Line breaks**: The value preserves line breaks as `\n`. Form submission encodes them per the form's `enctype`.

---

## sys-select

### Description

A custom select component supporting single and multiple selection. Use `sys-select` for choosing one or more options from a predefined list.

`sys-select` implements the ARIA combobox pattern (not the native `<select>` element) to enable custom styling, searchability, and multi-select while maintaining full keyboard and screen reader support.

**When to use**:
- Choosing from a list of predefined options.
- Use `searchable` for long lists where filtering is helpful.
- Use `multiple` for selecting more than one option.
- For fewer than 5 options, consider `sys-radio-group` (single select) or `sys-checkbox` (multi select) instead.

### HTML API

#### sys-select

| Attribute | Property | Type | Default | Description |
|-----------|----------|------|---------|-------------|
| `value` | `value` | `string \| string[]` | `''` | The selected value(s). String for single select, array for multiple. |
| `name` | `name` | `string` | `''` | The name used for form submission. |
| `disabled` | `disabled` | `boolean` | `false` | Whether the select is disabled. |
| `required` | `required` | `boolean` | `false` | Whether a selection is required. |
| `multiple` | `multiple` | `boolean` | `false` | Whether multiple options can be selected. |
| `placeholder` | `placeholder` | `string` | `''` | Placeholder text when no option is selected. |
| `searchable` | `searchable` | `boolean` | `false` | Whether the user can type to filter options. |
| `size` | `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | The visual size of the select trigger. |

#### sys-option (child component)

| Attribute | Property | Type | Default | Description |
|-----------|----------|------|---------|-------------|
| `value` | `value` | `string` | `''` | The value submitted when this option is selected. |
| `disabled` | `disabled` | `boolean` | `false` | Whether this option is disabled. |
| `label` | `label` | `string` | Text content | The display label. Defaults to the element's text content if not set. |

### Slots

#### sys-select

| Name | Description |
|------|-------------|
| (default) | `sys-option` elements. |
| `prefix` | Content before the selected value display (e.g., an icon). |

#### sys-option

| Name | Description |
|------|-------------|
| (default) | Option label content. |
| `prefix` | Content before the label (e.g., an icon or avatar). |
| `suffix` | Content after the label (e.g., a badge or description). |

### Parts

#### sys-select

| Name | Element | Description |
|------|---------|-------------|
| `wrapper` | `<div>` | Outer container. |
| `trigger` | `<button>` / `<input>` | The trigger element. A `<button>` when not searchable, an `<input>` when searchable. |
| `value-display` | `<span>` | The container showing the currently selected value(s). |
| `indicator` | `<span>` | The dropdown arrow indicator. |
| `listbox` | `<div>` | The dropdown panel containing options. Uses the Popover API. |
| `clear-button` | `<button>` | Clear selection button (shown when a value is selected and not required). |

#### sys-option

| Name | Element | Description |
|------|---------|-------------|
| `option` | `<div>` | The option container. |
| `label` | `<span>` | The option label text. |
| `check` | `<span>` | Checkmark indicator shown when selected. |

### CSS Custom Properties

| Property | Description | Default |
|----------|-------------|---------|
| `--sys-select-height` | Height of the trigger. | Derived from `size`. |
| `--sys-select-font-size` | Font size. | `var(--sys-font-size-md)` |
| `--sys-select-padding-x` | Horizontal padding. | `var(--sys-spacing-md)` |
| `--sys-select-bg` | Background color. | `var(--sys-color-surface)` |
| `--sys-select-text-color` | Text color. | `var(--sys-color-on-surface)` |
| `--sys-select-placeholder-color` | Placeholder color. | `var(--sys-color-on-surface-muted)` |
| `--sys-select-border-color` | Border color. | `var(--sys-color-border)` |
| `--sys-select-border-radius` | Border radius. | `var(--sys-radius-default)` |
| `--sys-select-focus-ring-color` | Focus ring color. | `var(--sys-color-focus-ring)` |
| `--sys-select-error-color` | Error border color. | `var(--sys-color-danger)` |
| `--sys-select-disabled-opacity` | Opacity when disabled. | `0.5` |
| `--sys-select-listbox-bg` | Listbox background. | `var(--sys-color-surface)` |
| `--sys-select-listbox-border-color` | Listbox border color. | `var(--sys-color-border)` |
| `--sys-select-listbox-border-radius` | Listbox border radius. | `var(--sys-radius-default)` |
| `--sys-select-listbox-shadow` | Listbox box-shadow. | `var(--sys-shadow-lg)` |
| `--sys-select-listbox-max-height` | Max height of the dropdown. | `300px` |
| `--sys-select-option-padding` | Option padding. | `var(--sys-spacing-sm) var(--sys-spacing-md)` |
| `--sys-select-option-hover-bg` | Option hover background. | `var(--sys-color-surface-hover)` |
| `--sys-select-option-selected-bg` | Selected option background. | `var(--sys-color-primary-subtle)` |

### Events

| Event | Type | Detail | Description |
|-------|------|--------|-------------|
| `sys-change` | `CustomEvent<{ value: string \| string[] }>` | `{ value }` | Fired when the selection changes. |
| `sys-input` | `CustomEvent<{ query: string }>` | `{ query }` | Fired when the user types in a searchable select (for filtering). |
| `sys-focus` | `CustomEvent<void>` | — | Fired when the select trigger receives focus. |
| `sys-blur` | `CustomEvent<void>` | — | Fired when the select loses focus (after listbox closes). |
| `sys-invalid` | `CustomEvent<{ message: string }>` | `{ message }` | Fired when constraint validation fails. |

### ARIA

Implements the **combobox** pattern (APG):

| Element | Attribute | Value |
|---------|-----------|-------|
| Trigger | `role` | `combobox` |
| Trigger | `aria-expanded` | `'true'` / `'false'` |
| Trigger | `aria-controls` | ID of the listbox element |
| Trigger | `aria-activedescendant` | ID of the currently focused option |
| Trigger | `aria-autocomplete` | `'list'` (when `searchable`) / `'none'` |
| Trigger | `aria-haspopup` | `'listbox'` |
| Trigger | `aria-required` | `'true'` (when `required`) |
| Trigger | `aria-invalid` | `'true'` (when invalid) |
| Listbox | `role` | `listbox` |
| Listbox | `aria-multiselectable` | `'true'` (when `multiple`) |
| Option | `role` | `option` |
| Option | `aria-selected` | `'true'` / `'false'` |
| Option | `aria-disabled` | `'true'` (when option is disabled) |

### Keyboard Interactions

**When trigger is focused (listbox closed)**:

| Key | Action |
|-----|--------|
| `Enter`, `Space` | Open the listbox. |
| `Down Arrow` | Open the listbox and move focus to the first option. |
| `Up Arrow` | Open the listbox and move focus to the last option. |
| `Home` | Open the listbox and move focus to the first option. |
| `End` | Open the listbox and move focus to the last option. |

**When listbox is open**:

| Key | Action |
|-----|--------|
| `Down Arrow` | Move focus to the next option. Wraps to first. |
| `Up Arrow` | Move focus to the previous option. Wraps to last. |
| `Home` | Move focus to the first option. |
| `End` | Move focus to the last option. |
| `Enter` | Select the focused option and close (single) / toggle selection (multiple). |
| `Space` | Select the focused option (when not searchable). In searchable mode, types a space. |
| `Escape` | Close the listbox without changing selection. Return focus to trigger. |
| `Tab` | Accept the focused option, close the listbox, and move focus to the next element. |
| Printable characters | In searchable mode, filters the options. In non-searchable mode, jumps to the first matching option (type-ahead). |

### Form Participation

- **`setFormValue`**: For single select, calls `setFormValue(this.value)`. For multiple select, uses a `FormData` object: `const fd = new FormData(); values.forEach(v => fd.append(this.name, v)); setFormValue(fd)`.
- **`setValidity`**: Validates `required` — sets `valueMissing` when required and no option is selected.
- **`formResetCallback`**: Resets to the initial `value` attribute. Clears selection if no initial value.
- **`formStateRestoreCallback(state)`**: Restores the selected value(s).
- **`formDisabledCallback(disabled)`**: Updates disabled state.

### States

| State | Visual Treatment |
|-------|-----------------|
| Empty | Placeholder text visible in trigger. |
| Filled | Selected option label(s) visible in trigger. |
| Focused | Focus ring on trigger. |
| Open | Listbox visible. Trigger has `aria-expanded="true"`. |
| Invalid | Error border color. |
| Disabled | Reduced opacity. No interaction. |

### Usage Examples

**Basic single select**:
```html
<sys-select placeholder="Choose a country" name="country">
  <sys-option value="us">United States</sys-option>
  <sys-option value="uk">United Kingdom</sys-option>
  <sys-option value="ca">Canada</sys-option>
</sys-select>
```

**With field wrapper**:
```html
<sys-field label="Country" required>
  <sys-select name="country" required placeholder="Select...">
    <sys-option value="us">United States</sys-option>
    <sys-option value="uk">United Kingdom</sys-option>
  </sys-select>
</sys-field>
```

**Searchable select**:
```html
<sys-field label="Timezone">
  <sys-select name="timezone" searchable placeholder="Search timezones...">
    <sys-option value="utc">UTC</sys-option>
    <sys-option value="est">Eastern Time</sys-option>
    <sys-option value="pst">Pacific Time</sys-option>
    <!-- ... many options -->
  </sys-select>
</sys-field>
```

**Multiple select**:
```html
<sys-field label="Skills" description="Select all that apply">
  <sys-select name="skills" multiple>
    <sys-option value="js">JavaScript</sys-option>
    <sys-option value="ts">TypeScript</sys-option>
    <sys-option value="rust">Rust</sys-option>
    <sys-option value="go">Go</sys-option>
  </sys-select>
</sys-field>
```

**With disabled options**:
```html
<sys-select name="plan" required>
  <sys-option value="free">Free</sys-option>
  <sys-option value="pro">Pro</sys-option>
  <sys-option value="enterprise" disabled>Enterprise (Coming soon)</sys-option>
</sys-select>
```

**With option prefix icons**:
```html
<sys-select name="status" placeholder="Set status">
  <sys-option value="online">
    <sys-icon slot="prefix" name="circle-filled" style="color: green"></sys-icon>
    Online
  </sys-option>
  <sys-option value="away">
    <sys-icon slot="prefix" name="clock"></sys-icon>
    Away
  </sys-option>
</sys-select>
```

### Behavior Details

- **Listbox positioning**: The listbox uses the Popover API for top-layer rendering and CSS anchor positioning to align below the trigger. Falls back to `position: fixed` with JS positioning where anchor positioning is not supported. Uses `position-try-fallbacks: flip-block` to flip above the trigger when there is insufficient space below.
- **Search filtering**: In searchable mode, typing filters options by matching the query against the option's `label` (or text content). Matching is case-insensitive. Non-matching options are hidden via `display: none` but remain in the DOM. The `sys-input` event fires on each keystroke to allow external filtering (e.g., async option loading).
- **Type-ahead** (non-searchable): Typing a character jumps to the first option whose label starts with that character. Typing multiple characters in quick succession (within 500ms) builds a search string. The buffer resets after 500ms of inactivity.
- **Multiple select display**: When multiple options are selected, the trigger displays the selected labels as comma-separated text or as tag/chip elements (theme-dependent).
- **Clear button**: Shown when a value is selected, the component is not `required`, and not `disabled`. Clicking clears the selection and fires `sys-change`.

---

## sys-checkbox

### Description

A checkbox component for binary or indeterminate choices. Use `sys-checkbox` for toggling a single option on or off, or for selecting multiple items from a group.

**When to use**:
- Toggling a boolean setting (e.g., "Accept terms").
- Selecting zero or more items from a set (multiple checkboxes, each with its own `name` or the same `name` with different `value`s).
- Use `indeterminate` for "select all" checkboxes where some children are checked.

### HTML API

| Attribute | Property | Type | Default | Description |
|-----------|----------|------|---------|-------------|
| `checked` | `checked` | `boolean` | `false` | Whether the checkbox is checked. |
| `indeterminate` | `indeterminate` | `boolean` | `false` | Whether the checkbox is in an indeterminate state. Visual only; does not affect the submitted value. |
| `value` | `value` | `string` | `'on'` | The value submitted when checked. |
| `name` | `name` | `string` | `''` | The name used for form submission. |
| `disabled` | `disabled` | `boolean` | `false` | Whether the checkbox is disabled. |
| `required` | `required` | `boolean` | `false` | Whether the checkbox must be checked for form submission. |

### Slots

| Name | Description |
|------|-------------|
| (default) | The checkbox label text. |

### Parts

| Name | Element | Description |
|------|---------|-------------|
| `wrapper` | `<label>` | The outer container wrapping the control and label. |
| `control` | `<div>` | The visual checkbox square. |
| `indicator` | `<span>` | The check/indeterminate icon inside the control. |
| `label` | `<span>` | The label text container (wraps the default slot). |

### CSS Custom Properties

| Property | Description | Default |
|----------|-------------|---------|
| `--sys-checkbox-size` | Size of the checkbox square. | `1.25rem` |
| `--sys-checkbox-border-color` | Border color (unchecked). | `var(--sys-color-border)` |
| `--sys-checkbox-border-width` | Border width. | `2px` |
| `--sys-checkbox-border-radius` | Border radius. | `var(--sys-radius-sm)` |
| `--sys-checkbox-checked-bg` | Background color when checked. | `var(--sys-color-primary)` |
| `--sys-checkbox-checked-color` | Check icon color. | `var(--sys-color-on-primary)` |
| `--sys-checkbox-focus-ring-color` | Focus ring color. | `var(--sys-color-focus-ring)` |
| `--sys-checkbox-disabled-opacity` | Opacity when disabled. | `0.5` |
| `--sys-checkbox-gap` | Gap between checkbox and label. | `var(--sys-spacing-sm)` |
| `--sys-checkbox-label-color` | Label text color. | `var(--sys-color-on-surface)` |

### Events

| Event | Type | Detail | Description |
|-------|------|--------|-------------|
| `sys-change` | `CustomEvent<{ checked: boolean }>` | `{ checked }` | Fired when the checked state changes. |
| `sys-focus` | `CustomEvent<void>` | — | Fired when the checkbox receives focus. |
| `sys-blur` | `CustomEvent<void>` | — | Fired when the checkbox loses focus. |
| `sys-invalid` | `CustomEvent<{ message: string }>` | `{ message }` | Fired when required validation fails. |

### ARIA

| Attribute | Value | Condition |
|-----------|-------|-----------|
| `role` | `checkbox` | Always (set via `ElementInternals`). |
| `aria-checked` | `'true'` / `'false'` / `'mixed'` | Reflects `checked` and `indeterminate` state. `'mixed'` when `indeterminate` is true. |
| `aria-required` | `'true'` | When `required` is true. |
| `aria-disabled` | `'true'` | When `disabled` is true. |
| `aria-invalid` | `'true'` | When validation fails. |

The label is associated via the wrapping `<label>` element in the shadow DOM. The host element receives `role="checkbox"` via `ElementInternals`.

### Keyboard Interactions

| Key | Action |
|-----|--------|
| `Tab` | Moves focus to/from the checkbox. |
| `Space` | Toggles the checked state. |

Note: `Enter` does **not** toggle the checkbox (per APG). `Space` is the only activation key.

### Form Participation

- **`setFormValue`**: When `checked` is true, calls `setFormValue(this.value)`. When unchecked, calls `setFormValue(null)` — the checkbox is excluded from form data.
- **`setValidity`**: When `required` and not `checked`, sets `valueMissing`. The `indeterminate` state does not satisfy the `required` constraint.
- **`formResetCallback`**: Resets `checked` to the initial `checked` attribute value (true if the attribute was present at parse time, false otherwise). Clears `indeterminate`.
- **`formStateRestoreCallback(state)`**: Restores the checked state.
- **`formDisabledCallback(disabled)`**: Updates disabled state.

### States

| State | Visual Treatment |
|-------|-----------------|
| Unchecked | Empty box with border. |
| Checked | Filled box with check icon. |
| Indeterminate | Filled box with dash/minus icon. |
| Focused | Focus ring around the checkbox control. |
| Disabled | Reduced opacity on control and label. |
| Invalid | Error border color on the control. |

### Usage Examples

**Basic checkbox**:
```html
<sys-checkbox name="agree">I agree to the terms</sys-checkbox>
```

**With field wrapper**:
```html
<sys-field label="Preferences">
  <sys-checkbox name="newsletter" value="yes">Subscribe to newsletter</sys-checkbox>
</sys-field>
```

**Required checkbox**:
```html
<form>
  <sys-checkbox name="terms" required>
    I accept the <a href="/terms">Terms of Service</a>
  </sys-checkbox>
  <sys-button type="submit">Continue</sys-button>
</form>
```

**Checkbox group**:
```html
<sys-field label="Toppings">
  <sys-checkbox name="toppings" value="cheese">Cheese</sys-checkbox>
  <sys-checkbox name="toppings" value="pepperoni">Pepperoni</sys-checkbox>
  <sys-checkbox name="toppings" value="mushrooms">Mushrooms</sys-checkbox>
</sys-field>
```

**Indeterminate "select all"**:
```html
<sys-checkbox id="select-all" indeterminate>Select all</sys-checkbox>
<div style="margin-inline-start: var(--sys-spacing-lg)">
  <sys-checkbox name="items" value="a" checked>Item A</sys-checkbox>
  <sys-checkbox name="items" value="b">Item B</sys-checkbox>
  <sys-checkbox name="items" value="c" checked>Item C</sys-checkbox>
</div>
```

**Disabled checkbox**:
```html
<sys-checkbox disabled checked>This option is locked</sys-checkbox>
```

### Behavior Details

- **Indeterminate state**: The `indeterminate` property is visual only. It renders a dash/minus icon instead of a checkmark. Clicking an indeterminate checkbox sets it to `checked` and clears `indeterminate`. The `indeterminate` state cannot be reached via user interaction — it must be set programmatically.
- **Click target**: The entire wrapper (control + label) is clickable. Clicking anywhere toggles the checkbox.
- **Label HTML**: The default slot accepts rich content (e.g., links). Clicking a link inside the label should navigate, not toggle the checkbox (event propagation is handled).
- **Validation timing**: Validation for `required` runs on form submission or when `checkValidity()` / `reportValidity()` is called.

---

## sys-radio-group

### Description

A group of mutually exclusive radio options. Use `sys-radio-group` when the user must select exactly one option from a set.

**When to use**:
- Choosing one option from 2-7 visible options.
- When all options should be visible (unlike `sys-select` which hides options).
- Use `orientation="horizontal"` for 2-3 short-label options; `orientation="vertical"` for more or longer labels.

### HTML API

#### sys-radio-group

| Attribute | Property | Type | Default | Description |
|-----------|----------|------|---------|-------------|
| `value` | `value` | `string` | `''` | The value of the currently selected radio. |
| `name` | `name` | `string` | `''` | The name used for form submission. Shared by all radios in the group. |
| `disabled` | `disabled` | `boolean` | `false` | Whether the entire group is disabled. |
| `required` | `required` | `boolean` | `false` | Whether a selection is required. |
| `orientation` | `orientation` | `'horizontal' \| 'vertical'` | `'vertical'` | Layout direction of the radio options. |

#### sys-radio (child component)

| Attribute | Property | Type | Default | Description |
|-----------|----------|------|---------|-------------|
| `value` | `value` | `string` | `''` | The value submitted when this radio is selected. |
| `disabled` | `disabled` | `boolean` | `false` | Whether this individual radio is disabled. |
| `label` | `label` | `string` | Text content | The display label. Defaults to the element's text content. |

### Slots

#### sys-radio-group

| Name | Description |
|------|-------------|
| (default) | `sys-radio` elements. |

#### sys-radio

| Name | Description |
|------|-------------|
| (default) | The radio label content. |

### Parts

#### sys-radio-group

| Name | Element | Description |
|------|---------|-------------|
| `wrapper` | `<div>` | The outer container with `role="radiogroup"`. |

#### sys-radio

| Name | Element | Description |
|------|---------|-------------|
| `wrapper` | `<label>` | The container wrapping the control and label. |
| `control` | `<div>` | The visual radio circle. |
| `indicator` | `<span>` | The inner dot shown when selected. |
| `label` | `<span>` | The label text container. |

### CSS Custom Properties

| Property | Description | Default |
|----------|-------------|---------|
| `--sys-radio-size` | Diameter of the radio circle. | `1.25rem` |
| `--sys-radio-border-color` | Border color (unselected). | `var(--sys-color-border)` |
| `--sys-radio-border-width` | Border width. | `2px` |
| `--sys-radio-selected-color` | Border and indicator color when selected. | `var(--sys-color-primary)` |
| `--sys-radio-indicator-size` | Diameter of the inner dot. | `0.5rem` |
| `--sys-radio-focus-ring-color` | Focus ring color. | `var(--sys-color-focus-ring)` |
| `--sys-radio-disabled-opacity` | Opacity when disabled. | `0.5` |
| `--sys-radio-gap` | Gap between radio and label. | `var(--sys-spacing-sm)` |
| `--sys-radio-group-gap` | Gap between radio items. | `var(--sys-spacing-md)` |
| `--sys-radio-label-color` | Label text color. | `var(--sys-color-on-surface)` |

### Events

| Event | Type | Detail | Description |
|-------|------|--------|-------------|
| `sys-change` | `CustomEvent<{ value: string }>` | `{ value }` | Fired on `sys-radio-group` when the selection changes. |
| `sys-focus` | `CustomEvent<void>` | — | Fired when the radio group receives focus. |
| `sys-blur` | `CustomEvent<void>` | — | Fired when the radio group loses focus. |
| `sys-invalid` | `CustomEvent<{ message: string }>` | `{ message }` | Fired when required validation fails. |

### ARIA

| Element | Attribute | Value |
|---------|-----------|-------|
| `sys-radio-group` wrapper | `role` | `radiogroup` |
| `sys-radio-group` wrapper | `aria-required` | `'true'` (when `required`) |
| `sys-radio-group` wrapper | `aria-disabled` | `'true'` (when group `disabled`) |
| `sys-radio-group` wrapper | `aria-orientation` | `'horizontal'` / `'vertical'` |
| `sys-radio-group` wrapper | `aria-invalid` | `'true'` (when validation fails) |
| `sys-radio` | `role` | `radio` |
| `sys-radio` | `aria-checked` | `'true'` / `'false'` |
| `sys-radio` | `aria-disabled` | `'true'` (when individual radio or group is disabled) |

The `sys-radio-group` is labeled via `sys-field`'s `label`, which sets `aria-labelledby` on the `radiogroup` container.

### Keyboard Interactions

The radio group follows the "one tab stop" principle with roving tabindex:

| Key | Action |
|-----|--------|
| `Tab` | Moves focus to the radio group (focuses the selected radio, or the first radio if none selected). |
| `Shift+Tab` | Moves focus out of the radio group. |
| `Down Arrow` / `Right Arrow` | Move focus and selection to the next radio. Wraps to first. |
| `Up Arrow` / `Left Arrow` | Move focus and selection to the previous radio. Wraps to last. |
| `Space` | Selects the focused radio (if not already selected). |

Note: Arrow keys both move focus **and** change selection simultaneously (per APG). Disabled radios are skipped.

### Form Participation

- **`setFormValue`**: Calls `setFormValue(this.value)` with the selected radio's value. When no radio is selected, calls `setFormValue(null)`.
- **`setValidity`**: When `required` and no radio is selected, sets `valueMissing`.
- **`formResetCallback`**: Resets to the initial `value` attribute. If no initial value, deselects all.
- **`formStateRestoreCallback(state)`**: Restores the selected value.
- **`formDisabledCallback(disabled)`**: Disables all radios in the group.

### States

| State | Visual Treatment |
|-------|-----------------|
| Unselected | Empty circle with border. |
| Selected | Circle with filled inner dot. |
| Focused | Focus ring around the focused radio's control. |
| Disabled | Reduced opacity. Skipped by arrow key navigation. |
| Invalid | Error indication on the group (border or text). |

### Usage Examples

**Basic radio group**:
```html
<sys-radio-group name="color" value="blue">
  <sys-radio value="red">Red</sys-radio>
  <sys-radio value="blue">Blue</sys-radio>
  <sys-radio value="green">Green</sys-radio>
</sys-radio-group>
```

**With field wrapper**:
```html
<sys-field label="Preferred contact method" required>
  <sys-radio-group name="contact" required>
    <sys-radio value="email">Email</sys-radio>
    <sys-radio value="phone">Phone</sys-radio>
    <sys-radio value="mail">Mail</sys-radio>
  </sys-radio-group>
</sys-field>
```

**Horizontal layout**:
```html
<sys-field label="Size">
  <sys-radio-group name="size" orientation="horizontal" value="md">
    <sys-radio value="sm">Small</sys-radio>
    <sys-radio value="md">Medium</sys-radio>
    <sys-radio value="lg">Large</sys-radio>
  </sys-radio-group>
</sys-field>
```

**With disabled option**:
```html
<sys-radio-group name="plan">
  <sys-radio value="free">Free</sys-radio>
  <sys-radio value="pro">Pro</sys-radio>
  <sys-radio value="enterprise" disabled>Enterprise (Coming soon)</sys-radio>
</sys-radio-group>
```

**In a form**:
```html
<form>
  <sys-field label="Payment method" required>
    <sys-radio-group name="payment" required>
      <sys-radio value="card">Credit card</sys-radio>
      <sys-radio value="paypal">PayPal</sys-radio>
      <sys-radio value="bank">Bank transfer</sys-radio>
    </sys-radio-group>
  </sys-field>
  <sys-button type="submit">Continue</sys-button>
</form>
```

### Behavior Details

- **Selection on arrow key**: Unlike checkboxes, arrow keys in a radio group both move focus and change selection simultaneously. This is the standard APG behavior.
- **Roving tabindex**: Only one radio in the group has `tabindex="0"` (the selected one, or the first if none selected). All others have `tabindex="-1"`. Arrow keys move the `tabindex="0"`.
- **Disabled radios**: Individual disabled radios are skipped during arrow key navigation. If the entire group is disabled, it receives `tabindex="-1"` and is removed from the tab order entirely.
- **Orientation**: `orientation` controls the layout direction (flex-direction) and is exposed via `aria-orientation` for assistive technology.

---

## sys-switch

### Description

A toggle switch component representing an on/off state. Use `sys-switch` for settings or preferences that take effect immediately (no form submission needed).

**When to use**:
- Binary settings that take effect immediately (e.g., "Dark mode", "Notifications").
- When the toggle state is visually distinct from a checkbox (switches look like physical toggles).
- Prefer `sys-checkbox` when the setting is part of a form that requires explicit submission.

### HTML API

| Attribute | Property | Type | Default | Description |
|-----------|----------|------|---------|-------------|
| `checked` | `checked` | `boolean` | `false` | Whether the switch is on. |
| `value` | `value` | `string` | `'on'` | The value submitted when checked. |
| `name` | `name` | `string` | `''` | The name used for form submission. |
| `disabled` | `disabled` | `boolean` | `false` | Whether the switch is disabled. |
| `required` | `required` | `boolean` | `false` | Whether the switch must be on for form submission. |
| `size` | `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | The visual size of the switch. |

### Slots

| Name | Description |
|------|-------------|
| (default) | The switch label text. |

### Parts

| Name | Element | Description |
|------|---------|-------------|
| `wrapper` | `<label>` | The outer container wrapping the switch and label. |
| `track` | `<div>` | The switch track (background pill shape). |
| `thumb` | `<span>` | The switch thumb (the sliding circle). |
| `label` | `<span>` | The label text container. |

### CSS Custom Properties

| Property | Description | Default |
|----------|-------------|---------|
| `--sys-switch-width` | Width of the switch track. | Derived from `size`. |
| `--sys-switch-height` | Height of the switch track. | Derived from `size`. |
| `--sys-switch-thumb-size` | Diameter of the thumb. | Derived from `size`. |
| `--sys-switch-track-bg` | Track background (off). | `var(--sys-color-surface-strong)` |
| `--sys-switch-track-bg-checked` | Track background (on). | `var(--sys-color-primary)` |
| `--sys-switch-thumb-bg` | Thumb background color. | `white` |
| `--sys-switch-thumb-shadow` | Thumb box-shadow. | `var(--sys-shadow-sm)` |
| `--sys-switch-focus-ring-color` | Focus ring color. | `var(--sys-color-focus-ring)` |
| `--sys-switch-disabled-opacity` | Opacity when disabled. | `0.5` |
| `--sys-switch-gap` | Gap between switch and label. | `var(--sys-spacing-sm)` |
| `--sys-switch-transition-duration` | Thumb slide duration. | `var(--sys-duration-fast)` |

### Events

| Event | Type | Detail | Description |
|-------|------|--------|-------------|
| `sys-change` | `CustomEvent<{ checked: boolean }>` | `{ checked }` | Fired when the switch is toggled. |
| `sys-focus` | `CustomEvent<void>` | — | Fired when the switch receives focus. |
| `sys-blur` | `CustomEvent<void>` | — | Fired when the switch loses focus. |
| `sys-invalid` | `CustomEvent<{ message: string }>` | `{ message }` | Fired when required validation fails. |

### ARIA

| Attribute | Value | Condition |
|-----------|-------|-----------|
| `role` | `switch` | Always (set via `ElementInternals`). |
| `aria-checked` | `'true'` / `'false'` | Reflects the `checked` state. Never `'mixed'` — switches do not support indeterminate. |
| `aria-required` | `'true'` | When `required` is true. |
| `aria-disabled` | `'true'` | When `disabled` is true. |

### Keyboard Interactions

| Key | Action |
|-----|--------|
| `Tab` | Moves focus to/from the switch. |
| `Space` | Toggles the switch (required per APG). |
| `Enter` | Toggles the switch (recommended per APG). |

### Form Participation

- **`setFormValue`**: When `checked` is true, calls `setFormValue(this.value)`. When unchecked, calls `setFormValue(null)`.
- **`setValidity`**: When `required` and not `checked`, sets `valueMissing`.
- **`formResetCallback`**: Resets `checked` to the initial attribute value.
- **`formStateRestoreCallback(state)`**: Restores the checked state.
- **`formDisabledCallback(disabled)`**: Updates disabled state.

### States

| State | Visual Treatment |
|-------|-----------------|
| Off | Track in muted/neutral color. Thumb positioned at start (inline-start). |
| On | Track in primary color. Thumb positioned at end (inline-end). |
| Focused | Focus ring around the track. |
| Disabled | Reduced opacity. No interaction. |
| Invalid | Error indication (border or visual cue on the track). |

### Usage Examples

**Basic switch**:
```html
<sys-switch name="notifications">Enable notifications</sys-switch>
```

**With field wrapper**:
```html
<sys-field label="Settings">
  <sys-switch name="dark-mode">Dark mode</sys-switch>
  <sys-switch name="sounds">Sound effects</sys-switch>
</sys-field>
```

**Different sizes**:
```html
<sys-switch size="sm">Small</sys-switch>
<sys-switch size="md">Medium</sys-switch>
<sys-switch size="lg">Large</sys-switch>
```

**Checked by default**:
```html
<sys-switch name="marketing" checked>Marketing emails</sys-switch>
```

**Disabled**:
```html
<sys-switch disabled checked>Premium feature (upgrade to enable)</sys-switch>
```

**In a form**:
```html
<form>
  <sys-field label="Email preferences">
    <sys-switch name="weekly-digest" checked>Weekly digest</sys-switch>
    <sys-switch name="product-updates">Product updates</sys-switch>
    <sys-switch name="security-alerts" checked required>
      Security alerts (required)
    </sys-switch>
  </sys-field>
  <sys-button type="submit">Save</sys-button>
</form>
```

### Behavior Details

- **No indeterminate state**: Unlike `sys-checkbox`, switches never have a mixed/indeterminate state. They are strictly binary.
- **Immediate effect**: Switches are semantically used for settings that take effect immediately. However, they can still participate in forms and be submitted like checkboxes.
- **Thumb animation**: The thumb slides from one end to the other using CSS `transform: translateX()` with `--sys-switch-transition-duration`. Respects `prefers-reduced-motion` via the system-level duration token (set to `0ms` when motion is reduced).
- **RTL support**: The thumb slides in the correct direction in RTL layouts using logical properties. The "off" position is always `inline-start` and "on" is `inline-end`.
- **Click target**: The entire wrapper (track + label) is clickable.

---

## sys-slider

### Description

A range slider component for selecting a numeric value within a defined range. Use `sys-slider` for settings like volume, brightness, price ranges, or any continuous numeric value.

**When to use**:
- Selecting a value from a continuous range.
- When the exact value is less important than relative position (use `sys-input type="number"` for precise numeric entry).
- Use `show-value` to display the current numeric value alongside the slider.

### HTML API

| Attribute | Property | Type | Default | Description |
|-----------|----------|------|---------|-------------|
| `value` | `value` | `number` | `50` | The current value. |
| `min` | `min` | `number` | `0` | The minimum value. |
| `max` | `max` | `number` | `100` | The maximum value. |
| `step` | `step` | `number` | `1` | The step increment. |
| `name` | `name` | `string` | `''` | The name used for form submission. |
| `disabled` | `disabled` | `boolean` | `false` | Whether the slider is disabled. |
| `orientation` | `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | The axis of the slider. |
| `show-value` | `showValue` | `boolean` | `false` | Whether to display the current numeric value. |
| `aria-valuetext` | `ariaValuetext` | `string \| undefined` | `undefined` | A human-readable text alternative for the value (e.g., "Medium" instead of "5"). |

### Slots

| Name | Description |
|------|-------------|
| (none) | `sys-slider` has no slots. Use `sys-field` for labeling. |

### Parts

| Name | Element | Description |
|------|---------|-------------|
| `wrapper` | `<div>` | The outer container. |
| `track` | `<div>` | The full track background. |
| `fill` | `<div>` | The filled portion of the track (from min to current value). |
| `thumb` | `<div>` | The draggable thumb element. |
| `value-display` | `<span>` | The value label shown when `show-value` is true. |

### CSS Custom Properties

| Property | Description | Default |
|----------|-------------|---------|
| `--sys-slider-track-height` | Height (thickness) of the track. | `4px` |
| `--sys-slider-track-bg` | Track background color. | `var(--sys-color-surface-strong)` |
| `--sys-slider-fill-bg` | Fill color. | `var(--sys-color-primary)` |
| `--sys-slider-thumb-size` | Diameter of the thumb. | `1.25rem` |
| `--sys-slider-thumb-bg` | Thumb background color. | `var(--sys-color-primary)` |
| `--sys-slider-thumb-border` | Thumb border. | `2px solid white` |
| `--sys-slider-thumb-shadow` | Thumb box-shadow. | `var(--sys-shadow-sm)` |
| `--sys-slider-focus-ring-color` | Focus ring color on the thumb. | `var(--sys-color-focus-ring)` |
| `--sys-slider-disabled-opacity` | Opacity when disabled. | `0.5` |
| `--sys-slider-value-font-size` | Font size for the value display. | `var(--sys-font-size-sm)` |

### Events

| Event | Type | Detail | Description |
|-------|------|--------|-------------|
| `sys-input` | `CustomEvent<{ value: number }>` | `{ value }` | Fired continuously as the slider is dragged. |
| `sys-change` | `CustomEvent<{ value: number }>` | `{ value }` | Fired when the slider interaction ends (pointerup or keyboard commit). |
| `sys-focus` | `CustomEvent<void>` | — | Fired when the slider receives focus. |
| `sys-blur` | `CustomEvent<void>` | — | Fired when the slider loses focus. |

### ARIA

| Attribute | Value | Condition |
|-----------|-------|-----------|
| `role` | `slider` | Always (set via `ElementInternals`). |
| `aria-valuemin` | `min` value | Always. |
| `aria-valuemax` | `max` value | Always. |
| `aria-valuenow` | Current `value` | Always. |
| `aria-valuetext` | Human-readable value | When `aria-valuetext` attribute is set. |
| `aria-orientation` | `'horizontal'` / `'vertical'` | Always. |
| `aria-disabled` | `'true'` | When `disabled` is true. |
| `aria-label` / `aria-labelledby` | Label text | Set when used inside `sys-field`. |

### Keyboard Interactions

| Key | Action |
|-----|--------|
| `Tab` | Moves focus to/from the slider thumb. |
| `Right Arrow` / `Up Arrow` | Increase value by one `step`. |
| `Left Arrow` / `Down Arrow` | Decrease value by one `step`. |
| `Page Up` | Increase value by a large step (10 * `step`, or 10% of range). |
| `Page Down` | Decrease value by a large step. |
| `Home` | Set value to `min`. |
| `End` | Set value to `max`. |

### Form Participation

- **`setFormValue`**: Calls `setFormValue(String(this.value))` on every value change. The value is always submitted as a string.
- **`setValidity`**: The slider always has a valid value within its range (the value is clamped to `[min, max]`). No constraint validation flags are typically needed.
- **`formResetCallback`**: Resets to the initial `value` attribute (or `50` if not specified).
- **`formStateRestoreCallback(state)`**: Restores the value from the string state.
- **`formDisabledCallback(disabled)`**: Updates disabled state.

### States

| State | Visual Treatment |
|-------|-----------------|
| Default | Track with fill reflecting value position. Thumb at value position. |
| Focused | Focus ring around the thumb. |
| Active (dragging) | Thumb may scale up slightly. Value display shown (if `show-value`). |
| Disabled | Reduced opacity. No interaction. |

### Usage Examples

**Basic slider**:
```html
<sys-slider name="volume" value="75"></sys-slider>
```

**With field wrapper**:
```html
<sys-field label="Volume">
  <sys-slider name="volume" min="0" max="100" value="50" show-value></sys-slider>
</sys-field>
```

**With custom range and step**:
```html
<sys-field label="Price range">
  <sys-slider name="price" min="0" max="1000" step="50" value="250" show-value></sys-slider>
</sys-field>
```

**With aria-valuetext**:
```html
<sys-field label="Priority">
  <sys-slider
    name="priority"
    min="1"
    max="5"
    value="3"
    aria-valuetext="Medium"
  ></sys-slider>
</sys-field>
```

**Vertical slider**:
```html
<sys-slider name="brightness" orientation="vertical" min="0" max="100" value="80" show-value></sys-slider>
```

**Disabled**:
```html
<sys-slider name="locked" value="30" disabled></sys-slider>
```

**In a form**:
```html
<form>
  <sys-field label="Font size (px)">
    <sys-slider name="font-size" min="12" max="72" step="1" value="16" show-value></sys-slider>
  </sys-field>
  <sys-field label="Line height">
    <sys-slider name="line-height" min="1" max="3" step="0.1" value="1.5" show-value></sys-slider>
  </sys-field>
  <sys-button type="submit">Apply</sys-button>
</form>
```

### Behavior Details

- **Value clamping**: The value is always clamped to `[min, max]` and rounded to the nearest `step`. Setting `value` to a value outside the range silently clamps it.
- **Pointer interaction**: The slider supports both mouse and touch dragging. Pointer capture is used during drag so the user can move outside the track without losing control.
- **Fill width**: The fill element's width is calculated as `((value - min) / (max - min)) * 100%`. For vertical orientation, this applies to height instead.
- **Value display**: When `show-value` is true, the current numeric value is displayed near the thumb (position is theme-dependent). The display updates in real-time during drag.
- **Vertical slider**: In vertical orientation, the track renders vertically, Up/Right arrows increase value, and Down/Left decrease. The component sets a default height that can be overridden via CSS.
- **RTL support**: In horizontal orientation with RTL, the slider direction is visually reversed (min on the right, max on the left). Arrow key behavior remains the same (Right = increase, Left = decrease) per APG.
- **`aria-valuetext`**: When set, screen readers announce this text instead of the numeric value. Useful for semantic values (e.g., "Low", "Medium", "High" instead of 1, 2, 3). The application is responsible for updating `aria-valuetext` when the value changes.

---

## sys-field

### Description

A wrapper component that provides a label, description, and error message for a form control. `sys-field` does not have its own value or form participation — it wraps another form component and provides the associated label and messaging.

**When to use**:
- Always wrap form controls with `sys-field` when a visible label is needed.
- Use `description` for supplementary help text.
- Use `error-message` to display validation errors.

### HTML API

| Attribute | Property | Type | Default | Description |
|-----------|----------|------|---------|-------------|
| `label` | `label` | `string` | `''` | The visible label text for the form control. |
| `description` | `description` | `string` | `''` | Help text displayed below the label and above the error. |
| `error-message` | `errorMessage` | `string` | `''` | Error message displayed when the contained control is invalid. |
| `required` | `required` | `boolean` | `false` | Displays a required indicator on the label. Does not enforce validation — the wrapped control must also have `required`. |

### Slots

| Name | Description |
|------|-------------|
| (default) | The form control to wrap (e.g., `sys-input`, `sys-select`). |

### Parts

| Name | Element | Description |
|------|---------|-------------|
| `wrapper` | `<div>` | The outer container. |
| `label` | `<label>` | The label element. |
| `required-indicator` | `<span>` | The required asterisk/indicator (visible when `required`). |
| `description` | `<div>` | The description text container. |
| `error` | `<div>` | The error message container. Has `role="alert"` for live announcements. |
| `control` | `<div>` | The container for the slotted form control. |

### CSS Custom Properties

| Property | Description | Default |
|----------|-------------|---------|
| `--sys-field-gap` | Gap between label, control, and messages. | `var(--sys-spacing-xs)` |
| `--sys-field-label-font-size` | Label font size. | `var(--sys-font-size-sm)` |
| `--sys-field-label-font-weight` | Label font weight. | `var(--sys-font-weight-medium)` |
| `--sys-field-label-color` | Label text color. | `var(--sys-color-on-surface)` |
| `--sys-field-description-font-size` | Description font size. | `var(--sys-font-size-sm)` |
| `--sys-field-description-color` | Description text color. | `var(--sys-color-on-surface-muted)` |
| `--sys-field-error-font-size` | Error message font size. | `var(--sys-font-size-sm)` |
| `--sys-field-error-color` | Error message text color. | `var(--sys-color-danger)` |
| `--sys-field-required-color` | Required indicator color. | `var(--sys-color-danger)` |

### Events

`sys-field` does not emit its own events. It observes events from the slotted control to coordinate display of error messages.

### ARIA

`sys-field` connects the label, description, and error message to the slotted form control:

| Connection | Mechanism |
|------------|-----------|
| Label → Control | `sys-field` generates a unique ID for its label element and sets `aria-labelledby` on the slotted control (via `ElementInternals` or attribute). |
| Description → Control | When `description` is set, generates an ID for the description element and adds it to `aria-describedby` on the control. |
| Error → Control | When `error-message` is set and visible, generates an ID for the error element and adds it to `aria-describedby` (alongside description if present). The error container has `role="alert"` so the message is announced immediately by screen readers. |
| Required indicator | The label displays a visual required indicator (e.g., asterisk). The actual `aria-required` is set by the wrapped control's `required` attribute. |

### Keyboard Interactions

`sys-field` has no keyboard interactions of its own. Clicking the label focuses the slotted control (via standard `<label>` behavior and `delegatesFocus` on the control).

### Form Participation

`sys-field` is **not** a form-associated element. It does not participate in form submission. It is purely a presentational and accessibility wrapper.

### States

| State | Visual Treatment |
|-------|-----------------|
| Default | Label and optional description visible. No error. |
| Required | Required indicator (asterisk or text) appended to the label. |
| Error | Error message visible below the control. Error text in `--sys-field-error-color`. The slotted control typically shows its error visual state simultaneously. |
| Disabled | Label and description in muted colors (detected from the slotted control's disabled state via `:has([disabled])` or slotchange observation). |

### Usage Examples

**Basic field with label**:
```html
<sys-field label="Username">
  <sys-input name="username"></sys-input>
</sys-field>
```

**With description**:
```html
<sys-field label="Password" description="Must be at least 8 characters" required>
  <sys-input type="password" name="password" required minlength="8"></sys-input>
</sys-field>
```

**With error message**:
```html
<sys-field label="Email" error-message="Please enter a valid email address" required>
  <sys-input type="email" name="email" required error></sys-input>
</sys-field>
```

**Wrapping a select**:
```html
<sys-field label="Country" required>
  <sys-select name="country" required placeholder="Choose...">
    <sys-option value="us">United States</sys-option>
    <sys-option value="uk">United Kingdom</sys-option>
  </sys-select>
</sys-field>
```

**Wrapping a radio group**:
```html
<sys-field label="Shipping speed" required>
  <sys-radio-group name="shipping" required>
    <sys-radio value="standard">Standard (5-7 days)</sys-radio>
    <sys-radio value="express">Express (2-3 days)</sys-radio>
    <sys-radio value="overnight">Overnight</sys-radio>
  </sys-radio-group>
</sys-field>
```

**Wrapping a checkbox**:
```html
<sys-field label="Agreement" error-message="You must accept the terms">
  <sys-checkbox name="terms" required>I accept the terms and conditions</sys-checkbox>
</sys-field>
```

**Wrapping a slider**:
```html
<sys-field label="Volume">
  <sys-slider name="volume" min="0" max="100" value="50" show-value></sys-slider>
</sys-field>
```

**Complete form**:
```html
<form>
  <sys-field label="Full name" required>
    <sys-input name="name" required autocomplete="name"></sys-input>
  </sys-field>

  <sys-field label="Email" description="We'll never share your email" required>
    <sys-input type="email" name="email" required autocomplete="email"></sys-input>
  </sys-field>

  <sys-field label="Bio" description="Tell us about yourself">
    <sys-textarea name="bio" rows="4" maxlength="200"></sys-textarea>
  </sys-field>

  <sys-field label="Role" required>
    <sys-select name="role" required placeholder="Select your role">
      <sys-option value="dev">Developer</sys-option>
      <sys-option value="design">Designer</sys-option>
      <sys-option value="pm">Product Manager</sys-option>
    </sys-select>
  </sys-field>

  <sys-field label="Experience level" required>
    <sys-radio-group name="level" required>
      <sys-radio value="junior">Junior</sys-radio>
      <sys-radio value="mid">Mid-level</sys-radio>
      <sys-radio value="senior">Senior</sys-radio>
    </sys-radio-group>
  </sys-field>

  <sys-field label="Notifications">
    <sys-switch name="notifications" checked>Email notifications</sys-switch>
  </sys-field>

  <sys-field label="Agreement" error-message="Required">
    <sys-checkbox name="terms" required>I agree to the terms</sys-checkbox>
  </sys-field>

  <sys-button type="submit">Submit</sys-button>
</form>
```

### Behavior Details

- **Label click**: Clicking the label element focuses the slotted form control. This works through the shadow DOM because the slotted control uses `delegatesFocus` and `sys-field` programmatically calls `.focus()` on the slotted control when the label is clicked.
- **Error display**: The error message is hidden when `error-message` is empty. When populated, the error container (with `role="alert"`) is rendered, causing screen readers to announce the error immediately. The error clears when `error-message` is set back to an empty string.
- **Dynamic ARIA connection**: `sys-field` uses `slotchange` to detect when a control is slotted and sets up the ARIA connections (label, description, error IDs on `aria-labelledby` / `aria-describedby`). If the slotted control changes, the connections are updated.
- **Disabled detection**: `sys-field` detects the disabled state of the slotted control via `:has([disabled])` CSS selector or a MutationObserver, and styles itself accordingly (muted label, reduced opacity).
- **Required indicator**: The required indicator is visual only. It is rendered as part of the label (e.g., an asterisk). The actual validation constraint is set on the wrapped control. The indicator has `aria-hidden="true"` to avoid screen readers announcing "asterisk".
- **Multiple controls**: While `sys-field` is designed for a single form control, it can wrap multiple related controls (e.g., a group of checkboxes). In this case, the label acts as a group label. For radio groups, `sys-field` sets `aria-labelledby` on the `radiogroup` container.

---

## Cross-Component Behavior

### Validation Timing

All form components follow a consistent validation timing strategy:

1. **Before first interaction**: No validation errors shown. The control is in a pristine state.
2. **On blur (first interaction)**: Validation runs. If the value is invalid, the error state and message are displayed.
3. **After first blur (dirty state)**: Validation re-runs on every `sys-input` event to provide real-time feedback as the user corrects the error.
4. **On form submit**: All controls validate. The first invalid control receives focus. `sys-invalid` events fire on all invalid controls.

This "validate on blur, then validate on input" pattern avoids showing errors before the user has had a chance to enter a value, while still providing responsive feedback once they've interacted.

### Error Message Display

Error messages flow through two channels:

1. **Control-level**: The `error` and `error-message` attributes on the control itself (e.g., `sys-input`).
2. **Field-level**: The `error-message` attribute on the wrapping `sys-field`.

When both are set, the `sys-field` error takes precedence for display. The control's `error` boolean still affects the control's visual state (red border).

For native constraint validation (via `ElementInternals`), the validation message is derived from the constraint that failed (e.g., "Please fill out this field" for `valueMissing`). Custom messages can be provided via the `error-message` attribute, which overrides the native message.

### Form Reset Behavior

When a `<form>` is reset (via a reset button or `form.reset()`), all form-associated Systema components:

1. Receive `formResetCallback` from the browser.
2. Reset their value to the initial value (the attribute value at parse time).
3. Clear all validation state and error display.
4. Return to the pristine state (no validation runs until next interaction).

### formDisabledCallback

When a `<fieldset>` containing Systema components is disabled, each component:

1. Receives `formDisabledCallback(true)`.
2. Sets its internal disabled state.
3. Prevents all interaction.
4. Updates its visual treatment (reduced opacity).
5. Is excluded from form submission.

When the fieldset is re-enabled, `formDisabledCallback(false)` restores normal operation.

### Event Naming Convention

All Systema form events use the `sys-` prefix to avoid collision with native events:

| Systema Event | Native Equivalent | Why Prefixed |
|---------------|-------------------|--------------|
| `sys-input` | `input` | Prevents double-firing with native `<input>` inside shadow DOM. |
| `sys-change` | `change` | Same reason. Provides consistent `detail` payload. |
| `sys-focus` | `focus` | Enables consistent detail and bubbling behavior. |
| `sys-blur` | `blur` | Enables consistent detail and bubbling behavior. |
| `sys-invalid` | `invalid` | Provides custom error message in detail. |

All `sys-*` events `bubble` and are `composed` (cross shadow DOM boundaries).

### Forced Colors Mode

All form components adapt to `@media (forced-colors: active)`:

- Borders become visible (replacing background-based styling).
- Focus indicators use `outline` (not `box-shadow`).
- Checked/selected states use `Highlight` system color.
- Disabled states use `GrayText`.
- Thumb/indicator elements use system colors for visibility.

### RTL Support

All form components use CSS logical properties for layout. Specific RTL behaviors:

- `sys-input`: Prefix/suffix slots reverse position.
- `sys-select`: Dropdown indicator flips. Listbox opens from the correct side.
- `sys-slider`: Horizontal track direction reverses (min on right, max on left). Keyboard behavior remains the same per APG.
- `sys-switch`: Thumb slides in the correct direction.
- `sys-radio-group` / `sys-checkbox`: Label position is correct for reading direction.
