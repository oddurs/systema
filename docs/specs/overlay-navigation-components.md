# Overlay & Navigation Components Specification

This document specifies the overlay and navigation components for Systema: `sys-dialog`, `sys-popover`, `sys-tooltip`, `sys-menu`, `sys-tabs`, `sys-accordion`, and `sys-toast`. Each component is built with Lit 3, implements the W3C ARIA Authoring Practices Guide patterns, and leverages modern CSS and native platform APIs.

---

## Shared CSS Animation Pattern

All overlay components (dialog, popover, tooltip, menu dropdown, toast) use the same CSS-only entry/exit animation pattern built on `@starting-style` and `transition-behavior: allow-discrete`:

```css
[popover] {
  opacity: 0;
  transform: translateY(8px);
  transition:
    opacity var(--sys-duration-normal, 0.2s) var(--sys-ease-default),
    transform var(--sys-duration-normal, 0.2s) var(--sys-ease-default),
    overlay var(--sys-duration-normal, 0.2s) allow-discrete,
    display var(--sys-duration-normal, 0.2s) allow-discrete;
}

[popover]:popover-open {
  opacity: 1;
  transform: translateY(0);

  @starting-style {
    opacity: 0;
    transform: translateY(8px);
  }
}
```

For `<dialog>`:

```css
dialog {
  opacity: 0;
  transform: scale(0.95);
  transition:
    opacity var(--sys-duration-normal, 0.2s) var(--sys-ease-default),
    transform var(--sys-duration-normal, 0.2s) var(--sys-ease-default),
    overlay var(--sys-duration-normal, 0.2s) allow-discrete,
    display var(--sys-duration-normal, 0.2s) allow-discrete;
}

dialog[open] {
  opacity: 1;
  transform: scale(1);

  @starting-style {
    opacity: 0;
    transform: scale(0.95);
  }
}

dialog::backdrop {
  background: oklch(0 0 0 / 0);
  backdrop-filter: blur(0px);
  transition:
    background var(--sys-duration-normal, 0.2s) var(--sys-ease-default),
    backdrop-filter var(--sys-duration-normal, 0.2s) var(--sys-ease-default),
    overlay var(--sys-duration-normal, 0.2s) allow-discrete,
    display var(--sys-duration-normal, 0.2s) allow-discrete;
}

dialog[open]::backdrop {
  background: var(--sys-dialog-backdrop-color, oklch(0 0 0 / 0.4));
  backdrop-filter: blur(var(--sys-dialog-backdrop-blur, 4px));

  @starting-style {
    background: oklch(0 0 0 / 0);
    backdrop-filter: blur(0px);
  }
}
```

All motion uses system-level duration tokens and respects `prefers-reduced-motion` automatically (tokens resolve to `0ms`).

---

## sys-dialog

### Description

A modal or non-modal dialog built on the native `<dialog>` element. Provides focus trapping (modal mode), backdrop overlay with blur, keyboard dismissal, animated entry/exit, and return value support via `<form method="dialog">`. Renders in the top layer, eliminating z-index management.

### HTML API

```html
<sys-dialog
  open                              <!-- Boolean: controls open state -->
  modal                             <!-- Boolean: use showModal() vs show(). Default: true -->
  close-on-overlay-click            <!-- Boolean: close when clicking backdrop. Default: true -->
  close-on-escape                   <!-- Boolean: close on Escape key. Default: true -->
  initial-focus="[autofocus]"       <!-- CSS selector: element to focus on open -->
>
  <span slot="header">Dialog Title</span>
  <p>Dialog body content.</p>
  <div slot="footer">
    <sys-button variant="secondary" data-dialog-close>Cancel</sys-button>
    <sys-button variant="primary">Confirm</sys-button>
  </div>
</sys-dialog>
```

| Attribute | Type | Default | Description |
|-----------|------|---------|-------------|
| `open` | `boolean` | `false` | Controls the open state of the dialog. Reflects to property. |
| `modal` | `boolean` | `true` | When `true`, uses `showModal()` (focus trap, backdrop, inert background). When `false`, uses `show()`. |
| `close-on-overlay-click` | `boolean` | `true` | Close the dialog when clicking on the backdrop (modal only). |
| `close-on-escape` | `boolean` | `true` | Close the dialog when pressing Escape. Native `<dialog>` fires the `cancel` event, which the component intercepts. |
| `initial-focus` | `string` | `""` | CSS selector for the element to receive focus when the dialog opens. If empty, focuses the first focusable element. If set to `"dialog"`, focuses the dialog element itself. |

### Slots

| Slot | Description |
|------|-------------|
| (default) | Main body content of the dialog. |
| `header` | Dialog header content. Typically a title. Connected to `aria-labelledby`. |
| `footer` | Dialog footer content. Typically action buttons. |

### Parts

| Part | Element | Description |
|------|---------|-------------|
| `dialog` | `<dialog>` | The native dialog element. Use for sizing, padding, border, shadow. |
| `header` | `<header>` | Header container wrapping the `header` slot. |
| `body` | `<div>` | Body container wrapping the default slot. Scrollable when content overflows. |
| `footer` | `<footer>` | Footer container wrapping the `footer` slot. |
| `close-button` | `<button>` | Optional built-in close button (X) in the header area. |

### CSS Custom Properties

| Property | Default | Description |
|----------|---------|-------------|
| `--sys-dialog-inline-size` | `min(90vw, 32rem)` | Dialog width. |
| `--sys-dialog-max-block-size` | `85vh` | Maximum dialog height. |
| `--sys-dialog-padding` | `var(--sys-spacing-lg)` | Internal padding. |
| `--sys-dialog-radius` | `var(--sys-radius-lg)` | Border radius. |
| `--sys-dialog-shadow` | `var(--sys-shadow-xl)` | Box shadow. |
| `--sys-dialog-bg` | `var(--sys-color-surface)` | Background color. |
| `--sys-dialog-color` | `var(--sys-color-on-surface)` | Text color. |
| `--sys-dialog-backdrop-color` | `oklch(0 0 0 / 0.4)` | Backdrop overlay color. |
| `--sys-dialog-backdrop-blur` | `4px` | Backdrop blur amount. |
| `--sys-dialog-header-gap` | `var(--sys-spacing-sm)` | Space between header and body. |
| `--sys-dialog-footer-gap` | `var(--sys-spacing-md)` | Space between body and footer. |

### Events

| Event | Detail | Description |
|-------|--------|-------------|
| `sys-open` | `{}` | Fired after the dialog opens and entry animation completes. |
| `sys-close` | `{ returnValue: string }` | Fired after the dialog closes. `returnValue` comes from `<form method="dialog">` or programmatic `close(value)`. |
| `sys-cancel` | `{}` | Fired when the dialog is dismissed via Escape or backdrop click (before close). Cancelable — call `event.preventDefault()` to prevent closing. |

### ARIA

| Attribute | Value | Notes |
|-----------|-------|-------|
| `role` | `dialog` | Implicit on the native `<dialog>` element. |
| `aria-modal` | `true` | Implicit when using `showModal()`. |
| `aria-labelledby` | Auto-generated ID | References the header slot content. Set automatically by the component. |
| `aria-describedby` | Auto-generated ID | References the body slot content when present. Optional. |

### Keyboard Interactions

| Key | Action |
|-----|--------|
| `Tab` | Move focus to next focusable element within the dialog (wraps in modal mode). |
| `Shift+Tab` | Move focus to previous focusable element within the dialog (wraps in modal mode). |
| `Escape` | Close the dialog (if `close-on-escape` is `true`). Fires `sys-cancel` then `sys-close`. |

### States

| State | Selector | Description |
|-------|----------|-------------|
| Open | `:host([open])`, `dialog[open]` | Dialog is visible. |
| Closed | `:host(:not([open]))` | Dialog is hidden. |
| Modal | `:host([modal])` | Dialog is modal (has backdrop, traps focus). |
| Non-modal | `:host(:not([modal]))` | Dialog is non-modal. |

### Usage Examples

**Basic modal dialog:**

```html
<sys-button id="open-btn">Open Dialog</sys-button>

<sys-dialog id="my-dialog">
  <span slot="header">Confirm Action</span>
  <p>Are you sure you want to proceed?</p>
  <div slot="footer">
    <sys-button variant="secondary" onclick="this.closest('sys-dialog').close()">
      Cancel
    </sys-button>
    <sys-button variant="primary" onclick="this.closest('sys-dialog').close('confirm')">
      Confirm
    </sys-button>
  </div>
</sys-dialog>

<script>
  document.getElementById('open-btn').addEventListener('click', () => {
    document.getElementById('my-dialog').open = true;
  });

  document.getElementById('my-dialog').addEventListener('sys-close', (e) => {
    console.log('Dialog closed with:', e.detail.returnValue);
  });
</script>
```

**Form dialog with return value:**

