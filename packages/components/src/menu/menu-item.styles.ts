import { css } from 'lit'

export const menuItemStyles = css`
  :host {
    display: block;
    position: relative;
  }

  [part='base'] {
    display: flex;
    align-items: center;
    gap: var(--sys-menu-item-gap, var(--sys-spacing-inline-sm, 0.5rem));
    padding: var(--sys-menu-item-padding-block, var(--sys-spacing-xs, 0.375rem))
      var(--sys-menu-item-padding-inline, var(--sys-spacing-md, 0.75rem));
    border: none;
    background: transparent;
    color: var(--sys-menu-item-color, var(--sys-color-on-surface-default, oklch(0 0 0)));
    font-family: inherit;
    font-size: var(--sys-menu-item-font-size, var(--sys-font-size-md, 0.875rem));
    line-height: var(--sys-menu-item-line-height, var(--prim-font-line-height-normal, 1.5));
    text-align: start;
    cursor: pointer;
    inline-size: 100%;
    box-sizing: border-box;
    outline: none;
    white-space: nowrap;
    user-select: none;
    transition:
      background-color 75ms ease,
      color 75ms ease;
  }

  [part='base']:focus-visible {
    background: var(--sys-menu-item-hover-bg, color-mix(in oklch, var(--sys-color-surface-default, Canvas), var(--sys-color-on-surface-default, CanvasText) 6%));
    outline: none;
  }

  [part='base']:hover {
    background: var(--sys-menu-item-hover-bg, color-mix(in oklch, var(--sys-color-surface-default, Canvas), var(--sys-color-on-surface-default, CanvasText) 6%));
  }

  [part='base']:active {
    background: var(--sys-menu-item-active-bg, color-mix(in oklch, var(--sys-color-surface-default, Canvas), var(--sys-color-on-surface-default, CanvasText) 12%));
    transition-duration: 50ms;
  }

  /* Danger variant */
  :host([variant='danger']) [part='base'] {
    color: var(--sys-color-danger-default, var(--prim-color-red-600, oklch(0.55 0.22 25)));
  }

  :host([variant='danger']) [part='base']:hover {
    background: var(
      --sys-menu-item-danger-hover-bg,
      color-mix(in oklch, var(--sys-color-danger-default, oklch(0.55 0.22 25)), transparent 90%)
    );
    color: var(--sys-color-danger-default, var(--prim-color-red-600, oklch(0.55 0.22 25)));
  }

  :host([variant='danger']) [part='base']:active {
    background: var(
      --sys-menu-item-danger-active-bg,
      color-mix(in oklch, var(--sys-color-danger-default, oklch(0.55 0.22 25)), transparent 80%)
    );
  }

  /* Disabled */
  :host([aria-disabled='true']) [part='base'] {
    color: var(--sys-menu-item-disabled-color, var(--sys-color-on-surface-disabled, oklch(0.6 0 0)));
    cursor: default;
  }

  :host([aria-disabled='true']) [part='base']:hover {
    background: transparent;
  }

  /* Check indicator */
  [part='check-indicator'] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    inline-size: 1rem;
    block-size: 1rem;
    flex-shrink: 0;
  }

  .check-icon {
    display: none;
  }

  :host([aria-checked='true']) .check-icon {
    display: block;
    inline-size: 0.75rem;
    block-size: 0.75rem;
  }

  /* Prefix (icon slot) */
  [part='prefix'] {
    display: inline-flex;
    flex-shrink: 0;
  }

  [part='prefix']:empty {
    display: none;
  }

  /* Label */
  [part='label'] {
    flex: 1;
  }

  /* Suffix (shortcut slot) */
  [part='suffix'] {
    display: inline-flex;
    margin-inline-start: auto;
    padding-inline-start: var(--sys-spacing-md, 0.75rem);
    font-size: var(--sys-font-size-sm, 0.75rem);
    color: var(--sys-menu-item-shortcut-color, var(--sys-color-on-surface-subtle, oklch(0.5 0 0)));
  }

  [part='suffix']:empty {
    display: none;
  }

  /* Submenu icon */
  [part='submenu-icon'] {
    display: inline-flex;
    align-items: center;
    margin-inline-start: auto;
    padding-inline-start: var(--sys-spacing-md, 0.75rem);
    font-size: 0.625rem;
    line-height: 1;
  }

  /* Icon slot */
  ::slotted([slot='icon']) {
    display: inline-flex;
    flex-shrink: 0;
  }

  /* Shortcut slot */
  ::slotted([slot='shortcut']) {
    font-size: var(--sys-font-size-sm, 0.75rem);
    color: var(--sys-menu-item-shortcut-color, var(--sys-color-on-surface-subtle, oklch(0.5 0 0)));
  }

  /* Submenu positioning */
  ::slotted(sys-menu) {
    position: absolute;
    inset-inline-start: 100%;
    inset-block-start: 0;
    display: none;
  }

  :host([data-submenu-open]) ::slotted(sys-menu) {
    display: block;
  }

  /* Reduced motion */
  @media (prefers-reduced-motion: reduce) {
    [part='base'] {
      transition: none;
    }
  }

  /* Forced colors (high contrast) */
  @media (forced-colors: active) {
    [part='base']:focus-visible {
      outline: 2px solid Highlight;
      outline-offset: -2px;
    }

    :host([aria-disabled='true']) [part='base'] {
      color: GrayText;
    }

    :host([aria-checked='true']) .check-icon {
      color: Highlight;
    }

    :host([variant='danger']) [part='base'] {
      color: CanvasText;
    }
  }
`
