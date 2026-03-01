import { css } from 'lit'

export const tabStyles = css`
  :host {
    display: inline-flex;
    flex-shrink: 0;
  }

  :host([disabled]) {
    opacity: var(--sys-opacity-disabled, 0.4);
    pointer-events: none;
  }

  [part='base'] {
    display: inline-flex;
    align-items: center;
    gap: var(--sys-spacing-inline-sm, 0.25rem);
    padding-block: var(--sys-tabs-tab-padding-y, 0.5rem);
    padding-inline: var(--sys-tabs-tab-padding-x, 0.75rem);
    border: none;
    border-block-end: 2px solid transparent;
    background: transparent;
    color: var(--sys-color-on-surface-muted, var(--prim-color-gray-600));
    font-family: inherit;
    font-size: var(--sys-tabs-font-size, var(--prim-font-size-sm, 0.875rem));
    font-weight: var(--sys-tabs-font-weight, var(--prim-font-weight-medium, 500));
    line-height: var(--prim-font-line-height-normal, 1.5);
    cursor: pointer;
    white-space: nowrap;
    user-select: none;
    transition:
      color var(--sys-duration-fast, 100ms) var(--sys-ease-default, ease),
      border-color var(--sys-duration-fast, 100ms) var(--sys-ease-default, ease);
  }

  :host([orientation='vertical']) [part='base'] {
    border-block-end: none;
    border-inline-end: 2px solid transparent;
  }

  [part='base']:hover {
    color: var(--sys-color-on-surface-default);
  }

  :host([selected]) [part='base'] {
    color: var(--sys-color-primary-default, var(--prim-color-blue-600));
    border-color: var(--sys-color-primary-default, var(--prim-color-blue-600));
  }

  [part='base']:focus-visible {
    outline: var(--sys-focus-ring-width, 2px) solid
      var(--sys-focus-ring-color, var(--sys-color-outline-default));
    outline-offset: var(--sys-focus-ring-offset, -2px);
  }

  [part='close-button'] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    margin-inline-start: var(--sys-spacing-inline-xs, 0.25rem);
    border: none;
    background: transparent;
    color: inherit;
    cursor: pointer;
    border-radius: var(--sys-radius-sm, 2px);
    inline-size: 1rem;
    block-size: 1rem;
    font-size: 0.75rem;
    line-height: 1;
  }

  [part='close-button']:hover {
    color: var(--sys-color-danger-default, var(--prim-color-red-600));
  }

  [part='close-button']:focus-visible {
    outline: var(--sys-focus-ring-width, 2px) solid
      var(--sys-focus-ring-color, var(--sys-color-outline-default));
    outline-offset: 1px;
  }

  /* Reduced motion */
  @media (prefers-reduced-motion: reduce) {
    [part='base'] {
      transition: none;
    }
  }

  /* Forced colors (high contrast) */
  @media (forced-colors: active) {
    [part='base'] {
      color: ButtonText;
    }

    :host([selected]) [part='base'] {
      color: Highlight;
      border-color: Highlight;
    }

    :host([disabled]) [part='base'] {
      color: GrayText;
    }

    [part='base']:focus-visible {
      outline-color: Highlight;
    }
  }
`