```html
<sys-dialog id="form-dialog">
  <span slot="header">Enter Name</span>
  <form method="dialog">
    <sys-input name="name" label="Your name" required></sys-input>
    <div slot="footer">
      <sys-button type="submit" value="save" variant="primary">Save</sys-button>
    </div>
  </form>
</sys-dialog>
```

**Non-modal dialog:**

```html
<sys-dialog modal="false" close-on-overlay-click="false">
  <span slot="header">Sidebar Panel</span>
  <p>This panel does not block interaction with the rest of the page.</p>
</sys-dialog>
```

**Custom initial focus:**

```html
<sys-dialog initial-focus="#name-input">
  <span slot="header">Edit Profile</span>
  <sys-input id="name-input" label="Name"></sys-input>
  <sys-input label="Email"></sys-input>
</sys-dialog>
```

### Behavior Details

- **Opening**: Setting `open = true` calls `showModal()` (modal) or `show()` (non-modal) on the native `<dialog>`. The dialog renders in the top layer. The entry animation plays. Focus moves to the `initial-focus` target, or the first focusable element, or the dialog itself.
- **Closing**: Setting `open = false` (or calling `close(returnValue)`) starts the exit animation. After animation completes, the native `close()` is called. Focus is restored to the element that was focused before the dialog opened.
- **Backdrop click**: In modal mode, clicks on `::backdrop` fire `sys-cancel`. If not prevented, the dialog closes. The component detects backdrop clicks by comparing `event.target` against the dialog element and checking click coordinates.
- **Focus trapping**: In modal mode, native `<dialog>` traps focus automatically. The component ensures a valid focus target exists. In non-modal mode, focus is not trapped.
- **Focus restoration**: The component stores `document.activeElement` before opening and restores focus to it on close.
- **Scrollable body**: The body part (`part="body"`) has `overflow-y: auto` and a max-height derived from the dialog's max-block-size minus header and footer heights.
- **Nested dialogs**: Multiple `sys-dialog` elements can be open simultaneously. Each renders in the top layer and stacks correctly. Escape closes the topmost dialog. Focus trap is scoped to the topmost modal.
- **Return value**: When a `<form method="dialog">` is submitted inside the dialog, the submit button's `value` becomes the dialog's `returnValue`, available in the `sys-close` event detail.
- **Animation**: Uses `@starting-style` for CSS-only entry/exit transitions. The dialog scales from 0.95 to 1 and fades in. The backdrop fades in with blur. See the shared animation pattern above.
- **Forced colors**: In forced colors mode, the dialog gets a `2px solid CanvasText` border. Backdrop is replaced with a solid `Canvas` background at 70% opacity.
- **Reduced motion**: Duration tokens resolve to `0ms`, so all transitions are instant.

---

## sys-popover

### Description

A non-modal overlay surface built on the native Popover API and CSS anchor positioning. Supports click, hover, and focus triggers. Positioned relative to its anchor using CSS `position-anchor` and `position-area` with automatic flipping via `position-try-fallbacks`. Renders in the top layer. Light dismiss for auto popovers.

### HTML API

```html
<sys-popover
  open                              <!-- Boolean: controls open state -->
  trigger="click"                   <!-- "click" | "hover" | "focus" | CSS selector -->
  placement="bottom"                <!-- Placement relative to anchor -->
  offset="8"                        <!-- Distance from anchor in px -->
  flip                              <!-- Boolean: enable automatic flipping. Default: true -->
  arrow                             <!-- Boolean: show an arrow pointing to anchor -->
>
  <button slot="trigger">Open Menu</button>
  <div>Popover content here</div>
</sys-popover>
```

| Attribute | Type | Default | Description |
|-----------|------|---------|-------------|
| `open` | `boolean` | `false` | Controls the open state. |
| `trigger` | `string` | `"click"` | How the popover is triggered. `"click"` toggles on click, `"hover"` shows on mouseenter/focus and hides on mouseleave/blur, `"focus"` shows on focus and hides on blur. A CSS selector targets a specific external trigger element. |
| `placement` | `string` | `"bottom"` | Position relative to the anchor. Values: `top`, `top-start`, `top-end`, `bottom`, `bottom-start`, `bottom-end`, `left`, `left-start`, `left-end`, `right`, `right-start`, `right-end`. |
| `offset` | `number` | `8` | Distance between the popover and the anchor, in pixels. Applied via `margin` on the popover in the appropriate direction. |
| `flip` | `boolean` | `true` | When `true`, uses `position-try-fallbacks: flip-block, flip-inline` to reposition when there is insufficient space. |
| `arrow` | `boolean` | `false` | When `true`, renders an arrow element pointing toward the anchor. |

### Slots

| Slot | Description |
|------|-------------|
| (default) | Content of the popover surface. |
| `trigger` | The element that triggers the popover. Receives `anchor-name` and trigger attributes. |
| `arrow` | Optional custom arrow element. If not provided, a default arrow is rendered when `arrow` is `true`. |

### Parts

| Part | Element | Description |
|------|---------|-------------|
| `trigger` | `<div>` | Wrapper around the trigger slot. |
| `surface` | `<div>` | The popover surface element (has `popover` attribute). |
| `arrow` | `<div>` | The arrow element (when `arrow` is `true`). |

### CSS Custom Properties

| Property | Default | Description |
|----------|---------|-------------|
| `--sys-popover-bg` | `var(--sys-color-surface)` | Background color of the popover surface. |
| `--sys-popover-color` | `var(--sys-color-on-surface)` | Text color. |
| `--sys-popover-padding` | `var(--sys-spacing-md)` | Internal padding. |
| `--sys-popover-radius` | `var(--sys-radius-md)` | Border radius. |
| `--sys-popover-shadow` | `var(--sys-shadow-lg)` | Box shadow. |
| `--sys-popover-border` | `1px solid var(--sys-color-border)` | Border. |
| `--sys-popover-max-inline-size` | `20rem` | Maximum width. |
| `--sys-popover-z-index` | (none — uses top layer) | Not needed; popover renders in top layer. |
| `--sys-popover-arrow-size` | `8px` | Arrow dimensions. |

### Events

| Event | Detail | Description |
|-------|--------|-------------|
| `sys-open` | `{}` | Fired when the popover opens. |
| `sys-close` | `{}` | Fired when the popover closes. |

### ARIA

The popover surface does not have an implicit ARIA role. Use appropriate roles based on content:

- For informational content: no role needed (default).
- For menu-like content: use `sys-menu` instead.
- The trigger element should have `aria-expanded="true|false"` and `aria-haspopup="dialog"` (or appropriate value) set automatically by the component.
- The trigger and surface are linked via `aria-controls`.

### Keyboard Interactions

| Key | Action |
|-----|--------|
| `Enter` / `Space` | Toggle popover (when trigger is focused and `trigger="click"`). |
| `Escape` | Close the popover. Return focus to the trigger. |
| `Tab` | Move focus through focusable elements in the popover. When focus leaves the popover, it closes (light dismiss behavior). |

### States

| State | Selector | Description |
|-------|----------|-------------|
| Open | `:host([open])`, `[popover]:popover-open` | Popover is visible. |
| Closed | `:host(:not([open]))` | Popover is hidden. |

### Usage Examples

**Click-triggered popover:**

```html
<sys-popover placement="bottom-start">
  <sys-button slot="trigger">Settings</sys-button>
  <div>
    <h3>Preferences</h3>
    <p>Configure your settings here.</p>
  </div>
</sys-popover>
```

**Hover-triggered popover with arrow:**

```html
<sys-popover trigger="hover" placement="top" arrow>
  <sys-icon slot="trigger" name="info-circle"></sys-icon>
  <p>Additional information about this feature.</p>
</sys-popover>
```

**External trigger via CSS selector:**

```html
<button id="ext-trigger">Show Details</button>

<sys-popover trigger="#ext-trigger" placement="bottom">
  <p>Details panel content.</p>
</sys-popover>
```

### Behavior Details

- **Popover API**: The surface element uses `popover="auto"` for click/focus triggers (light dismiss) and `popover="manual"` for hover triggers (no light dismiss — the component manages show/hide).
- **Anchor positioning**: The trigger element gets a dynamic `anchor-name` (e.g., `--sys-popover-{uid}`). The surface uses `position-anchor` to reference it and `position-area` to set placement. Mapping from `placement` attribute to CSS `position-area`:
  - `top` → `top`, `bottom` → `bottom`, `left` → `left`, `right` → `right`
  - `top-start` → `top span-right` (LTR) / `top span-left` (RTL)
  - `bottom-end` → `bottom span-left` (LTR) / `bottom span-right` (RTL)
  - (and so on for all variants)
