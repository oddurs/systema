import { css } from 'lit'

export const styles = css`
  :host {
    display: block;
    --sys-pagination-gap: var(--sys-spacing-inline-xs, 0.25rem);
    --sys-pagination-button-size: 2rem;
    --sys-pagination-radius: var(--sys-radius-md, 0.375rem);
    --sys-pagination-font-size: var(--prim-font-size-sm, 0.875rem);
    --sys-pagination-color: var(--sys-color-on-surface-default, inherit);
    --sys-pagination-bg: transparent;
    --sys-pagination-hover-bg: var(--sys-color-surface-overlay, oklch(0.5 0 0 / 0.1));
    --sys-pagination-active-bg: var(--sys-color-primary-default, oklch(0.55 0.15 250));
    --sys-pagination-active-color: var(--sys-color-on-primary-default, oklch(1 0 0));
    --sys-pagination-disabled-opacity: 0.4;
  }

  [part='base'] {
    display: flex;
    align-items: center;
    gap: var(--sys-pagination-gap);
  }

  button {
    all: unset;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-inline-size: var(--sys-pagination-button-size);
    block-size: var(--sys-pagination-button-size);
    padding-inline: var(--sys-spacing-inline-xs, 0.25rem);
    border-radius: var(--sys-pagination-radius);
    font-size: var(--sys-pagination-font-size);
    color: var(--sys-pagination-color);
    background: var(--sys-pagination-bg);
    cursor: pointer;
    user-select: none;
    box-sizing: border-box;
    font-variant-numeric: tabular-nums;
    transition: background-color 150ms ease, color 150ms ease, opacity 150ms ease;
  }

  button:hover:not(:disabled) {
    background: var(--sys-pagination-hover-bg, color-mix(in oklch, var(--sys-color-on-surface-default, CanvasText), transparent 90%));
  }

  button:focus-visible {
    outline: 2px solid var(--sys-color-focus-ring, oklch(0.55 0.15 250));
    outline-offset: 2px;
  }

  button[aria-current='page'] {
    background: var(--sys-pagination-active-bg);
    color: var(--sys-pagination-active-color);
  }

  button:disabled {
    opacity: var(--sys-pagination-disabled-opacity);
    cursor: default;
  }

  [part='ellipsis'] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-inline-size: var(--sys-pagination-button-size);
    block-size: var(--sys-pagination-button-size);
    font-size: var(--sys-pagination-font-size);
    color: var(--sys-pagination-color);
    user-select: none;
  }

  /* -- Compact mode "Page X of Y" ----------------------- */
  [part='page-info'] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding-inline: var(--sys-spacing-inline-sm, 0.5rem);
    block-size: var(--sys-pagination-button-size);
    font-size: var(--sys-pagination-font-size);
    color: var(--sys-pagination-color);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    user-select: none;
  }

  /* -- Reduced motion ----------------------------------- */
  @media (prefers-reduced-motion: reduce) {
    button {
      transition: none;
    }
  }

  /* -- Forced colors (high contrast) ---------------------- */
  @media (forced-colors: active) {
    button {
      border: 1px solid ButtonBorder;
    }

    button[aria-current='page'] {
      background: Highlight;
      color: HighlightText;
    }

    button:disabled {
      border-color: GrayText;
      color: GrayText;
    }
  }
`
