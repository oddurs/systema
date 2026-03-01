# Additional Components Specification

This document specifies eight additional components for Systema: `sys-progress`, `sys-skeleton`, `sys-alert`, `sys-breadcrumb`, `sys-pagination`, `sys-tag`, `sys-toggle-group`, and `sys-combobox`. Each component is built with Lit 3, implements the W3C ARIA Authoring Practices Guide patterns, and consumes design tokens via CSS custom properties.

---

## sys-progress

### Description

A progress indicator that communicates the completion status of a task or process. Supports both linear (horizontal bar) and circular (ring) shapes. Operates in determinate mode (with a known completion percentage) or indeterminate mode (when completion is unknown). An optional buffer variant visualizes the amount of content preloaded (e.g., video buffering).

**When to use:**
- Showing file upload or download progress.
- Indicating form submission or data processing.
- Displaying loading state for content that will appear.
- Showing buffer/preload status for streaming media.

**When NOT to use:**
- For loading states where content shape is known -- use `sys-skeleton` instead.
- For brief, indeterminate waits under 1 second -- consider a spinner inside `sys-button` with its `loading` state.

### HTML API

| Attribute | Property | Type | Default | Description |
|-----------|----------|------|---------|-------------|
| `value` | `value` | `number \| undefined` | `undefined` | Current progress value. When set, the component operates in determinate mode. When absent or `undefined`, it operates in indeterminate mode. |
| `max` | `max` | `number` | `100` | The maximum value representing completion. The progress percentage is calculated as `value / max`. |
| `buffer` | `buffer` | `number \| undefined` | `undefined` | Buffer value for streaming/preload visualization. Shown as a secondary fill between the primary fill and the track. Only applies in determinate mode. |
| `shape` | `shape` | `'linear' \| 'circular'` | `'linear'` | The visual shape of the progress indicator. |
| `size` | `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | Size preset controlling thickness (linear) or diameter (circular). |
| `label` | `label` | `string \| undefined` | `undefined` | Accessible label describing what is progressing. Maps to `aria-label`. Required when there is no visible label associated with the progress indicator. |
| `show-value` | `showValue` | `boolean` | `false` | When `true`, displays the current percentage as text. For linear, the text appears to the inline-end of the bar. For circular, the text appears centered inside the ring. |
| `value-format` | `valueFormat` | `'percent' \| 'fraction' \| 'value'` | `'percent'` | How the value is displayed when `show-value` is `true`. `'percent'` shows `"75%"`, `'fraction'` shows `"75/100"`, `'value'` shows `"75"`. |

### Slots

| Slot | Description | Default content |
|------|-------------|-----------------|
| (default) | Optional label content displayed above or beside the progress bar (linear only). | None |

### Parts

| Part | Element | Description |
|------|---------|-------------|
| `track` | `<div>` | The background track element (linear: full-width bar, circular: background ring). |
| `fill` | `<div>` | The filled portion indicating progress (linear: colored bar, circular: arc stroke). |
| `buffer` | `<div>` | The buffer fill shown between the primary fill and the track end (linear only). |
| `value-text` | `<span>` | The text displaying the current value when `show-value` is `true`. |
| `label` | `<span>` | Container for the default slot (label content). |

### CSS Custom Properties

#### Layout & Sizing

| Property | `@property` syntax | Default | Description |
|----------|-------------------|---------|-------------|
| `--sys-progress-height` | `<length>` | `4px` | Thickness of the linear progress bar. |
| `--sys-progress-radius` | `<length>` | `var(--sys-radius-full)` | Border radius of the linear bar. |
| `--sys-progress-circular-size` | `<length>` | `2.5rem` | Diameter of the circular progress ring. |
| `--sys-progress-circular-stroke` | `<length>` | `4px` | Stroke width of the circular ring. |
| `--sys-progress-gap` | `<length>` | `var(--sys-spacing-xs)` | Gap between the label and the bar (linear). |

#### Colors

| Property | `@property` syntax | Default | Description |
|----------|-------------------|---------|-------------|
| `--sys-progress-track-color` | `<color>` | `var(--sys-color-surface-strong)` | Track background color. |
| `--sys-progress-fill-color` | `<color>` | `var(--sys-color-primary)` | Fill color for the progress indicator. |
| `--sys-progress-buffer-color` | `<color>` | `color-mix(in oklch, var(--sys-color-primary) 30%, transparent)` | Buffer fill color. |
| `--sys-progress-value-color` | `<color>` | `var(--sys-color-on-surface)` | Text color for the value display. |

#### Animation

| Property | `@property` syntax | Default | Description |
|----------|-------------------|---------|-------------|
| `--sys-progress-indeterminate-duration` | `<time>` | `var(--sys-duration-slow, 1.5s)` | Duration of one cycle of the indeterminate animation. |

#### Size Presets

| Size | `--sys-progress-height` | `--sys-progress-circular-size` | `--sys-progress-circular-stroke` |
|------|------------------------|-------------------------------|----------------------------------|
| `sm` | `2px` | `1.5rem` | `2px` |
| `md` | `4px` | `2.5rem` | `4px` |
| `lg` | `8px` | `4rem` | `6px` |

### Events

| Event | Detail Type | Bubbles | Composed | When Fired |
|-------|-------------|---------|----------|------------|
| `sys-progress-complete` | `{ value: number, max: number }` | Yes | Yes | Fired when `value` reaches `max` in determinate mode. Fired once per completion (not on subsequent renders at max). |

### ARIA

| Attribute | Value | Condition |
|-----------|-------|-----------|
| `role` | `progressbar` | Always. Set via `ElementInternals`. |
| `aria-valuenow` | Current `value` | Determinate mode only. Removed in indeterminate mode. |
| `aria-valuemin` | `0` | Always. |
| `aria-valuemax` | Value of `max` | Always. |
| `aria-label` | Value of `label` attribute | When `label` is set. |
| `aria-valuetext` | Formatted value string | When `show-value` is `true`, provides the formatted text (e.g., `"75%"`) so screen readers announce a human-readable value. |
| `aria-busy` | `'true'` | Indeterminate mode, indicating the process is ongoing. |

**Determinate vs. Indeterminate:**
- **Determinate:** `aria-valuenow`, `aria-valuemin`, and `aria-valuemax` are all set. Screen readers announce progress as a percentage.
- **Indeterminate:** `aria-valuenow` is removed. Screen readers announce the progress bar as "busy" or "in progress." The component sets `aria-busy="true"` on itself.

### Keyboard Interactions

`sys-progress` is not interactive and does not receive focus. It has no keyboard interactions.

### States

| State | Description |
|-------|-------------|
| **Determinate** | `value` is set. Fill width/arc represents `value / max`. |
| **Indeterminate** | `value` is not set. An animated fill moves continuously. |
| **Buffer** | `buffer` is set (determinate only). A secondary fill extends beyond the primary fill. |
| **Complete** | `value >= max`. Fill covers the full track. Fires `sys-progress-complete`. |

### Forced Colors

```css
@media (forced-colors: active) {
  [part="track"] {
    border: 1px solid CanvasText;
    background: Canvas;
    forced-color-adjust: none;
  }
  [part="fill"] {
    background: Highlight;
  }
  [part="buffer"] {
    background: GrayText;
  }
}
```

### Reduced Motion

```css
@media (prefers-reduced-motion: reduce) {
  [part="fill"] {
    animation: none;
    /* Indeterminate: fill sits at 33% width, static */
  }
}
```

In reduced motion mode, the indeterminate animation is disabled. The fill displays at a static position to indicate that progress is occurring without movement.

### RTL Considerations

- The linear progress fill grows from `inline-start` to `inline-end`, reversing direction automatically in RTL contexts.
- Uses `transform: scaleX()` for fill width, anchored with `transform-origin: inline-start`.
- The circular variant is direction-agnostic.

### Usage Examples

**Determinate linear progress:**

```html
<sys-progress value="75" max="100" label="Upload progress"></sys-progress>
```

**Indeterminate linear progress:**

```html
<sys-progress label="Loading data"></sys-progress>
```

**With visible value:**

```html
<sys-progress value="3" max="5" show-value value-format="fraction" label="Steps completed">
  Step 3 of 5
</sys-progress>
```

**Circular progress:**

```html
<sys-progress shape="circular" value="60" label="Profile completeness" show-value></sys-progress>
```

**Indeterminate circular:**

```html
<sys-progress shape="circular" label="Processing"></sys-progress>
```

**Buffer variant (video streaming):**

```html
<sys-progress value="30" buffer="65" max="100" label="Video playback"></sys-progress>
```

**Different sizes:**

```html
<sys-progress size="sm" value="50" label="Small"></sys-progress>
<sys-progress size="md" value="50" label="Medium"></sys-progress>
<sys-progress size="lg" value="50" label="Large"></sys-progress>
```

**Custom colors:**

```html
<sys-progress
  value="90"
  label="Disk usage"
  style="--sys-progress-fill-color: var(--sys-color-danger);"
></sys-progress>
```

**Inside a card:**

```html
<sys-card>
  <h3 slot="header">Upload Status</h3>
  <sys-progress value="42" show-value label="Uploading files">
    Uploading files...
  </sys-progress>
</sys-card>
```

### Behavior Details

- **Linear determinate:** The fill element uses `transform: scaleX(value / max)` with `transform-origin: left` (LTR) for a smooth, GPU-accelerated fill animation. Transitions between values use `var(--sys-duration-fast)`.
- **Linear indeterminate:** A CSS `@keyframes` animation slides a shortened fill bar back and forth across the track. The animation uses a variable-speed easing (fast in the middle, slow at the edges) to create a natural pulsing motion.
- **Circular determinate:** Uses an SVG `<circle>` element with `stroke-dasharray` and `stroke-dashoffset` to draw an arc proportional to `value / max`. The arc starts at the 12 o'clock position and grows clockwise.
- **Circular indeterminate:** The SVG circle has a partial arc that rotates continuously using a CSS `@keyframes` animation with `transform: rotate()`.
- **Buffer visualization:** The buffer fill is rendered as a second fill element behind the primary fill, extending from the primary fill's end to the buffer position. The remaining unfilled portion (between buffer and max) retains the track color. Only visible in determinate mode.
- **Completion detection:** The component tracks whether it has fired `sys-progress-complete`. When `value >= max` and the event has not been fired for this completion cycle, it dispatches the event. If `value` drops below `max` and then reaches `max` again, the event fires again.

---

## sys-skeleton

### Description

A placeholder component that mimics the shape of content while it loads. Skeletons reduce perceived loading time by showing users the structure of the page before data arrives. Supports text lines, circular, and rectangular variants with configurable animation modes.

**When to use:**
- Displaying the shape of content during initial page load or data fetching.
- Building skeleton screens that match the layout of the actual content.
- When loading times are predictable and content structure is known.

**When NOT to use:**
- For progress of a known task -- use `sys-progress` instead.
- For very short loads (under 300ms) -- the skeleton itself becomes visual noise.
- For error states -- use `sys-alert` instead.

### HTML API

| Attribute | Property | Type | Default | Description |
|-----------|----------|------|---------|-------------|
| `variant` | `variant` | `'text' \| 'circular' \| 'rectangular'` | `'text'` | The shape variant. `text` renders one or more lines of varying widths. `circular` renders a circle. `rectangular` renders a rounded rectangle. |
| `lines` | `lines` | `number` | `3` | Number of text lines to render. Only applies when `variant="text"`. |
| `width` | `width` | `string` | `'100%'` | Width of the skeleton. Accepts any CSS length value. For `circular` variant, this sets the diameter. |
| `height` | `height` | `string` | `'auto'` | Height of the skeleton. When `auto`, determined by variant: text lines use line-height, circular uses `width`, rectangular uses a sensible default. |
| `animation` | `animation` | `'pulse' \| 'wave' \| 'none'` | `'pulse'` | Animation mode. `pulse` fades opacity in and out. `wave` sweeps a gradient highlight across the surface. `none` disables animation. |
| `loading` | `loading` | `boolean` | `true` | When `true`, the skeleton is visible. When `false`, the skeleton is hidden and its slot content (if any) is shown instead. Enables a loading-to-content transition pattern. |

### Slots

| Slot | Description | Default content |
|------|-------------|-----------------|
| (default) | The actual content to display when `loading` is `false`. When slotted content is present and `loading` transitions to `false`, the skeleton fades out and the content fades in. | None |

### Parts

| Part | Element | Description |
|------|---------|-------------|
| `skeleton` | `<div>` | The outer container wrapping all skeleton shapes. |
| `line` | `<div>` | A single text line element (rendered multiple times for `variant="text"`). |
| `shape` | `<div>` | The shape element for `circular` and `rectangular` variants. |

### CSS Custom Properties

| Property | `@property` syntax | Default | Description |
|----------|-------------------|---------|-------------|
| `--sys-skeleton-bg` | `<color>` | `var(--sys-color-surface-strong)` | Base background color of the skeleton. |
| `--sys-skeleton-highlight` | `<color>` | `color-mix(in oklch, var(--sys-color-surface-strong) 60%, var(--sys-color-surface))` | Highlight color for wave animation gradient. |
| `--sys-skeleton-radius` | `<length>` | `var(--sys-radius-sm)` | Border radius for text lines and rectangular variant. |
| `--sys-skeleton-line-height` | `<length>` | `1rem` | Height of each text line. |
| `--sys-skeleton-line-gap` | `<length>` | `var(--sys-spacing-sm)` | Gap between text lines. |
| `--sys-skeleton-animation-duration` | `<time>` | `1.5s` | Duration of one animation cycle. |
| `--sys-skeleton-last-line-width` | `<length-percentage>` | `60%` | Width of the last text line (creates a natural ragged-right look). |

### Events

`sys-skeleton` does not emit custom events. It is a purely presentational component.

### ARIA

- `sys-skeleton` does not add ARIA roles or attributes to itself. It is a purely visual placeholder.
- **Parent container responsibility:** The parent element containing skeleton content should set `aria-busy="true"` while loading and remove it when content is ready. This informs assistive technology that the region is being updated.
- The component itself is decorative -- screen readers should skip it. The host element receives `aria-hidden="true"` when `loading` is `true`.

```html
<!-- Correct usage pattern -->
<div aria-busy="true" aria-label="Loading user profile">
  <sys-skeleton variant="circular" width="3rem"></sys-skeleton>
  <sys-skeleton variant="text" lines="3"></sys-skeleton>