- **Flipping**: When `flip` is `true`, the surface gets `position-try-fallbacks: flip-block, flip-inline`. The browser automatically flips the popover to the opposite side when space is insufficient.
- **Fallback positioning**: For browsers without anchor positioning support (`@supports not (position-anchor: --x)`), the component falls back to JavaScript-based positioning using `getBoundingClientRect()` on the trigger and positioning via CSS custom properties (`--dropdown-top`, `--dropdown-left`).
- **Hover trigger**: On `mouseenter` of the trigger or surface, the popover opens. On `mouseleave` of both trigger and surface (with a short grace period of ~100ms), it closes. This prevents flickering when moving between trigger and surface.
- **Arrow**: The arrow is an absolutely positioned `<div>` rotated 45 degrees. Its position tracks the anchor midpoint. In the default theme, it inherits the popover's background and border.
- **Light dismiss**: For `popover="auto"`, clicking outside or opening another auto popover automatically closes this one (native behavior).
- **Animation**: Uses the shared popover animation pattern. See the shared CSS animation section above.
- **RTL**: Placement values use CSS logical properties internally. `start`/`end` variants automatically flip in RTL via `position-area` logical keywords.

---

## sys-tooltip

### Description

A simplified popover for displaying supplementary descriptive text. Built on the Popover API and CSS anchor positioning. Shows on hover and focus, hides on Escape. Content is text-only and purely supplementary — never contains interactive elements.

### HTML API

```html
<sys-tooltip
  placement="top"                   <!-- Position relative to trigger -->
  delay-open="200"                  <!-- Delay before showing, in ms -->
  delay-close="0"                   <!-- Delay before hiding, in ms -->
>
  <button slot="trigger">
    <sys-icon name="help"></sys-icon>
  </button>
  Helpful tooltip text
</sys-tooltip>
```

| Attribute | Type | Default | Description |
|-----------|------|---------|-------------|
| `placement` | `string` | `"top"` | Position relative to the trigger. Same values as `sys-popover`. |
| `delay-open` | `number` | `200` | Milliseconds to wait before showing the tooltip on hover. Prevents flashing during cursor traversal. |
| `delay-close` | `number` | `0` | Milliseconds to wait before hiding the tooltip on mouseleave. |

### Slots

| Slot | Description |
|------|-------------|
| (default) | Text content of the tooltip. Should be text-only (no interactive elements). |
| `trigger` | The element that triggers the tooltip. |

### Parts

| Part | Element | Description |
|------|---------|-------------|
| `trigger` | `<div>` | Wrapper around the trigger slot. |
| `tooltip` | `<div>` | The tooltip surface element (has `popover="manual"` attribute). |
| `arrow` | `<div>` | Arrow element pointing toward the trigger. |

### CSS Custom Properties

| Property | Default | Description |
|----------|---------|-------------|
| `--sys-tooltip-bg` | `var(--sys-color-inverse-surface)` | Background color (typically dark on light, light on dark). |
| `--sys-tooltip-color` | `var(--sys-color-inverse-on-surface)` | Text color. |
| `--sys-tooltip-padding` | `var(--sys-spacing-xs) var(--sys-spacing-sm)` | Internal padding. |
| `--sys-tooltip-radius` | `var(--sys-radius-sm)` | Border radius. |
| `--sys-tooltip-font-size` | `var(--sys-font-size-sm)` | Font size. |
| `--sys-tooltip-max-inline-size` | `15rem` | Maximum width. Text wraps within. |
| `--sys-tooltip-arrow-size` | `6px` | Arrow dimensions. |

### Events

| Event | Detail | Description |
|-------|--------|-------------|
| `sys-open` | `{}` | Fired when the tooltip becomes visible. |
| `sys-close` | `{}` | Fired when the tooltip is hidden. |

### ARIA

| Attribute | Target | Value | Notes |
|-----------|--------|-------|-------|
| `role` | tooltip surface | `"tooltip"` | Identifies the element as a tooltip. |
| `aria-describedby` | trigger element | Auto-generated ID | Points to the tooltip surface. Set automatically. |
| `id` | tooltip surface | Auto-generated | Used by `aria-describedby` on the trigger. |

The tooltip provides supplementary description. It must NOT replace `aria-label` or visible labels for essential information.

### Keyboard Interactions

| Key | Action |
|-----|--------|
| `Escape` | Hide the tooltip immediately (regardless of delay). |
| (Focus trigger) | Show the tooltip (after `delay-open`). |
| (Blur trigger) | Hide the tooltip (after `delay-close`). |

No keyboard navigation within the tooltip — it contains no interactive elements.

### States

| State | Selector | Description |
|-------|----------|-------------|
| Open | `:host([open])`, `[part="tooltip"]:popover-open` | Tooltip is visible. |
| Closed | `:host(:not([open]))` | Tooltip is hidden. |

### Usage Examples

**Basic tooltip on a button:**

```html
<sys-tooltip>
  <sys-button slot="trigger" variant="ghost">
    <sys-icon name="trash"></sys-icon>
  </sys-button>
  Delete this item
</sys-tooltip>
```

**Tooltip on an icon with custom placement:**

```html
<sys-tooltip placement="right" delay-open="500">
  <span slot="trigger" tabindex="0">
    <sys-icon name="info"></sys-icon>
  </span>
  This feature is in beta and may change.
</sys-tooltip>
```

**Tooltip on disabled button (wrap technique):**

```html
<sys-tooltip>
  <span slot="trigger">
    <sys-button disabled>Submit</sys-button>
  </span>
  You must fill in all required fields first.
</sys-tooltip>
```

### Behavior Details

- **Popover API**: Uses `popover="manual"` because tooltips need explicit show/hide control (not light dismiss). The component calls `showPopover()` and `hidePopover()` in response to hover/focus events.
- **Show on hover + focus**: The tooltip is shown when the trigger receives `mouseenter` or `focusin`, after the `delay-open` period. It hides on `mouseleave` or `focusout`, after the `delay-close` period. If the user moves the mouse from trigger to tooltip surface, the tooltip remains visible (grace period via `mouseleave` delay).
- **Immediate hide on Escape**: Pressing Escape while the trigger is focused or the tooltip is visible hides the tooltip instantly, ignoring `delay-close`.
- **Anchor positioning**: Same mechanism as `sys-popover` — CSS `position-anchor` and `position-area` with `position-try-fallbacks: flip-block, flip-inline`.
- **Text-only content**: Tooltips should contain only text. Screen readers announce the tooltip content via `aria-describedby` on the trigger. If interactive content is needed, use `sys-popover` instead.
- **Touch devices**: On touch, the tooltip appears on long-press (or on focus if the trigger is focusable). It dismisses on the next tap anywhere.
- **Animation**: Uses the shared popover animation pattern with a smaller `translateY(4px)` for a subtler effect.

---

## sys-menu

### Description

A dropdown menu triggered by a button, built on the Popover API. Implements the ARIA menu pattern with full keyboard navigation including arrow keys, character search, Home/End, and roving tabindex. Supports menu items, checkable items, radio items, groups, separators, and nested submenus.

### HTML API

```html
<sys-menu
  open                              <!-- Boolean: controls open state -->
  placement="bottom-start"          <!-- Popover placement relative to trigger -->
>
  <sys-button slot="trigger">Actions</sys-button>
  <sys-menu-item>Edit</sys-menu-item>
  <sys-menu-item>Duplicate</sys-menu-item>
  <sys-menu-separator></sys-menu-separator>
  <sys-menu-item danger>Delete</sys-menu-item>
</sys-menu>
```

| Attribute | Type | Default | Description |
|-----------|------|---------|-------------|
| `open` | `boolean` | `false` | Controls the open state of the menu dropdown. |
| `placement` | `string` | `"bottom-start"` | Position of the dropdown relative to the trigger. Same values as `sys-popover`. |

#### sys-menu-item

```html
<sys-menu-item
  label="Edit"                      <!-- Optional: text label (alternative to slot content) -->
  disabled                          <!-- Boolean: item is disabled -->
  href="/edit"                      <!-- Optional: renders as a link -->
  danger                            <!-- Boolean: destructive action styling -->
  checked                           <!-- Boolean: for checkbox/radio items -->
  type="normal"                     <!-- "normal" | "checkbox" | "radio" -->
  name=""                           <!-- Radio group name (when type="radio") -->
  value=""                          <!-- Value for form integration / radio groups -->
>
  <sys-icon slot="prefix" name="pencil"></sys-icon>
  Edit Item
  <kbd slot="suffix">Ctrl+E</kbd>
</sys-menu-item>
```

| Attribute | Type | Default | Description |
|-----------|------|---------|-------------|
| `label` | `string` | `""` | Text label. If empty, uses slotted text content. |
| `disabled` | `boolean` | `false` | Item cannot be activated. |
| `href` | `string` | `""` | When set, the item renders as a link (`<a>`) instead of a button. |
| `danger` | `boolean` | `false` | Applies destructive action styling (typically red text). |
| `checked` | `boolean` | `false` | For `type="checkbox"` and `type="radio"` items. |
| `type` | `string` | `"normal"` | `"normal"` = standard `menuitem`, `"checkbox"` = `menuitemcheckbox`, `"radio"` = `menuitemradio`. |
| `name` | `string` | `""` | Radio group name. Items with the same `name` are mutually exclusive. |
| `value` | `string` | `""` | Value associated with the item. |

