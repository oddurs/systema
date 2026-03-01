import { css } from 'lit'

export const styles = css`
  :host {
    display: block;
    --sys-input-padding-x: var(--sys-spacing-inline-md, 0.5rem);
    --sys-input-padding-y: var(--sys-spacing-inset-xs, 0.25rem);
    --sys-input-radius: var(--sys-radius-default, 0.5rem);
    --sys-input-font-size: var(--prim-font-size-md, 1rem);
    --sys-input-border-color: var(--sys-color-border-default);
    --sys-input-bg: var(--sys-color-surface-raised, #fff);
    --sys-input-text: var(--sys-color-on-surface-default);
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
  :host([readonly]) [part='wrapper'] {
    background-color: var(--sys-color-surface-overlay, var(--prim-color-gray-100));
  }

  /* -- Error state ---------------------------------------- */
  :host([error]) [part='wrapper'] {
    border-color: var(--sys-color-danger-default);
  }

  /* -- Wrapper -------------------------------------------- */
  [part='wrapper'] {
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
      border-color var(--sys-duration-fast, 100ms) var(--sys-ease-default, ease),
      box-shadow var(--sys-duration-fast, 100ms) var(--sys-ease-default, ease);
  }

  /* -- Focus -------------------------------------------- */
  [part='wrapper']:focus-within {
    outline: var(--sys-focus-ring-width, 2px) solid
      var(--sys-focus-ring-color, var(--sys-color-outline-default));
    outline-offset: var(--sys-focus-ring-offset, 2px);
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

  /* -- Prefix / Suffix slots ------------------------------ */
  [part='prefix'],
  [part='suffix'] {
    display: inline-flex;
    align-items: center;
    flex-shrink: 0;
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

  /* -- Reduced motion ------------------------------------- */
  @media (prefers-reduced-motion: reduce) {
    [part='wrapper'] {
      transition: none;
    }
  }

  /* -- Forced colors (high contrast) ---------------------- */
  @media (forced-colors: active) {
    [part='wrapper'] {
      border-color: ButtonBorder;
      color: ButtonText;
      background-color: ButtonFace;
    }

    :host([disabled]) [part='wrapper'] {
      color: GrayText;
      border-color: GrayText;
    }

    [part='wrapper']:focus-within {
      outline-color: Highlight;
    }

    [part='clear-button'],
    [part='password-toggle'] {
      color: ButtonText;
    }
  }
`
