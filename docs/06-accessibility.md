# Accessibility

Accessibility is not a feature in Systema — it's a property of correct engineering. Every component implements the W3C ARIA Authoring Practices Guide (APG) patterns.

## ARIA Patterns by Component

### Button

| Attribute | Value |
|-----------|-------|
| Role | `button` (implicit on `<button>`) |
| `aria-pressed` | `true`/`false`/`mixed` (toggle buttons only) |
| `aria-expanded` | `true`/`false` (if button controls a disclosure) |
| `aria-disabled` | `true` (preferred over HTML `disabled` for focusability) |

| Key | Action |
|-----|--------|
| `Enter` | Activate |
| `Space` | Activate |

### Dialog

| Attribute | Value |
|-----------|-------|
| Role | `dialog` (implicit on `<dialog>`) |
| `aria-modal` | `true` (implicit with `showModal()`) |
| `aria-labelledby` | References the dialog title |
| `aria-describedby` | References descriptive content (optional) |

| Key | Action |
|-----|--------|
| `Tab` | Next focusable element inside dialog (wraps) |
| `Shift+Tab` | Previous focusable element (wraps) |
| `Escape` | Close dialog |

Focus moves to first focusable element on open. Focus restores to trigger on close.

### Tabs

| Element | Role/Attribute |
|---------|---------------|
| Container | `tablist` |
| Each tab | `tab` with `aria-selected`, `aria-controls` |
| Each panel | `tabpanel` with `aria-labelledby` |

| Key | Action |
|-----|--------|
| `Right Arrow` | Next tab (wraps) |
| `Left Arrow` | Previous tab (wraps) |
| `Home` | First tab |
| `End` | Last tab |
| `Tab` | Enter/exit tablist (one tab stop) |

### Menu

| Element | Role |
|---------|------|
| Container | `menu` |
| Standard item | `menuitem` |
| Toggle item | `menuitemcheckbox` |
| Radio item | `menuitemradio` |

| Key | Action |
|-----|--------|
| `Down Arrow` | Next item |
| `Up Arrow` | Previous item |
| `Enter` | Activate item |
| `Escape` | Close menu, return focus to trigger |
| `Home` / `End` | First / last item |
| Character keys | Jump to matching item |

### Combobox

| Attribute | Value |
|-----------|-------|
| Role | `combobox` on the input |
| `aria-expanded` | `true`/`false` |
| `aria-controls` | References the listbox |
| `aria-activedescendant` | References the focused option |
| `aria-autocomplete` | `none`, `list`, `both`, or `inline` |

| Key | Action |
|-----|--------|
| `Down Arrow` | Open popup / next option |
| `Up Arrow` | Previous option |
| `Enter` | Accept focused option |
| `Escape` | Close popup |
| `Home` / `End` | First / last option |

### Accordion

Headers contain a `<button>` with `aria-expanded` and `aria-controls`. Panels have `role="region"` and `aria-labelledby`. All header buttons are in the normal tab order (no roving tabindex).

### Tooltip

Role `tooltip` on the tooltip element. `aria-describedby` on the trigger references it. Tooltip shows on focus/hover, dismissed with `Escape`. Content is purely supplementary.

### Switch

Role `switch` with `aria-checked`. Toggled with `Space` (required) and `Enter` (recommended). Never supports `mixed` state.

### Slider

Role `slider` with `aria-valuemin`, `aria-valuemax`, `aria-valuenow`, and optional `aria-valuetext`. Arrow keys adjust by step, `Home`/`End` go to min/max.

### Toast / Alert

| Type | Role | Behavior |
|------|------|----------|
| Error / urgent | `alert` | Announces immediately (assertive) |
| Status / info | `status` | Announces at next opportunity (polite) |
| Requires action | `alertdialog` | Receives focus |

## Keyboard Navigation

### The "One Tab Stop" Principle

Composite widgets (tabs, menus, toolbars, trees, radio groups) present as a single tab stop. `Tab` enters/exits the widget. Arrow keys navigate within. This prevents keyboard users from pressing Tab dozens of times to traverse a widget.

### Universal Keyboard Contract

| Key | Context | Behavior |
|-----|---------|----------|
| `Tab` | Everywhere | Next focusable element |
| `Shift+Tab` | Everywhere | Previous focusable element |
| `Enter` | Buttons, links | Activate |
| `Space` | Buttons, checkboxes, switches | Activate / toggle |
| `Escape` | Overlays, popups, dialogs | Close / dismiss |
| `Arrow Keys` | Composite widgets | Navigate within |
| `Home` / `End` | Composite widgets | First / last item |

### Focus Management

