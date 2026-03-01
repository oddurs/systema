# Component Polish Sprint Plan

Multi-phase agentic sprint to bring every Systema component to best-in-class polish, informed by competitive analysis of Radix/shadcn, Shoelace/Web Awesome, and Adobe Spectrum.

---

## Phase P0: Infrastructure & Shared Patterns (Foundation Sprint)

Everything in this phase lifts all 30 components at once. Must land before component-level work begins.

### Team Structure

- 3 Builder Agents (animation system, focus controller, CSS parts/RTL)
- 1 Architect Agent (reviews API surface, ensures consistency)

---

### Task P0-A: Animation System

```
Title:        Build a Web Animations API registry with named presets
Depends on:   Nothing
Blocks:       All component animation work (P1–P4)

Motivation:
  Shoelace's setDefaultAnimation/setAnimation pattern is best-in-class.
  Systema currently uses ad-hoc CSS transitions per component.
  A centralized system lets consumers customize any animation globally
  or per-instance, and handles prefers-reduced-motion automatically.

Deliverables:
  packages/core/src/animation-registry.ts
    - setDefaultAnimation(componentTag, animationName, config)
    - setAnimation(element, animationName, config)
    - getAnimation(element, animationName) → { keyframes, options }
    - Config: { keyframes: Keyframe[], options: KeyframeAnimationOptions, rtlKeyframes?: Keyframe[] }
    - Built-in presets: fade-in, fade-out, scale-in, scale-out, slide-in-*, slide-out-*, shake, pulse
    - Auto-disable when prefers-reduced-motion: reduce
    - RTL-aware: rtlKeyframes auto-applied when dir="rtl"
  packages/core/src/mixins/animatable-mixin.ts
    - Mixin for SysBaseElement that adds animate(name) method
    - Returns a Promise<Animation> so callers can await completion
    - Integrates with the registry
  packages/core/src/animation-presets.ts
    - ~30 named presets (adapted from animate.css for Web Animations API)
    - Standard durations: fast=100ms, normal=200ms, slow=300ms
    - Standard easings: ease-out for entrances, ease-in for exits,
      cubic-bezier(0.16, 1, 0.3, 1) for elastic/spring

Acceptance Criteria:
  [ ] Registry supports global and per-instance overrides
  [ ] prefers-reduced-motion disables all animations
  [ ] RTL keyframes auto-applied
  [ ] animate() returns awaitable Promise
  [ ] 30+ presets available
  [ ] < 2 KB gzipped for the registry + presets
  [ ] Tests: 25+ (registry CRUD, reduced-motion, RTL, mixin integration)
```

---

### Task P0-B: RovingTabindexController

```
Title:        Build a Lit reactive controller for roving tabindex
Depends on:   Nothing
Blocks:       Tabs, Menu, Radio Group, Toggle Group, Action Group polish

Motivation:
  Spectrum's RovingTabindexController is the gold standard for composite
  widget focus management. Systema's components each roll their own
  keyboard navigation. A shared controller eliminates duplication and
  ensures consistent behavior.

Deliverables:
  packages/core/src/controllers/roving-tabindex-controller.ts
    - Lit ReactiveController implementing W3C ARIA roving tabindex
    - Navigation modes: horizontal, vertical, both, grid
    - Automatic tabindex management (one element at 0, rest at -1)
    - Arrow key navigation with Home/End support
    - Wrapping option (arrow past last → first)
    - Configurable callbacks: elements(), focusInIndex(), isFocusableElement()
    - Skip disabled elements automatically
    - Type-ahead character matching (configurable buffer timeout)

Acceptance Criteria:
  [ ] Works in horizontal, vertical, both, and grid modes
  [ ] Skips disabled elements
  [ ] Home/End jump to first/last
  [ ] Optional wrapping
  [ ] Type-ahead with configurable timeout (default 500ms)
  [ ] Tests: 20+ (all modes, wrapping, disabled skip, type-ahead)
```

---

### Task P0-C: CSS Parts Standardization

