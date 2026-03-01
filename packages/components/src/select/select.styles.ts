import { css } from 'lit'

export const selectStyles = css`
  :host {
    display: inline-flex;
    flex-direction: column;
    position: relative;
    --sys-select-padding-x: var(--sys-spacing-inline-md, 0.5rem);
    --sys-select-padding-y: var(--sys-spacing-inset-xs, 0.25rem);
    --sys-select-radius: var(--sys-radius-default, 0.5rem);
    --sys-select-font-size: var(--prim-font-size-md, 1rem);
    --sys-select-font-weight: var(--prim-font-weight-regular, 400);
    --sys-select-min-width: 10rem;
    min-inline-size: var(--sys-select-min-width);
  }

  /* ── Size presets ─────────────────────────────────── */
  :host([size='sm']) {
    --sys-select-padding-x: var(--sys-spacing-inline-sm, 0.25rem);
    --sys-select-padding-y: var(--sys-spacing-inset-xs, 0.25rem);
    --sys-select-font-size: var(--prim-font-size-sm, 0.8rem);
  }

  :host([size='md']) {
    --sys-select-padding-x: var(--sys-spacing-inline-md, 0.5rem);
    --sys-select-padding-y: var(--sys-spacing-inset-xs, 0.25rem);
    --sys-select-font-size: var(--prim-font-size-md, 1rem);
  }

  :host([size='lg']) {
    --sys-select-padding-x: var(--sys-spacing-inline-lg, 1rem);
    --sys-select-padding-y: var(--sys-spacing-inset-sm, 0.5rem);
    --sys-select-font-size: var(--prim-font-size-lg, 1.25rem);
  }

  /* ── Disabled state ──────────────────────────────── */
  :host([disabled]) {
    opacity: var(--sys-opacity-disabled, 0.4);
    pointer-events: none;
  }

  /* ── Trigger ─────────────────────────────────────── */
  [part='trigger'] {
    display: inline-flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--sys-spacing-inline-sm, 0.25rem);
    padding-inline: var(--sys-select-padding-x);
    padding-block: var(--sys-select-padding-y);
    border-radius: var(--sys-select-radius);
    font-size: var(--sys-select-font-size);
    font-weight: var(--sys-select-font-weight);
    font-family: inherit;
    line-height: var(--prim-font-line-height-tight, 1.2);
    cursor: pointer;
    border: var(--sys-border-width-default, 1px) solid var(--sys-color-border-default);
    background: var(--sys-color-surface-raised, white);
    color: var(--sys-color-on-surface-default);
    box-sizing: border-box;
    inline-size: 100%;
    transition:
      border-color var(--sys-duration-fast, 100ms) var(--sys-ease-default, ease),
      box-shadow var(--sys-duration-fast, 100ms) var(--sys-ease-default, ease);
  }

  [part='trigger']:hover {
    border-color: var(--sys-color-border-strong);
  }

  [part='trigger']:focus-visible {
    outline: var(--sys-focus-ring-width, 2px) solid var(--sys-focus-ring-color, var(--sys-color-outline-default));
    outline-offset: var(--sys-focus-ring-offset, 2px);
  }

  [part='trigger'][aria-expanded='true'] {
    border-color: var(--sys-color-primary-default);
  }

  /* ── Display value & placeholder ─────────────────── */
  [part='display-value'] {
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    text-align: start;
  }

  .placeholder {
    color: var(--sys-color-on-surface-muted);
    opacity: var(--sys-opacity-placeholder, 0.5);
  }

  /* ── Chevron icon ────────────────────────────────── */
  .chevron {
    display: inline-flex;
    align-items: center;
    flex-shrink: 0;
    transition: transform var(--sys-duration-fast, 100ms) var(--sys-ease-default, ease);
    color: var(--sys-color-on-surface-muted);
  }

  .chevron svg {
    inline-size: 1em;
    block-size: 1em;
  }

  :host([open]) .chevron {
    transform: rotate(180deg);
  }

  /* ── Listbox (dropdown) ──────────────────────────── */
  [part='listbox'] {
    position: absolute;
    inset-block-start: 100%;
    inset-inline: 0;
    z-index: var(--sys-z-index-dropdown, 100);
    margin-block-start: var(--sys-spacing-inset-xs, 0.25rem);
    padding-block: var(--sys-spacing-inset-xs, 0.25rem);
    padding-inline: var(--sys-spacing-inset-xs, 0.25rem);
    background: var(--sys-color-surface-raised, white);
    border: var(--sys-border-width-default, 1px) solid var(--sys-color-border-default);
    border-radius: var(--sys-select-radius);
    box-shadow: var(--sys-shadow-lg);
    max-block-size: 15rem;
    overflow-y: auto;
    box-sizing: border-box;
  }

  [part='listbox']:not(.open) {
    display: none;
  }

  [part='listbox'].open {
    display: block;
  }

  /* ── Search input ────────────────────────────────── */
  [part='search-input'] {
    display: block;
    inline-size: 100%;
    padding-inline: var(--sys-spacing-inline-sm, 0.25rem);
    padding-block: var(--sys-spacing-inset-xs, 0.25rem);
    margin-block-end: var(--sys-spacing-inset-xs, 0.25rem);
    border: var(--sys-border-width-default, 1px) solid var(--sys-color-border-default);
    border-radius: var(--sys-radius-sm, 0.25rem);
    font-family: inherit;
    font-size: inherit;
    background: var(--sys-color-surface-raised, white);
    color: var(--sys-color-on-surface-default);
    box-sizing: border-box;
    outline: none;
  }

  [part='search-input']:focus {
    border-color: var(--sys-color-primary-default);
    outline: var(--sys-focus-ring-width, 2px) solid var(--sys-focus-ring-color, var(--sys-color-outline-default));
    outline-offset: -1px;
  }

  /* ── Reduced motion ──────────────────────────────── */
  @media (prefers-reduced-motion: reduce) {
    [part='trigger'],
    .chevron {
      transition: none;
    }
  }

  /* ── Forced colors (high contrast) ───────────────── */
  @media (forced-colors: active) {
    [part='trigger'] {
      border-color: ButtonBorder;
      color: ButtonText;
      background-color: ButtonFace;
    }

    :host([disabled]) [part='trigger'] {
      color: GrayText;
      border-color: GrayText;
    }

    [part='trigger']:focus-visible {
      outline-color: Highlight;
    }

    [part='listbox'] {
      border-color: ButtonBorder;
      background-color: ButtonFace;
    }
  }
`
