import { css } from 'lit'

export const styles = css`
  :host {
    display: block;
    --sys-input-padding-x: var(--sys-spacing-inline-md, 0.5rem);
    --sys-input-padding-y: var(--sys-spacing-inset-xs, 0.25rem);
    --sys-input-radius: var(--sys-radius-default, 0.5rem);
    --sys-input-font-size: var(--prim-font-size-md, 1rem);
    --sys-input-border-color: var(--sys-color-border-default);
    --sys-input-bg: var(--sys-color-surface-raised, oklch(1 0 0));
    --sys-input-text: var(--sys-color-on-surface-default);
    --sys-input-focus-transition: 150ms;
    --sys-input-error-shake-duration: 300ms;
  }

  /* -- Size presets ---------------------------------------- */
  :host([size='sm']) {
    --sys-input-padding-x: var(--sys-spacing-inline-sm, 0.25rem);
    --sys-input-padding-y: var(--sys-spacing-inset-xs, 0.25rem);
    --sys-input-font-size: var(--prim-font-size-sm, 0.8rem);
  }

  :host([size='md']) {
    --sys-input-padding-x: var(--sys-spacing-inline-md, 0.5rem);
    --sys-input-padding-y: var(--sys-spacing-inset-xs, 0.25rem);
    --sys-input-font-size: var(--prim-font-size-md, 1rem);
  }

  :host([size='lg']) {
    --sys-input-padding-x: var(--sys-spacing-inline-lg, 1rem);
    --sys-input-padding-y: var(--sys-spacing-inset-sm, 0.5rem);
    --sys-input-font-size: var(--prim-font-size-lg, 1.25rem);
  }

  /* -- Disabled state ------------------------------------- */
  :host([disabled]) {
    opacity: var(--sys-opacity-disabled, 0.4);
    pointer-events: none;
  }

  /* -- Readonly state ------------------------------------- */
  :host([readonly]) [part='base'] {
    background-color: var(--sys-color-surface-overlay, var(--prim-color-gray-100));
  }

  /* -- Error state ---------------------------------------- */
  :host([error]) [part='base'] {
    border-color: var(--sys-color-danger-default);
  }

  /* -- Wrapper -------------------------------------------- */
  [part='base'] {
    display: flex;
    align-items: center;
    gap: var(--sys-spacing-inline-sm, 0.25rem);
    padding-inline: var(--sys-input-padding-x);
    padding-block: var(--sys-input-padding-y);
    border: var(--sys-border-width-default, 1px) solid var(--sys-input-border-color);
    border-radius: var(--sys-input-radius);
    background-color: var(--sys-input-bg);
    color: var(--sys-input-text);
    font-size: var(--sys-input-font-size);
    font-family: inherit;
    line-height: var(--prim-font-line-height-normal, 1.5);
    transition:
      border-color 200ms var(--sys-ease-default, ease),
      box-shadow var(--sys-input-focus-transition) var(--sys-ease-default, ease),
      outline-color var(--sys-input-focus-transition) cubic-bezier(0.16, 1, 0.3, 1);
  }

  /* -- Focus -------------------------------------------- */
  [part='base']:focus-within {
    outline: var(--sys-focus-ring-width, 2px) solid
      var(--sys-focus-ring-color, var(--sys-color-outline-default));
    outline-offset: var(--sys-focus-ring-offset, 2px);
    transition:
      border-color 200ms var(--sys-ease-default, ease),
      box-shadow var(--sys-input-focus-transition) cubic-bezier(0.16, 1, 0.3, 1),
      outline-color var(--sys-input-focus-transition) cubic-bezier(0.16, 1, 0.3, 1);
  }

  /* -- Native input --------------------------------------- */
  [part='input'] {
    flex: 1;
    border: none;
    outline: none;
    background: transparent;
    color: inherit;
    font: inherit;
    line-height: inherit;
    padding: 0;
    margin: 0;
    min-inline-size: 0;
  }

  [part='input']::placeholder {
    color: var(--sys-color-on-surface-muted);
    opacity: var(--sys-opacity-placeholder, 0.5);
  }

  /* Hide native number input spinner */
  [part='input']::-webkit-inner-spin-button,
  [part='input']::-webkit-outer-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }

  [part='input'][type='number'] {
    -moz-appearance: textfield;
  }

  /* -- Prefix / Suffix slots ------------------------------ */
  [part='prefix'],
  [part='suffix'] {
    display: inline-flex;
    align-items: center;
    flex-shrink: 0;
  }

  /* -- Search icon ---------------------------------------- */
  .search-icon {
    font-size: 0.85em;
    line-height: 1;
  }

  /* -- Clear & password toggle buttons -------------------- */
  [part='clear-button'],
  [part='password-toggle'] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: none;
    background: transparent;
    color: var(--sys-color-on-surface-muted);
    cursor: pointer;
    padding: var(--sys-spacing-inset-xs, 0.25rem);
    border-radius: var(--sys-radius-sm, 0.25rem);
    font-size: inherit;
    line-height: 1;
    flex-shrink: 0;
    animation: sys-input-fade-scale-in 150ms ease-out both;
  }

  @keyframes sys-input-fade-scale-in {
    from {
      opacity: 0;
      transform: scale(0.8);
    }
    to {
      opacity: 1;
      transform: scale(1);
    }
  }

  [part='clear-button']:hover,
  [part='password-toggle']:hover {
    color: var(--sys-color-on-surface-default);
    background-color: var(--sys-color-surface-overlay);
  }

  [part='clear-button']:focus-visible,
  [part='password-toggle']:focus-visible {
    outline: var(--sys-focus-ring-width, 2px) solid
      var(--sys-focus-ring-color, var(--sys-color-outline-default));
    outline-offset: var(--sys-focus-ring-offset, 2px);
  }

  /* -- Character count ------------------------------------ */
  [part='character-count'] {
    display: inline-flex;
    align-items: center;
    flex-shrink: 0;
    font-size: 0.8em;
    color: var(--sys-color-on-surface-muted);
    padding-inline-start: var(--sys-spacing-inline-xs, 0.125rem);
    white-space: nowrap;
    user-select: none;
  }

  /* -- Number buttons ------------------------------------- */
  .number-buttons {
    display: flex;
    flex-direction: column;
    flex-shrink: 0;
    gap: 1px;
  }

  .number-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    border: none;
    background: transparent;
    color: var(--sys-color-on-surface-muted);
    cursor: pointer;
    padding: 0 var(--sys-spacing-inline-xs, 0.125rem);
    font-size: 0.5em;
    line-height: 1;
    border-radius: var(--sys-radius-sm, 0.25rem);
  }

  .number-btn:hover {
    color: var(--sys-color-on-surface-default);
    background-color: var(--sys-color-surface-overlay);
  }

  .number-btn:focus-visible {
    outline: var(--sys-focus-ring-width, 2px) solid
      var(--sys-focus-ring-color, var(--sys-color-outline-default));
    outline-offset: var(--sys-focus-ring-offset, 2px);
  }

  /* -- Reduced motion ------------------------------------- */
  @media (prefers-reduced-motion: reduce) {
    [part='base'] {
      transition: none;
    }

    [part='clear-button'],
    [part='password-toggle'] {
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

    [part='clear-button'],
    [part='password-toggle'] {
      color: ButtonText;
    }

    .number-btn {
      color: ButtonText;
    }
  }
`