```
Title:        Audit and standardize ::part() exposure across all components
Depends on:   Nothing
Blocks:       Nothing (can be done incrementally)

Motivation:
  Shoelace exposes 5-17 parts per component. Systema exposes parts
  inconsistently. A generous, consistent parts API lets consumers
  deeply customize without forking.

Deliverables:
  docs/specs/css-parts-guide.md
    - Naming conventions (base, control, label, indicator, etc.)
    - State-variant parts: control--checked, control--indeterminate
    - Compound parts for nested components: tag__remove-button
    - Required parts per component category (form controls, overlays, etc.)
  Component updates (audit each component, add missing parts):
    - Form controls: base, form-control, form-control-label,
      form-control-input, form-control-help-text (consistent pattern)
    - Button: base, prefix, label, suffix, spinner, caret
    - Input: base, input, prefix, suffix, clear-button, password-toggle
    - Select: base, combobox, listbox, tags, tag, tag__remove, expand-icon
    - Dialog: base, overlay, panel, header, title, close-button, body, footer
    - All others: at minimum base + semantic children

Acceptance Criteria:
  [ ] Every component has at least 3 CSS parts
  [ ] Form controls share consistent part names
  [ ] State-variant parts documented
  [ ] All parts listed in component JSDoc / CEM
  [ ] Tests: part selectors work in tests (smoke test per component)
```

---

### Task P0-D: RTL & Logical Properties Audit

```
Title:        Ensure all components use CSS logical properties and support RTL
Depends on:   Nothing
Blocks:       Nothing

Motivation:
  Spectrum uses :host(:dir(rtl)) and logical properties throughout.
  Systema should use inline-start/end, block-start/end consistently
  and test all components in RTL.

Deliverables:
  - Audit all .styles.ts files: replace physical properties
    (margin-left → margin-inline-start, etc.)
  - Add :host(:dir(rtl)) overrides where logical properties alone
    aren't sufficient (e.g., icon mirroring, slider direction)
  - Add isLTR getter to SysBaseElement for JS-level direction checks
  - Add RTL Storybook decorator for testing

Acceptance Criteria:
  [ ] Zero physical direction properties in component styles
  [ ] All components render correctly in dir="rtl"
  [ ] Slider, Progress, Breadcrumb, Pagination reverse correctly
  [ ] RTL Storybook stories for all interactive components
```

---

### Task P0-E: Pending State Pattern

```
Title:        Add smart pending/loading pattern with configurable delay
Depends on:   P0-A (animation system)
Blocks:       Button, Select, Combobox loading improvements

Motivation:
  Spectrum's pending state with a 1-second delay before showing a
  spinner is brilliant UX. Fast operations never flash a spinner.

Deliverables:
  packages/core/src/mixins/pending-mixin.ts
    - pending boolean property
    - --sys-pending-delay CSS custom property (default 1000ms)
    - pending-label attribute for screen reader announcement
    - Shows spinner only after delay elapses
    - Preserves element width to prevent layout shift

Acceptance Criteria:
  [ ] Spinner only appears after --sys-pending-delay
  [ ] Width preserved during pending
  [ ] Screen reader announces pending-label
  [ ] prefers-reduced-motion respected
  [ ] Tests: 10+ (delay timing, width preservation, a11y)
```

---

### Task P0-F: Overlay Lifecycle Events

```
Title:        Standardize overlay open/close lifecycle events
Depends on:   P0-A (animation system)
Blocks:       Dialog, Popover, Tooltip, Select, Menu, Toast, Combobox

Motivation:
  Shoelace's paired lifecycle events (sl-show / sl-after-show,
  sl-hide / sl-after-hide) let consumers hook into before/after
  animation timing. Systema currently fires events inconsistently.

Deliverables:
  packages/core/src/mixins/overlay-mixin.ts
    - sys-show (cancelable, fires before open animation)
    - sys-after-show (fires after open animation completes)
    - sys-hide (cancelable, fires before close animation)
    - sys-after-hide (fires after close animation completes)
    - sys-request-close (cancelable, with source: 'close-button' | 'keyboard' | 'backdrop')
    - Deny-close visual feedback when sys-request-close is cancelled

Acceptance Criteria:
  [ ] All overlay components emit all 5 events
  [ ] Cancelling sys-show prevents opening
  [ ] Cancelling sys-request-close triggers deny-close animation
  [ ] sys-after-show fires only after animation completes
  [ ] Tests: 15+ (event timing, cancellation, deny-close)
```

---

## Phase P1: Form Component Polish (Sprint 1)

All form components reach parity with Shoelace/Spectrum quality.

### Team Structure

- 4 Builder Agents (2 components each)
- 1 Test Agent (cross-component form integration)

---

### Task P1-A: Button Polish

```
Title:        Polish button to best-in-class micro-interactions
Depends on:   P0-A, P0-C, P0-E
Blocks:       Nothing

Changes:
  Animations:
    - Add transform: scale(0.97) on :active for tactile press feedback
    - Add subtle box-shadow depth decrease on :active
    - Animate loading spinner entrance (fade-in 150ms)
    - Animate icon slot transitions

  States:
    - Adopt pending mixin (smart delay before spinner shows)
    - Add icon-only mode: square aspect ratio, centered icon
    - Add text truncation with ellipsis for overflow

  CSS Parts: base, prefix, label, suffix, spinner, caret
  CSS Custom Properties:
    --sys-button-press-scale: 0.97
    --sys-button-transition-duration: 100ms
    --sys-button-spinner-delay: 1000ms (via pending mixin)

  Accessibility:
    - Spinner has aria-hidden, pending-label announced via live region

Tests: 10 new tests (press scale, pending delay, icon-only, truncation)
```