- **Roving tabindex**: One child has `tabindex="0"`, others have `tabindex="-1"`. Arrow keys move the `0`.
- **Focus trapping**: Dialogs trap `Tab`/`Shift+Tab` within. Native `<dialog>` handles this automatically.
- **Focus restoration**: When a component that captured focus is dismissed, focus returns to the trigger element.

### Focus Visibility

```css
:focus:not(:focus-visible) {
  outline: none;
}

:focus-visible {
  outline: 2px solid var(--sys-color-focus-ring);
  outline-offset: 2px;
}
```

## Shadow DOM Accessibility

### The Problem

ARIA ID-reference attributes (`aria-labelledby`, `aria-describedby`, `aria-controls`, `aria-activedescendant`) cannot cross shadow DOM boundaries.

### Solutions Used by Systema

1. **`ElementInternals` ARIA**: Set role and ARIA properties via the `internals` API:
   ```js
   this.internals.role = 'textbox';
   this.internals.ariaLabel = 'Search';
   ```

2. **`delegatesFocus`**: Shadow host delegates focus to the first focusable internal element:
   ```js
   this.attachShadow({ mode: 'open', delegatesFocus: true });
   ```

3. **Keep related elements in the same DOM context**: Use slots to pull light DOM content into shadow DOM, maintaining ARIA reference integrity.

4. **`aria-label` over `aria-labelledby`**: String values always work across shadow boundaries. Prefer direct labels when cross-root references are needed.

5. **Element Reflection** (where supported): `ariaLabelledByElements` accepts element references that cross shadow boundaries (Chrome/WebKit).

### Future: Reference Target (Interop 2026)

```html
<label for="my-input">Email</label>
<sys-input id="my-input">
  <template shadowrootmode="open"
            shadowrootreferencetarget="inner-input">
    <input type="email" id="inner-input" />
  </template>
</sys-input>
```

Any IDREF pointing to `my-input` is transparently forwarded to `inner-input` inside the shadow root. Selected for Interop 2026.

## Color Contrast

### Standards

| Standard | Required | Verification |
|----------|----------|-------------|
| WCAG 2.2 AA | 4.5:1 (text), 3:1 (large text, UI) | Build-time sRGB luminance |
| APCA (WCAG 3 draft) | Lc 75+ (body text), Lc 60+ (content text) | Build-time for design guidance |

All color pairings in the token system are verified at build time. The color engine rejects palettes that don't meet AA.

## RTL Support

All components use CSS logical properties:

| Physical | Logical |
|----------|---------|
| `margin-left` | `margin-inline-start` |
| `margin-right` | `margin-inline-end` |
| `padding-left` | `padding-inline-start` |
| `text-align: left` | `text-align: start` |
| `left` | `inset-inline-start` |
| `width` | `inline-size` |

Flexbox and Grid automatically reverse in RTL. Directional icons (arrows, chevrons) flip via `transform: scaleX(-1)` in `:dir(rtl)`.

## Reduced Motion

All motion uses system-level duration tokens:

```css
:root {
  --sys-duration-fast: 100ms;
  --sys-duration-normal: 200ms;
  --sys-duration-slow: 400ms;
}

@media (prefers-reduced-motion: reduce) {
  :root {
    --sys-duration-fast: 0ms;
    --sys-duration-normal: 0ms;
    --sys-duration-slow: 0ms;
  }
}
```

Opacity fades are preserved (they don't trigger vestibular issues). Only spatial movement (translate, scale, rotate) is eliminated.

## Forced Colors (Windows High Contrast)

Every component has `@media (forced-colors: active)` styles:

- Backgrounds become transparent → borders are added
- Box-shadows are removed → outlines/borders used instead
- SVG icons use `currentColor` to inherit system text color
- Focus indicators use `outline` (not `box-shadow`)
- System color keywords used: `Canvas`, `CanvasText`, `ButtonFace`, `ButtonText`, `Highlight`, `GrayText`

## Live Regions

Dynamic content uses `aria-live` for screen reader announcements:

| Scenario | Implementation |
|----------|---------------|
| Toast (non-error) | `role="status"` (polite) |
| Error alert | `role="alert"` (assertive) |
| Form validation | `role="alert"` on error message container |
| Loading indicator | `role="status"` |
| Search results count | `role="status"` |

Critical rules:
- Live region containers must exist in the DOM **before** content is injected
- `role="alert"` already implies `aria-live="assertive"` — don't double up
- Clear content before re-injecting the same message (use `requestAnimationFrame`)

## Screen Reader Testing Matrix

| Screen Reader | Platform | Browser | Priority |
|--------------|----------|---------|----------|
| NVDA | Windows | Chrome | Required |
| VoiceOver | macOS/iOS | Safari | Required |
| JAWS | Windows | Chrome | Enterprise |
| TalkBack | Android | Chrome | Mobile |
| Narrator | Windows | Edge | Secondary |
