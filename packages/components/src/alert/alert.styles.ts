import { css } from 'lit'

export const styles = css`
  :host {
    display: block;
    --sys-alert-padding-x: var(--sys-spacing-inline-lg, 1rem);
    --sys-alert-padding-y: var(--sys-spacing-inset-md, 0.75rem);
    --sys-alert-gap: var(--sys-spacing-inline-md, 0.75rem);
    --sys-alert-radius: var(--sys-radius-default, 0.5rem);
    --sys-alert-font-size: var(--prim-font-size-md, 1rem);
    --sys-alert-icon-size: 1.25em;
  }

  /* ── Base alert ──────────────────────────────────── */
  [part='base'] {
    display: flex;
    align-items: flex-start;
    gap: var(--sys-alert-gap);
    padding-inline: var(--sys-alert-padding-x);
    padding-block: var(--sys-alert-padding-y);
    border-radius: var(--sys-alert-radius);
    font-size: var(--sys-alert-font-size);
    font-family: inherit;
    line-height: var(--prim-font-line-height-normal, 1.5);
    border: var(--sys-border-width-default, 1px) solid transparent;
    box-sizing: border-box;
  }

  /* ── Variant: info ──────────────────────────────── */
  :host([variant='info']) [part='base'] {
    background-color: var(--sys-alert-info-bg, var(--sys-color-info-subtle, oklch(0.95 0.03 255)));
    color: var(--sys-alert-info-text, var(--sys-color-on-info-subtle, oklch(0.35 0.12 255)));
    border-color: var(--sys-alert-info-border, var(--sys-color-info-default, oklch(0.62 0.17 255)));
  }

  /* ── Variant: success ───────────────────────────── */
  :host([variant='success']) [part='base'] {
    background-color: var(--sys-alert-success-bg, var(--sys-color-success-subtle, oklch(0.95 0.05 142)));
    color: var(--sys-alert-success-text, var(--sys-color-on-success-subtle, oklch(0.35 0.12 142)));
    border-color: var(--sys-alert-success-border, var(--sys-color-success-default, oklch(0.72 0.19 142)));
  }

  /* ── Variant: warning ───────────────────────────── */
  :host([variant='warning']) [part='base'] {
    background-color: var(--sys-alert-warning-bg, var(--sys-color-warning-subtle, oklch(0.95 0.04 85)));
    color: var(--sys-alert-warning-text, var(--sys-color-on-warning-subtle, oklch(0.35 0.1 85)));
    border-color: var(--sys-alert-warning-border, var(--sys-color-warning-default, oklch(0.8 0.15 85)));
  }

  /* ── Variant: error ─────────────────────────────── */
  :host([variant='error']) [part='base'] {
    background-color: var(--sys-alert-error-bg, var(--sys-color-error-subtle, oklch(0.95 0.04 29)));
    color: var(--sys-alert-error-text, var(--sys-color-on-error-subtle, oklch(0.35 0.15 29)));
    border-color: var(--sys-alert-error-border, var(--sys-color-error-default, oklch(0.63 0.26 29)));
  }

  /* ── Icon ───────────────────────────────────────── */
  [part='icon'] {
    display: inline-flex;
    align-items: center;
    flex-shrink: 0;
    inline-size: var(--sys-alert-icon-size);
    block-size: var(--sys-alert-icon-size);
    margin-block-start: 0.125em;
  }

  [part='icon'] svg {
    inline-size: 100%;
    block-size: 100%;
    stroke: currentColor;
  }

  /* ── Body ───────────────────────────────────────── */
  .alert-body {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-inline-size: 0;
  }

  /* ── Title ──────────────────────────────────────── */
  [part='title'] {
    font-weight: var(--prim-font-weight-semibold, 600);
    line-height: var(--prim-font-line-height-tight, 1.2);
  }

  :host([has-title]) [part='title'] {
    margin-block-end: var(--sys-spacing-stack-xs, 0.25rem);
  }

  :host(:not([has-title])) [part='title'] {
    display: none;
  }

  /* ── Description ────────────────────────────────── */
  [part='description'] {
    line-height: var(--prim-font-line-height-normal, 1.5);
  }

  /* ── Action ─────────────────────────────────────── */
  [part='action'] {
    display: none;
    align-items: center;
    margin-block-start: var(--sys-spacing-stack-sm, 0.5rem);
  }

  :host([has-action]) [part='action'] {
    display: flex;
  }

  /* ── Close button ───────────────────────────────── */
  [part='close-button'] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: none;
    border: none;
    padding: var(--sys-spacing-inset-xs, 0.25rem);
    margin: 0;
    margin-inline-start: auto;
    cursor: pointer;
    color: inherit;
    opacity: 0.7;
    line-height: 1;
    flex-shrink: 0;
    border-radius: var(--sys-radius-default, 0.25rem);
  }

  [part='close-button']:hover {
    opacity: 1;
  }

  [part='close-button']:focus-visible {
    outline: var(--sys-focus-ring-width, 2px) solid var(--sys-focus-ring-color, var(--sys-color-outline-default));
    outline-offset: var(--sys-focus-ring-offset, 2px);
  }

  [part='close-button'] svg {
    inline-size: 1em;
    block-size: 1em;
    stroke: currentColor;
  }

  /* ── Reduced motion ─────────────────────────────── */
  @media (prefers-reduced-motion: reduce) {
    [part='base'] {
      transition: none;
    }
  }

  /* ── Forced colors (high contrast) ──────────────── */
  @media (forced-colors: active) {
    [part='base'] {
      border-color: ButtonBorder;
      color: ButtonText;
      background-color: ButtonFace;
    }

    [part='close-button'] {
      color: ButtonText;
    }

    [part='close-button']:focus-visible {
      outline-color: Highlight;
    }
  }
`
