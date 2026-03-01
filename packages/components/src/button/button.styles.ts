import { css } from 'lit'

export const styles = css`
  :host {
    display: inline-flex;
    --sys-button-padding-x: var(--sys-spacing-inline-md, 0.5rem);
    --sys-button-padding-y: var(--sys-spacing-inset-xs, 0.25rem);
    --sys-button-gap: var(--sys-spacing-inline-sm, 0.25rem);
    --sys-button-radius: var(--sys-radius-default, 0.5rem);
    --sys-button-font-size: var(--prim-font-size-md, 1rem);
    --sys-button-font-weight: var(--prim-font-weight-medium, 500);
  }

  /* ── Size presets ─────────────────────────────────── */
  :host([size='sm']) {
    --sys-button-padding-x: var(--sys-spacing-inline-sm, 0.25rem);
    --sys-button-padding-y: var(--sys-spacing-inset-xs, 0.25rem);
    --sys-button-gap: var(--sys-spacing-inline-xs, 0.125rem);
    --sys-button-font-size: var(--prim-font-size-sm, 0.8rem);
  }

  :host([size='md']) {
    --sys-button-padding-x: var(--sys-spacing-inline-md, 0.5rem);
    --sys-button-padding-y: var(--sys-spacing-inset-xs, 0.25rem);
    --sys-button-gap: var(--sys-spacing-inline-sm, 0.25rem);
    --sys-button-font-size: var(--prim-font-size-md, 1rem);
  }

  :host([size='lg']) {
    --sys-button-padding-x: var(--sys-spacing-inline-lg, 1rem);
    --sys-button-padding-y: var(--sys-spacing-inset-sm, 0.5rem);
    --sys-button-gap: var(--sys-spacing-inline-md, 0.5rem);
    --sys-button-font-size: var(--prim-font-size-lg, 1.25rem);
  }

  /* ── Disabled state ──────────────────────────────── */
  :host([disabled]) {
    opacity: var(--sys-opacity-disabled, 0.4);
    pointer-events: none;
  }

  /* ── Loading state ───────────────────────────────── */
  :host([loading]) {
    pointer-events: none;
  }

  /* ── Base button / link ──────────────────────────── */
  [part='button'] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--sys-button-gap);
    padding-inline: var(--sys-button-padding-x);
    padding-block: var(--sys-button-padding-y);
    border-radius: var(--sys-button-radius);
    font-size: var(--sys-button-font-size);
    font-weight: var(--sys-button-font-weight);
    font-family: inherit;
    line-height: var(--prim-font-line-height-tight, 1.2);
    cursor: pointer;
    border: var(--sys-border-width-default, 1px) solid transparent;
    text-decoration: none;
    background: none;
    color: inherit;
    box-sizing: border-box;
    inline-size: 100%;
    transition:
      background-color var(--sys-duration-fast, 100ms) var(--sys-ease-default, ease),
      color var(--sys-duration-fast, 100ms) var(--sys-ease-default, ease),
      border-color var(--sys-duration-fast, 100ms) var(--sys-ease-default, ease),
      box-shadow var(--sys-duration-fast, 100ms) var(--sys-ease-default, ease);
  }

  [part='button']:focus-visible {
    outline: var(--sys-focus-ring-width, 2px) solid var(--sys-focus-ring-color, var(--sys-color-outline-default));
    outline-offset: var(--sys-focus-ring-offset, 2px);
  }

  /* ── Variant: primary ────────────────────────────── */
  :host([variant='primary']) [part='button'] {
    background-color: var(--sys-button-primary-bg, var(--sys-color-primary-default));
    color: var(--sys-button-primary-text, var(--sys-color-on-primary-default));
    border-color: var(--sys-button-primary-border, transparent);
  }

  :host([variant='primary']) [part='button']:hover {
    background-color: var(--sys-button-primary-bg-hover, var(--sys-color-primary-hover));
  }

  :host([variant='primary']) [part='button']:active {
    background-color: var(--sys-button-primary-bg-active, var(--sys-color-primary-active));
  }

  /* ── Variant: secondary ──────────────────────────── */
  :host([variant='secondary']) [part='button'] {
    background-color: var(--sys-button-secondary-bg, var(--sys-color-secondary-default));
    color: var(--sys-button-secondary-text, var(--sys-color-on-secondary-default));
    border-color: var(--sys-button-secondary-border, transparent);
  }

  :host([variant='secondary']) [part='button']:hover {
    background-color: var(--sys-button-secondary-bg-hover, var(--sys-color-secondary-hover));
  }

  :host([variant='secondary']) [part='button']:active {
    background-color: var(--sys-button-secondary-bg-active, var(--sys-color-secondary-active));
  }

  /* ── Variant: danger ─────────────────────────────── */
  :host([variant='danger']) [part='button'] {
    background-color: var(--sys-button-danger-bg, var(--sys-color-danger-default));
    color: var(--sys-button-danger-text, var(--sys-color-on-danger-default));
    border-color: var(--sys-button-danger-border, transparent);
  }

  :host([variant='danger']) [part='button']:hover {
    background-color: var(--sys-button-danger-bg-hover, var(--sys-color-danger-hover));
  }

  :host([variant='danger']) [part='button']:active {
    background-color: var(--sys-button-danger-bg-active, var(--sys-color-danger-active));
  }

  /* ── Variant: outline ────────────────────────────── */
  :host([variant='outline']) [part='button'] {
    background-color: var(--sys-button-outline-bg, transparent);
    color: var(--sys-button-outline-text, var(--sys-color-on-surface-default));
    border-color: var(--sys-button-outline-border, var(--sys-color-border-default));
  }

  :host([variant='outline']) [part='button']:hover {
    background-color: var(--sys-button-outline-bg-hover, var(--sys-color-surface-overlay));
  }

  :host([variant='outline']) [part='button']:active {
    background-color: var(--sys-button-outline-bg-active, var(--sys-color-surface-overlay));
  }

  /* ── Variant: ghost ──────────────────────────────── */
  :host([variant='ghost']) [part='button'] {
    background-color: var(--sys-button-ghost-bg, transparent);
    color: var(--sys-button-ghost-text, var(--sys-color-on-surface-default));
    border-color: transparent;
  }

  :host([variant='ghost']) [part='button']:hover {
    background-color: var(--sys-button-ghost-bg-hover, var(--sys-color-surface-overlay));
  }

  :host([variant='ghost']) [part='button']:active {
    background-color: var(--sys-button-ghost-bg-active, var(--sys-color-surface-overlay));
  }

  /* ── Label ───────────────────────────────────────── */
  [part='label'] {
    display: inline-flex;
    align-items: center;
  }

  /* ── Icon slots ──────────────────────────────────── */
  [part='icon-start'],
  [part='icon-end'] {
    display: inline-flex;
    align-items: center;
    flex-shrink: 0;
  }

  /* ── Spinner ─────────────────────────────────────── */
  [part='spinner'] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    position: absolute;
  }

  [part='spinner']::after {
    content: '';
    display: block;
    inline-size: 1em;
    block-size: 1em;
    border: 2px solid currentColor;
    border-inline-end-color: transparent;
    border-radius: var(--sys-radius-full, 9999px);
    animation: sys-button-spin 0.6s linear infinite;
  }

  @keyframes sys-button-spin {
    to {
      transform: rotate(360deg);
    }
  }

  /* ── Loading layout ──────────────────────────────── */
  .button-inner {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--sys-button-gap);
    position: relative;
  }

  /* ── Toggle (pressed) state ──────────────────────── */
  :host([pressed]) [part='button'] {
    box-shadow: inset 0 1px 3px oklch(0 0 0 / 0.15);
  }

  /* ── Reduced motion ──────────────────────────────── */
  @media (prefers-reduced-motion: reduce) {
    [part='button'] {
      transition: none;
    }

    [part='spinner']::after {
      animation-duration: 1.5s;
    }
  }

  /* ── Forced colors (high contrast) ───────────────── */
  @media (forced-colors: active) {
    [part='button'] {
      border-color: ButtonBorder;
      color: ButtonText;
      background-color: ButtonFace;
    }

    [part='button']:hover {
      background-color: Highlight;
      color: HighlightText;
    }

    :host([disabled]) [part='button'] {
      color: GrayText;
      border-color: GrayText;
    }

    [part='button']:focus-visible {
      outline-color: Highlight;
    }

    [part='spinner']::after {
      border-color: ButtonText;
      border-inline-end-color: transparent;
    }
  }
`