---

### Task P1-B: Input Polish

```
Title:        Polish input with animations and enhanced affordances
Depends on:   P0-A, P0-C
Blocks:       Nothing

Changes:
  Animations:
    - Clear button: fade-in/scale-in 150ms on appear, fade-out on disappear
    - Password toggle: smooth icon crossfade 150ms
    - Focus ring: cubic-bezier(0.16, 1, 0.3, 1) easing for snappier feel
    - Error state: border-color transition 200ms + subtle shake animation
    - Validation icon entrance: scale-in from center

  Features:
    - Auto-supply search icon for type="search"
    - Character count display (optional, shows "42/100" near maxlength)
    - Number input: custom styled increment/decrement buttons

  CSS Parts: base, input, prefix, suffix, clear-button, password-toggle,
             character-count
  CSS Custom Properties:
    --sys-input-focus-transition: 150ms
    --sys-input-error-shake-duration: 300ms

Tests: 12 new tests (animations await, character count, search icon, number buttons)
```

---

### Task P1-C: Select Polish

```
Title:        Polish select with dropdown animation and refined interactions
Depends on:   P0-A, P0-B, P0-C, P0-F
Blocks:       Nothing

Changes:
  Animations:
    - Dropdown: slide-down + fade-in 150ms on open, reverse on close
    - Chevron: smooth 200ms rotation (already partially done)
    - Multi-select tags: scale-in on add, fade-out + collapse on remove
    - Active option: subtle background transition 100ms

  Features:
    - Option group support (<sys-option-group label="Category">)
    - Clear-all button for multi-select
    - Searchable visual indicator (magnifying glass icon when searchable)
    - Dynamic listbox height (max 8 visible items, then scroll)
    - Scroll-into-view for active descendant

  Keyboard:
    - Type-ahead visual feedback (show typed characters briefly)
    - Page Up/Down for large lists

  CSS Parts: base, combobox, display, listbox, option, tag, tag__remove,
             clear-button, expand-icon, search-input
  CSS Custom Properties:
    --sys-select-dropdown-duration: 150ms
    --sys-select-max-visible-items: 8

Tests: 15 new tests (dropdown animation, option groups, clear-all, type-ahead display)
```

---

### Task P1-D: Checkbox & Switch Polish

```
Title:        Polish checkbox and switch with refined state transitions
Depends on:   P0-A, P0-C
Blocks:       Nothing

Changes (Checkbox):
  Animations:
    - Check mark: draw-in SVG stroke animation 150ms (not instant appear)
    - Indeterminate dash: morph from check to dash animation
    - Focus ring: spring easing
    - Error state: subtle border pulse

  CSS Parts: base, control, control--checked, control--indeterminate,
             checked-icon, indeterminate-icon, label, help-text

Changes (Switch):
  Animations:
    - Thumb: spring physics slide (cubic-bezier(0.34, 1.56, 0.64, 1))
    - Track color: smooth 200ms transition
    - Pressed state: thumb squish (scaleX 1.1) during drag
    - Focus ring: spring easing

  CSS Parts: base, control, thumb, label, help-text
  CSS Custom Properties:
    --sys-switch-thumb-transition: 200ms cubic-bezier(0.34, 1.56, 0.64, 1)
    --sys-switch-width, --sys-switch-height, --sys-switch-thumb-size

Tests: 10 new tests (check draw animation, switch spring, indeterminate morph)
```

---

### Task P1-E: Slider Polish

```
Title:        Polish slider with track interaction and range support
Depends on:   P0-A, P0-C
Blocks:       Nothing

Changes:
  Animations:
    - Thumb hover: scale 1.2 (up from 1.15) with spring easing
    - Thumb active/drag: scale 1.25 + elevated shadow
    - Fill bar: disable transition during drag, enable on keyboard/click
    - Step snap: subtle tick when snapping (optional haptic-like feedback via scale pulse)
    - Value tooltip: fade-in 100ms on hover/focus, fade-out on blur

  Features:
    - Track click to position (click anywhere on track → thumb jumps)
    - Tick marks: visual step indicators (optional, via show-ticks)
    - Range mode: two thumbs for min/max selection
    - Vertical orientation support
    - Intl.NumberFormat for locale-aware value display
    - Double-click / Escape to reset to default-value (Spectrum pattern)

  CSS Parts: base, track, fill, thumb, tick, value-display
  CSS Custom Properties:
    --sys-slider-thumb-size, --sys-slider-track-height
    --sys-slider-thumb-hover-scale: 1.2
    --sys-slider-fill-color, --sys-slider-track-color

Tests: 15 new tests (track click, range, ticks, vertical, reset, Intl format)
```