</div>
```

When content loads, set `aria-busy="false"` and replace skeletons with real content.

### Keyboard Interactions

None. `sys-skeleton` is not interactive and does not receive focus.

### States

| State | Description |
|-------|-------------|
| **Loading** | `loading` is `true`. Skeleton shapes are visible with animation. Slotted content is hidden. |
| **Loaded** | `loading` is `false`. Skeleton fades out, slotted content fades in. |
| **Pulse animation** | Opacity oscillates between 1.0 and 0.4 using a CSS `@keyframes` animation. |
| **Wave animation** | A linear gradient highlight sweeps from inline-start to inline-end across the skeleton surface. |
| **No animation** | Static skeleton with no motion (useful when `prefers-reduced-motion` is active or animation is disabled). |

### Forced Colors

```css
@media (forced-colors: active) {
  [part="line"],
  [part="shape"] {
    border: 1px solid GrayText;
    background: Canvas;
    forced-color-adjust: none;
  }
}
```

Skeletons render as bordered outlines in forced colors mode since background color differences are not available.

### Reduced Motion

```css
@media (prefers-reduced-motion: reduce) {
  [part="line"],
  [part="shape"] {
    animation: none;
    /* Static skeleton at base color, no pulse or wave */
  }
}
```

### RTL Considerations

- Wave animation sweeps from `inline-start` to `inline-end`, automatically reversing in RTL.
- Text line widths (including the shorter last line) align to `inline-start`.

### Usage Examples

**Text skeleton:**

```html
<sys-skeleton variant="text" lines="4"></sys-skeleton>
```

**Circular skeleton (avatar placeholder):**

```html
<sys-skeleton variant="circular" width="3rem"></sys-skeleton>
```

**Rectangular skeleton (image placeholder):**

```html
<sys-skeleton variant="rectangular" width="100%" height="200px"></sys-skeleton>
```

**Wave animation:**

```html
<sys-skeleton variant="text" lines="3" animation="wave"></sys-skeleton>
```

**Composing a skeleton screen:**

```html
<div aria-busy="true" aria-label="Loading article" style="display: flex; flex-direction: column; gap: var(--sys-spacing-md);">
  <!-- Header area -->
  <div style="display: flex; align-items: center; gap: var(--sys-spacing-md);">
    <sys-skeleton variant="circular" width="2.5rem"></sys-skeleton>
    <div style="flex: 1;">
      <sys-skeleton variant="text" lines="1" width="40%"></sys-skeleton>
    </div>
  </div>

  <!-- Image placeholder -->
  <sys-skeleton variant="rectangular" width="100%" height="200px"></sys-skeleton>

  <!-- Body text -->
  <sys-skeleton variant="text" lines="5"></sys-skeleton>
</div>
```

**Loading-to-content transition:**

```html
<sys-skeleton variant="text" lines="3" .loading=${this.isLoading}>
  <p>${this.articleText}</p>
</sys-skeleton>
```

**Custom styling:**

```html
<sys-skeleton
  variant="rectangular"
  width="100%"
  height="120px"
  style="--sys-skeleton-bg: var(--sys-color-primary-subtle); --sys-skeleton-radius: var(--sys-radius-lg);"
></sys-skeleton>
```

### Behavior Details

- **Text line widths:** For `variant="text"`, each line renders at full width except the last line, which uses `--sys-skeleton-last-line-width` (default 60%) to simulate a natural paragraph ending. When only one line is rendered, it uses the full `width`.
- **Pulse animation:** Uses `@keyframes` to oscillate `opacity` between `1` and `0.4` with `ease-in-out` timing. Each cycle takes `--sys-skeleton-animation-duration`.
- **Wave animation:** Applies a `linear-gradient` background with a highlight band that moves from `-100%` to `100%` using `@keyframes` and `background-position` animation. The gradient uses `--sys-skeleton-bg` and `--sys-skeleton-highlight`.
- **Loading transition:** When `loading` changes from `true` to `false` and slotted content is present, the skeleton fades out (`opacity: 1 -> 0`) and the slot content fades in (`opacity: 0 -> 1`) over `var(--sys-duration-normal)`. This prevents a jarring content swap.
- **Circular variant:** Sets `border-radius: var(--sys-radius-full)` and equalizes width and height to form a circle.
- **Rectangular variant:** Uses `--sys-skeleton-radius` for rounded corners and accepts explicit `width` and `height`.

---

## sys-alert

### Description

An inline alert component for displaying contextual messages, callouts, or banners. Alerts communicate important information that is relevant to the current context -- such as success confirmations, warnings, errors, or informational notices. They can be static (always visible) or dynamically inserted (announced to screen readers).

**When to use:**
- Confirming a successful action (e.g., "Settings saved").
- Warning about a potential issue (e.g., "Your session expires in 5 minutes").
- Displaying an error that needs attention (e.g., "Failed to load data").
- Providing contextual information (e.g., "This feature is in beta").

**When NOT to use:**
- For transient notifications that auto-dismiss -- use `sys-toast` instead.
- For inline form validation errors -- use `sys-field` with `error-message` instead.
- For blocking, modal alerts -- use `sys-dialog` instead.

### HTML API

| Attribute | Property | Type | Default | Description |
|-----------|----------|------|---------|-------------|
| `variant` | `variant` | `'info' \| 'success' \| 'warning' \| 'error'` | `'info'` | The semantic variant controlling color and default icon. |
| `appearance` | `appearance` | `'light' \| 'filled'` | `'light'` | Visual mode. `light` uses a subtle tinted background. `filled` uses a solid variant-colored background with high-contrast text. |
| `dismissible` | `dismissible` | `boolean` | `false` | When `true`, renders a close button that removes the alert. |
| `open` | `open` | `boolean` | `true` | Controls visibility. When set to `false`, the alert is hidden with an exit animation. Can be used to programmatically show/hide. |
| `icon` | `icon` | `string \| undefined` | `undefined` | Custom icon name (references an SVG sprite). When not set, a default icon is shown based on the variant: info circle, checkmark circle, warning triangle, error circle. Set to `""` (empty string) to suppress the icon entirely. |
| `live` | `live` | `'polite' \| 'assertive' \| 'off'` | `'off'` | Controls the `aria-live` behavior. Set to `'assertive'` for dynamically inserted error alerts, `'polite'` for dynamically inserted info/success alerts. Leave as `'off'` for alerts present in the initial page load. |

### Slots

| Slot | Description | Default content |
|------|-------------|-----------------|
| (default) | The alert description/body text. | None |
| `title` | An optional title displayed prominently above the description. | None |
| `icon` | Custom icon content. Overrides the default variant icon and the `icon` attribute. | Variant-specific icon SVG |
| `action` | Optional action element (e.g., a button or link) displayed at the inline-end of the alert. | None |

### Parts

| Part | Element | Description |
|------|---------|-------------|
| `alert` | `<div>` | The root alert container. |
| `icon` | `<span>` | Container for the variant icon or custom icon slot. |
| `content` | `<div>` | Wrapper around the title and description. |
| `title` | `<span>` | Container for the title slot. |
| `description` | `<span>` | Container for the default slot (description text). |
| `action` | `<div>` | Container for the action slot. |
| `dismiss` | `<button>` | The dismiss/close button (rendered when `dismissible` is `true`). |

### CSS Custom Properties

#### Layout

| Property | `@property` syntax | Default | Description |
|----------|-------------------|---------|-------------|
| `--sys-alert-padding` | `<length>` | `var(--sys-spacing-md)` | Internal padding. |
| `--sys-alert-gap` | `<length>` | `var(--sys-spacing-md)` | Gap between icon, content, action, and dismiss button. |
| `--sys-alert-radius` | `<length>` | `var(--sys-radius-md)` | Border radius. |
| `--sys-alert-border-width` | `<length>` | `1px` | Border width. |
| `--sys-alert-icon-size` | `<length>` | `1.25rem` | Icon size. |

#### Info Variant (Light)

| Property | `@property` syntax | Default | Description |
|----------|-------------------|---------|-------------|
| `--sys-alert-info-bg` | `<color>` | `var(--sys-color-info-subtle)` | Background color. |
| `--sys-alert-info-text` | `<color>` | `var(--sys-color-on-info-subtle)` | Text color. |
| `--sys-alert-info-border` | `<color>` | `var(--sys-color-info)` | Border color. |
| `--sys-alert-info-icon` | `<color>` | `var(--sys-color-info)` | Icon color. |

#### Success Variant (Light)

| Property | `@property` syntax | Default | Description |
|----------|-------------------|---------|-------------|
| `--sys-alert-success-bg` | `<color>` | `var(--sys-color-success-subtle)` | Background color. |
| `--sys-alert-success-text` | `<color>` | `var(--sys-color-on-success-subtle)` | Text color. |
| `--sys-alert-success-border` | `<color>` | `var(--sys-color-success)` | Border color. |
| `--sys-alert-success-icon` | `<color>` | `var(--sys-color-success)` | Icon color. |

#### Warning Variant (Light)

| Property | `@property` syntax | Default | Description |
|----------|-------------------|---------|-------------|
| `--sys-alert-warning-bg` | `<color>` | `var(--sys-color-warning-subtle)` | Background color. |
| `--sys-alert-warning-text` | `<color>` | `var(--sys-color-on-warning-subtle)` | Text color. |
| `--sys-alert-warning-border` | `<color>` | `var(--sys-color-warning)` | Border color. |
| `--sys-alert-warning-icon` | `<color>` | `var(--sys-color-warning)` | Icon color. |

#### Error Variant (Light)

| Property | `@property` syntax | Default | Description |
|----------|-------------------|---------|-------------|
| `--sys-alert-error-bg` | `<color>` | `var(--sys-color-danger-subtle)` | Background color. |
| `--sys-alert-error-text` | `<color>` | `var(--sys-color-on-danger-subtle)` | Text color. |
| `--sys-alert-error-border` | `<color>` | `var(--sys-color-danger)` | Border color. |
| `--sys-alert-error-icon` | `<color>` | `var(--sys-color-danger)` | Icon color. |

#### Filled Appearance Overrides

When `appearance="filled"`, the background uses the solid variant color and text switches to the on-variant color:

| Variant | Background | Text | Border |
|---------|-----------|------|--------|
| `info` | `var(--sys-color-info)` | `var(--sys-color-on-info)` | `transparent` |
| `success` | `var(--sys-color-success)` | `var(--sys-color-on-success)` | `transparent` |
| `warning` | `var(--sys-color-warning)` | `var(--sys-color-on-warning)` | `transparent` |
| `error` | `var(--sys-color-danger)` | `var(--sys-color-on-danger)` | `transparent` |

### Events

| Event | Detail Type | Bubbles | Composed | When Fired |
|-------|-------------|---------|----------|------------|
| `sys-dismiss` | `{ variant: string }` | Yes | Yes | Fired when the dismiss button is clicked. The consumer can call `event.preventDefault()` to cancel the dismissal. |

### ARIA

| Attribute | Value | Condition |
|-----------|-------|-----------|
| `role` | `alert` | When `live` is `'assertive'`. Used for dynamically inserted error messages that require immediate attention. Implies `aria-live="assertive"` and `aria-atomic="true"`. |
| `role` | `status` | When `live` is `'polite'`. Used for dynamically inserted informational messages. Implies `aria-live="polite"`. |
| (no role) | -- | When `live` is `'off'` (default). For static alerts present in the initial page load, no live region role is needed. |
| `aria-label` | `"Dismiss alert"` | On the dismiss button. |

**Best practices:**
- For alerts present on page load (static), use `live="off"` (default). Screen readers discover them naturally during page reading.
- For alerts inserted dynamically (e.g., after an API call), use `live="polite"` for info/success/warning or `live="assertive"` for errors.
- The `role="alert"` attribute already implies `aria-live="assertive"` -- do not add both.

### Keyboard Interactions

| Key | Action |
|-----|--------|
| `Tab` | Moves focus to interactive elements within the alert (action button, dismiss button, links in content). |
| `Escape` | When the dismiss button is focused, dismisses the alert. |
| `Enter` / `Space` | Activates the focused button (action or dismiss). |

### States

| State | Description |
|-------|-------------|
| **Visible** | `open` is `true`. Alert is displayed. |
| **Hidden** | `open` is `false`. Alert is hidden (after exit animation). |
| **Dismissing** | Transitioning from visible to hidden after dismiss button is clicked. |

### Forced Colors

```css
@media (forced-colors: active) {
  [part="alert"] {
    border: 2px solid CanvasText;
    background: Canvas;
    color: CanvasText;
    forced-color-adjust: none;
  }
  [part="icon"] svg {
    fill: CanvasText;
  }
  [part="dismiss"] {
    border: 1px solid ButtonText;
    color: ButtonText;
  }
}
```

All variant colors collapse to system colors. The border ensures the alert remains visually distinct.

### RTL Considerations

- Uses `padding-inline` and `gap` for spacing.
- Icon is positioned at `inline-start`, dismiss button at `inline-end`.
- Action slot aligns to `inline-end`.
- Flexbox row direction auto-reverses in RTL.

### Usage Examples

**Basic info alert:**

```html
<sys-alert variant="info">
  <span slot="title">New feature available</span>
  Dark mode is now available in settings.
