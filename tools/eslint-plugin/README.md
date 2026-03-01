# eslint-plugin-systema

ESLint rules for Systema Design System components. Rules work with tagged `html\`\`` template literals from Lit.

## Installation

```bash
pnpm add -D eslint-plugin-systema
```

## Usage

### Flat config (eslint.config.js)

```js
import systema from 'eslint-plugin-systema'

export default [
  systema.configs.recommended,
  // ... your other config
]
```

### Manual config

```js
import systema from 'eslint-plugin-systema'

export default [
  {
    plugins: { systema },
    rules: {
      'systema/require-button-type': 'warn',
      'systema/no-deprecated': 'warn',
      'systema/require-input-label': 'warn',
      'systema/no-invalid-attributes': 'warn',
    },
  },
]
```

## Rules

### `systema/require-button-type`

Warns when `<sys-button>` in an `html\`\`` template literal is missing a `type` attribute.

Without a type, `sys-button` defaults to `type="submit"`, which can cause unintended form submissions.

**Incorrect:**
```js
html`<sys-button>Click me</sys-button>`
```

**Correct:**
```js
html`<sys-button type="button">Click me</sys-button>`
html`<sys-button type="submit">Submit</sys-button>`
```

---

### `systema/no-deprecated`

Warns when using deprecated Systema component patterns.

Currently warns on:
- `<sys-icon>` — use `@systema/icons` directly or slot SVGs into `icon-start`/`icon-end`
- `variant="secondary"` — use `variant="default"` instead

---

### `systema/require-input-label`

Warns when `sys-input`, `sys-textarea`, `sys-select`, `sys-checkbox`, or `sys-combobox` is used without a label.

A label can be provided by:
- Wrapping in `<sys-field>` with a `<span slot="label">` child
- Adding an `aria-label` attribute directly on the component

**Incorrect:**
```js
html`<sys-input name="email" type="email"></sys-input>`
```

**Correct:**
```js
html`
  <sys-field>
    <span slot="label">Email</span>
    <sys-input name="email" type="email"></sys-input>
  </sys-field>
`

html`<sys-input name="search" type="search" aria-label="Search"></sys-input>`
```

---

### `systema/no-invalid-attributes`

Warns when an unrecognized attribute is used on a `sys-*` element in an `html\`\`` template literal. Helps catch typos and attributes that don't exist on a component.

Global HTML attributes (`id`, `class`, `style`, `role`, `aria-*`, `data-*`) are always allowed.

**Incorrect:**
```js
// "color" is not a valid sys-button attribute
html`<sys-button type="button" color="red">Click</sys-button>`

// "label" is not an attribute — use sys-field instead
html`<sys-input type="text" label="Name"></sys-input>`

// Typo: "varient" instead of "variant"
html`<sys-button type="button" varient="primary">Click</sys-button>`
```

**Correct:**
```js
html`<sys-button type="button" variant="primary">Click</sys-button>`
html`<sys-input type="text" aria-label="Name"></sys-input>`
```

## Testing

```bash
pnpm test
```

Tests use ESLint's built-in `RuleTester` and are located in `tests/`.