---

### Task P1-F: Textarea Polish

```
Title:        Polish textarea with refined auto-resize and character count
Depends on:   P0-A, P0-C
Blocks:       Nothing

Changes:
  Animations:
    - Auto-resize: smooth height transition 150ms (not jumpy)
    - Focus ring: match input easing
    - Error state: animated border + shake

  Features:
    - Character count always visible when maxlength set (shows "42/100")
    - Counter color changes to warning at 90%, error at 100%
    - Resize handle custom styling

  CSS Parts: base, textarea, character-count, help-text

Tests: 8 new tests (auto-resize smoothness, counter colors, resize handle)
```

---

### Task P1-G: Radio Group & Field Polish

```
Title:        Polish radio group and field wrapper
Depends on:   P0-A, P0-B, P0-C
Blocks:       Nothing

Changes (Radio Group):
  - Adopt RovingTabindexController (replace custom keyboard handling)
  - Radio dot: scale-in animation 150ms on check
  - Wrapping arrow key navigation (past last → first)
  - Focus ring: spring easing

Changes (Field):
  - Error message: slide-down + fade-in entrance animation
  - Help text → error text: crossfade transition
  - Required indicator: subtle pulse on first validation fail
  - Animate label color change on error

  CSS Parts (Radio): base, control, control--checked, dot, label
  CSS Parts (Field): base, label, required-indicator, input-wrapper,
                     help-text, error-text

Tests: 10 new tests (roving tabindex, radio animation, field error transition)
```

---

### Task P1-H: Combobox Polish

```
Title:        Polish combobox with refined dropdown and filtering UX
Depends on:   P0-A, P0-B, P0-C, P0-F
Blocks:       Nothing

Changes:
  Animations:
    - Dropdown: slide-down + fade-in (match select)
    - Filter results: fade-in staggered (50ms delay per item, max 5)
    - Create option: highlight flash on creation
    - Tags (multi): scale-in/fade-out animations

  Features:
    - Empty state message when no options match filter
    - Loading state for async option fetching
    - Option virtualization for 1000+ items
    - Highlight matching text in filtered options
    - Allowed-keys regex filter (Spectrum pattern)

  CSS Parts: base, input, listbox, option, tag, tag__remove,
             clear-button, expand-icon, empty-message

Tests: 12 new tests (filter animation, empty state, highlight, async loading)
```

---

## Phase P2: Overlay & Navigation Polish (Sprint 2)

### Team Structure

- 3 Builder Agents (dialog/popover, tooltip/toast, tabs/menu/accordion)
- 1 Test Agent (overlay interaction integration)

---

### Task P2-A: Dialog Polish

```
Title:        Polish dialog with refined animations and deny-close feedback
Depends on:   P0-A, P0-C, P0-F
Blocks:       Nothing

Changes:
  Animations:
    - Open: scale from 0.95 + fade 150ms with cubic-bezier(0.16, 1, 0.3, 1)
    - Close: scale to 0.95 + fade 100ms with ease-in
    - Backdrop: fade 200ms (slightly slower than panel for layered feel)
    - Deny-close: shake/pulse animation when sys-request-close cancelled
      (Shoelace dialog.denyClose pattern)
    - Stacked dialogs: slight scale-down (0.97) of background dialog

  Features:
    - Scroll shadow indicators (top/bottom gradient when body scrolls)
    - Size presets: sm (28rem), md (32rem), lg (40rem), xl (48rem), full
    - Fullscreen mode on mobile (< 640px)
    - Stacking z-index manager for nested dialogs

  CSS Parts: base, overlay, panel, header, header-actions, title,
             close-button, body, footer
  CSS Custom Properties:
    --sys-dialog-width, --sys-dialog-max-height
    --sys-dialog-open-duration: 150ms
    --sys-dialog-close-duration: 100ms
    --sys-dialog-header-padding, --sys-dialog-body-padding, --sys-dialog-footer-padding

Tests: 12 new tests (deny-close animation, stacking, scroll shadows, fullscreen)
```

---

### Task P2-B: Popover Polish