</sys-alert>
```

**Success alert with action:**

```html
<sys-alert variant="success" dismissible>
  <span slot="title">Changes saved</span>
  Your profile has been updated successfully.
  <sys-button slot="action" variant="ghost" size="sm">View profile</sys-button>
</sys-alert>
```

**Error alert (dynamic insertion):**

```html
<sys-alert variant="error" live="assertive">
  <span slot="title">Connection failed</span>
  Unable to reach the server. Please check your internet connection and try again.
  <sys-button slot="action" variant="ghost" size="sm">Retry</sys-button>
</sys-alert>
```

**Warning alert:**

```html
<sys-alert variant="warning">
  Your session will expire in 5 minutes. Save your work.
</sys-alert>
```

**Filled appearance:**

```html
<sys-alert variant="error" appearance="filled">
  <span slot="title">Payment failed</span>
  Your card was declined. Please update your payment method.
</sys-alert>
```

**Dismissible alert with event handling:**

```html
<sys-alert variant="info" dismissible id="beta-notice">
  <span slot="title">Beta Feature</span>
  This feature is experimental and may change.
</sys-alert>

<script>
  document.getElementById('beta-notice').addEventListener('sys-dismiss', (e) => {
    localStorage.setItem('beta-notice-dismissed', 'true');
  });
</script>
```

**Without icon:**

```html
<sys-alert variant="info" icon="">
  This is a plain text notice without an icon.
</sys-alert>
```

**Custom icon:**

```html
<sys-alert variant="info">
  <sys-icon slot="icon" name="lightbulb"></sys-icon>
  <span slot="title">Pro Tip</span>
  You can use keyboard shortcuts to navigate faster.
</sys-alert>
```

### Behavior Details

- **Default icons:** Each variant renders a default icon from the SVG sprite system: `info` = info circle, `success` = checkmark circle, `warning` = warning triangle, `error` = error/x circle. The `icon` attribute overrides the default; setting it to `""` suppresses the icon. The `icon` slot takes highest priority.
- **Dismissal:** When `dismissible` is `true`, clicking the dismiss button fires `sys-dismiss`. If the event is not prevented, the component sets `open` to `false`, triggering the exit animation. After the animation completes, the component sets `display: none`.
- **Animation:** Entry uses opacity fade-in. Exit uses opacity fade-out. Both use `var(--sys-duration-normal)`. The alert does not use spatial movement, so no reduced motion adjustment is needed beyond what the duration tokens provide.
- **Live region timing:** For dynamically inserted alerts, the component should be added to the DOM with content already populated. Do not add an empty alert and then inject content -- the live region must contain the message at insertion time for screen readers to announce it correctly.
- **Filled appearance:** Swaps the subtle background/text combination for a solid background with maximum contrast text. Useful for high-emphasis alerts that need to stand out.

---

## sys-breadcrumb

### Description

A navigation component that shows the user's current location within a hierarchical site structure. Consists of a series of links representing the path from the root to the current page. Supports custom separators, responsive collapse behavior for long breadcrumb trails, and proper ARIA semantics for navigation.

**When to use:**
- Showing hierarchical navigation in multi-level page structures.
- Helping users understand where they are within a site.
- Providing quick navigation back to parent pages.

**When NOT to use:**
- For flat navigation -- use `sys-tabs` instead.
- For step-by-step wizards -- use a dedicated stepper component.
- For sites with only one level of navigation depth.

### HTML API

#### sys-breadcrumb

| Attribute | Property | Type | Default | Description |
|-----------|----------|------|---------|-------------|
| `label` | `label` | `string` | `'Breadcrumb'` | Accessible label for the `<nav>` element. |
| `max-items` | `maxItems` | `number` | `0` | Maximum number of visible items. When set and exceeded, items between the first and last N are collapsed into an ellipsis menu. `0` means no collapse. |
| `visible-items` | `visibleItems` | `number` | `1` | Number of trailing items always visible (before the current page) when `max-items` collapse is active. The first item (root) is always visible. |

#### sys-breadcrumb-item

| Attribute | Property | Type | Default | Description |
|-----------|----------|------|---------|-------------|
| `href` | `href` | `string \| undefined` | `undefined` | URL for the breadcrumb link. When not set, the item renders as plain text (typically the current page). |
| `current` | `current` | `boolean` | `false` | Marks this item as the current page. Adds `aria-current="page"`. When `true`, `href` is ignored (the current page is not a link). |
| `target` | `target` | `string \| undefined` | `undefined` | Link target. Only applicable when `href` is set. |

### Slots

#### sys-breadcrumb

| Slot | Description | Default content |
|------|-------------|-----------------|
| (default) | `sys-breadcrumb-item` elements. | None |
| `separator` | Custom separator element placed between items. | A `/` (forward slash) text character. |

#### sys-breadcrumb-item

| Slot | Description | Default content |
|------|-------------|-----------------|
| (default) | Item label content. Can include text and/or icons. | None |
| `prefix` | Content before the label (e.g., an icon). | None |

### Parts

#### sys-breadcrumb

| Part | Element | Description |
|------|---------|-------------|
| `nav` | `<nav>` | The navigation landmark element. |
| `list` | `<ol>` | The ordered list containing breadcrumb items. |
| `separator` | `<span>` | Separator element rendered between each item. |
| `ellipsis` | `<button>` | The ellipsis button shown when items are collapsed. Triggers a popover menu with hidden items. |
| `collapsed-menu` | `<div>` | Popover menu containing the collapsed breadcrumb items. |

#### sys-breadcrumb-item

| Part | Element | Description |
|------|---------|-------------|
| `item` | `<li>` | The list item container. |
| `link` | `<a>` or `<span>` | The link element (when `href` is set) or text element (when current). |
| `prefix` | `<span>` | Container for the prefix slot. |

### CSS Custom Properties

| Property | `@property` syntax | Default | Description |
|----------|-------------------|---------|-------------|
| `--sys-breadcrumb-gap` | `<length>` | `var(--sys-spacing-xs)` | Gap between items and separators. |
| `--sys-breadcrumb-font-size` | `<length>` | `var(--sys-font-size-sm)` | Font size of breadcrumb items. |
| `--sys-breadcrumb-link-color` | `<color>` | `var(--sys-color-primary)` | Color of breadcrumb links. |
| `--sys-breadcrumb-link-color-hover` | `<color>` | `color-mix(in oklch, var(--sys-color-primary) 80%, black)` | Link color on hover. |
| `--sys-breadcrumb-current-color` | `<color>` | `var(--sys-color-on-surface)` | Color of the current page text. |
| `--sys-breadcrumb-current-font-weight` | `<number>` | `var(--sys-font-weight-medium)` | Font weight of the current page text. |
| `--sys-breadcrumb-separator-color` | `<color>` | `var(--sys-color-on-surface-muted)` | Color of separator characters. |
| `--sys-breadcrumb-ellipsis-color` | `<color>` | `var(--sys-color-on-surface-muted)` | Color of the ellipsis button. |
| `--sys-breadcrumb-ellipsis-hover-bg` | `<color>` | `var(--sys-color-surface-hover)` | Background of the ellipsis button on hover. |
| `--sys-breadcrumb-ellipsis-radius` | `<length>` | `var(--sys-radius-sm)` | Border radius of the ellipsis button. |
| `--sys-breadcrumb-menu-bg` | `<color>` | `var(--sys-color-surface)` | Background of the collapsed items menu. |
| `--sys-breadcrumb-menu-shadow` | `*` | `var(--sys-shadow-lg)` | Shadow of the collapsed items menu. |
| `--sys-breadcrumb-menu-radius` | `<length>` | `var(--sys-radius-md)` | Border radius of the collapsed items menu. |

### Events

| Event | Detail Type | Bubbles | Composed | When Fired |
|-------|-------------|---------|----------|------------|
| `sys-breadcrumb-click` | `{ href: string, index: number }` | Yes | Yes | Fired when a breadcrumb link is clicked. Consumers can call `preventDefault()` to handle navigation programmatically (e.g., for SPA routing). |

### ARIA

| Element | Attribute | Value |
|---------|-----------|-------|
| `nav` (part) | `aria-label` | Value of the `label` attribute (default: `"Breadcrumb"`). |
| `ol` (part: list) | -- | Ordered list provides implicit list semantics. |
| Current item link | `aria-current` | `"page"` |
| Ellipsis button | `aria-label` | `"Show hidden breadcrumb items"` |
| Ellipsis button | `aria-expanded` | `"true"` / `"false"` |
| Ellipsis button | `aria-haspopup` | `"menu"` |
| Collapsed menu | `role` | `"menu"` |
| Collapsed menu items | `role` | `"menuitem"` |

### Keyboard Interactions

| Key | Action |
|-----|--------|
| `Tab` | Moves focus through the breadcrumb links and the ellipsis button (each is a separate tab stop). |
| `Enter` | Activates the focused link (navigates) or opens the ellipsis menu. |
| `Space` | Opens the ellipsis menu (when the ellipsis button is focused). |
| `Escape` | Closes the ellipsis menu (when open). |
| `Down Arrow` | When the ellipsis menu is open, moves focus to the next item in the menu. |
| `Up Arrow` | When the ellipsis menu is open, moves focus to the previous item in the menu. |

Breadcrumb links are standard `<a>` elements and participate in the normal tab order. No roving tabindex is used -- each link is an independent tab stop (per the APG breadcrumb pattern).

### States

| State | Description |
|-------|-------------|
| **Default** | All items visible, separated by separator characters. |
| **Collapsed** | Middle items hidden, replaced by an ellipsis button. First item and last N items visible. |
| **Ellipsis open** | Collapsed items revealed in a popover menu. |

### Forced Colors

```css
@media (forced-colors: active) {
  [part="link"] {
    color: LinkText;
    text-decoration: underline;
  }
  [part="link"]:hover {
    color: LinkText;
  }
  [part="link"][aria-current="page"] {
    color: CanvasText;
    text-decoration: none;
  }
  [part="separator"] {
    color: CanvasText;
  }
  [part="ellipsis"] {
    border: 1px solid ButtonText;
  }
}
```

### RTL Considerations

- The breadcrumb trail renders in the correct reading order (inline-start to inline-end) in both LTR and RTL.
- Separator characters that are directional (e.g., `>` or chevrons) should use `sys-icon` with `flip-rtl` or a non-directional separator like `/`.
- Uses `gap` and flexbox, which auto-reverse in RTL.
- The default `/` separator is non-directional and does not need flipping.

### Usage Examples

**Basic breadcrumb:**

```html
<sys-breadcrumb>
  <sys-breadcrumb-item href="/">Home</sys-breadcrumb-item>
  <sys-breadcrumb-item href="/products">Products</sys-breadcrumb-item>
  <sys-breadcrumb-item href="/products/widgets">Widgets</sys-breadcrumb-item>
  <sys-breadcrumb-item current>Blue Widget</sys-breadcrumb-item>