#### sys-menu-group

```html
<sys-menu-group label="View Options">
  <sys-menu-item type="checkbox" checked>Show Grid</sys-menu-item>
  <sys-menu-item type="checkbox">Show Rulers</sys-menu-item>
</sys-menu-group>
```

| Attribute | Type | Default | Description |
|-----------|------|---------|-------------|
| `label` | `string` | `""` | Group label displayed as a non-interactive heading. |

#### sys-menu-separator

```html
<sys-menu-separator></sys-menu-separator>
```

A visual divider between menu items. Rendered as `role="separator"`.

### Slots

**sys-menu:**

| Slot | Description |
|------|-------------|
| (default) | Menu items, groups, and separators. |
| `trigger` | The element that triggers the menu (typically a button). |

**sys-menu-item:**

| Slot | Description |
|------|-------------|
| (default) | Item label text. |
| `prefix` | Content before the label (icon, check indicator). |
| `suffix` | Content after the label (keyboard shortcut, submenu arrow). |

### Parts

**sys-menu:**

| Part | Element | Description |
|------|---------|-------------|
| `trigger` | `<div>` | Wrapper around the trigger slot. |
| `menu` | `<div>` | The dropdown surface (has `popover` and `role="menu"`). |

**sys-menu-item:**

| Part | Element | Description |
|------|---------|-------------|
| `item` | `<div>` / `<a>` | The menu item element. |
| `prefix` | `<span>` | Prefix content wrapper (icon/check area). |
| `label` | `<span>` | Label text wrapper. |
| `suffix` | `<span>` | Suffix content wrapper (shortcut/arrow area). |

**sys-menu-group:**

| Part | Element | Description |
|------|---------|-------------|
| `group` | `<div>` | Group container with `role="group"`. |
| `group-label` | `<div>` | Group label heading with `role="presentation"`. |

**sys-menu-separator:**

| Part | Element | Description |
|------|---------|-------------|
| `separator` | `<div>` | Separator line with `role="separator"`. |

### CSS Custom Properties

| Property | Default | Description |
|----------|---------|-------------|
| `--sys-menu-bg` | `var(--sys-color-surface)` | Menu surface background. |
| `--sys-menu-color` | `var(--sys-color-on-surface)` | Menu text color. |
| `--sys-menu-padding` | `var(--sys-spacing-xs)` | Menu surface internal padding. |
| `--sys-menu-radius` | `var(--sys-radius-md)` | Border radius. |
| `--sys-menu-shadow` | `var(--sys-shadow-lg)` | Box shadow. |
| `--sys-menu-border` | `1px solid var(--sys-color-border)` | Border. |
| `--sys-menu-min-inline-size` | `12rem` | Minimum width. |
| `--sys-menu-max-inline-size` | `20rem` | Maximum width. |
| `--sys-menu-max-block-size` | `20rem` | Maximum height (scrollable beyond this). |
| `--sys-menu-item-padding` | `var(--sys-spacing-sm) var(--sys-spacing-md)` | Item padding. |
| `--sys-menu-item-radius` | `var(--sys-radius-sm)` | Item border radius. |
| `--sys-menu-item-hover-bg` | `var(--sys-color-surface-hover)` | Item hover/focus background. |
| `--sys-menu-item-danger-color` | `var(--sys-color-danger)` | Danger item text color. |
| `--sys-menu-separator-color` | `var(--sys-color-border)` | Separator line color. |
| `--sys-menu-group-label-color` | `var(--sys-color-on-surface-muted)` | Group heading text color. |

### Events

| Event | Detail | Description |
|-------|--------|-------------|
| `sys-open` | `{}` | Fired when the menu opens. |
| `sys-close` | `{}` | Fired when the menu closes. |
| `sys-select` | `{ item: Element, value: string }` | Fired when a menu item is activated. |
| `sys-change` | `{ item: Element, checked: boolean, value: string, name: string }` | Fired when a checkbox/radio item's checked state changes. |

### ARIA

| Element | Role | Notes |
|---------|------|-------|
| Menu surface | `menu` | Container for menu items. |
| Trigger button | — | Gets `aria-haspopup="menu"` and `aria-expanded="true|false"`. |
| `sys-menu-item` (normal) | `menuitem` | Standard menu item. |
| `sys-menu-item` (checkbox) | `menuitemcheckbox` | Has `aria-checked="true|false"`. |
| `sys-menu-item` (radio) | `menuitemradio` | Has `aria-checked="true|false"`. |
| `sys-menu-group` | `group` | Has `aria-label` set from the `label` attribute. |
| `sys-menu-separator` | `separator` | Non-interactive visual divider. |
| Disabled item | — | Has `aria-disabled="true"`. |

### Keyboard Interactions

| Key | Action |
|-----|--------|
| `Enter` / `Space` (on trigger) | Open the menu. Focus moves to the first item. |
| `Down Arrow` (on trigger) | Open the menu. Focus moves to the first item. |
| `Up Arrow` (on trigger) | Open the menu. Focus moves to the last item. |
| `Down Arrow` (in menu) | Move focus to the next item (wraps to first). |
| `Up Arrow` (in menu) | Move focus to the previous item (wraps to last). |
| `Home` | Move focus to the first item. |
| `End` | Move focus to the last item. |
| `Enter` | Activate the focused item. Close the menu (unless it opens a submenu). |
| `Space` | Activate the focused item. For checkbox/radio items, toggles checked state. |
| `Escape` | Close the menu. Return focus to the trigger. |
| `Right Arrow` | Open a submenu (if the focused item contains one). |
| `Left Arrow` | Close a submenu. Return focus to the parent menu item. |
| Character keys | Jump to the next item whose label starts with the typed character. Typing multiple characters in quick succession searches for longer prefixes. |

### States

| State | Selector | Description |
|-------|----------|-------------|
| Open | `:host([open])` | Menu dropdown is visible. |
| Closed | `:host(:not([open]))` | Menu dropdown is hidden. |
| Item focused | `sys-menu-item:focus-visible` | Item has keyboard focus. Uses roving tabindex. |
| Item disabled | `sys-menu-item[disabled]` | Item cannot be activated. |
| Item danger | `sys-menu-item[danger]` | Item styled as destructive action. |
| Item checked | `sys-menu-item[checked]` | Checkbox/radio item is checked. |

### Usage Examples

**Basic dropdown menu:**

```html
<sys-menu>
  <sys-button slot="trigger">
    File
    <sys-icon name="chevron-down" slot="suffix"></sys-icon>
  </sys-button>
  <sys-menu-item>New File</sys-menu-item>
  <sys-menu-item>Open...</sys-menu-item>
  <sys-menu-item>Save</sys-menu-item>
  <sys-menu-separator></sys-menu-separator>
  <sys-menu-item>Export as PDF</sys-menu-item>
</sys-menu>
```

**Menu with keyboard shortcuts and icons:**

```html
<sys-menu>
  <sys-button slot="trigger" variant="ghost">Edit</sys-button>
  <sys-menu-item>
    <sys-icon slot="prefix" name="scissors"></sys-icon>
    Cut
    <kbd slot="suffix">Ctrl+X</kbd>
  </sys-menu-item>
  <sys-menu-item>
    <sys-icon slot="prefix" name="copy"></sys-icon>
    Copy
    <kbd slot="suffix">Ctrl+C</kbd>
  </sys-menu-item>
  <sys-menu-item>
    <sys-icon slot="prefix" name="clipboard"></sys-icon>
    Paste
    <kbd slot="suffix">Ctrl+V</kbd>
  </sys-menu-item>
</sys-menu>
```

**Menu with checkbox and radio items:**

```html
<sys-menu>
  <sys-button slot="trigger">View</sys-button>
  <sys-menu-group label="Display">
    <sys-menu-item type="checkbox" checked>Show Toolbar</sys-menu-item>
    <sys-menu-item type="checkbox">Show Sidebar</sys-menu-item>
  </sys-menu-group>
  <sys-menu-separator></sys-menu-separator>
  <sys-menu-group label="Zoom">
    <sys-menu-item type="radio" name="zoom" value="100" checked>100%</sys-menu-item>
    <sys-menu-item type="radio" name="zoom" value="150">150%</sys-menu-item>
    <sys-menu-item type="radio" name="zoom" value="200">200%</sys-menu-item>
  </sys-menu-group>
</sys-menu>
```

**Submenu:**