```
Title:        Polish popover with collision detection and hover bridge
Depends on:   P0-A, P0-C, P0-F
Blocks:       Nothing

Changes:
  Animations:
    - Open: scale from 0.95 + fade 150ms, origin from anchor direction
    - Close: fade 100ms
    - Arrow: smooth repositioning transition

  Features:
    - Hover bridge (Shoelace pattern): invisible SVG polygon fills the
      gap between trigger and popover, preventing pointer-leave on gap cross
    - Collision detection: auto-flip to opposite side when viewport edge hit
    - Virtual anchor support: anchor to { getBoundingClientRect() } objects
    - Auto-size: shrink popover width/height to fit viewport
    - GPU-accelerated positioning (translateZ for layer promotion)

  CSS Parts: base, arrow, body
  CSS Custom Properties:
    --sys-popover-arrow-size, --sys-popover-arrow-color
    --sys-popover-offset, --sys-popover-z-index

Tests: 12 new tests (hover bridge, collision flip, virtual anchor, auto-size)
```

---

### Task P2-C: Tooltip Polish

```
Title:        Polish tooltip with warmup/cooldown and collision avoidance
Depends on:   P0-A, P0-C
Blocks:       Nothing

Changes:
  Animations:
    - Show: scale from 0.9 + fade 100ms (fast and crisp)
    - Hide: fade 75ms (faster than show for snappy dismissal)
    - Transform origin follows placement direction

  Features:
    - Warmup/cooldown (Spectrum pattern): 1000ms delay before first tooltip,
      then instant for subsequent, 1000ms cooldown after all close
    - Collision avoidance: auto-flip when near viewport edge
    - Rich tooltip mode: focusable content inside tooltip (links, buttons)
    - Max-width customizable via CSS property
    - Semantic variants: neutral (default), info, success, warning, error

  CSS Parts: base, body, arrow
  CSS Custom Properties:
    --sys-tooltip-show-delay, --sys-tooltip-hide-delay
    --sys-tooltip-max-width, --sys-tooltip-z-index
    --sys-tooltip-warmup: 1000ms
    --sys-tooltip-cooldown: 1000ms

Tests: 12 new tests (warmup/cooldown timing, collision flip, rich content, variants)
```

---

### Task P2-D: Toast Polish

```
Title:        Polish toast with stacking, progress indicator, and smart timing
Depends on:   P0-A, P0-C, P0-F
Blocks:       Nothing

Changes:
  Animations:
    - Enter: slide-in from configurable direction + fade 200ms
    - Exit: slide-out + fade + height collapse 200ms
    - Stacking: smooth reposition transition when toasts above are dismissed
    - Action button: press feedback (scale 0.97)

  Features:
    - Toast stacking manager in provider (max visible limit, queue overflow)
    - Position options: top-start, top-center, top-end, bottom-start,
      bottom-center, bottom-end
    - Countdown progress bar (thin bar at bottom showing remaining time)
    - Reading-time formula: max(6000ms, baseMs + wordCount * 80ms)
    - Pause indicator: progress bar animation pauses on hover
    - Queue limit (default 5, oldest dismissed when exceeded)
    - Swipe to dismiss on touch devices

  CSS Parts: base, icon, message, action, close-button, progress-bar
  CSS Custom Properties:
    --sys-toast-max-visible: 5
    --sys-toast-offset: 1rem
    --sys-toast-gap: 0.5rem

Tests: 15 new tests (stacking, progress bar, reading-time, queue limit, swipe)
```

---

### Task P2-E: Tabs Polish

```
Title:        Polish tabs with sliding indicator and scroll management
Depends on:   P0-A, P0-B, P0-C
Blocks:       Nothing

Changes:
  Animations:
    - Active indicator: smooth sliding underline that follows the active tab
      (calculate width + left from getBoundingClientRect, animate with
      Web Animations API, 200ms ease-out)
    - Tab panel transition: fade crossfade 150ms between panels
    - Tab close: width collapse + fade-out 150ms
    - Initial load: indicator slides from left edge to active tab

  Features:
    - Adopt RovingTabindexController
    - Scroll overflow: scroll buttons (← →) at edges when tabs overflow
    - Scroll-into-view: auto-scroll selected tab into viewport
    - Scroll fade indicators: gradient overlay at edges showing more content
    - Responsive: collapse to dropdown menu at breakpoint (optional)

  CSS Parts: base, nav, tab-list, active-indicator, body, scroll-button,
             scroll-button--start, scroll-button--end
  CSS Custom Properties:
    --sys-tabs-indicator-color, --sys-tabs-indicator-height
    --sys-tabs-indicator-transition: 200ms ease-out
    --sys-tabs-scroll-button-size

Tests: 12 new tests (indicator sliding, scroll buttons, panel crossfade, close animation)
```