</sys-breadcrumb>
```

**With custom separator:**

```html
<sys-breadcrumb>
  <sys-icon slot="separator" name="chevron-right" size="xs" flip-rtl></sys-icon>
  <sys-breadcrumb-item href="/">Home</sys-breadcrumb-item>
  <sys-breadcrumb-item href="/docs">Documentation</sys-breadcrumb-item>
  <sys-breadcrumb-item current>Getting Started</sys-breadcrumb-item>
</sys-breadcrumb>
```

**Responsive collapse:**

```html
<sys-breadcrumb max-items="4" visible-items="2">
  <sys-breadcrumb-item href="/">Home</sys-breadcrumb-item>
  <sys-breadcrumb-item href="/products">Products</sys-breadcrumb-item>
  <sys-breadcrumb-item href="/products/electronics">Electronics</sys-breadcrumb-item>
  <sys-breadcrumb-item href="/products/electronics/phones">Phones</sys-breadcrumb-item>
  <sys-breadcrumb-item href="/products/electronics/phones/smartphones">Smartphones</sys-breadcrumb-item>
  <sys-breadcrumb-item current>Galaxy S25</sys-breadcrumb-item>
</sys-breadcrumb>
<!-- Renders: Home / ... / Smartphones / Galaxy S25 -->
<!-- Clicking ... shows: Products, Electronics, Phones -->
```

**With icons:**

```html
<sys-breadcrumb>
  <sys-breadcrumb-item href="/">
    <sys-icon slot="prefix" name="home" size="sm"></sys-icon>
    Home
  </sys-breadcrumb-item>
  <sys-breadcrumb-item href="/settings">
    <sys-icon slot="prefix" name="gear" size="sm"></sys-icon>
    Settings
  </sys-breadcrumb-item>
  <sys-breadcrumb-item current>Profile</sys-breadcrumb-item>
</sys-breadcrumb>
```

**SPA navigation handling:**

```html
<sys-breadcrumb id="nav-breadcrumb">
  <sys-breadcrumb-item href="/dashboard">Dashboard</sys-breadcrumb-item>
  <sys-breadcrumb-item href="/dashboard/reports">Reports</sys-breadcrumb-item>
  <sys-breadcrumb-item current>Q4 Summary</sys-breadcrumb-item>
</sys-breadcrumb>

<script>
  document.getElementById('nav-breadcrumb').addEventListener('sys-breadcrumb-click', (e) => {
    e.preventDefault();
    router.navigate(e.detail.href);
  });
</script>
```

### Behavior Details

- **Separator rendering:** Separators are rendered between each visible item using the `separator` slot content (or the default `/`). The separator is cloned for each gap. Separators are marked with `aria-hidden="true"` since they are purely decorative -- the `<ol>` list structure provides the sequential semantics.
- **Collapse algorithm:** When `max-items` is set and the total number of items exceeds it, the component hides middle items. The first item (index 0) is always visible. The last `visible-items` items (including the current page) are always visible. All items between are collapsed behind an ellipsis button. Clicking the ellipsis opens a popover menu listing the collapsed items as links.
- **Current page:** The item with `current` attribute renders as a `<span>` (not a link) with `aria-current="page"`. It is styled with `--sys-breadcrumb-current-color` and `--sys-breadcrumb-current-font-weight`. If `href` is also set on a current item, it is ignored.
- **Structured data:** The `<ol>` structure with `<li>` items provides implicit breadcrumb semantics. Consumers can add `itemscope` and `itemprop` attributes for Schema.org BreadcrumbList structured data.

---

## sys-pagination

### Description

A navigation component for moving between pages of content. Displays page numbers, previous/next buttons, and optional first/last page buttons. Supports intelligent ellipsis gaps that prevent an overwhelming number of page buttons. Includes a compact mode for mobile viewports.

**When to use:**
- Navigating between pages of a data table, search results, or content list.
- When server-side pagination requires explicit page selection.

**When NOT to use:**
- For infinite scrolling patterns -- use intersection observer instead.
- For small data sets that fit on one page.
- For step-by-step wizards -- use a stepper component.

### HTML API

| Attribute | Property | Type | Default | Description |
|-----------|----------|------|---------|-------------|
| `total-items` | `totalItems` | `number` | `0` | The total number of items across all pages. |
| `page-size` | `pageSize` | `number` | `10` | The number of items per page. |
| `current-page` | `currentPage` | `number` | `1` | The currently active page (1-indexed). |
| `sibling-count` | `siblingCount` | `number` | `1` | Number of page buttons to show on each side of the current page. Controls how many pages are visible before ellipsis appears. |
| `show-first-last` | `showFirstLast` | `boolean` | `false` | When `true`, shows dedicated first-page and last-page buttons. |
| `compact` | `compact` | `boolean` | `false` | When `true`, shows only previous/next buttons with a "Page X of Y" text indicator instead of individual page buttons. Suitable for mobile viewports. |
| `label` | `label` | `string` | `'Pagination'` | Accessible label for the `<nav>` element. |
| `disabled` | `disabled` | `boolean` | `false` | Disables all pagination controls. |

### Slots

| Slot | Description | Default content |
|------|-------------|-----------------|
| `previous-icon` | Custom icon for the previous button. | Left chevron icon (flipped in RTL). |
| `next-icon` | Custom icon for the next button. | Right chevron icon (flipped in RTL). |
| `first-icon` | Custom icon for the first-page button. | Double left chevron icon. |
| `last-icon` | Custom icon for the last-page button. | Double right chevron icon. |

### Parts

| Part | Element | Description |
|------|---------|-------------|
| `nav` | `<nav>` | The navigation landmark element. |
| `list` | `<ul>` | The list containing page buttons. |
| `button` | `<button>` | Each page number button. |
| `button-active` | `<button>` | The currently active page button (also has the `button` part). |
| `button-previous` | `<button>` | The previous page button. |
| `button-next` | `<button>` | The next page button. |
| `button-first` | `<button>` | The first page button (when `show-first-last` is `true`). |
| `button-last` | `<button>` | The last page button (when `show-first-last` is `true`). |
| `ellipsis` | `<span>` | The ellipsis indicator between page gaps. |
| `status` | `<span>` | The "Page X of Y" text in compact mode. |

### CSS Custom Properties

| Property | `@property` syntax | Default | Description |
|----------|-------------------|---------|-------------|
| `--sys-pagination-gap` | `<length>` | `var(--sys-spacing-2xs)` | Gap between buttons. |
| `--sys-pagination-button-size` | `<length>` | `2.25rem` | Width and height of page buttons (square). |
| `--sys-pagination-button-radius` | `<length>` | `var(--sys-radius-default)` | Button border radius. |
| `--sys-pagination-button-font-size` | `<length>` | `var(--sys-font-size-sm)` | Button font size. |
| `--sys-pagination-button-bg` | `<color>` | `transparent` | Default button background. |
| `--sys-pagination-button-text` | `<color>` | `var(--sys-color-on-surface)` | Default button text color. |
| `--sys-pagination-button-border` | `<color>` | `var(--sys-color-border)` | Default button border color. |
| `--sys-pagination-button-hover-bg` | `<color>` | `var(--sys-color-surface-hover)` | Button hover background. |
| `--sys-pagination-button-active-bg` | `<color>` | `var(--sys-color-primary)` | Active page button background. |
| `--sys-pagination-button-active-text` | `<color>` | `var(--sys-color-on-primary)` | Active page button text color. |
| `--sys-pagination-button-disabled-opacity` | `<number>` | `0.5` | Opacity of disabled buttons. |
| `--sys-pagination-ellipsis-color` | `<color>` | `var(--sys-color-on-surface-muted)` | Ellipsis text color. |
| `--sys-pagination-focus-ring-color` | `<color>` | `var(--sys-color-focus-ring)` | Focus ring color. |

### Events

| Event | Detail Type | Bubbles | Composed | When Fired |
|-------|-------------|---------|----------|------------|
| `sys-page-change` | `{ page: number, previousPage: number }` | Yes | Yes | Fired when the current page changes. The consumer is responsible for updating data based on the new page. |

### ARIA

| Element | Attribute | Value |
|---------|-----------|-------|
| `nav` (part) | `aria-label` | Value of the `label` attribute (default: `"Pagination"`). |
| Active page button | `aria-current` | `"page"` |
| Page buttons | `aria-label` | `"Page N"` (where N is the page number) or `"Go to page N"`. |
| Previous button | `aria-label` | `"Previous page"` |
| Next button | `aria-label` | `"Next page"` |
| First button | `aria-label` | `"First page"` |
| Last button | `aria-label` | `"Last page"` |
| Disabled buttons | `aria-disabled` | `"true"` |
| Ellipsis | `aria-hidden` | `"true"` (decorative, not interactive) |
| Compact status | `role` | `"status"` (announces page changes to screen readers) |

### Keyboard Interactions

| Key | Action |
|-----|--------|
| `Tab` | Moves focus through the pagination buttons. Each button is a separate tab stop. |
| `Enter` / `Space` | Activates the focused button (navigates to that page). |

Pagination buttons are standard `<button>` elements and participate in the normal tab order. Previous/Next buttons on the first/last page are disabled (not removed) so keyboard users discover them and understand the bounds.

### States

| State | Description |
|-------|-------------|
| **Default** | Page buttons rendered with ellipsis gaps as needed. |
| **Compact** | Only previous/next buttons and "Page X of Y" text. |
| **First page** | Previous (and first) button disabled. |
| **Last page** | Next (and last) button disabled. |
| **Disabled** | All buttons disabled. |
| **Single page** | Total items fit on one page. Component can be hidden or rendered with all navigation disabled. |

### Forced Colors

```css
@media (forced-colors: active) {
  [part~="button"] {
    border: 1px solid ButtonText;
    background: ButtonFace;
    color: ButtonText;
    forced-color-adjust: none;
  }
  [part~="button-active"] {
    background: Highlight;
    color: HighlightText;
    border-color: Highlight;
  }
  [part~="button"]:hover {
    border-color: Highlight;
  }
  [part~="button"][aria-disabled="true"] {
    border-color: GrayText;
    color: GrayText;
  }
}
```

### RTL Considerations

- Previous/Next buttons flip direction: "previous" points to `inline-end` and "next" points to `inline-start` in RTL.
- Chevron icons use `flip-rtl` to mirror direction.
- Page number order remains numerically ascending (1, 2, 3...) reading from `inline-start` to `inline-end`.
- Uses flexbox with `gap`, which auto-reverses in RTL.

### Usage Examples

**Basic pagination:**

```html
<sys-pagination
  total-items="150"
  page-size="10"
  current-page="3"
></sys-pagination>
```

**With first/last buttons:**

```html
<sys-pagination
  total-items="500"
  page-size="20"
  current-page="1"
  show-first-last
></sys-pagination>
```

**Compact mode:**

```html
<sys-pagination
  total-items="100"
  page-size="10"
  current-page="5"
  compact
></sys-pagination>
<!-- Renders: [<] Page 5 of 10 [>] -->
```

**Wider sibling count:**

```html
<sys-pagination
  total-items="200"
  page-size="10"
  current-page="10"
  sibling-count="2"
></sys-pagination>
<!-- Renders: [<] 1 ... 8 9 [10] 11 12 ... 20 [>] -->
```

**Event handling:**

```html
<sys-pagination
  id="my-pagination"
  total-items="200"
  page-size="20"
  current-page="1"
></sys-pagination>

<script>
  document.getElementById('my-pagination').addEventListener('sys-page-change', (e) => {
    const { page } = e.detail;
    fetchData(page).then(data => renderTable(data));
  });
</script>
```

**Custom navigation icons:**

```html
<sys-pagination total-items="100" page-size="10" current-page="1">
  <sys-icon slot="previous-icon" name="arrow-left" flip-rtl></sys-icon>
  <sys-icon slot="next-icon" name="arrow-right" flip-rtl></sys-icon>
</sys-pagination>
```

**Inside a data table layout:**

```html
<sys-card>
  <table><!-- table content --></table>
  <div slot="footer" style="display: flex; justify-content: space-between; align-items: center;">
    <span>Showing 21-30 of 150 items</span>
    <sys-pagination total-items="150" page-size="10" current-page="3"></sys-pagination>
  </div>