```html
<sys-menu>
  <sys-button slot="trigger">Options</sys-button>
  <sys-menu-item>Simple Action</sys-menu-item>
  <sys-menu-item>
    Share
    <sys-icon slot="suffix" name="chevron-right"></sys-icon>
    <sys-menu slot="submenu">
      <sys-menu-item href="mailto:?subject=Link">Email</sys-menu-item>
      <sys-menu-item>Copy Link</sys-menu-item>
    </sys-menu>
  </sys-menu-item>
  <sys-menu-separator></sys-menu-separator>
  <sys-menu-item danger>Delete</sys-menu-item>
</sys-menu>
```

### Behavior Details

- **Popover API**: The menu dropdown surface uses `popover="auto"` for light dismiss. Opening the menu calls `showPopover()` on the surface and moves focus to the first non-disabled item.
- **Anchor positioning**: Same mechanism as `sys-popover`. The trigger element gets `anchor-name`, the surface uses `position-anchor` and `position-area`.
- **Roving tabindex**: Only one menu item has `tabindex="0"` at a time; all others have `tabindex="-1"`. Arrow keys move the `tabindex="0"` and call `focus()`. This ensures the menu is a single tab stop.
- **Character search**: When the menu is open, typing printable characters jumps to the next item whose label starts with the typed character. Characters typed within 500ms are concatenated for multi-character search. After 500ms of inactivity, the search string resets.
- **Submenus**: A `sys-menu` nested inside a `sys-menu-item` (in the `submenu` slot) creates a submenu. The parent item shows a right-arrow indicator. `Right Arrow` opens the submenu, `Left Arrow` closes it and returns focus to the parent. Submenus open on hover after a short delay (~200ms). On touch, submenus open on tap.
- **Close behavior**: The menu closes on: Escape (returns focus to trigger), clicking outside (light dismiss), activating a non-submenu item, Tab key (moves focus out).
- **Disabled items**: Disabled items are focusable (for discoverability) but cannot be activated. They are skipped during arrow key navigation.
- **Link items**: When `href` is set, the item renders as an `<a>` element. Activating it navigates to the URL.
- **Animation**: Uses the shared popover animation pattern for the dropdown surface.

---

## sys-tabs

### Description

A tab interface that manages a set of tab buttons and their associated panels. Implements the ARIA tabs pattern with the one-tab-stop principle, roving tabindex, and support for horizontal/vertical orientations. Panels are hidden with `display: none` (not removed from the DOM) to preserve state.

### HTML API

```html
<sys-tabs
  value="tab-1"                     <!-- Active tab value -->
  orientation="horizontal"          <!-- "horizontal" | "vertical" -->
  activation="auto"                 <!-- "auto" | "manual" -->
>
  <sys-tab value="tab-1" slot="tab">General</sys-tab>
  <sys-tab value="tab-2" slot="tab">Settings</sys-tab>
  <sys-tab value="tab-3" slot="tab" disabled>Advanced</sys-tab>

  <sys-tab-panel value="tab-1">
    <p>General content here.</p>
  </sys-tab-panel>
  <sys-tab-panel value="tab-2">
    <p>Settings content here.</p>
  </sys-tab-panel>
  <sys-tab-panel value="tab-3">
    <p>Advanced content here.</p>
  </sys-tab-panel>
</sys-tabs>
```

| Attribute | Type | Default | Description |
|-----------|------|---------|-------------|
| `value` | `string` | `""` | The `value` of the currently active tab. If empty, the first non-disabled tab is selected. |
| `orientation` | `string` | `"horizontal"` | `"horizontal"`: tabs are in a row, Left/Right arrows navigate. `"vertical"`: tabs are in a column, Up/Down arrows navigate. |
| `activation` | `string` | `"auto"` | `"auto"`: moving focus to a tab immediately selects it (shows its panel). `"manual"`: focus moves independently; the user must press Enter or Space to select the focused tab. |

#### sys-tab

```html
<sys-tab
  value="settings"                  <!-- Unique identifier matching a sys-tab-panel -->
  disabled                          <!-- Boolean: tab cannot be selected -->
  slot="tab"                        <!-- Must be slotted into the "tab" slot -->
>
  <sys-icon slot="prefix" name="gear"></sys-icon>
  Settings
</sys-tab>
```

| Attribute | Type | Default | Description |
|-----------|------|---------|-------------|
| `value` | `string` | (required) | Unique identifier. Must match a `sys-tab-panel`'s `value`. |
| `disabled` | `boolean` | `false` | Tab cannot be focused or selected. |

#### sys-tab-panel

```html
<sys-tab-panel value="settings">
  <!-- Panel content -->
</sys-tab-panel>
```

| Attribute | Type | Default | Description |
|-----------|------|---------|-------------|
| `value` | `string` | (required) | Unique identifier. Must match a `sys-tab`'s `value`. |

### Slots

**sys-tabs:**

| Slot | Description |
|------|-------------|
| `tab` | Tab buttons. Each `sys-tab` must be slotted here. |
| (default) | Tab panels. Each `sys-tab-panel` goes in the default slot. |

**sys-tab:**

| Slot | Description |
|------|-------------|
| (default) | Tab label text. |
| `prefix` | Content before the label (icon). |
| `suffix` | Content after the label (badge, count). |

**sys-tab-panel:**

| Slot | Description |
|------|-------------|
| (default) | Panel content. |

### Parts

**sys-tabs:**

| Part | Element | Description |
|------|---------|-------------|
| `tablist` | `<div>` | Container for tabs. Has `role="tablist"`. |
| `panels` | `<div>` | Container for tab panels. |
| `indicator` | `<div>` | Active tab indicator (animated underline/sidebar). |

**sys-tab:**

| Part | Element | Description |
|------|---------|-------------|
| `tab` | `<button>` | The tab button. |
| `prefix` | `<span>` | Prefix content wrapper. |
| `label` | `<span>` | Label text wrapper. |
| `suffix` | `<span>` | Suffix content wrapper. |

**sys-tab-panel:**

| Part | Element | Description |
|------|---------|-------------|
| `panel` | `<div>` | The panel container. |

### CSS Custom Properties

| Property | Default | Description |
|----------|---------|-------------|
| `--sys-tabs-gap` | `0` | Gap between tabs in the tablist. |
| `--sys-tabs-border` | `1px solid var(--sys-color-border)` | Border below horizontal tablist / beside vertical tablist. |
| `--sys-tab-padding` | `var(--sys-spacing-sm) var(--sys-spacing-md)` | Tab button padding. |
| `--sys-tab-color` | `var(--sys-color-on-surface-muted)` | Inactive tab text color. |
| `--sys-tab-color-active` | `var(--sys-color-primary)` | Active tab text color. |
| `--sys-tab-color-hover` | `var(--sys-color-on-surface)` | Hovered tab text color. |
| `--sys-tab-color-disabled` | `var(--sys-color-on-surface-disabled)` | Disabled tab text color. |
| `--sys-tab-font-weight` | `var(--sys-font-weight-medium)` | Tab font weight. |
| `--sys-tab-font-weight-active` | `var(--sys-font-weight-semibold)` | Active tab font weight. |
| `--sys-tab-indicator-color` | `var(--sys-color-primary)` | Active indicator color. |
| `--sys-tab-indicator-size` | `2px` | Active indicator thickness. |
| `--sys-tab-indicator-radius` | `var(--sys-radius-full)` | Active indicator border radius. |
| `--sys-tab-panel-padding` | `var(--sys-spacing-lg)` | Panel internal padding. |

### Events

| Event | Detail | Description |
|-------|--------|-------------|
| `sys-change` | `{ value: string }` | Fired when the active tab changes. `value` is the new active tab's value. |

### ARIA

| Element | Role/Attribute | Notes |
|---------|---------------|-------|
| Tablist container | `role="tablist"` | Has `aria-orientation` set to `"horizontal"` or `"vertical"`. |
| `sys-tab` | `role="tab"` | Each tab button gets this role. |
| `sys-tab` (active) | `aria-selected="true"` | Only the active tab has `aria-selected="true"`. All others: `"false"`. |
| `sys-tab` | `aria-controls` | References the associated `sys-tab-panel`'s internal ID. |
| `sys-tab` (disabled) | `aria-disabled="true"` | Disabled tab. |
| `sys-tab-panel` | `role="tabpanel"` | Panel role. |
| `sys-tab-panel` | `aria-labelledby` | References the associated `sys-tab`'s internal ID. |
| `sys-tab-panel` (hidden) | `hidden` | Inactive panels are hidden with the `hidden` attribute (maps to `display: none`). |

### Keyboard Interactions