---

### Task P2-F: Menu Polish

```
Title:        Polish menu with refined keyboard nav and submenu transitions
Depends on:   P0-A, P0-B, P0-C, P0-F
Blocks:       Nothing

Changes:
  Animations:
    - Menu open: scale-in from anchor direction 150ms
    - Submenu: slide-in from parent side 150ms
    - Item hover: background-color transition 75ms (fast)
    - Item press: subtle darken 50ms

  Features:
    - Adopt RovingTabindexController
    - Type-ahead with visual feedback (brief flash of typed chars)
    - Submenu open delay: 200ms hover before opening (prevent accidental)
    - Submenu hover bridge (prevent pointer gap issue)
    - Numpad key support for items with numeric shortcuts
    - Danger variant for destructive menu items (red styling)

  CSS Parts: base, item, item__prefix, item__label, item__suffix,
             group, group__label, separator, submenu-icon

Tests: 10 new tests (submenu delay, type-ahead display, danger variant, numpad)
```

---

### Task P2-G: Accordion Polish

```
Title:        Polish accordion with smooth height animation
Depends on:   P0-A, P0-C
Blocks:       Nothing

Changes:
  Animations:
    - Expand: animate to height: auto using Web Animations API
      (measure scrollHeight, animate from 0, set auto on finish)
    - Collapse: reverse (capture current height, animate to 0)
    - Chevron: smooth 200ms rotation
    - Content fade: 100ms fade-in after height animation completes

  Features:
    - Heading levels (h2–h6) configurable per item
    - Compact/spacious density variants
    - Custom expand/collapse icon slots

  CSS Parts: base, item, header, trigger, icon, content, body
  CSS Custom Properties:
    --sys-accordion-transition-duration: 250ms
    --sys-accordion-header-padding
    --sys-accordion-content-padding

Tests: 8 new tests (height animation, heading levels, density variants)
```

---

## Phase P3: Data Display & Utility Polish (Sprint 3)

### Team Structure

- 3 Builder Agents (badge/avatar/tag, card/separator/progress/skeleton, breadcrumb/pagination/toggle-group)
- 1 Test Agent

---

### Task P3-A: Badge & Tag Polish

```
Title:        Polish badge and tag with animations and interaction refinement
Depends on:   P0-A, P0-C
Blocks:       Nothing

Changes (Badge):
  Animations:
    - Count change: number tick animation (old number slides out, new slides in)
    - Pulse: subtle scale pulse for notification badges (like Shoelace)
    - Entrance: scale-in from center when first appearing
  Features:
    - Positioned mode: absolute position on parent (top-right corner, configurable)
    - Max count with "99+" overflow display

Changes (Tag):
  Animations:
    - Remove: scale-out + fade 150ms
    - Add (in tag-group): scale-in + fade 150ms
  Features:
    - Truncation with tooltip on overflow
    - Tag group keyboard nav: arrow keys between tags, Backspace to remove

  CSS Parts (Badge): base, content
  CSS Parts (Tag): base, content, remove-button

Tests: 10 new tests (count animation, pulse, tag remove animation, tag-group keyboard)
```

---

### Task P3-B: Avatar Polish

```
Title:        Polish avatar with image loading states and group overlap
Depends on:   P0-A, P0-C
Blocks:       Nothing

Changes:
  Animations:
    - Image load: fade-in 200ms from placeholder/initials
    - Status badge: scale-in with spring easing
    - Error fallback: crossfade from broken image to initials

  Features:
    - Lazy loading: loading="lazy" support for images
    - Avatar group: overlapping stack with "+N" overflow badge
    - Exponential sizing scale (Spectrum pattern): 16, 20, 24, 28, 32,
      40, 48, 56, 64, 80, 96 (not just sm/md/lg)
    - Decorative mode: aria-hidden for purely visual avatars

  CSS Parts: base, image, initials, status, fallback-icon
  CSS Custom Properties:
    --sys-avatar-size, --sys-avatar-border-radius
    --sys-avatar-group-offset: -0.5rem

Tests: 8 new tests (image fade, error fallback crossfade, group overflow count)
```

---

### Task P3-C: Card Polish

```
Title:        Polish card with interaction states and selection mode
Depends on:   P0-A, P0-C
Blocks:       Nothing

Changes:
  Animations:
    - Interactive hover: subtle translateY(-2px) + shadow elevation 200ms
    - Interactive press: translateY(0) + shadow decrease 100ms
    - Selection: checkbox fade-in on hover, checked state transition

  Features:
    - Selection mode: card acts as toggle with checkbox indicator (Spectrum)
    - Horizontal layout variant
    - Image slot with aspect ratio preservation
    - Quiet variant (no border, minimal shadow)

  CSS Parts: base, header, body, footer, image, media
  CSS Custom Properties:
    --sys-card-padding, --sys-card-border-radius
    --sys-card-shadow, --sys-card-hover-shadow
    --sys-card-hover-translate: -2px

Tests: 8 new tests (hover elevation, selection toggle, horizontal layout, quiet)
```

