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
    --sys-button-press-scale: 0.97;
    --sys-button-transition-duration: 100ms;
    --sys-pending-delay: 1000ms;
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

  /* ── Pending state ─────────────────────────────────── */
  :host([pending]) {
    pointer-events: none;
  }

  /* ── Base button / link ──────────────────────────── */
  [part='base'] {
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
      background-color var(--sys-button-transition-duration) var(--sys-ease-default, ease),
      color var(--sys-button-transition-duration) var(--sys-ease-default, ease),
      border-color var(--sys-button-transition-duration) var(--sys-ease-default, ease),
      box-shadow var(--sys-button-transition-duration) var(--sys-ease-default, ease),
      transform var(--sys-button-transition-duration) var(--sys-ease-default, ease);
  }

  [part='base']:focus-visible {
    outline: var(--sys-focus-ring-width, 2px) solid var(--sys-focus-ring-color, var(--sys-color-outline-default));
    outline-offset: var(--sys-focus-ring-offset, 2px);
  }

  /* ── Press feedback ────────────────────────────────── */
  [part='base']:active:not(:disabled) {
    transform: scale(var(--sys-button-press-scale));
    box-shadow: none;
  }

  /* ── Variant: primary ────────────────────────────── */
  :host([variant='primary']) [part='base'] {
    background-color: var(--sys-button-primary-bg, var(--sys-color-primary-default));
    color: var(--sys-button-primary-text, var(--sys-color-on-primary-default));
    border-color: var(--sys-button-primary-border, transparent);
    box-shadow: 0 1px 2px oklch(0 0 0 / 0.1);
  }

  :host([variant='primary']) [part='base']:hover {
    background-color: var(--sys-button-primary-bg-hover, color-mix(in oklch, var(--sys-color-primary-default), black 10%));
  }

  :host([variant='primary']) [part='base']:active {
    background-color: var(--sys-button-primary-bg-active, color-mix(in oklch, var(--sys-color-primary-default), black 20%));
  }

  /* ── Variant: secondary ──────────────────────────── */
  :host([variant='secondary']) [part='base'] {
    background-color: var(--sys-button-secondary-bg, var(--sys-color-secondary-default));
    color: var(--sys-button-secondary-text, var(--sys-color-on-secondary-default));
    border-color: var(--sys-button-secondary-border, transparent);
    box-shadow: 0 1px 2px oklch(0 0 0 / 0.08);
  }

  :host([variant='secondary']) [part='base']:hover {
    background-color: var(--sys-button-secondary-bg-hover, color-mix(in oklch, var(--sys-color-secondary-default), black 10%));
  }

  :host([variant='secondary']) [part='base']:active {
    background-color: var(--sys-button-secondary-bg-active, color-mix(in oklch, var(--sys-color-secondary-default), black 20%));
  }

  /* ── Variant: danger ─────────────────────────────── */
  :host([variant='danger']) [part='base'] {
    background-color: var(--sys-button-danger-bg, var(--sys-color-danger-default));
    color: var(--sys-button-danger-text, var(--sys-color-on-danger-default));
    border-color: var(--sys-button-danger-border, transparent);
    box-shadow: 0 1px 2px oklch(0 0 0 / 0.1);
  }

  :host([variant='danger']) [part='base']:hover {
    background-color: var(--sys-button-danger-bg-hover, color-mix(in oklch, var(--sys-color-danger-default), black 10%));
  }

  :host([variant='danger']) [part='base']:active {
    background-color: var(--sys-button-danger-bg-active, color-mix(in oklch, var(--sys-color-danger-default), black 20%));
  }

  /* ── Variant: outline ────────────────────────────── */
  :host([variant='outline']) [part='base'] {
    background-color: var(--sys-button-outline-bg, transparent);
    color: var(--sys-button-outline-text, var(--sys-color-on-surface-default));
    border-color: var(--sys-button-outline-border, var(--sys-color-border-default));
  }

  :host([variant='outline']) [part='base']:hover {
    background-color: var(--sys-button-outline-bg-hover, color-mix(in oklch, var(--sys-color-on-surface-default), transparent 94%));
  }

  :host([variant='outline']) [part='base']:active {
    background-color: var(--sys-button-outline-bg-active, color-mix(in oklch, var(--sys-color-on-surface-default), transparent 88%));
  }

  /* ── Variant: ghost ──────────────────────────────── */
  :host([variant='ghost']) [part='base'] {
    background-color: var(--sys-button-ghost-bg, transparent);
    color: var(--sys-button-ghost-text, var(--sys-color-on-surface-default));
    border-color: transparent;
  }

  :host([variant='ghost']) [part='base']:hover {
    background-color: var(--sys-button-ghost-bg-hover, color-mix(in oklch, var(--sys-color-on-surface-default), transparent 94%));
  }

  :host([variant='ghost']) [part='base']:active {
    background-color: var(--sys-button-ghost-bg-active, color-mix(in oklch, var(--sys-color-on-surface-default), transparent 88%));
  }

  /* ── Label ───────────────────────────────────────── */
  [part='label'] {
    display: inline-flex;
    align-items: center;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  /* ── Icon slots ──────────────────────────────────── */
  [part='prefix'],
  [part='suffix'] {
    display: inline-flex;
    align-items: center;
    flex-shrink: 0;
  }

  /* ── Icon-only mode ────────────────────────────────── */
  .is-icon-only [part='label'] {
    display: none;
  }

  :host .is-icon-only {
    aspect-ratio: 1;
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
  :host([pressed]) [part='base'] {
    box-shadow: inset 0 1px 3px oklch(0 0 0 / 0.15);
  }

  /* ── Reduced motion ──────────────────────────────── */
  @media (prefers-reduced-motion: reduce) {
    [part='base'] {
      transition: none;
    }

    [part='base']:active:not(:disabled) {
      transform: none;
    }

    [part='spinner']::after {
      animation-duration: 1.5s;
    }
  }

  /* ── Forced colors (high contrast) ───────────────── */
  @media (forced-colors: active) {
    [part='base'] {
      border-color: ButtonBorder;
      color: ButtonText;
      background-color: ButtonFace;
    }

    [part='base']:hover {
      background-color: Highlight;
      color: HighlightText;
    }

    :host([disabled]) [part='base'] {
      color: GrayText;
      border-color: GrayText;
    }

    [part='base']:focus-visible {
      outline-color: Highlight;
    }

    [part='spinner']::after {
      border-color: ButtonText;
      border-inline-end-color: transparent;
    }
  }
`