| Key | Action (horizontal) | Action (vertical) |
|-----|--------------------|--------------------|
| `Right Arrow` | Move focus to next tab (wraps). | — |
| `Left Arrow` | Move focus to previous tab (wraps). | — |
| `Down Arrow` | — | Move focus to next tab (wraps). |
| `Up Arrow` | — | Move focus to previous tab (wraps). |
| `Home` | Move focus to first non-disabled tab. | Move focus to first non-disabled tab. |
| `End` | Move focus to last non-disabled tab. | Move focus to last non-disabled tab. |
| `Enter` / `Space` | Select the focused tab (manual activation only). | Select the focused tab (manual activation only). |
| `Tab` | Move focus out of the tablist to the next focusable element (e.g., into the active panel). | Same. |
| `Shift+Tab` | Move focus to the tablist from outside (focuses the active tab). | Same. |

In `auto` activation mode, arrow keys both move focus and select the tab immediately. In `manual` activation mode, arrow keys only move focus; Enter/Space is required to select.

### States

| State | Selector | Description |
|-------|----------|-------------|
| Active tab | `sys-tab[aria-selected="true"]` | The currently selected tab. |
| Inactive tab | `sys-tab[aria-selected="false"]` | Non-selected tabs. |
| Disabled tab | `sys-tab[disabled]` | Cannot be focused or selected. |
| Horizontal | `sys-tabs[orientation="horizontal"]` | Tabs in a row. |
| Vertical | `sys-tabs[orientation="vertical"]` | Tabs in a column. |

### Usage Examples

**Basic horizontal tabs:**

```html
<sys-tabs value="overview">
  <sys-tab value="overview" slot="tab">Overview</sys-tab>
  <sys-tab value="features" slot="tab">Features</sys-tab>
  <sys-tab value="pricing" slot="tab">Pricing</sys-tab>

  <sys-tab-panel value="overview">
    <h2>Product Overview</h2>
    <p>Details about the product.</p>
  </sys-tab-panel>
  <sys-tab-panel value="features">
    <h2>Features</h2>
    <ul><li>Feature 1</li><li>Feature 2</li></ul>
  </sys-tab-panel>
  <sys-tab-panel value="pricing">
    <h2>Pricing</h2>
    <p>Starting at $9/month.</p>
  </sys-tab-panel>
</sys-tabs>
```

**Vertical tabs:**

```html
<sys-tabs orientation="vertical" value="general">
  <sys-tab value="general" slot="tab">General</sys-tab>
  <sys-tab value="security" slot="tab">Security</sys-tab>
  <sys-tab value="notifications" slot="tab">Notifications</sys-tab>

  <sys-tab-panel value="general">General settings...</sys-tab-panel>
  <sys-tab-panel value="security">Security settings...</sys-tab-panel>
  <sys-tab-panel value="notifications">Notification settings...</sys-tab-panel>
</sys-tabs>
```

**Tabs with icons and manual activation:**

```html
<sys-tabs activation="manual">
  <sys-tab value="home" slot="tab">
    <sys-icon slot="prefix" name="home"></sys-icon>
    Home
  </sys-tab>
  <sys-tab value="profile" slot="tab">
    <sys-icon slot="prefix" name="user"></sys-icon>
    Profile
  </sys-tab>
  <sys-tab value="settings" slot="tab" disabled>
    <sys-icon slot="prefix" name="gear"></sys-icon>
    Settings
  </sys-tab>

  <sys-tab-panel value="home">Home content</sys-tab-panel>
  <sys-tab-panel value="profile">Profile content</sys-tab-panel>
  <sys-tab-panel value="settings">Settings content</sys-tab-panel>
</sys-tabs>
```

**Dynamic tab change handling:**

```html
<sys-tabs id="my-tabs" value="tab-1">
  <!-- tabs and panels -->
</sys-tabs>

<script>
  document.getElementById('my-tabs').addEventListener('sys-change', (e) => {
    console.log('Active tab:', e.detail.value);
  });
</script>
```

### Behavior Details

- **One tab stop**: The tablist is a single tab stop in the document's tab order. `Tab` enters the tablist (focuses the active tab) and `Tab` again exits to the next focusable element (typically the active panel's content). Arrow keys navigate between tabs within the tablist.
- **Roving tabindex**: The active tab has `tabindex="0"`. All other tabs have `tabindex="-1"`. Arrow keys move `tabindex="0"` to the focused tab. Disabled tabs are excluded from arrow key navigation.
- **Auto activation**: In `auto` mode (default), pressing an arrow key to move focus to a tab immediately selects it and shows its panel. This is the recommended mode for most use cases.
- **Manual activation**: In `manual` mode, arrow keys only move focus. The user must press Enter or Space to select the focused tab. Use this when tab panel content is expensive to render (e.g., lazy-loaded data).
- **Panel visibility**: Inactive panels get `display: none` via the `hidden` attribute. They remain in the DOM so form state, scroll position, and other internal state are preserved.
- **Active indicator**: An animated indicator (underline for horizontal, sidebar for vertical) slides between tabs using CSS `translate` transitions. The component calculates the indicator's position and size based on the active tab's offset and dimensions.
- **Tab/panel association**: Tabs and panels are associated by their `value` attributes. The component matches `sys-tab[value="x"]` with `sys-tab-panel[value="x"]`. It generates internal IDs to link `aria-controls` and `aria-labelledby`.
- **Wrapping**: Arrow navigation wraps — pressing Right Arrow on the last tab focuses the first tab, and vice versa.
- **RTL**: In horizontal mode with RTL direction, Right Arrow moves to the previous tab and Left Arrow to the next (visually consistent).
- **Disabled tabs**: Skipped during keyboard navigation. Cannot be selected. Visually muted.

---

## sys-accordion

### Description

A set of expandable/collapsible sections. Each section has a heading with a toggle button and a content panel. Supports multiple sections open simultaneously or exclusive (one at a time). Implements the ARIA disclosure pattern with animated height transitions.

### HTML API

```html
<sys-accordion
  multiple                          <!-- Boolean: allow multiple items open -->
  value='["item-1"]'                <!-- JSON array of open item values -->
>
  <sys-accordion-item value="item-1" open>
    <span slot="header">Section One</span>
    <p>Content for section one.</p>
  </sys-accordion-item>
  <sys-accordion-item value="item-2">
    <span slot="header">Section Two</span>
    <p>Content for section two.</p>
  </sys-accordion-item>
  <sys-accordion-item value="item-3" disabled>
    <span slot="header">Section Three (Disabled)</span>
    <p>Content for section three.</p>
  </sys-accordion-item>
</sys-accordion>
```

| Attribute | Type | Default | Description |
|-----------|------|---------|-------------|
| `multiple` | `boolean` | `false` | When `true`, multiple items can be open simultaneously. When `false`, opening one item closes others. |
| `value` | `string` (JSON array) | `"[]"` | JSON array of `value` strings identifying which items are open. Reflects to property as `string[]`. |

#### sys-accordion-item

```html
<sys-accordion-item
  value="section-1"                 <!-- Unique identifier -->
  disabled                          <!-- Boolean: cannot be toggled -->
  open                              <!-- Boolean: initially expanded -->
>
  <span slot="header">Section Header</span>
  <sys-icon slot="header-prefix" name="star"></sys-icon>
  <div>Panel content here.</div>
</sys-accordion-item>
```

| Attribute | Type | Default | Description |
|-----------|------|---------|-------------|
| `value` | `string` | (required) | Unique identifier for this item within the accordion. |
| `disabled` | `boolean` | `false` | Item cannot be toggled open/closed. |
| `open` | `boolean` | `false` | Whether the item is expanded. Can be set initially or programmatically. |

### Slots

**sys-accordion:**

| Slot | Description |
|------|-------------|
| (default) | `sys-accordion-item` elements. |

**sys-accordion-item:**

| Slot | Description |
|------|-------------|
| (default) | Panel content (shown when expanded). |
| `header` | Header text/content for the toggle button. |
| `header-prefix` | Content before the header text (icon). |
| `header-suffix` | Content after the header text (badge, status). |

### Parts

**sys-accordion:**

| Part | Element | Description |
|------|---------|-------------|
| `accordion` | `<div>` | Outer container. |

**sys-accordion-item:**

| Part | Element | Description |
|------|---------|-------------|
| `item` | `<div>` | Item container. |
| `header` | `<h3>` | Heading element wrapping the toggle button. Heading level can be configured. |
| `trigger` | `<button>` | The toggle button inside the heading. |
| `header-prefix` | `<span>` | Prefix content wrapper. |
| `header-content` | `<span>` | Header text wrapper. |
| `header-suffix` | `<span>` | Suffix content wrapper. |
| `indicator` | `<span>` | Expand/collapse icon (chevron). Rotates on open. |
| `panel` | `<div>` | Content panel. Has `role="region"`. |

### CSS Custom Properties