---

### Task P3-D: Progress & Skeleton Polish

```
Title:        Polish progress bar and skeleton with refined animations
Depends on:   P0-A, P0-C
Blocks:       Nothing

Changes (Progress):
  Animations:
    - Determinate: smooth value transition 300ms (bar width animates)
    - Indeterminate: refined animation (two-bar pattern like Material)
    - RTL: fill direction reverses correctly
    - Value label: fade-in on hover/focus

  Features:
    - Side label option (value displayed next to bar)
    - Static-color variant for use on colored backgrounds
    - Circular/ring variant

  CSS Parts (Progress): base, track, fill, label
  CSS Custom Properties:
    --sys-progress-height, --sys-progress-border-radius
    --sys-progress-track-color, --sys-progress-fill-color

Changes (Skeleton):
  Animations:
    - Three modes: none, pulse (opacity), sheen (sliding gradient)
    - Sheen: 1.5s infinite linear, gradient at 30° angle
    - Pulse: 2s infinite ease-in-out opacity oscillation
  Features:
    - Shape variants: rectangle, circle, text (multi-line with varying widths)
    - Custom clip-path support for complex shapes

  CSS Parts (Skeleton): base
  CSS Custom Properties:
    --sys-skeleton-border-radius
    --sys-skeleton-color, --sys-skeleton-sheen-color

Tests: 10 new tests (progress transition, circular, skeleton sheen, shapes)
```

---

### Task P3-E: Breadcrumb & Pagination Polish

```
Title:        Polish breadcrumb and pagination with refined interactions
Depends on:   P0-A, P0-C
Blocks:       Nothing

Changes (Breadcrumb):
  Animations:
    - Collapse/expand: items fade-in/out + width transition
    - Separator: subtle fade-in with stagger delay
  Features:
    - max-visible-items with smart overflow (always show first + last)
    - Overflow menu (click "..." to see collapsed items in dropdown)
    - Responsive: auto-collapse based on container width
    - Root slot: always-visible first item (Spectrum pattern)

Changes (Pagination):
  Animations:
    - Page change: active button slides indicator
    - Disabled state transition on prev/next buttons
  Features:
    - Compact mode: "Page 3 of 10" with prev/next only
    - Responsive: auto-switch to compact below breakpoint

  CSS Parts (Breadcrumb): base, list, item, separator, overflow-button
  CSS Parts (Pagination): base, button, button--active, prev, next,
                          first, last, ellipsis

Tests: 10 new tests (overflow menu, responsive collapse, compact mode)
```

---

### Task P3-F: Separator, Toggle Group, Alert, Visually Hidden Polish

```
Title:        Polish remaining components
Depends on:   P0-A, P0-B, P0-C
Blocks:       Nothing

Changes (Separator):
  - Three sizes: sm (1px), md (2px), lg (4px) with semantic meaning
  - Decorative mode (role="none") vs structural (role="separator")
  - Static-color variant for use on colored backgrounds
  - Content slot for inline labels ("OR" divider)

Changes (Toggle Group):
  - Adopt RovingTabindexController
  - Active indicator: sliding background (like tabs indicator but filled)
  - Pressed feedback: scale 0.97 on press
  - Compact and justified layout modes

Changes (Alert):
  - Enter animation: slide-down + fade 200ms
  - Dismiss animation: height collapse + fade 200ms
  - Countdown bar for auto-dismissible alerts (Shoelace pattern)
  - Prominent action button slot

Changes (Visually Hidden):
  - No changes needed (utility component, already correct)

Tests: 10 new tests (separator sizes, toggle indicator, alert countdown)
```

---

## Phase P4: Cross-Cutting Integration & Final Polish (Sprint 4)

### Team Structure

- 2 Builder Agents (theme integration, documentation)
- 1 Test Agent (integration testing, visual regression)
- 1 Architect Agent (API review, breaking change audit)

---

### Task P4-A: Theme System & color-mix() / light-dark() Adoption

