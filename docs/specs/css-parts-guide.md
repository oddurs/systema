# CSS `::part()` Naming Conventions

Standard naming rules for CSS shadow parts across all Systema components.

## General Rules

1. **`base`** is the outermost semantic wrapper in every component's shadow DOM.
2. Part names use **kebab-case** (e.g., `close-button`, `form-control`).
3. Sub-components of a part use **BEM-like double-underscore** (e.g., `tag__remove-button`).
4. State-variant parts append **double-dash** (e.g., `control--checked`, `control--indeterminate`).
5. Every component exposes **at minimum 3 parts**.
6. All parts must be listed in the component's JSDoc `@csspart` tags.

## Required Parts by Category

### All Components

| Part | Description |
|------|-------------|
| `base` | Outermost wrapper element in the shadow root |

### Form Controls

Shared pattern for `sys-input`, `sys-textarea`, `sys-select`, `sys-combobox`, `sys-checkbox`, `sys-switch`, `sys-radio-group`, `sys-slider`:

| Part | Description |
|------|-------------|
| `base` | Outermost wrapper |
| `form-control` | The interactive control element (input, textarea, etc.) |
| `form-control-label` | Label element, if applicable |
| `form-control-help-text` | Help or description text |

Components may extend this pattern with control-specific parts (e.g., `clear-button`, `password-toggle`, `thumb`, `track`, `fill`).

### Buttons

| Part | Description |
|------|-------------|
| `base` | The `<button>` or `<a>` element |
| `prefix` | Icon or content before the label |
| `label` | The button's text label |
| `suffix` | Icon or content after the label |
| `spinner` | Loading spinner (visible when `loading`) |
| `caret` | Dropdown caret (if applicable) |

### Overlays (Dialog, Popover, Tooltip, Toast)

| Part | Description |
|------|-------------|
| `base` | Outermost wrapper |
| `overlay` | Backdrop overlay (dialog, modal) |
| `panel` | Content panel |
| `body` | Body/content area |
| `arrow` | Positioning arrow (popover, tooltip) |

### Navigation (Tabs, Menu, Accordion, Breadcrumb, Pagination)

| Part | Description |
|------|-------------|
| `base` | Outermost wrapper |
| `nav` | Navigation container (breadcrumb, pagination) |
| `list` | List container for items |

### Data Display (Badge, Tag, Avatar, Card, Progress, Skeleton)

| Part | Description |
|------|-------------|
| `base` | Outermost wrapper |
| `content` | Primary content area |

## Component Part Reference

### sys-button
`base`, `prefix`, `label`, `suffix`, `spinner`

### sys-input
`base`, `input`, `prefix`, `suffix`, `clear-button`, `password-toggle`

### sys-textarea
`base`, `textarea`, `counter`

### sys-select
`base`, `trigger`, `display-value`, `listbox`, `search-input`, `chevron`

### sys-combobox
`base`, `input`, `tag`, `listbox`, `option`, `create-option`, `loading-indicator`, `chevron`

### sys-checkbox
`base`, `control`, `indicator`, `label`

### sys-switch
`base`, `control`, `track`, `thumb`, `label`

### sys-radio-group
`base`

### sys-radio
`base`, `control`, `indicator`, `label`

### sys-slider
`base`, `track`, `fill`, `thumb`, `value-display`

### sys-field
`base`, `label`, `required-indicator`, `content`, `description`, `error`

### sys-dialog
`base`, `panel`, `header`, `header-actions`, `close-button`, `body`, `footer`

### sys-popover
`base`, `body`, `arrow`

### sys-tooltip
`base`, `body`, `arrow`

### sys-toast
`base`, `icon`, `message`, `action`, `close-button`

### sys-toast-provider
`base`

### sys-tabs
`base`, `tab-list`

### sys-tab
`base`, `close-button`

### sys-tab-panel
`base`

### sys-accordion
`base`

### sys-accordion-item
`base`, `header`, `header-content`, `indicator`, `body`

### sys-menu
`base`

### sys-menu-item
`base`, `check-indicator`, `submenu-arrow`

### sys-menu-group
`base`, `group-label`

### sys-menu-separator
`base`

### sys-badge
`base`, `content`, `remove-button`

### sys-tag
`base`, `icon`, `content`, `remove-button`

### sys-tag-group
`base`

### sys-avatar
`base`, `image`, `initials`, `icon`, `status`

### sys-avatar-group
`base`, `overflow-indicator`

### sys-card
`base`, `media`, `header`, `body`, `footer`

### sys-progress
`base`, `track`, `fill`, `label`

### sys-skeleton
`base`, `indicator`

### sys-separator
`base`, `label`

### sys-breadcrumb
`base`, `list`, `separator`, `collapse-menu`

### sys-breadcrumb-item
`base`, `link`, `separator`

### sys-pagination
`base`, `prev-button`, `next-button`, `page-button`, `first-button`, `last-button`, `ellipsis`

### sys-toggle-group
`base`

### sys-toggle-item
`base`, `label`

### sys-option
`base`, `label`

### sys-visually-hidden
`base`

### sys-alert
`base`, `icon`, `title`, `description`, `action`, `close-button`