</sys-card>
```

### Behavior Details

- **Page calculation:** Total pages = `Math.ceil(totalItems / pageSize)`. If `totalItems` is `0`, the component renders nothing (or a single disabled state).
- **Ellipsis algorithm:** The component always shows the first page, the last page, and `siblingCount` pages on each side of the current page. When there are gaps between these ranges, an ellipsis (`...`) is rendered. Two separate ellipsis indicators may appear (one before and one after the current range). If a gap would be only 1 page wide, the actual page number is shown instead of an ellipsis.
- **Page clamping:** `currentPage` is clamped to `[1, totalPages]`. Setting a value outside this range is silently corrected.
- **Navigation buttons:** Previous and Next buttons are always rendered. They are disabled (not hidden) when at the first or last page respectively, so keyboard users discover them. First/Last buttons (when `show-first-last` is `true`) follow the same pattern.
- **Compact mode:** Replaces the page number buttons with a simple "Page X of Y" text. Only previous/next buttons are shown. Suitable for narrow viewports. The status text has `role="status"` for screen reader announcements on page change.
- **No internal data management:** `sys-pagination` does not manage data or rendering of page content. It is a pure navigation control. The consumer listens for `sys-page-change` and handles data fetching and rendering.

---

## sys-tag

### Description

A small label component used to categorize, label, or represent selection state. Tags can be static labels, removable items (with a delete button), or selectable/toggleable chips. They support the full range of color variants and compose into groups via `sys-tag-group`.

**When to use:**
- Labeling content with categories or metadata (e.g., "JavaScript", "Open Source").
- Displaying selected items that can be removed (e.g., tag input, multi-select chips).
- Toggling filter options (selectable mode).
- Showing status indicators alongside content.

**When NOT to use:**
- For notification counts -- use `sys-badge` instead.
- For navigation -- use `sys-tabs` or `sys-breadcrumb`.
- For toggle buttons -- use `sys-toggle-group` for a dedicated segmented control.

### HTML API

#### sys-tag

| Attribute | Property | Type | Default | Description |
|-----------|----------|------|---------|-------------|
| `variant` | `variant` | `'default' \| 'primary' \| 'secondary' \| 'success' \| 'warning' \| 'danger' \| 'outline'` | `'default'` | Visual color variant. |
| `size` | `size` | `'sm' \| 'md'` | `'md'` | Size preset. |
| `removable` | `removable` | `boolean` | `false` | When `true`, renders a remove button (x) that fires `sys-remove` on click. |
| `selectable` | `selectable` | `boolean` | `false` | When `true`, the tag becomes a toggleable chip. Clicking toggles `selected` state. |
| `selected` | `selected` | `boolean` | `false` | Whether the tag is in a selected state. Only applies when `selectable` is `true`. |
| `disabled` | `disabled` | `boolean` | `false` | Disables the tag. Prevents interaction (remove, select). |
| `value` | `value` | `string` | `''` | A value associated with this tag. Included in event details and useful for programmatic identification. |

#### sys-tag-group

| Attribute | Property | Type | Default | Description |
|-----------|----------|------|---------|-------------|
| `label` | `label` | `string` | `''` | Accessible label for the group. Sets `aria-label` on the group container. |
| `wrap` | `wrap` | `boolean` | `true` | When `true`, tags wrap to the next line. When `false`, tags overflow with scroll. |

### Slots

#### sys-tag

| Slot | Description | Default content |
|------|-------------|-----------------|
| (default) | Tag label text. | None |
| `icon` | Leading icon element (e.g., `sys-icon`). Rendered before the label. | None |

#### sys-tag-group

| Slot | Description | Default content |
|------|-------------|-----------------|
| (default) | `sys-tag` elements. | None |

### Parts

#### sys-tag

| Part | Element | Description |
|------|---------|-------------|
| `tag` | `<span>` or `<button>` | The root tag element. `<button>` when `selectable`, `<span>` when static or removable. |
| `icon` | `<span>` | Container for the icon slot. |
| `label` | `<span>` | Container for the default slot (label text). |
| `remove` | `<button>` | The remove button (rendered when `removable` is `true`). |

#### sys-tag-group

| Part | Element | Description |
|------|---------|-------------|
| `group` | `<div>` | The group container. |

### CSS Custom Properties

| Property | `@property` syntax | Default | Description |
|----------|-------------------|---------|-------------|
| `--sys-tag-bg` | `<color>` | `var(--sys-color-neutral-subtle)` | Tag background color. |
| `--sys-tag-text` | `<color>` | `var(--sys-color-on-neutral-subtle)` | Tag text color. |
| `--sys-tag-border` | `<color>` | `transparent` | Tag border color (used by `outline` variant). |
| `--sys-tag-border-width` | `<length>` | `1px` | Border width. |
| `--sys-tag-radius` | `<length>` | `var(--sys-radius-full)` | Border radius (fully rounded by default for pill shape). |
| `--sys-tag-padding-x` | `<length>` | `var(--sys-spacing-sm)` | Horizontal padding. |
| `--sys-tag-padding-y` | `<length>` | `var(--sys-spacing-2xs)` | Vertical padding. |
| `--sys-tag-gap` | `<length>` | `var(--sys-spacing-2xs)` | Gap between icon, label, and remove button. |
| `--sys-tag-font-size` | `<length>` | `var(--sys-font-size-xs)` | Font size. |
| `--sys-tag-font-weight` | `<number>` | `var(--sys-font-weight-medium)` | Font weight. |
| `--sys-tag-icon-size` | `<length>` | `0.875rem` | Icon size within the tag. |
| `--sys-tag-remove-size` | `<length>` | `1rem` | Remove button size. |
| `--sys-tag-selected-bg` | `<color>` | `var(--sys-color-primary)` | Background when selected. |
| `--sys-tag-selected-text` | `<color>` | `var(--sys-color-on-primary)` | Text color when selected. |
| `--sys-tag-disabled-opacity` | `<number>` | `0.5` | Opacity when disabled. |
| `--sys-tag-hover-brightness` | `<number>` | `0.95` | Brightness filter on hover (slightly darker). |
| `--sys-tag-group-gap` | `<length>` | `var(--sys-spacing-xs)` | Gap between tags in a group. |

#### Size Presets

| Size | `--sys-tag-padding-x` | `--sys-tag-padding-y` | `--sys-tag-font-size` |
|------|----------------------|-----------------------|----------------------|
| `sm` | `var(--sys-spacing-xs)` | `var(--sys-spacing-2xs)` | `var(--sys-font-size-2xs)` |
| `md` | `var(--sys-spacing-sm)` | `var(--sys-spacing-2xs)` | `var(--sys-font-size-xs)` |

### Events

| Event | Detail Type | Bubbles | Composed | When Fired |
|-------|-------------|---------|----------|------------|
| `sys-remove` | `{ value: string }` | Yes | Yes | Fired when the remove button is clicked on a removable tag. The consumer is responsible for removing the tag from the DOM. Cancelable. |
| `sys-select` | `{ value: string, selected: boolean }` | Yes | Yes | Fired when a selectable tag is toggled. `selected` contains the new state. |

### ARIA

| Element | Attribute | Value | Condition |
|---------|-----------|-------|-----------|
| Tag (selectable) | `role` | `option` | When `selectable` is `true`. |
| Tag (selectable) | `aria-selected` | `'true'` / `'false'` | Reflects `selected` state. |
| Tag (static) | -- | -- | No special ARIA. Tag is a generic inline element. |
| Remove button | `aria-label` | `"Remove {label}"` | Dynamically includes the tag's text content. |
| Tag (disabled) | `aria-disabled` | `'true'` | When `disabled` is `true`. |
| `sys-tag-group` | `role` | `"group"` (static) or `"listbox"` (when children are selectable) | Container role depends on whether tags are interactive. |
| `sys-tag-group` | `aria-label` | Value of `label` attribute. | Always. |

### Keyboard Interactions

| Key | Action |
|-----|--------|
| `Tab` | Moves focus to the next interactive tag or remove button. |
| `Enter` / `Space` | Toggles a selectable tag. Activates a remove button. |
| `Delete` / `Backspace` | Removes a focused removable tag. Fires `sys-remove`. |

When tags are inside a `sys-tag-group` with selectable tags, the group does not use roving tabindex. Each tag is a separate tab stop (they are independent toggles, not a single composite widget).

### States

| State | Description |
|-------|-------------|
| **Default** | Static label tag. Not interactive. |
| **Hover** | Slight brightness change (interactive tags only). |
| **Selected** | Background and text change to `--sys-tag-selected-bg/text`. |
| **Focused** | Focus ring visible around the tag. |
| **Disabled** | Reduced opacity. No interaction. |

### Forced Colors

```css
@media (forced-colors: active) {
  [part="tag"] {
    border: 1px solid ButtonText;
    background: ButtonFace;
    color: ButtonText;
    forced-color-adjust: none;
  }
  :host([selected]) [part="tag"] {
    background: Highlight;
    color: HighlightText;
    border-color: Highlight;
  }
  [part="remove"] {
    color: ButtonText;
  }
}
```

### RTL Considerations

- Uses flexbox with `gap`, which auto-reverses in RTL.
- Icon is at `inline-start`, remove button at `inline-end`.
- `padding-inline-start` / `padding-inline-end` for horizontal padding.
- `sys-tag-group` wraps correctly in both directions.

### Usage Examples

**Basic tags:**

```html
<sys-tag>JavaScript</sys-tag>
<sys-tag variant="primary">Featured</sys-tag>
<sys-tag variant="success">Active</sys-tag>
<sys-tag variant="danger">Deprecated</sys-tag>
```

**With icon:**

```html
<sys-tag variant="primary">
  <sys-icon slot="icon" name="star" size="xs"></sys-icon>
  Featured
</sys-tag>
```

**Removable tags:**

```html
<sys-tag removable value="js">JavaScript</sys-tag>
<sys-tag removable value="ts">TypeScript</sys-tag>
<sys-tag removable value="rust">Rust</sys-tag>

<script>
  document.querySelectorAll('sys-tag[removable]').forEach(tag => {
    tag.addEventListener('sys-remove', (e) => {
      e.target.remove();
    });
  });
</script>
```

**Selectable tags (filter chips):**

```html
<sys-tag-group label="Filter by language">
  <sys-tag selectable value="js" selected>JavaScript</sys-tag>
  <sys-tag selectable value="ts">TypeScript</sys-tag>
  <sys-tag selectable value="py">Python</sys-tag>
  <sys-tag selectable value="go">Go</sys-tag>
</sys-tag-group>
```

**Size variants:**

```html
<sys-tag size="sm">Small</sys-tag>
<sys-tag size="md">Medium</sys-tag>
```

**Tag group:**

```html
<sys-tag-group label="Categories">
  <sys-tag variant="primary">Design</sys-tag>
  <sys-tag variant="success">Published</sys-tag>
  <sys-tag variant="outline">Draft</sys-tag>
</sys-tag-group>
```

**Disabled tag:**

```html
<sys-tag selectable disabled>Cannot select</sys-tag>
```

**Inside a card:**

```html
<sys-card>
  <h3 slot="header">Web Components Guide</h3>
  <p>A comprehensive guide to building with web components.</p>
  <div slot="footer">
    <sys-tag-group label="Topics">
      <sys-tag size="sm">HTML</sys-tag>
      <sys-tag size="sm">CSS</sys-tag>
      <sys-tag size="sm" variant="primary">Web Components</sys-tag>
    </sys-tag-group>
  </div>
