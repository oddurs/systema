import { css } from 'lit'

export const styles = css`
  :host {
    display: inline-flex;
    --sys-badge-padding-x: var(--sys-spacing-inline-sm, 0.375rem);
    --sys-badge-padding-y: var(--sys-spacing-inset-xs, 0.125rem);
    --sys-badge-radius: var(--sys-radius-default, 0.375rem);
    --sys-badge-font-size: var(--prim-font-size-sm, 0.75rem);
    --sys-badge-font-weight: var(--prim-font-weight-medium, 500);
    --sys-badge-gap: var(--sys-spacing-inline-xs, 0.25rem);
    --sys-badge-dot-size: 0.5rem;
  }

  /* ── Size presets ─────────────────────────────────── */
  :host([size='sm']) {
    --sys-badge-padding-x: var(--sys-spacing-inline-xs, 0.25rem);
    --sys-badge-padding-y: 0.0625rem;
    --sys-badge-font-size: var(--prim-font-size-xs, 0.625rem);
    --sys-badge-dot-size: 0.375rem;
  }

  :host([size='md']) {
    --sys-badge-padding-x: var(--sys-spacing-inline-sm, 0.375rem);
    --sys-badge-padding-y: var(--sys-spacing-inset-xs, 0.125rem);
    --sys-badge-font-size: var(--prim-font-size-sm, 0.75rem);
    --sys-badge-dot-size: 0.5rem;
  }

  :host([size='lg']) {
    --sys-badge-padding-x: var(--sys-spacing-inline-md, 0.5rem);
    --sys-badge-padding-y: var(--sys-spacing-inset-xs, 0.1875rem);
    --sys-badge-font-size: var(--prim-font-size-md, 0.875rem);
    --sys-badge-dot-size: 0.625rem;
  }

  /* ── Base badge ───────────────────────────────────── */
  [part='base'] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--sys-badge-gap);
    padding-inline: var(--sys-badge-padding-x);
    padding-block: var(--sys-badge-padding-y);
    border-radius: var(--sys-badge-radius);
    font-size: var(--sys-badge-font-size);
    font-weight: var(--sys-badge-font-weight);
    font-family: inherit;
    line-height: var(--prim-font-line-height-tight, 1.2);
    border: var(--sys-border-width-default, 1px) solid transparent;
    white-space: nowrap;
    box-sizing: border-box;
  }

  /* ── Pill shape ───────────────────────────────────── */
  :host([pill]) [part='base'] {
    border-radius: var(--sys-radius-full, 9999px);
  }

  /* ── Dot mode ─────────────────────────────────────── */
  :host([dot]) [part='base'] {
    padding: 0;
    inline-size: var(--sys-badge-dot-size);
    block-size: var(--sys-badge-dot-size);
    border-radius: var(--sys-radius-full, 9999px);
  }

  /* ── Variant: primary ─────────────────────────────── */
  :host([variant='primary']) [part='base'] {
    background-color: var(--sys-badge-primary-bg, var(--sys-color-primary-default));
    color: var(--sys-badge-primary-text, var(--sys-color-on-primary-default));
  }

  /* ── Variant: secondary ───────────────────────────── */
  :host([variant='secondary']) [part='base'] {
    background-color: var(--sys-badge-secondary-bg, var(--sys-color-secondary-default));
    color: var(--sys-badge-secondary-text, var(--sys-color-on-secondary-default));
  }

  /* ── Variant: success ─────────────────────────────── */
  :host([variant='success']) [part='base'] {
    background-color: var(--sys-badge-success-bg, var(--sys-color-success-default, oklch(0.72 0.19 142)));
    color: var(--sys-badge-success-text, var(--sys-color-on-success-default, oklch(1 0 0)));
  }

  /* ── Variant: warning ─────────────────────────────── */
  :host([variant='warning']) [part='base'] {
    background-color: var(--sys-badge-warning-bg, var(--sys-color-warning-default, oklch(0.8 0.15 85)));
    color: var(--sys-badge-warning-text, var(--sys-color-on-warning-default, oklch(0 0 0)));
  }

  /* ── Variant: error ───────────────────────────────── */
  :host([variant='error']) [part='base'] {
    background-color: var(--sys-badge-error-bg, var(--sys-color-error-default, oklch(0.63 0.26 29)));
    color: var(--sys-badge-error-text, var(--sys-color-on-error-default, oklch(1 0 0)));
  }

  /* ── Variant: info ────────────────────────────────── */
  :host([variant='info']) [part='base'] {
    background-color: var(--sys-badge-info-bg, var(--sys-color-info-default, oklch(0.62 0.17 255)));
    color: var(--sys-badge-info-text, var(--sys-color-on-info-default, oklch(1 0 0)));
  }

  /* ── Variant: outline ─────────────────────────────── */
  :host([variant='outline']) [part='base'] {
    background-color: var(--sys-badge-outline-bg, transparent);
    color: var(--sys-badge-outline-text, var(--sys-color-on-surface-default));
    border-color: var(--sys-badge-outline-border, var(--sys-color-border-default));
  }

  /* ── Content ──────────────────────────────────────── */
  [part='content'] {
    display: inline-flex;
    align-items: center;
    overflow: hidden;
  }

  /* ── Count change animation ─────────────────────── */
  .count-animate {
    animation: badge-count-tick 200ms ease-out;
  }

  @keyframes badge-count-tick {
    0% {
      transform: translateY(-100%);
      opacity: 0;
    }
    100% {
      transform: translateY(0);
      opacity: 1;
    }
  }

  /* ── Entrance animation ─────────────────────────── */
  :host {
    animation: badge-entrance 200ms cubic-bezier(0.16, 1, 0.3, 1) both;
  }

  @keyframes badge-entrance {
    from {
      transform: scale(0);
      opacity: 0;
    }
    to {
      transform: scale(1);
      opacity: 1;
    }
  }

  /* ── Pulse animation ────────────────────────────── */
  :host([pulse]) [part='base'] {
    animation: badge-pulse 1.5s ease-in-out infinite;
  }

  @keyframes badge-pulse {
    0%, 100% {
      transform: scale(1);
    }
    50% {
      transform: scale(1.15);
    }
  }

  /* ── Positioned mode ────────────────────────────── */
  :host([position]) {
    position: absolute;
    z-index: 1;
  }

  :host([position='top-right']) {
    inset-block-start: 0;
    inset-inline-end: 0;
    transform: translate(25%, -25%);
  }

  :host([position='top-left']) {
    inset-block-start: 0;
    inset-inline-start: 0;
    transform: translate(-25%, -25%);
  }

  :host([position='bottom-right']) {
    inset-block-end: 0;
    inset-inline-end: 0;
    transform: translate(25%, 25%);
  }

  :host([position='bottom-left']) {
    inset-block-end: 0;
    inset-inline-start: 0;
    transform: translate(-25%, 25%);
  }

  /* Entrance animation for positioned badges needs adjusted transform-origin */
  :host([position]) {
    animation-name: badge-entrance-positioned;
  }

  @keyframes badge-entrance-positioned {
    from {
      scale: 0;
      opacity: 0;
    }
    to {
      scale: 1;
      opacity: 1;
    }
  }

  /* ── Remove button ────────────────────────────────── */
  [part='remove-button'] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: none;
    border: none;
    padding: 0;
    margin: 0;
    cursor: pointer;
    color: inherit;
    opacity: 0.7;
    line-height: 1;
    font-size: 1em;
    inline-size: 1em;
    block-size: 1em;
  }

  [part='remove-button']:hover {
    opacity: 1;
  }

  [part='remove-button']:focus-visible {
    outline: var(--sys-focus-ring-width, 2px) solid var(--sys-focus-ring-color, var(--sys-color-outline-default));
    outline-offset: var(--sys-focus-ring-offset, 1px);
    border-radius: var(--sys-radius-full, 9999px);
  }

  /* ── Reduced motion ───────────────────────────────── */
  @media (prefers-reduced-motion: reduce) {
    :host {
      animation: none;
    }

    :host([pulse]) [part='base'] {
      animation: none;
    }

    .count-animate {
      animation: none;
    }

    [part='base'] {
      transition: none;
    }
  }

  /* ── Forced colors (high contrast) ────────────────── */
  @media (forced-colors: active) {
    [part='base'] {
      border-color: ButtonBorder;
      color: ButtonText;
      background-color: ButtonFace;
    }

    [part='remove-button'] {
      color: ButtonText;
    }

    [part='remove-button']:focus-visible {
      outline-color: Highlight;
    }
  }
`
