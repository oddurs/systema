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
    --sys-select-dropdown-duration: 150ms;
    --sys-select-max-visible-items: 8;
    min-inline-size: var(--sys-select-min-width);
  }

  /* -- Size presets ---------------------------------------- */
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

  /* -- Disabled state -------------------------------------- */
  :host([disabled]) {
    opacity: var(--sys-opacity-disabled, 0.4);
    pointer-events: none;
  }

  /* -- Base wrapper ---------------------------------------- */
  [part='base'] {
    position: relative;
  }

  /* -- Combobox (trigger) ---------------------------------- */
  [part='combobox'] {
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
    background: var(--sys-color-surface-raised, oklch(1 0 0));
    color: var(--sys-color-on-surface-default);
    box-sizing: border-box;
    inline-size: 100%;
    flex-wrap: wrap;
    transition:
      border-color var(--sys-duration-fast, 100ms) var(--sys-ease-default, ease),
      box-shadow var(--sys-duration-fast, 100ms) var(--sys-ease-default, ease);
  }

  [part='combobox']:hover {
    border-color: color-mix(in oklch, var(--sys-color-border-default), var(--sys-color-on-surface-default, CanvasText) 20%);
  }

  [part='combobox']:focus-visible {
    outline: var(--sys-focus-ring-width, 2px) solid var(--sys-focus-ring-color, var(--sys-color-outline-default));
    outline-offset: var(--sys-focus-ring-offset, 2px);
  }

  [part='combobox'][aria-expanded='true'] {
    border-color: var(--sys-color-primary-default);
  }

  /* -- Display value & placeholder ------------------------- */
  [part='display'] {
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

  /* -- Tags (multi-select) --------------------------------- */
  .tags {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem;
    flex: 1;
    min-width: 0;
  }

  .tag {
    display: inline-flex;
    align-items: center;
    gap: 0.125rem;
    padding-inline: 0.375rem;
    padding-block: 0.0625rem;
    border-radius: var(--sys-radius-sm, 0.25rem);
    background: var(--sys-color-primary-subtle, oklch(0.92 0.04 270));
    color: var(--sys-color-primary-default);
    font-size: 0.8em;
    line-height: 1.4;
    max-inline-size: 8rem;
  }

  .tag__label {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .tag__remove {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: none;
    border: none;
    padding: 0;
    margin: 0;
    cursor: pointer;
    color: inherit;
    opacity: 0.6;
    border-radius: var(--sys-radius-sm, 0.25rem);
    transition: opacity var(--sys-duration-fast, 100ms) var(--sys-ease-default, ease);
  }

  .tag__remove:hover {
    opacity: 1;
  }

  .tag__remove svg {
    inline-size: 0.75em;
    block-size: 0.75em;
  }

  /* -- Clear-all button ------------------------------------ */
  .clear-button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: none;
    border: none;
    padding: 0.125rem;
    margin: 0;
    cursor: pointer;
    color: var(--sys-color-on-surface-muted);
    border-radius: var(--sys-radius-sm, 0.25rem);
    flex-shrink: 0;
    transition: color var(--sys-duration-fast, 100ms) var(--sys-ease-default, ease);
  }

  .clear-button:hover {
    color: var(--sys-color-on-surface-default);
  }

  .clear-button svg {
    inline-size: 0.875em;
    block-size: 0.875em;
  }

  /* -- Expand icon (chevron / search) ---------------------- */
  .chevron {
    display: inline-flex;
    align-items: center;
    flex-shrink: 0;
    transition: transform 200ms cubic-bezier(0.16, 1, 0.3, 1);
    color: var(--sys-color-on-surface-muted);
  }

  .chevron svg {
    inline-size: 1em;
    block-size: 1em;
  }

  :host([open]) .chevron {
    transform: rotate(180deg);
  }

  /* -- Type-ahead display ---------------------------------- */
  .type-ahead {
    position: absolute;
    inset-inline-start: var(--sys-select-padding-x);
    inset-block-start: 100%;
    margin-block-start: 0.125rem;
    padding-inline: 0.375rem;
    padding-block: 0.125rem;
    font-size: 0.75em;
    background: var(--sys-color-surface-overlay, oklch(0 0 0 / 0.75));
    color: var(--sys-color-on-surface-inverse, oklch(1 0 0));
    border-radius: var(--sys-radius-sm, 0.25rem);
    pointer-events: none;
    z-index: calc(var(--sys-z-index-dropdown, 100) + 1);
    animation: type-ahead-in 100ms ease-out both;
  }

  @keyframes type-ahead-in {
    from {
      opacity: 0;
      transform: translateY(-2px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  /* -- Listbox (dropdown) ---------------------------------- */
  [part='listbox'] {
    position: absolute;
    inset-block-start: 100%;
    inset-inline: 0;
    z-index: var(--sys-z-index-dropdown, 100);
    margin-block-start: var(--sys-spacing-inset-xs, 0.25rem);
    padding-block: var(--sys-spacing-inset-xs, 0.25rem);
    padding-inline: var(--sys-spacing-inset-xs, 0.25rem);
    background: var(--sys-color-surface-raised, oklch(1 0 0));
    border: var(--sys-border-width-default, 1px) solid var(--sys-color-border-default);
    border-radius: var(--sys-select-radius);
    box-shadow: var(--sys-shadow-lg);
    /* Dynamic height: max-visible-items * approximate option height */
    max-block-size: calc(var(--sys-select-max-visible-items) * 2.25rem);
    overflow-y: auto;
    box-sizing: border-box;
  }

  [part='listbox']:not(.open) {
    display: none;
  }

  [part='listbox'].open {
    display: block;
  }

  /* -- Search input ---------------------------------------- */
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
    background: var(--sys-color-surface-raised, oklch(1 0 0));
    color: var(--sys-color-on-surface-default);
    box-sizing: border-box;
    outline: none;
  }

  [part='search-input']:focus {
    border-color: var(--sys-color-primary-default);
    outline: var(--sys-focus-ring-width, 2px) solid var(--sys-focus-ring-color, var(--sys-color-outline-default));
    outline-offset: -1px;
  }

  /* -- Reduced motion -------------------------------------- */
  @media (prefers-reduced-motion: reduce) {
    [part='combobox'],
    .chevron,
    .tag__remove,
    .clear-button {
      transition: none;
    }

    .type-ahead {
      animation: none;
    }
  }

  /* -- Forced colors (high contrast) ----------------------- */
  @media (forced-colors: active) {
    [part='combobox'] {
      border-color: ButtonBorder;
      color: ButtonText;
      background-color: ButtonFace;
    }

    :host([disabled]) [part='combobox'] {
      color: GrayText;
      border-color: GrayText;
    }

    [part='combobox']:focus-visible {
      outline-color: Highlight;
    }

    [part='listbox'] {
      border-color: ButtonBorder;
      background-color: ButtonFace;
    }

    .tag {
      border: 1px solid ButtonBorder;
      background-color: ButtonFace;
      color: ButtonText;
    }
  }
`