</sys-card>
```

### Behavior Details

- **Variant colors:** Each variant maps to semantic color tokens. `variant="success"` sets `--sys-tag-bg` to `var(--sys-color-success-subtle)` and `--sys-tag-text` to `var(--sys-color-on-success-subtle)`. The `outline` variant sets background to transparent and applies a visible border.
- **Remove button:** The remove button renders a small `x` icon. Clicking it fires `sys-remove`. If the event is not canceled, the component does nothing further -- the consumer is responsible for removing the element from the DOM (this keeps the component stateless and predictable).
- **Selectable mode:** When `selectable` is `true`, the root element renders as a `<button>` instead of a `<span>`. Clicking toggles `selected` and fires `sys-select`. Visual feedback uses `--sys-tag-selected-bg/text`.
- **Tag group wrapping:** `sys-tag-group` is a flex container with `flex-wrap: wrap` (when `wrap` is `true`) or `overflow-x: auto` (when `wrap` is `false`). Uses `--sys-tag-group-gap` for spacing.
- **Remove button accessibility:** The remove button's `aria-label` is dynamically computed: `"Remove {textContent}"` where `textContent` is the tag's visible label text. This ensures screen readers announce "Remove JavaScript" rather than just "Remove."

---

## sys-toggle-group

### Description

A segmented control that groups toggle buttons into a single composite widget. Supports single-select mode (like a radio group, where exactly one option is selected) and multi-select mode (like checkboxes, where any combination can be selected). Commonly used for view switchers, toolbar options, and filter controls.

**When to use:**
- Switching between mutually exclusive views (e.g., "Grid" / "List" / "Table").
- Selecting one or more formatting options in a toolbar (e.g., "Bold" / "Italic" / "Underline").
- Filtering content by a small set of categories.

**When NOT to use:**
- For tab-based navigation that shows different panels -- use `sys-tabs`.
- For form inputs with many options -- use `sys-radio-group` or `sys-select`.
- For binary on/off -- use `sys-switch`.

### HTML API

#### sys-toggle-group

| Attribute | Property | Type | Default | Description |
|-----------|----------|------|---------|-------------|
| `value` | `value` | `string \| string[]` | `''` | The selected value(s). A string for single-select mode, an array for multi-select mode. |
| `mode` | `mode` | `'single' \| 'multiple'` | `'single'` | Selection mode. `single` allows exactly one selection (like radio buttons). `multiple` allows any combination (like checkboxes). |
| `size` | `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | Size preset applied to all toggle items. |
| `disabled` | `disabled` | `boolean` | `false` | Disables all toggle items. |
| `name` | `name` | `string` | `''` | The name used for form submission. |
| `required` | `required` | `boolean` | `false` | Whether a selection is required for form submission (single mode only). |
| `orientation` | `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | Layout direction of the toggle items. |
| `label` | `label` | `string` | `''` | Accessible label for the group. Sets `aria-label`. |

#### sys-toggle-item

| Attribute | Property | Type | Default | Description |
|-----------|----------|------|---------|-------------|
| `value` | `value` | `string` | (required) | The value associated with this toggle item. Must be unique within the group. |
| `disabled` | `disabled` | `boolean` | `false` | Disables this individual toggle item. |
| `aria-label` | `ariaLabel` | `string \| undefined` | `undefined` | Accessible label. Required for icon-only toggle items. |

### Slots

#### sys-toggle-group

| Slot | Description | Default content |
|------|-------------|-----------------|
| (default) | `sys-toggle-item` elements. | None |

#### sys-toggle-item

| Slot | Description | Default content |
|------|-------------|-----------------|
| (default) | Item label text. | None |
| `icon` | Icon element displayed before or instead of the label. | None |

### Parts

#### sys-toggle-group

| Part | Element | Description |
|------|---------|-------------|
| `group` | `<div>` | The outer container with the group role. |

#### sys-toggle-item

| Part | Element | Description |
|------|---------|-------------|
| `button` | `<button>` | The toggle button element. |
| `icon` | `<span>` | Container for the icon slot. |
| `label` | `<span>` | Container for the label text. |

### CSS Custom Properties

| Property | `@property` syntax | Default | Description |
|----------|-------------------|---------|-------------|
| `--sys-toggle-group-gap` | `<length>` | `0` | Gap between toggle items. `0` creates a seamless segmented control. |
| `--sys-toggle-group-radius` | `<length>` | `var(--sys-radius-default)` | Outer border radius of the group. Applied to first/last items. |
| `--sys-toggle-group-border` | `<color>` | `var(--sys-color-border)` | Border color of the group container. |
| `--sys-toggle-group-border-width` | `<length>` | `1px` | Border width. |
| `--sys-toggle-group-bg` | `<color>` | `var(--sys-color-surface)` | Group background color. |
| `--sys-toggle-item-padding-x` | `<length>` | `var(--sys-spacing-md)` | Horizontal padding for toggle items. |
| `--sys-toggle-item-padding-y` | `<length>` | `var(--sys-spacing-sm)` | Vertical padding for toggle items. |
| `--sys-toggle-item-font-size` | `<length>` | `var(--sys-font-size-sm)` | Font size. |
| `--sys-toggle-item-font-weight` | `<number>` | `var(--sys-font-weight-medium)` | Font weight. |
| `--sys-toggle-item-text` | `<color>` | `var(--sys-color-on-surface)` | Text color (unselected). |
| `--sys-toggle-item-bg` | `<color>` | `transparent` | Background color (unselected). |
| `--sys-toggle-item-hover-bg` | `<color>` | `var(--sys-color-surface-hover)` | Background on hover. |
| `--sys-toggle-item-selected-bg` | `<color>` | `var(--sys-color-primary)` | Background when selected. |
| `--sys-toggle-item-selected-text` | `<color>` | `var(--sys-color-on-primary)` | Text color when selected. |
| `--sys-toggle-item-disabled-opacity` | `<number>` | `0.5` | Opacity when disabled. |
| `--sys-toggle-item-gap` | `<length>` | `var(--sys-spacing-xs)` | Gap between icon and label within an item. |
| `--sys-toggle-focus-ring-color` | `<color>` | `var(--sys-color-focus-ring)` | Focus ring color. |
| `--sys-toggle-focus-ring-width` | `<length>` | `2px` | Focus ring width. |
| `--sys-toggle-focus-ring-offset` | `<length>` | `-2px` | Focus ring offset (negative to sit inside the group border). |

#### Size Presets

| Size | `--sys-toggle-item-padding-x` | `--sys-toggle-item-padding-y` | `--sys-toggle-item-font-size` |
|------|------------------------------|-------------------------------|-------------------------------|
| `sm` | `var(--sys-spacing-sm)` | `var(--sys-spacing-xs)` | `var(--sys-font-size-xs)` |
| `md` | `var(--sys-spacing-md)` | `var(--sys-spacing-sm)` | `var(--sys-font-size-sm)` |
| `lg` | `var(--sys-spacing-lg)` | `var(--sys-spacing-md)` | `var(--sys-font-size-md)` |

### Events

| Event | Detail Type | Bubbles | Composed | When Fired |
|-------|-------------|---------|----------|------------|
| `sys-change` | `{ value: string \| string[] }` | Yes | Yes | Fired when the selection changes. For single mode, `value` is a string. For multiple mode, `value` is an array of selected values. |

### ARIA

#### Single-Select Mode

| Element | Attribute | Value |
|---------|-----------|-------|
| Group container | `role` | `radiogroup` |
| Group container | `aria-label` | Value of `label` attribute. |
| Group container | `aria-orientation` | `"horizontal"` or `"vertical"`. |
| Group container | `aria-required` | `"true"` (when `required`). |
| Toggle item | `role` | `radio` |
| Toggle item | `aria-checked` | `"true"` / `"false"` |
| Toggle item (disabled) | `aria-disabled` | `"true"` |

#### Multi-Select Mode

| Element | Attribute | Value |
|---------|-----------|-------|
| Group container | `role` | `group` |
| Group container | `aria-label` | Value of `label` attribute. |
| Toggle item | `role` | `button` |
| Toggle item | `aria-pressed` | `"true"` / `"false"` |
| Toggle item (disabled) | `aria-disabled` | `"true"` |

### Keyboard Interactions

#### Single-Select Mode (radiogroup)

Follows the "one tab stop" principle with roving tabindex:

| Key | Action (horizontal) | Action (vertical) |
|-----|--------------------|--------------------|
| `Tab` | Focuses the selected item (or first if none selected). Next Tab exits the group. | Same. |
| `Right Arrow` | Moves focus and selection to the next item (wraps). | -- |
| `Left Arrow` | Moves focus and selection to the previous item (wraps). | -- |
| `Down Arrow` | -- | Moves focus and selection to the next item (wraps). |
| `Up Arrow` | -- | Moves focus and selection to the previous item (wraps). |
| `Home` | Moves focus and selection to the first item. | Same. |
| `End` | Moves focus and selection to the last item. | Same. |
| `Space` | Selects the focused item (if not already selected). | Same. |

#### Multi-Select Mode (group)

Each toggle item is a separate tab stop:

| Key | Action |
|-----|--------|
| `Tab` | Moves focus to the next toggle item. |
| `Space` / `Enter` | Toggles the focused item's pressed state. |

### Form Participation

`sys-toggle-group` is a form-associated custom element:

- **Single mode:** `setFormValue(this.value)` with the selected value string. When no item is selected, calls `setFormValue(null)`.
- **Multiple mode:** Uses a `FormData` object: `const fd = new FormData(); values.forEach(v => fd.append(this.name, v)); setFormValue(fd)`.
- **`setValidity`:** In single mode with `required`, sets `valueMissing` when no item is selected.
- **`formResetCallback`:** Resets to the initial `value` attribute.
- **`formStateRestoreCallback(state)`:** Restores the selected value(s).
- **`formDisabledCallback(disabled)`:** Disables all items.

### States

| State | Description |
|-------|-------------|
| **Unselected item** | Default background, default text color. |
| **Selected item** | Primary background, on-primary text color. |
| **Hover** | Slight background change on non-selected items. |
| **Focused** | Focus ring on the focused item. |
| **Disabled** | Reduced opacity on the disabled item. Skipped during keyboard navigation. |

### Forced Colors

```css
@media (forced-colors: active) {
  [part="group"] {
    border: 2px solid ButtonText;
    forced-color-adjust: none;
  }
  [part="button"] {
    background: ButtonFace;
    color: ButtonText;
    border: 1px solid ButtonText;
  }
  [part="button"][aria-checked="true"],
  [part="button"][aria-pressed="true"] {
    background: Highlight;
    color: HighlightText;
    border-color: Highlight;
  }
  [part="button"]:focus-visible {
    outline: 2px solid Highlight;
    outline-offset: -2px;
  }
}
```

### RTL Considerations

- Horizontal layout uses flexbox, which auto-reverses in RTL.
- Border radius assignment: first item gets `border-start-start-radius` and `border-end-start-radius`; last item gets `border-start-end-radius` and `border-end-end-radius`.
- Keyboard arrow mapping in horizontal mode: `Right Arrow` moves to the next item (visually right in LTR, left in RTL). The component uses physical arrow keys mapped to logical next/previous.

### Usage Examples

**Single-select view switcher:**

```html
<sys-toggle-group value="grid" label="View mode">
  <sys-toggle-item value="list">
    <sys-icon slot="icon" name="list"></sys-icon>
    List
  </sys-toggle-item>
  <sys-toggle-item value="grid">
    <sys-icon slot="icon" name="grid"></sys-icon>
    Grid
  </sys-toggle-item>
  <sys-toggle-item value="table">
    <sys-icon slot="icon" name="table"></sys-icon>
    Table
  </sys-toggle-item>
</sys-toggle-group>
```

**Icon-only toggle group:**

```html
<sys-toggle-group value="left" label="Text alignment" size="sm">
  <sys-toggle-item value="left" aria-label="Align left">
    <sys-icon slot="icon" name="align-left"></sys-icon>
  </sys-toggle-item>
  <sys-toggle-item value="center" aria-label="Align center">
    <sys-icon slot="icon" name="align-center"></sys-icon>
  </sys-toggle-item>
  <sys-toggle-item value="right" aria-label="Align right">
    <sys-icon slot="icon" name="align-right"></sys-icon>
  </sys-toggle-item>
  <sys-toggle-item value="justify" aria-label="Justify">
    <sys-icon slot="icon" name="align-justify"></sys-icon>
  </sys-toggle-item>
</sys-toggle-group>
```

**Multi-select formatting toolbar:**

```html
<sys-toggle-group mode="multiple" label="Text formatting">
  <sys-toggle-item value="bold" aria-label="Bold">
    <sys-icon slot="icon" name="bold"></sys-icon>
  </sys-toggle-item>
  <sys-toggle-item value="italic" aria-label="Italic">
    <sys-icon slot="icon" name="italic"></sys-icon>
  </sys-toggle-item>
  <sys-toggle-item value="underline" aria-label="Underline">
    <sys-icon slot="icon" name="underline"></sys-icon>
  </sys-toggle-item>
</sys-toggle-group>
```

**Different sizes:**

```html
<sys-toggle-group size="sm" value="a" label="Small">
  <sys-toggle-item value="a">Alpha</sys-toggle-item>
  <sys-toggle-item value="b">Beta</sys-toggle-item>
</sys-toggle-group>

<sys-toggle-group size="md" value="a" label="Medium">
  <sys-toggle-item value="a">Alpha</sys-toggle-item>
  <sys-toggle-item value="b">Beta</sys-toggle-item>
</sys-toggle-group>

<sys-toggle-group size="lg" value="a" label="Large">
  <sys-toggle-item value="a">Alpha</sys-toggle-item>
  <sys-toggle-item value="b">Beta</sys-toggle-item>
</sys-toggle-group>
```

**Vertical orientation:**

```html
<sys-toggle-group orientation="vertical" value="monthly" label="Billing period">
  <sys-toggle-item value="monthly">Monthly</sys-toggle-item>
  <sys-toggle-item value="annual">Annual (save 20%)</sys-toggle-item>
</sys-toggle-group>
```

**In a form:**

```html
<form>
  <sys-field label="Shipping speed" required>
    <sys-toggle-group name="shipping" required value="standard" label="Shipping speed">
      <sys-toggle-item value="standard">Standard</sys-toggle-item>
      <sys-toggle-item value="express">Express</sys-toggle-item>
      <sys-toggle-item value="overnight">Overnight</sys-toggle-item>
    </sys-toggle-group>
  </sys-field>
  <sys-button type="submit">Continue</sys-button>
</form>
```

**Event handling:**

```html
<sys-toggle-group id="view-toggle" value="grid" label="View">
  <sys-toggle-item value="list">List</sys-toggle-item>
  <sys-toggle-item value="grid">Grid</sys-toggle-item>