```
Title:        Adopt modern CSS color functions across all components
Depends on:   P1–P3 complete
Blocks:       Nothing

Changes:
  - Replace manual dark theme overrides with light-dark() where supported
  - Use color-mix(in oklch, ...) for hover/active state color derivation
    (instead of separate tokens for every state)
  - Add forced-colors support audit for all components
  - Container query adoption where it improves responsive behavior

Deliverables:
  - Updated token system with light-dark() support
  - Component style updates using color-mix()
  - Documentation of new color patterns
```

---

### Task P4-B: Visual Regression Testing Setup

```
Title:        Set up visual regression testing with Playwright
Depends on:   P1–P3 complete
Blocks:       Nothing

Deliverables:
  - Playwright visual comparison tests for every component
  - Snapshots for: default, hover, focus, active, disabled, error states
  - Light and dark theme snapshots
  - LTR and RTL snapshots
  - Mobile viewport snapshots
  - CI integration for visual diff on PRs
```

---

### Task P4-C: Performance Audit

```
Title:        Audit and optimize component performance
Depends on:   P1–P3 complete
Blocks:       Nothing

Checks:
  - Bundle size per component (target: < 5 KB gzipped each)
  - First paint timing with 50 components on page
  - Animation frame rate (target: 60fps for all animations)
  - Memory: no leaks on mount/unmount cycles
  - Reflow: minimize layout thrashing in animations
  - Lazy rendering for off-screen components
```

---

### Task P4-D: Storybook & Documentation Refresh

```
Title:        Update all stories and docs to showcase new polish
Depends on:   P1–P3 complete
Blocks:       Nothing

Deliverables:
  - Updated Storybook stories showing all new animations/states
  - Interactive animation playground (adjust easing, duration)
  - CSS parts reference table per component
  - CSS custom properties reference table per component
  - Migration notes for any API changes
  - Before/after comparison demos
```

---

### Task P4-E: Accessibility Audit

```
Title:        Full accessibility audit with axe-core and manual testing
Depends on:   P1–P3 complete
Blocks:       Nothing

Checks:
  - axe-core automated scan on every Storybook story
  - Keyboard-only navigation test for every interactive component
  - Screen reader testing (VoiceOver + NVDA at minimum)
  - Focus order verification
  - Color contrast verification in all themes
  - Reduced motion verification (all animations disabled)
  - High contrast mode verification (forced-colors)
```

---

## Sprint Summary

| Phase | Sprint | Focus | Tasks | Parallel Agents |
|-------|--------|-------|-------|-----------------|
| **P0** | Foundation | Shared infra (animation, focus, parts, RTL) | 6 tasks | 3 builders + 1 architect |
| **P1** | Sprint 1 | Form components (button → combobox) | 8 tasks | 4 builders + 1 tester |
| **P2** | Sprint 2 | Overlays & navigation (dialog → accordion) | 7 tasks | 3 builders + 1 tester |
| **P3** | Sprint 3 | Data display & utilities (badge → alert) | 6 tasks | 3 builders + 1 tester |
| **P4** | Sprint 4 | Cross-cutting (theme, testing, perf, a11y) | 5 tasks | 2 builders + 1 tester + 1 architect |
| **Total** | | | **32 tasks** | |

### Dependency Graph

```
P0-A (Animation) ──┬── P0-E (Pending) ──── P1-A (Button)
                   ├── P0-F (Overlay) ──── P1-C, P1-H, P2-A, P2-B, P2-D, P2-F
                   ├── P1-B, P1-D, P1-E, P1-F
                   └── P2-C, P2-E, P2-G, P3-*

P0-B (Roving) ─────┬── P1-C (Select)
                   ├── P1-G (Radio)
                   ├── P2-E (Tabs)
                   ├── P2-F (Menu)
                   └── P3-F (Toggle Group)

P0-C (CSS Parts) ── All P1/P2/P3 tasks (non-blocking, can merge incrementally)

P0-D (RTL) ──────── Non-blocking, audit can run parallel to any phase

P1–P3 ──────────── P4-* (cross-cutting depends on component work being done)
```

### Quality Bar Per Component

Every component must meet ALL of these after polish:

```
[ ] Entrance/exit animations with Web Animations API (via registry)
[ ] prefers-reduced-motion disables all motion
[ ] forced-colors: active support (high contrast)
[ ] ≥ 3 CSS ::part() selectors documented
[ ] Key CSS custom properties for consumer customization
[ ] RTL renders correctly (logical properties, :dir(rtl))
[ ] Focus-visible styling with spring easing
[ ] Keyboard navigation complete per WAI-ARIA APG
[ ] All states polished: default, hover, focus, active, disabled, error, loading
[ ] Storybook stories updated with new features
[ ] Tests cover new behavior (animation awaits, keyboard, states)
[ ] Bundle size < 5 KB gzipped
[ ] 60fps animation performance
```
