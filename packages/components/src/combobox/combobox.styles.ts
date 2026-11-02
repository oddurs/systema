import { css } from 'lit'

export const comboboxStyles = css`
  :host {
    display: inline-flex;
    flex-direction: column;
    position: relative;
    --sys-combobox-padding-x: var(--sys-spacing-inline-md, 0.5rem);
    --sys-combobox-padding-y: var(--sys-spacing-inset-xs, 0.25rem);
    --sys-combobox-radius: var(--sys-radius-default, 0.5rem);
    --sys-combobox-font-size: var(--prim-font-size-md, 1rem);
    --sys-combobox-font-weight: var(--prim-font-weight-regular, 400);
    --sys-combobox-min-width: 10rem;
    min-inline-size: var(--sys-combobox-min-width);
  }

  /* -- Size presets ---------------------------------------- */
  :host([size='sm']) {
    --sys-combobox-padding-x: var(--sys-spacing-inline-sm, 0.25rem);
    --sys-combobox-padding-y: var(--sys-spacing-inset-xs, 0.25rem);
    --sys-combobox-font-size: var(--prim-font-size-sm, 0.8rem);
  }

  :host([size='md']) {
    --sys-combobox-padding-x: var(--sys-spacing-inline-md, 0.5rem);
    --sys-combobox-padding-y: var(--sys-spacing-inset-xs, 0.25rem);
    --sys-combobox-font-size: var(--prim-font-size-md, 1rem);
  }

  :host([size='lg']) {
    --sys-combobox-padding-x: var(--sys-spacing-inline-lg, 1rem);
    --sys-combobox-padding-y: var(--sys-spacing-inset-sm, 0.5rem);
    --sys-combobox-font-size: var(--prim-font-size-lg, 1.25rem);
  }

  /* -- Disabled state ------------------------------------- */
  :host([disabled]) {
    opacity: var(--sys-opacity-disabled, 0.4);
    pointer-events: none;
  }

  /* -- Input wrapper -------------------------------------- */
  [part='base'] {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: var(--sys-spacing-inline-sm, 0.25rem);
    padding-inline: var(--sys-combobox-padding-x);
    padding-block: var(--sys-combobox-padding-y);
    border-radius: var(--sys-combobox-radius);
    font-size: var(--sys-combobox-font-size);
    font-weight: var(--sys-combobox-font-weight);
    font-family: inherit;
    line-height: var(--prim-font-line-height-tight, 1.2);
    cursor: text;
    border: var(--sys-border-width-default, 1px) solid var(--sys-color-border-default);
    background: var(--sys-color-surface-raised, oklch(1 0 0));
    color: var(--sys-color-on-surface-default);
    box-sizing: border-box;
    inline-size: 100%;
    transition:
      border-color var(--sys-duration-fast, 100ms) var(--sys-ease-default, ease),
      box-shadow var(--sys-duration-fast, 100ms) var(--sys-ease-default, ease);
  }

  [part='base']:hover {
    border-color: color-mix(in oklch, var(--sys-color-border-default), var(--sys-color-on-surface-default, CanvasText) 20%);
  }

  [part='base']:focus-within {
    outline: var(--sys-focus-ring-width, 2px) solid var(--sys-focus-ring-color, var(--sys-color-outline-default));
    outline-offset: var(--sys-focus-ring-offset, 2px);
    border-color: var(--sys-color-primary-default);
  }

  /* -- Native input --------------------------------------- */
  .combobox-input {
    flex: 1;
    border: none;
    outline: none;
    background: transparent;
    color: inherit;
    font: inherit;
    line-height: inherit;
    padding: 0;
    margin: 0;
    min-inline-size: 4rem;
  }

  .combobox-input::placeholder {
    color: var(--sys-color-on-surface-muted);
    opacity: var(--sys-opacity-placeholder, 0.5);
  }

  /* -- Chevron icon --------------------------------------- */
  .chevron {
    display: inline-flex;
    align-items: center;
    flex-shrink: 0;
    transition: transform var(--sys-duration-fast, 100ms) var(--sys-ease-default, ease);
    color: var(--sys-color-on-surface-muted);
    cursor: pointer;
  }

  .chevron svg {
    inline-size: 1em;
    block-size: 1em;
  }

  :host([open]) .chevron {
    transform: rotate(180deg);
  }

  /* -- Tags (multi-select) -------------------------------- */
  [part='tag'] {
    display: inline-flex;
    align-items: center;
    gap: 0.125rem;
    padding-inline: var(--sys-spacing-inline-sm, 0.25rem);
    padding-block: 0.0625rem;
    background: var(--sys-color-primary-subtle, oklch(0.92 0.04 270));
    color: var(--sys-color-primary-default, oklch(0.5 0.2 270));
    border-radius: var(--sys-radius-sm, 0.25rem);
    font-size: 0.85em;
    line-height: 1.4;
    user-select: none;
    white-space: nowrap;
    animation: tag-scale-in 150ms cubic-bezier(0.16, 1, 0.3, 1) both;
  }

  @keyframes tag-scale-in {
    from {
      opacity: 0;
      transform: scale(0.8);
    }
    to {
      opacity: 1;
      transform: scale(1);
    }
  }

  .tag-remove {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: none;
    background: transparent;
    color: inherit;
    cursor: pointer;
    padding: 0;
    font-size: 1em;
    line-height: 1;
    opacity: 0.7;
  }

  .tag-remove:hover {
    opacity: 1;
  }

  /* -- Listbox (dropdown) --------------------------------- */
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
    border-radius: var(--sys-combobox-radius);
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
    animation: combobox-dropdown-in 150ms cubic-bezier(0.16, 1, 0.3, 1) both;
  }

  @keyframes combobox-dropdown-in {
    from {
      opacity: 0;
      transform: translateY(-4px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  /* -- Internal option (for options property) ------------- */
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
    animation: option-fade-in 150ms var(--sys-ease-default, ease) both;
    animation-delay: calc(var(--option-index, 0) * 50ms);
  }

  @keyframes option-fade-in {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  /* -- Match highlight ------------------------------------ */
  [part='option'] mark {
    background: transparent;
    font-weight: var(--prim-font-weight-bold, 700);
    color: inherit;
  }

  [part='option']:hover {
    background-color: var(--sys-color-surface-overlay);
  }

  [part='option'].selected {
    background-color: var(--sys-color-primary-subtle);
    color: var(--sys-color-primary-default);
    font-weight: var(--prim-font-weight-medium, 500);
  }

  [part='option'].active {
    outline: var(--sys-focus-ring-width, 2px) solid var(--sys-focus-ring-color, var(--sys-color-outline-default));
    outline-offset: -2px;
  }

  [part='option'][aria-disabled='true'] {
    opacity: var(--sys-opacity-disabled, 0.4);
    pointer-events: none;
  }

  /* -- Create option -------------------------------------- */
  [part='create-option'] {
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
    color: var(--sys-color-primary-default);
    font-style: italic;
    transition: background-color var(--sys-duration-fast, 100ms) var(--sys-ease-default, ease);
  }

  [part='create-option']:hover,
  [part='create-option'].active {
    background-color: var(--sys-color-surface-overlay);
  }

  /* -- Loading indicator ---------------------------------- */
  [part='loading-indicator'] {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: var(--sys-spacing-inset-sm, 0.5rem);
    color: var(--sys-color-on-surface-muted);
    font-size: var(--sys-combobox-font-size);
  }

  .spinner {
    display: inline-block;
    inline-size: 1em;
    block-size: 1em;
    border: 2px solid currentColor;
    border-inline-end-color: transparent;
    border-radius: 50%;
    animation: sys-spin 0.6s linear infinite;
  }

  @keyframes sys-spin {
    to { transform: rotate(360deg); }
  }

  /* -- Empty state ---------------------------------------- */
  [part='empty-message'] {
    padding-inline: var(--sys-spacing-inline-md, 0.5rem);
    padding-block: var(--sys-spacing-inset-xs, 0.25rem);
    color: var(--sys-color-on-surface-muted);
    font-style: italic;
  }

  /* -- Reduced motion ------------------------------------- */
  @media (prefers-reduced-motion: reduce) {
    [part='base'],
    .chevron,
    [part='option'],
    [part='listbox'].open,
    [part='tag'],
    .spinner {
      transition: none;
      animation: none;
    }
  }

  /* -- Forced colors (high contrast) ---------------------- */
  @media (forced-colors: active) {
    [part='base'] {
      border-color: ButtonBorder;
      color: ButtonText;
      background-color: ButtonFace;
    }

    :host([disabled]) [part='base'] {
      color: GrayText;
      border-color: GrayText;
    }

    [part='base']:focus-within {
      outline-color: Highlight;
    }

    [part='listbox'] {
      border-color: ButtonBorder;
      background-color: ButtonFace;
    }

    [part='tag'] {
      border: 1px solid ButtonBorder;
      background-color: ButtonFace;
      color: ButtonText;
    }
  }
`