</sys-toggle-group>

<script>
  document.getElementById('view-toggle').addEventListener('sys-change', (e) => {
    switchView(e.detail.value);
  });
</script>
```

### Behavior Details

- **Segmented control styling:** When `--sys-toggle-group-gap` is `0` (default), items are visually joined. Adjacent item borders collapse using negative margins. The first item gets the start border radii and the last gets the end border radii; middle items have no border radius. A CSS `outline` is used for separators between items (rather than borders) so the selected state background covers cleanly.
- **Single-select enforcement:** In single mode, clicking an already-selected item does nothing (at least one must always be selected). If no initial `value` is set and `required` is `false`, no item is selected initially. If `required` is `true`, the first non-disabled item is auto-selected.
- **Multi-select toggle:** In multiple mode, clicking any item toggles its pressed state independently. All items can be deselected.
- **Roving tabindex (single mode):** The selected item has `tabindex="0"`. All others have `tabindex="-1"`. Arrow keys move focus and selection. Disabled items are skipped.
- **Individual tab stops (multi mode):** Each item is a separate tab stop since they are independent toggle buttons. `Space` and `Enter` toggle the pressed state.
- **Disabled items:** Cannot be selected. Visual opacity reduced. In single mode, skipped during arrow key navigation. In multi mode, skipped during tabbing (receives `tabindex="-1"`).

---

## sys-combobox

### Description

An autocomplete/typeahead input that combines a text input with a filterable dropdown list. Supports free text entry (where any value is accepted), forced selection (where the value must match an option), and multi-select with tag/chip display. Implements the full W3C APG combobox pattern with `aria-combobox`, `aria-expanded`, `aria-activedescendant`, and `aria-autocomplete`.

**When to use:**
- Selecting from a long list of options where typing to filter is helpful (e.g., country picker, user mention).
- Typeahead/autocomplete search inputs.
- Tag/chip selection where users can type to find and add multiple values.
- When options may be loaded asynchronously based on user input.

**When NOT to use:**
- For short lists (under 7 options) where all options should be visible -- use `sys-radio-group` or `sys-select`.
- For free-text input without option suggestions -- use `sys-input`.
- For selecting from a fixed small set -- use `sys-select` for simplicity.

### HTML API

#### sys-combobox

| Attribute | Property | Type | Default | Description |
|-----------|----------|------|---------|-------------|
| `value` | `value` | `string \| string[]` | `''` | The current value(s). String for single-select, array for multi-select. In free-text mode, this is the input's text value. In forced-selection mode, this is the selected option's value. |
| `name` | `name` | `string` | `''` | The name used for form submission. |
| `placeholder` | `placeholder` | `string` | `''` | Placeholder text shown when the input is empty. |
| `disabled` | `disabled` | `boolean` | `false` | Whether the combobox is disabled. |
| `readonly` | `readonly` | `boolean` | `false` | Whether the input is read-only. The dropdown can still be opened but options cannot be selected. |
| `required` | `required` | `boolean` | `false` | Whether a value is required for form submission. |
| `multiple` | `multiple` | `boolean` | `false` | Whether multiple options can be selected. Selected values display as tags in the input area. |
| `selection-mode` | `selectionMode` | `'free' \| 'forced'` | `'free'` | `'free'` allows any text value. `'forced'` requires the value to match an option -- on blur, if the text does not match an option, it is cleared. |
| `autocomplete` | `autocomplete` | `'startsWith' \| 'contains' \| 'fuzzy' \| 'off'` | `'contains'` | The filtering strategy. `'startsWith'` matches options that begin with the input text. `'contains'` matches options that contain the input text anywhere. `'fuzzy'` uses fuzzy matching (character subsequence). `'off'` disables built-in filtering (for async/external filtering). |
| `size` | `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | The visual size of the input. |
| `loading` | `loading` | `boolean` | `false` | Shows a loading indicator in the dropdown. Used during async option loading. When `true`, the dropdown shows a spinner instead of "no results." |
| `max-visible` | `maxVisible` | `number` | `0` | Maximum number of visible options before scrolling. `0` means use `--sys-combobox-listbox-max-height` for scroll containment. |
| `open` | `open` | `boolean` | `false` | Controls the open state of the dropdown. Can be set programmatically. |
| `error` | `error` | `boolean` | `false` | Whether the combobox is in an error state. |
| `error-message` | `errorMessage` | `string` | `''` | Error message text. Displayed and announced when `error` is `true`. |

#### sys-option (shared with sys-select)

`sys-combobox` reuses the `sys-option` component from `sys-select`:

| Attribute | Property | Type | Default | Description |
|-----------|----------|------|---------|-------------|
| `value` | `value` | `string` | `''` | The value submitted when this option is selected. |
| `disabled` | `disabled` | `boolean` | `false` | Whether this option is disabled. |
| `label` | `label` | `string` | Text content | The display label. Defaults to the element's text content if not set. Used for filtering. |

### Slots

#### sys-combobox

| Slot | Description | Default content |
|------|-------------|-----------------|
| (default) | `sys-option` elements. | None |
| `prefix` | Content before the input (e.g., a search icon). | None |
| `suffix` | Content after the input (e.g., a dropdown indicator or clear button). | A chevron-down icon that rotates when open. |
| `no-results` | Content shown when filtering produces no matches. | `"No results found"` text. |
| `loading` | Content shown when `loading` is `true`. | A spinner with `"Loading..."` text. |

#### sys-option

| Slot | Description | Default content |
|------|-------------|-----------------|
| (default) | Option label content. | None |
| `prefix` | Content before the label (e.g., an icon or avatar). | None |
| `suffix` | Content after the label (e.g., a badge or description). | None |

### Parts

#### sys-combobox

| Part | Element | Description |
|------|---------|-------------|
| `wrapper` | `<div>` | Outer container wrapping the input area and dropdown. |
| `input-area` | `<div>` | The input area container (contains tags in multi-select mode and the text input). |
| `input` | `<input>` | The text input element. |
| `prefix` | `<span>` | Container for the prefix slot. |
| `suffix` | `<span>` | Container for the suffix slot. |
| `indicator` | `<span>` | The dropdown arrow indicator. |
| `clear-button` | `<button>` | Clear button (shown when a value is selected and input is not required). |
| `listbox` | `<div>` | The dropdown panel containing options. Uses the Popover API. |
| `no-results` | `<div>` | The "no results" message container. |
| `loading` | `<div>` | The loading indicator container. |
| `tag` | `<span>` | Selected value tag/chip in multi-select mode (rendered internally, one per selected value). |

### CSS Custom Properties

| Property | `@property` syntax | Default | Description |
|----------|-------------------|---------|-------------|
| `--sys-combobox-height` | `<length>` | Derived from `size` | Height of the input area (single mode). |
| `--sys-combobox-min-height` | `<length>` | Derived from `size` | Minimum height (multi mode, grows with tags). |
| `--sys-combobox-font-size` | `<length>` | `var(--sys-font-size-md)` | Input text font size. |
| `--sys-combobox-padding-x` | `<length>` | `var(--sys-spacing-md)` | Horizontal padding. |
| `--sys-combobox-padding-y` | `<length>` | `var(--sys-spacing-sm)` | Vertical padding. |
| `--sys-combobox-bg` | `<color>` | `var(--sys-color-surface)` | Background color. |
| `--sys-combobox-text-color` | `<color>` | `var(--sys-color-on-surface)` | Input text color. |
| `--sys-combobox-placeholder-color` | `<color>` | `var(--sys-color-on-surface-muted)` | Placeholder text color. |
| `--sys-combobox-border-color` | `<color>` | `var(--sys-color-border)` | Border color. |
| `--sys-combobox-border-width` | `<length>` | `1px` | Border width. |
| `--sys-combobox-border-radius` | `<length>` | `var(--sys-radius-default)` | Border radius. |
| `--sys-combobox-focus-ring-color` | `<color>` | `var(--sys-color-focus-ring)` | Focus ring color. |
| `--sys-combobox-error-color` | `<color>` | `var(--sys-color-danger)` | Border color in error state. |
| `--sys-combobox-disabled-opacity` | `<number>` | `0.5` | Opacity when disabled. |
| `--sys-combobox-listbox-bg` | `<color>` | `var(--sys-color-surface)` | Listbox background. |
| `--sys-combobox-listbox-border-color` | `<color>` | `var(--sys-color-border)` | Listbox border color. |
| `--sys-combobox-listbox-border-radius` | `<length>` | `var(--sys-radius-default)` | Listbox border radius. |
| `--sys-combobox-listbox-shadow` | `*` | `var(--sys-shadow-lg)` | Listbox box-shadow. |
| `--sys-combobox-listbox-max-height` | `<length>` | `300px` | Maximum height of the dropdown before scrolling. |
| `--sys-combobox-option-padding` | `<length>` | `var(--sys-spacing-sm) var(--sys-spacing-md)` | Option padding. |
| `--sys-combobox-option-hover-bg` | `<color>` | `var(--sys-color-surface-hover)` | Option hover/focus background. |
| `--sys-combobox-option-selected-bg` | `<color>` | `var(--sys-color-primary-subtle)` | Selected option background. |
| `--sys-combobox-tag-bg` | `<color>` | `var(--sys-color-neutral-subtle)` | Tag background in multi-select mode. |
| `--sys-combobox-tag-text` | `<color>` | `var(--sys-color-on-neutral-subtle)` | Tag text color. |
| `--sys-combobox-tag-radius` | `<length>` | `var(--sys-radius-sm)` | Tag border radius. |
| `--sys-combobox-tag-gap` | `<length>` | `var(--sys-spacing-2xs)` | Gap between tags. |

### Events

| Event | Detail Type | Bubbles | Composed | When Fired |
|-------|-------------|---------|----------|------------|
| `sys-change` | `{ value: string \| string[] }` | Yes | Yes | Fired when the selected value(s) change. For single-select, `value` is a string. For multi-select, `value` is an array. |
| `sys-input` | `{ query: string }` | Yes | Yes | Fired on every keystroke in the input. `query` is the current text. Use this for async filtering: listen for the event, fetch options, and update the DOM. |
| `sys-focus` | `void` | Yes | Yes | Fired when the input receives focus. |
| `sys-blur` | `void` | Yes | Yes | Fired when the combobox loses focus (after dropdown closes). |
| `sys-invalid` | `{ message: string }` | Yes | Yes | Fired when constraint validation fails. |
| `sys-open` | `void` | Yes | Yes | Fired when the dropdown opens. |
| `sys-close` | `void` | Yes | Yes | Fired when the dropdown closes. |

### ARIA

Implements the full **combobox** pattern (APG):

| Element | Attribute | Value |
|---------|-----------|-------|
| Input | `role` | `combobox` |
| Input | `aria-expanded` | `'true'` / `'false'` |
| Input | `aria-controls` | ID of the listbox element. |
| Input | `aria-activedescendant` | ID of the currently focused option. |
| Input | `aria-autocomplete` | `'list'` (when filtering is active), `'none'` (when `autocomplete="off"`). |
| Input | `aria-haspopup` | `'listbox'` |
| Input | `aria-required` | `'true'` (when `required`). |
| Input | `aria-invalid` | `'true'` (when `error` is `true` or validation fails). |
| Input | `aria-errormessage` | ID of the error message element. |
| Listbox | `role` | `listbox` |
| Listbox | `aria-multiselectable` | `'true'` (when `multiple`). |
| Option | `role` | `option` |
| Option | `aria-selected` | `'true'` / `'false'` |
| Option | `aria-disabled` | `'true'` (when option is disabled). |
| Tags (multi-select) | `role` | `group` (on the tag container). |
| Tag remove button | `aria-label` | `"Remove {label}"`. |

The component uses `delegatesFocus: true` on its shadow root so focusing the host element delegates to the internal `<input>`.

### Keyboard Interactions

**When input is focused (listbox closed):**

| Key | Action |
|-----|--------|
| `Down Arrow` | Open the listbox and move focus to the first option. |
| `Up Arrow` | Open the listbox and move focus to the last option. |
| `Enter` | If the input text matches an option, select it. Otherwise, in free mode, accept the current text value. |
| `Escape` | Clear the input text (if any). If already empty, blur. |
| `Alt+Down Arrow` | Open the listbox without moving option focus. |
| Printable characters | Type into the input, filtering the options. |

**When listbox is open:**

| Key | Action |
|-----|--------|
| `Down Arrow` | Move focus to the next option (wraps to first). |
| `Up Arrow` | Move focus to the previous option (wraps to last). |
| `Home` | Move focus to the first option. |
| `End` | Move focus to the last option. |
| `Enter` | Select the focused option. In single mode, close the listbox. In multi mode, toggle selection and keep the listbox open. |
| `Escape` | Close the listbox without changing the committed value. Return focus to the input. |
| `Tab` | Accept the focused option (if any), close the listbox, and move focus to the next element. |
| Printable characters | Continue typing in the input to refine the filter. |