| Property | Default | Description |
|----------|---------|-------------|
| `--sys-accordion-border` | `1px solid var(--sys-color-border)` | Border between items. |
| `--sys-accordion-radius` | `var(--sys-radius-md)` | Border radius of the accordion container. |
| `--sys-accordion-item-gap` | `0` | Gap between items. |
| `--sys-accordion-header-padding` | `var(--sys-spacing-md)` | Header button padding. |
| `--sys-accordion-header-font-weight` | `var(--sys-font-weight-medium)` | Header font weight. |
| `--sys-accordion-header-color` | `var(--sys-color-on-surface)` | Header text color. |
| `--sys-accordion-header-hover-bg` | `var(--sys-color-surface-hover)` | Header hover background. |
| `--sys-accordion-header-disabled-color` | `var(--sys-color-on-surface-disabled)` | Disabled header text color. |
| `--sys-accordion-panel-padding` | `var(--sys-spacing-md)` | Panel internal padding. |
| `--sys-accordion-indicator-color` | `var(--sys-color-on-surface-muted)` | Chevron icon color. |
| `--sys-accordion-indicator-size` | `1.25rem` | Chevron icon size. |
| `--sys-accordion-transition-duration` | `var(--sys-duration-normal)` | Panel expand/collapse animation duration. |

### Events

| Event | Detail | Description |
|-------|--------|-------------|
| `sys-change` | `{ value: string[] }` | Fired when the set of open items changes. `value` is the new array of open item values. |
| `sys-toggle` | `{ value: string, open: boolean }` | Fired on a specific item when it is toggled. |

### ARIA

| Element | Role/Attribute | Notes |
|---------|---------------|-------|
| Heading | (native heading, e.g., `<h3>`) | Contains the toggle button. Uses appropriate heading level. |
| Toggle button | `aria-expanded="true|false"` | Indicates whether the panel is expanded. |
| Toggle button | `aria-controls` | References the panel's ID. |
| Panel | `role="region"` | Identifies the expandable content area. |
| Panel | `aria-labelledby` | References the toggle button's ID. |
| Disabled item | `aria-disabled="true"` | On the toggle button. |

### Keyboard Interactions

| Key | Action |
|-----|--------|
| `Enter` / `Space` | Toggle the focused header's panel open/closed. |
| `Tab` | Move focus to the next focusable element (next header or out of accordion). |
| `Shift+Tab` | Move focus to the previous focusable element. |

Note: Unlike tabs and menus, accordion headers are individual tab stops (no roving tabindex). Each header button participates in the normal tab order. This follows the W3C APG accordion pattern.

### States

| State | Selector | Description |
|-------|----------|-------------|
| Expanded | `sys-accordion-item[open]` | Item's panel is visible. |
| Collapsed | `sys-accordion-item:not([open])` | Item's panel is hidden. |
| Disabled | `sys-accordion-item[disabled]` | Item cannot be toggled. |
| Multiple | `sys-accordion[multiple]` | Multiple items can be open. |

### Usage Examples

**Basic accordion (single mode):**

```html
<sys-accordion>
  <sys-accordion-item value="faq-1" open>
    <span slot="header">What is Systema?</span>
    <p>Systema is an open-source, company-agnostic design system built on web standards.</p>
  </sys-accordion-item>
  <sys-accordion-item value="faq-2">
    <span slot="header">How do I install it?</span>
    <p>Install via npm: <code>npm install systema</code></p>
  </sys-accordion-item>
  <sys-accordion-item value="faq-3">
    <span slot="header">Does it work with React?</span>
    <p>Yes, Systema components work in React 19+, Vue, Svelte, and any framework.</p>
  </sys-accordion-item>
</sys-accordion>
```

**Multiple open items:**

```html
<sys-accordion multiple value='["settings-1", "settings-3"]'>
  <sys-accordion-item value="settings-1">
    <span slot="header">General</span>
    <p>General settings...</p>
  </sys-accordion-item>
  <sys-accordion-item value="settings-2">
    <span slot="header">Appearance</span>
    <p>Appearance settings...</p>
  </sys-accordion-item>
  <sys-accordion-item value="settings-3">
    <span slot="header">Privacy</span>
    <p>Privacy settings...</p>
  </sys-accordion-item>
</sys-accordion>
```

**Accordion with icons:**

```html
<sys-accordion>
  <sys-accordion-item value="personal">
    <sys-icon slot="header-prefix" name="user"></sys-icon>
    <span slot="header">Personal Information</span>
    <!-- form fields -->
  </sys-accordion-item>
  <sys-accordion-item value="billing">
    <sys-icon slot="header-prefix" name="credit-card"></sys-icon>
    <span slot="header">Billing Details</span>
    <!-- form fields -->
  </sys-accordion-item>
</sys-accordion>
```

**Change event handling:**

```html
<sys-accordion id="my-accordion">
  <!-- items -->
</sys-accordion>

<script>
  document.getElementById('my-accordion').addEventListener('sys-change', (e) => {
    console.log('Open items:', e.detail.value);
  });
</script>
```

### Behavior Details

- **Single vs. multiple**: When `multiple` is `false` (default), opening an item automatically closes any other open item. When `multiple` is `true`, items toggle independently.
- **Panel height animation**: The panel expands/collapses using a CSS height transition. The component sets `height: 0` (collapsed) and transitions to the measured `scrollHeight` on expand. Uses `overflow: clip` during animation to prevent content from leaking. After the expand transition completes, `height` is set to `auto` to allow dynamic content resizing.
- **Chevron rotation**: The indicator chevron rotates from 0deg (collapsed) to 180deg (expanded) using a CSS `transform: rotate()` transition synchronized with the panel animation.
- **Value synchronization**: The `value` property on `sys-accordion` stays in sync with the `open` attributes on individual items. Setting `value` programmatically updates item states. Toggling an item updates `value`.
- **Disabled items**: Disabled items cannot be toggled via click or keyboard. Their toggle button has `aria-disabled="true"` and is removed from the tab order (`tabindex="-1"`). If a disabled item is already open, it stays open but cannot be closed.
- **Initial state**: Items with the `open` attribute start expanded. The `value` attribute on the accordion can also set initial state. If both are set, the `value` attribute takes precedence.

---

## sys-toast

### Description

A notification system for displaying brief, auto-dismissing messages. Consists of a provider element (`sys-toast-provider`) that manages a stack of toast notifications, and an imperative API for showing toasts. Supports variants (info, success, warning, error), action buttons, manual dismissal, and stacking with animation. Uses `aria-live` regions for screen reader announcements.

### HTML API

#### sys-toast-provider

Place once in the application, typically at the root:

```html
<sys-toast-provider
  position="bottom-right"           <!-- Stack position on the viewport -->
  duration="5000"                   <!-- Auto-dismiss duration in ms -->
  max="5"                           <!-- Maximum visible toasts -->
>
</sys-toast-provider>
```

| Attribute | Type | Default | Description |
|-----------|------|---------|-------------|
| `position` | `string` | `"bottom-right"` | Where toasts appear. Values: `top-right`, `top-left`, `bottom-right`, `bottom-left`, `top-center`, `bottom-center`. |
| `duration` | `number` | `5000` | Default auto-dismiss duration in milliseconds. Set to `0` for no auto-dismiss (persistent). |
| `max` | `number` | `5` | Maximum number of toasts visible simultaneously. Excess toasts are queued. |

#### Individual toast (rendered by the provider)

Each toast is rendered internally by the provider. The structure is:

```html
<!-- Rendered internally, not authored by hand -->
<div part="toast" role="status" class="variant-success">
  <div part="icon"><!-- variant icon --></div>
  <div part="message">File saved successfully.</div>
  <div part="action"><button>Undo</button></div>
  <button part="dismiss" aria-label="Dismiss notification">×</button>
  <div part="progress"></div>
</div>
```

### Imperative API

Toasts are shown programmatically via the provider's methods or a global helper:

```javascript
// Get the provider reference
const provider = document.querySelector('sys-toast-provider');

// Show a toast — returns a toast ID
const id = provider.show({
  message: 'File saved successfully.',       // Required: text content
  variant: 'success',                        // 'info' | 'success' | 'warning' | 'error'
  duration: 5000,                            // Override provider default (ms, 0 = persistent)
  action: {                                  // Optional action button
    label: 'Undo',
    onClick: () => undoSave(),
  },
});

// Dismiss a toast programmatically
provider.dismiss(id);

// Dismiss all toasts
provider.dismissAll();
```

**Global convenience function** (registered by the provider):

```javascript
// After <sys-toast-provider> is connected, a global is available:
sysToast.info('Connecting to server...');
sysToast.success('File saved.');
sysToast.warning('Storage almost full.');
sysToast.error('Failed to save file.');

// With options:
sysToast.success({
  message: 'Item deleted.',
  action: { label: 'Undo', onClick: () => restore() },
  duration: 8000,
});
```

