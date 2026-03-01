import { css } from 'lit'

export const optionStyles = css`
  :host {
    display: block;
    box-sizing: border-box;
  }

  :host([disabled]) {
    opacity: var(--sys-opacity-disabled, 0.4);
    pointer-events: none;
  }

  :host([hidden]) {
    display: none;
  }

  [part='option'] {
    display: flex;
    align-items: center;
    gap: var(--sys-spacing-inline-sm, 0.25rem);
    padding-inline: var(--sys-spacing-inline-md, 0.5rem);
    padding-block: var(--sys-spacing-inset-xs, 0.25rem);
    cursor: pointer;
    user-select: none;
    border-radius: var(--sys-radius-sm, 0.25rem);
    font-family: inherit;
    font-size: inherit;
    line-height: var(--prim-font-line-height-normal, 1.5);
    color: var(--sys-color-on-surface-default);
    transition: background-color var(--sys-duration-fast, 100ms) var(--sys-ease-default, ease);
  }

  [part='option']:hover {
    background-color: var(--sys-color-surface-overlay);
  }

  [part='option'][aria-selected='true'] {
    background-color: var(--sys-color-primary-subtle);
    color: var(--sys-color-primary-default);
    font-weight: var(--prim-font-weight-medium, 500);
  }

  [part='option'].active {
    outline: var(--sys-focus-ring-width, 2px) solid var(--sys-focus-ring-color, var(--sys-color-outline-default));
    outline-offset: -2px;
  }

  .check-icon {
    display: inline-flex;
    align-items: center;
    inline-size: 1em;
    block-size: 1em;
    flex-shrink: 0;
  }

  .check-icon svg {
    inline-size: 100%;
    block-size: 100%;
  }

  /* ── Forced colors (high contrast) ───────────────── */
  @media (forced-colors: active) {
    [part='option'][aria-selected='true'] {
      background-color: Highlight;
      color: HighlightText;
    }

    [part='option']:hover {
      background-color: Highlight;
      color: HighlightText;
    }
  }
`