**Multi-select tag navigation:**

| Key | Action |
|-----|--------|
| `Backspace` | When the input is empty and tags exist, focuses the last tag. A second `Backspace` removes it. |
| `Left Arrow` | When the input caret is at position 0, moves focus to the last tag. Arrow keys navigate between tags. |
| `Delete` | Removes the focused tag. |

### Form Participation

`sys-combobox` is a form-associated custom element:

- **Single select:** `setFormValue(this.value)` with the selected option's value string (or the free-text value in free mode).
- **Multi select:** Uses a `FormData` object: `const fd = new FormData(); values.forEach(v => fd.append(this.name, v)); setFormValue(fd)`.
- **`setValidity`:** Validates `required` (`valueMissing` when required and empty). In forced-selection mode, also validates that the value matches an option.
- **`formResetCallback`:** Resets to the initial `value` attribute.
- **`formStateRestoreCallback(state)`:** Restores the selected value(s).
- **`formDisabledCallback(disabled)`:** Updates disabled state.

### States

| State | Visual Treatment |
|-------|-----------------|
| Empty | Placeholder text visible, default border. |
| Filled (single) | Selected option label displayed in the input. |
| Filled (multi) | Selected options displayed as tags with a text input for adding more. |
| Focused | Focus ring visible. |
| Open | Listbox visible below the input. Indicator chevron rotated. |
| Loading | Spinner displayed in the listbox instead of options. |
| No results | "No results found" message in the listbox. |
| Error | Border color changes to error color. Error message visible. |
| Disabled | Reduced opacity. No interaction. |
| Readonly | Value visible but cannot be changed. Dropdown can open to view options but selection is prevented. |

### Forced Colors

```css
@media (forced-colors: active) {
  [part="wrapper"] {
    border: 2px solid ButtonText;
    background: Field;
    color: FieldText;
    forced-color-adjust: none;
  }
  [part="wrapper"]:focus-within {
    border-color: Highlight;
  }
  [part="listbox"] {
    border: 2px solid ButtonText;
    background: Field;
  }
  [part="tag"] {
    border: 1px solid ButtonText;
    background: ButtonFace;
    color: ButtonText;
  }
  sys-option[aria-selected="true"] {
    background: Highlight;
    color: HighlightText;
  }
}
```

### RTL Considerations

- Input text aligns to `inline-start`.
- Prefix is at `inline-start`, suffix/indicator at `inline-end`.
- Tags flow from `inline-start` with `flex-wrap: wrap`.
- Listbox aligns to the input's `inline-start` edge.
- Uses logical properties throughout (`padding-inline`, `margin-inline`).

### Usage Examples

**Basic autocomplete:**

```html
<sys-field label="Country">
  <sys-combobox name="country" placeholder="Search countries...">
    <sys-option value="us">United States</sys-option>
    <sys-option value="uk">United Kingdom</sys-option>
    <sys-option value="ca">Canada</sys-option>
    <sys-option value="au">Australia</sys-option>
    <sys-option value="de">Germany</sys-option>
    <sys-option value="fr">France</sys-option>
  </sys-combobox>
</sys-field>
```

**Forced selection:**

```html
<sys-field label="Timezone" required>
  <sys-combobox name="timezone" selection-mode="forced" required placeholder="Select timezone...">
    <sys-option value="utc">UTC</sys-option>
    <sys-option value="est">Eastern Time (EST)</sys-option>
    <sys-option value="cst">Central Time (CST)</sys-option>
    <sys-option value="pst">Pacific Time (PST)</sys-option>
  </sys-combobox>
</sys-field>
```

**Multi-select with tags:**

```html
<sys-field label="Assign team members">
  <sys-combobox name="members" multiple placeholder="Type to search...">
    <sys-option value="alice">Alice Johnson</sys-option>
    <sys-option value="bob">Bob Smith</sys-option>
    <sys-option value="carol">Carol Williams</sys-option>
    <sys-option value="dave">Dave Brown</sys-option>
  </sys-combobox>
</sys-field>
```

**Async loading:**

```html
<sys-field label="Search users">
  <sys-combobox
    id="user-search"
    name="user"
    autocomplete="off"
    placeholder="Type to search..."
    selection-mode="forced"
  ></sys-combobox>
</sys-field>

<script>
  const combobox = document.getElementById('user-search');
  let debounceTimer;

  combobox.addEventListener('sys-input', (e) => {
    clearTimeout(debounceTimer);
    combobox.loading = true;

    debounceTimer = setTimeout(async () => {
      const response = await fetch(`/api/users?q=${e.detail.query}`);
      const users = await response.json();

      // Clear existing options
      combobox.querySelectorAll('sys-option').forEach(o => o.remove());

      // Add new options
      users.forEach(user => {
        const option = document.createElement('sys-option');
        option.value = user.id;
        option.textContent = user.name;
        combobox.appendChild(option);
      });

      combobox.loading = false;
    }, 300);
  });
</script>
```

**With prefix icon:**

```html
<sys-combobox placeholder="Search..." autocomplete="startsWith">
  <sys-icon slot="prefix" name="search"></sys-icon>
  <sys-option value="a">Apple</sys-option>
  <sys-option value="b">Banana</sys-option>
  <sys-option value="c">Cherry</sys-option>
</sys-combobox>
```

**With option icons:**

```html
<sys-combobox name="status" placeholder="Set status" selection-mode="forced">
  <sys-option value="online">
    <sys-icon slot="prefix" name="circle-filled" style="color: green"></sys-icon>
    Online
  </sys-option>
  <sys-option value="away">
    <sys-icon slot="prefix" name="clock"></sys-icon>
    Away
  </sys-option>
  <sys-option value="busy">
    <sys-icon slot="prefix" name="minus-circle" style="color: red"></sys-icon>
    Do Not Disturb
  </sys-option>
</sys-combobox>
```

**Custom "no results" message:**

```html
<sys-combobox name="product" placeholder="Search products...">
  <span slot="no-results">
    No products found. <a href="/products/new">Create one?</a>
  </span>
  <sys-option value="widget">Widget</sys-option>
  <sys-option value="gadget">Gadget</sys-option>
</sys-combobox>
```

**With validation:**

```html
<form>
  <sys-field label="Category" required error-message="Please select a category">
    <sys-combobox
      name="category"
      required
      selection-mode="forced"
      placeholder="Choose a category..."
    >
      <sys-option value="tech">Technology</sys-option>
      <sys-option value="design">Design</sys-option>
      <sys-option value="business">Business</sys-option>
    </sys-combobox>
  </sys-field>
  <sys-button type="submit">Submit</sys-button>
</form>
```

**In a form with multi-select:**

```html
<form>
  <sys-field label="Skills" description="Select all that apply">
    <sys-combobox name="skills" multiple placeholder="Add skills...">
      <sys-option value="js">JavaScript</sys-option>
      <sys-option value="ts">TypeScript</sys-option>
      <sys-option value="py">Python</sys-option>
      <sys-option value="rs">Rust</sys-option>
      <sys-option value="go">Go</sys-option>
    </sys-combobox>
  </sys-field>
  <sys-button type="submit">Save</sys-button>
</form>
```

### Behavior Details

- **Popover API:** The listbox uses `popover="auto"` for light dismiss behavior and renders in the top layer, avoiding z-index issues. CSS anchor positioning aligns the listbox below the input with `position-try-fallbacks: flip-block` to flip above when space is insufficient. Falls back to JS positioning where anchor positioning is unsupported.
- **Filtering strategies:**
  - `startsWith`: Case-insensitive prefix match (`option.label.toLowerCase().startsWith(query.toLowerCase())`).
  - `contains`: Case-insensitive substring match (`option.label.toLowerCase().includes(query.toLowerCase())`).
  - `fuzzy`: Character subsequence match. Each character of the query must appear in the option label in order, but not necessarily contiguously. Matched characters are weighted by position (early matches score higher).
  - `off`: No built-in filtering. The consumer handles filtering externally via the `sys-input` event and manipulates the DOM (add/remove/show/hide `sys-option` elements).
- **Option visibility:** Filtered-out options are hidden via `display: none` but remain in the DOM. This preserves their position for keyboard navigation when the filter is cleared.
- **Single-select behavior:** Selecting an option populates the input with the option's label text and sets the internal value to the option's `value`. The listbox closes. If the user types text that does not match any option and `selection-mode` is `"forced"`, the input clears on blur.
- **Multi-select behavior:** Selected options appear as tags (small chips) in the input area. The text input shrinks to accommodate tags. Selecting an already-selected option deselects it (removes the tag). The listbox remains open after each selection. Tags have a remove button (x) that removes them individually.
- **Tag rendering in multi-select:** Tags are rendered inside the shadow DOM's `input-area` part. Each tag shows the option's label and a remove button. Tags use `--sys-combobox-tag-*` custom properties for styling. Removing a tag fires `sys-change` with the updated array of values.
- **Clear button:** Shown when a value is selected, the component is not `required`, and not `disabled`. Clicking clears the selection (and all tags in multi mode), fires `sys-change`, and focuses the input.
- **Loading state:** When `loading` is `true`, the listbox shows the `loading` slot content (default: spinner + "Loading..." text) instead of the "no results" message. Options that are already present remain visible (loading indicator appears below them).
- **Validation timing:** Same as `sys-input` -- validates on blur. After first blur, re-validates on each input change. In forced-selection mode, also validates that the committed value matches an option.
- **Focus management:** Focus always remains on the `<input>` element while the listbox is open. `aria-activedescendant` on the input references the visually highlighted option, providing screen reader feedback without moving DOM focus.
- **Scroll management:** When the active descendant changes via keyboard, the listbox scrolls to keep the active option visible using `scrollIntoView({ block: 'nearest' })`.

---

## Cross-Component Patterns

### Naming Convention

All components use the `sys-` prefix. Attributes use kebab-case. Properties use camelCase. Events use the `sys-` prefix with kebab-case (e.g., `sys-change`, `sys-remove`, `sys-page-change`).

### Custom Property Naming

All component-level CSS custom properties follow the pattern:

```
--sys-{component}-{property}
--sys-{component}-{variant}-{property}
--sys-{component}-{variant}-{property}-{state}
```

Examples:
- `--sys-progress-fill-color`
- `--sys-alert-error-bg`
- `--sys-tag-selected-bg`
- `--sys-toggle-item-hover-bg`

### Design Token Fallback Chain

Component custom properties fall back to semantic tokens, which fall back to primitive tokens:

```css
/* Component token -> Semantic token -> Primitive token */
background: var(--sys-alert-info-bg, var(--sys-color-info-subtle, oklch(0.95 0.03 240)));
```

### Reduced Motion

All components respect `prefers-reduced-motion` via system-level duration tokens:
- `sys-progress`: Indeterminate animation stops; static fill is displayed.
- `sys-skeleton`: Pulse/wave animation stops; static skeleton is displayed.
- `sys-alert`: Entry/exit transitions are instant (opacity only, no spatial movement).
- `sys-breadcrumb`: Ellipsis menu opens instantly.
- `sys-pagination`: No motion involved (buttons have no transition).
- `sys-tag`: Remove/add transitions are instant.
- `sys-toggle-group`: Selection state changes are instant.
- `sys-combobox`: Dropdown opens/closes instantly.

### RTL Support

All components use CSS logical properties exclusively:
- `padding-inline-start` / `padding-inline-end` instead of `padding-left` / `padding-right`.
- `margin-inline-start` / `margin-inline-end` instead of `margin-left` / `margin-right`.
- `border-start-start-radius` instead of `border-top-left-radius`.
- Flexbox and grid layouts auto-reverse in RTL.
- Directional icons (chevrons, arrows) use `flip-rtl` on `sys-icon`.

### Composition Patterns

These components compose naturally with the existing Systema components:

- **`sys-progress` inside `sys-card`:** Show upload or processing status within a card.
- **`sys-skeleton` matching `sys-card` layout:** Create card-shaped skeleton screens.
- **`sys-alert` inside `sys-dialog`:** Display errors or warnings within dialogs.
- **`sys-breadcrumb` with `sys-icon`:** Use icons as breadcrumb item prefixes or separators.
- **`sys-pagination` with `sys-card`:** Place pagination in a card footer for data tables.
- **`sys-tag` inside `sys-combobox`:** Multi-select combobox displays selected values as tags.
- **`sys-tag` inside `sys-card` footer:** Categorize card content with tag labels.
- **`sys-toggle-group` in toolbars:** Combine with `sys-button` and `sys-separator` for toolbar layouts.
- **`sys-combobox` with `sys-field`:** Wrap in `sys-field` for label, description, and error message.
- **`sys-combobox` with `sys-option`:** Shares the same `sys-option` component as `sys-select`.
