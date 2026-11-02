import { css } from 'lit'

export const toggleItemStyles = css`
  :host {
    display: inline-flex;
    position: relative;
    z-index: 1;
  }

  :host([disabled]) {
    opacity: var(--sys-opacity-disabled, 0.4);
    pointer-events: none;
  }

  [part='base'] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--sys-spacing-inline-sm, 0.25rem);
    box-sizing: border-box;
    padding-inline: var(--sys-spacing-inline-md, 0.75rem);
    padding-block: var(--sys-spacing-stack-xs, 0.375rem);
    border: var(--sys-border-width-default, 1px) solid
      var(--sys-color-border-default, var(--prim-color-gray-300));
    background: var(--sys-color-surface-default, oklch(1 0 0));
    color: var(--sys-color-on-surface-default);
    font-family: inherit;
    font-size: var(--prim-font-size-md, 0.875rem);
    line-height: var(--prim-font-line-height-normal, 1.5);
    cursor: pointer;
    transition:
      background-color var(--sys-duration-fast, 100ms)
        var(--sys-ease-default, ease),
      border-color var(--sys-duration-fast, 100ms) var(--sys-ease-default, ease),
      color var(--sys-duration-fast, 100ms) var(--sys-ease-default, ease),
      transform var(--sys-duration-fast, 100ms) var(--sys-ease-default, ease);
  }

  [part='base']:focus-visible {
    outline: var(--sys-focus-ring-width, 2px) solid
      var(--sys-focus-ring-color, var(--sys-color-outline-default));
    outline-offset: var(--sys-focus-ring-offset, 2px);
    z-index: 2;
  }

  :host([selected]) [part='base'] {
    background: var(--sys-color-primary-default);
    border-color: var(--sys-color-primary-default);
    color: var(--sys-color-on-primary-default, oklch(1 0 0));
  }

  [part='base']:hover:not(:disabled) {
    background: color-mix(in oklch, var(--sys-color-on-surface-default), transparent 94%);
  }

  :host([selected]) [part='base']:hover:not(:disabled) {
    background: color-mix(in oklch, var(--sys-color-primary-default), black 10%);
  }

  /* Pressed scale feedback */
  [part='base']:active:not(:disabled) {
    transform: scale(0.97);
  }

  [part='base']:disabled {
    cursor: default;
  }

  /* Collapse borders between adjacent items — handled via group styles */
  :host(:not(:first-child)) [part='base'] {
    margin-inline-start: calc(-1 * var(--sys-border-width-default, 1px));
  }

  :host(:first-child) [part='base'] {
    border-start-start-radius: var(--sys-radius-md, 0.375rem);
    border-end-start-radius: var(--sys-radius-md, 0.375rem);
  }

  :host(:last-child) [part='base'] {
    border-start-end-radius: var(--sys-radius-md, 0.375rem);
    border-end-end-radius: var(--sys-radius-md, 0.375rem);
  }

  /* Reduced motion */
  @media (prefers-reduced-motion: reduce) {
    [part='base'] {
      transition: none;
    }

    [part='base']:active:not(:disabled) {
      transform: none;
    }
  }

  /* Forced colors (high contrast) */
  @media (forced-colors: active) {
    [part='base'] {
      border-color: ButtonBorder;
    }

    :host([selected]) [part='base'] {
      background: Highlight;
      border-color: Highlight;
      color: HighlightText;
    }

    :host([disabled]) [part='base'] {
      border-color: GrayText;
      color: GrayText;
    }

    [part='base']:focus-visible {
      outline-color: Highlight;
    }
  }
`