| Method | Arguments | Description |
|--------|-----------|-------------|
| `show(options)` | `{ message, variant?, duration?, action? }` | Show a toast. Returns toast ID. |
| `dismiss(id)` | `string` | Dismiss a specific toast. |
| `dismissAll()` | — | Dismiss all visible toasts. |
| `info(message \| options)` | `string \| ToastOptions` | Shorthand for `show({ variant: 'info', ... })`. |
| `success(message \| options)` | `string \| ToastOptions` | Shorthand for `show({ variant: 'success', ... })`. |
| `warning(message \| options)` | `string \| ToastOptions` | Shorthand for `show({ variant: 'warning', ... })`. |
| `error(message \| options)` | `string \| ToastOptions` | Shorthand for `show({ variant: 'error', ... })`. |

### Slots

**sys-toast-provider:**

The provider does not use slots. Toasts are created imperatively.

### Parts

**sys-toast-provider:**

| Part | Element | Description |
|------|---------|-------------|
| `container` | `<div>` | The fixed-position container holding the toast stack. |

**Individual toast (inside provider's shadow DOM):**

| Part | Element | Description |
|------|---------|-------------|
| `toast` | `<div>` | The individual toast element. |
| `icon` | `<div>` | Variant icon container (checkmark, warning triangle, error circle, info circle). |
| `message` | `<div>` | Toast message text. |
| `action` | `<div>` | Action button container. |
| `dismiss` | `<button>` | Dismiss (X) button. |
| `progress` | `<div>` | Auto-dismiss countdown progress bar. |

### CSS Custom Properties

| Property | Default | Description |
|----------|---------|-------------|
| `--sys-toast-inline-size` | `22rem` | Toast width. |
| `--sys-toast-max-inline-size` | `min(90vw, 30rem)` | Maximum toast width. |
| `--sys-toast-padding` | `var(--sys-spacing-md)` | Internal padding. |
| `--sys-toast-radius` | `var(--sys-radius-md)` | Border radius. |
| `--sys-toast-shadow` | `var(--sys-shadow-lg)` | Box shadow. |
| `--sys-toast-gap` | `var(--sys-spacing-sm)` | Gap between stacked toasts. |
| `--sys-toast-bg` | `var(--sys-color-surface)` | Default background. |
| `--sys-toast-color` | `var(--sys-color-on-surface)` | Default text color. |
| `--sys-toast-border` | `1px solid var(--sys-color-border)` | Border. |
| `--sys-toast-info-accent` | `var(--sys-color-info)` | Info variant accent (icon, progress bar). |
| `--sys-toast-success-accent` | `var(--sys-color-success)` | Success variant accent. |
| `--sys-toast-warning-accent` | `var(--sys-color-warning)` | Warning variant accent. |
| `--sys-toast-error-accent` | `var(--sys-color-danger)` | Error variant accent. |
| `--sys-toast-progress-height` | `3px` | Progress bar height. |
| `--sys-toast-z-index` | `9999` | Z-index of the toast container (fallback for non-top-layer). |
| `--sys-toast-offset` | `var(--sys-spacing-lg)` | Distance from viewport edge. |

### Events

| Event | Detail | Description |
|-------|--------|-------------|
| `sys-toast-show` | `{ id: string, variant: string, message: string }` | Fired when a toast is shown. |
| `sys-toast-dismiss` | `{ id: string, reason: 'auto' \| 'manual' \| 'action' }` | Fired when a toast is dismissed. `reason` indicates how. |
| `sys-toast-action` | `{ id: string }` | Fired when a toast's action button is clicked (before the action callback runs). |

### ARIA

| Element | Role/Attribute | Notes |
|---------|---------------|-------|
| Toast container | — | Contains two live regions (see below). |
| Polite live region | `role="status"`, `aria-live="polite"` | Used for `info` and `success` variant toasts. |
| Assertive live region | `role="alert"`, `aria-live="assertive"` | Used for `error` variant toasts. |
| Warning toasts | `role="status"`, `aria-live="polite"` | Warnings use polite by default. |
| Dismiss button | `aria-label="Dismiss notification"` | Accessible label for the close button. |
| Action button | — | Uses the action's `label` as its text content. |

The live region containers are always present in the DOM (rendered when the provider connects). Toast messages are injected into the appropriate live region so screen readers announce them correctly.

### Keyboard Interactions

| Key | Action |
|-----|--------|
| `Tab` | Move focus to the next interactive element in the toast (action button, dismiss button). |
| `Escape` | Dismiss the focused toast. |
| `Enter` / `Space` | Activate the focused button (action or dismiss). |

Toasts are not in the normal tab order by default. When a toast with an action button appears, it does not steal focus. Users can navigate to toasts via the screen reader's landmark navigation or by tabbing if the toast stack is placed in tab order.

### States

| State | Selector | Description |
|-------|----------|-------------|
| Entering | `[part="toast"].entering` | Toast is animating in. |
| Visible | `[part="toast"].visible` | Toast is fully visible. |
| Exiting | `[part="toast"].exiting` | Toast is animating out. |
| Paused | `[part="toast"].paused` | Auto-dismiss timer is paused (hover or focus). |

### Usage Examples

**Basic setup:**

```html
<!-- Place once at the root of your app -->
<sys-toast-provider position="top-right" duration="5000" max="3">
</sys-toast-provider>
```

**Showing toasts:**

```javascript
const toast = document.querySelector('sys-toast-provider');

// Simple messages
toast.info('Your session will expire in 5 minutes.');
toast.success('Document saved.');
toast.warning('Disk space is running low.');
toast.error('Connection lost. Retrying...');

// Toast with action
toast.show({
  message: '3 items deleted.',
  variant: 'success',
  action: {
    label: 'Undo',
    onClick: () => restoreItems(),
  },
});

// Persistent toast (no auto-dismiss)
toast.show({
  message: 'Update available. Restart to apply.',
  variant: 'info',
  duration: 0,
  action: {
    label: 'Restart',
    onClick: () => restart(),
  },
});
```

**Listening for events:**

```javascript
document.querySelector('sys-toast-provider')
  .addEventListener('sys-toast-dismiss', (e) => {
    console.log(`Toast ${e.detail.id} dismissed: ${e.detail.reason}`);
  });
```

**Using the global helper:**

```javascript
// Available after <sys-toast-provider> connects
sysToast.success('Settings updated.');

sysToast.error({
  message: 'Failed to upload file.',
  duration: 0, // persist until manually dismissed
});
```

### Behavior Details

- **Live regions**: The provider renders two persistent, empty live region containers — one with `role="status"` (polite) and one with `role="alert"` (assertive). When a toast is shown, its message text is injected into the appropriate container. `info` and `success` use the polite region; `error` uses the assertive region; `warning` uses the polite region by default.
- **Auto-dismiss**: Each toast starts a countdown timer (duration from the toast options or provider default). A progress bar animates from full width to zero, indicating remaining time. When the timer expires, the toast exits with animation and is removed.
- **Pause on hover/focus**: When the user hovers over a toast or focuses an element within it, the auto-dismiss timer pauses and the progress bar freezes. The timer resumes when the mouse leaves and focus moves away.
- **Stacking**: Toasts stack vertically from the position edge. New toasts push existing ones. The stack animates smoothly — existing toasts slide to make room for new ones, and gaps close when toasts are dismissed. Uses CSS `translate` transitions on each toast.
- **Maximum visible**: When `max` is reached, new toasts are queued. As visible toasts are dismissed, queued toasts are shown in FIFO order.
- **Entry animation**: Toasts slide in from the edge (e.g., from the right for `*-right` positions) and fade in:
  ```css
  [part="toast"] {
    opacity: 0;
    transform: translateX(100%);
    transition:
      opacity var(--sys-duration-normal) var(--sys-ease-default),
      transform var(--sys-duration-normal) var(--sys-ease-default);
  }
  [part="toast"].visible {
    opacity: 1;
    transform: translateX(0);
  }
  ```
  The slide direction matches the position (e.g., `translateX(-100%)` for `*-left`, `translateY(-100%)` for `top-*`, `translateY(100%)` for `bottom-*`).
- **Exit animation**: Toasts fade out and slide away in the reverse direction. After the animation completes, the element is removed from the DOM.
- **Dismiss button**: Every toast has a dismiss button (X icon) that immediately starts the exit animation.
- **Action button**: When an action is provided, a button is rendered in the toast. Clicking it calls the `onClick` callback, fires `sys-toast-action`, and then dismisses the toast.
- **Global registration**: When `sys-toast-provider` connects to the DOM, it registers `window.sysToast` (or a configurable name) as a convenience API. If multiple providers exist, the last one connected wins. The global provides `info()`, `success()`, `warning()`, `error()`, and `show()` methods that delegate to the provider.
- **Forced colors**: In forced colors mode, toasts get a `2px solid CanvasText` border. Variant accent colors are replaced with system colors. The progress bar uses `Highlight`.
- **Reduced motion**: All spatial movement (translate) is removed. Toasts appear/disappear instantly with only opacity fade (which is preserved as it does not trigger vestibular issues).
