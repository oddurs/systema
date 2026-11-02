import { css } from 'lit'

export const styles = css`
  :host {
    display: inline-flex;
    max-inline-size: var(--sys-tag-max-width, 100%);
    --sys-tag-padding-x: var(--sys-spacing-inline-sm, 0.5rem);
    --sys-tag-padding-y: var(--sys-spacing-inset-xs, 0.25rem);
    --sys-tag-radius: var(--sys-radius-full, 9999px);
    --sys-tag-font-size: var(--prim-font-size-sm, 0.75rem);
    --sys-tag-font-weight: var(--prim-font-weight-medium, 500);
    --sys-tag-gap: var(--sys-spacing-inline-xs, 0.25rem);
    animation: tag-entrance 150ms cubic-bezier(0.16, 1, 0.3, 1) both;
  }

  @keyframes tag-entrance {
    from {
      transform: scale(0.8);
      opacity: 0;
    }
    to {
      transform: scale(1);
      opacity: 1;
    }
  }

  /* ── Size presets ─────────────────────────────────── */
  :host([size='sm']) {
    --sys-tag-padding-x: var(--sys-spacing-inline-xs, 0.375rem);
    --sys-tag-padding-y: 0.0625rem;
    --sys-tag-font-size: var(--prim-font-size-xs, 0.625rem);
  }

  :host([size='md']) {
    --sys-tag-padding-x: var(--sys-spacing-inline-sm, 0.5rem);
    --sys-tag-padding-y: var(--sys-spacing-inset-xs, 0.25rem);
    --sys-tag-font-size: var(--prim-font-size-sm, 0.75rem);
  }

  :host([size='lg']) {
    --sys-tag-padding-x: var(--sys-spacing-inline-md, 0.625rem);
    --sys-tag-padding-y: var(--sys-spacing-inset-xs, 0.3125rem);
    --sys-tag-font-size: var(--prim-font-size-md, 0.875rem);
  }

  /* ── Base tag ───────────────────────────────────── */
  [part='base'] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--sys-tag-gap);
    padding-inline: var(--sys-tag-padding-x);
    padding-block: var(--sys-tag-padding-y);
    border-radius: var(--sys-tag-radius);
    font-size: var(--sys-tag-font-size);
    font-weight: var(--sys-tag-font-weight);
    font-family: inherit;
    line-height: var(--prim-font-line-height-tight, 1.2);
    border: var(--sys-border-width-default, 1px) solid transparent;
    white-space: nowrap;
    box-sizing: border-box;
    max-inline-size: 100%;
    min-inline-size: 0;
  }

  /* ── Selectable cursor ─────────────────────────────── */
  :host([selectable]) [part='base'] {
    cursor: pointer;
    user-select: none;
  }

  :host([selectable]) [part='base']:hover {
    filter: brightness(0.9);
  }

  :host([selectable]) [part='base']:focus-visible {
    outline: var(--sys-focus-ring-width, 2px) solid var(--sys-focus-ring-color, var(--sys-color-outline-default));
    outline-offset: var(--sys-focus-ring-offset, 1px);
  }

  /* ── Selected state ────────────────────────────────── */
  :host([selected]) [part='base'] {
    box-shadow: inset 0 0 0 1px currentColor;
  }

  /* ── Variant: primary ─────────────────────────────── */
  :host([variant='primary']) [part='base'] {
    background-color: var(--sys-tag-primary-bg, var(--sys-color-primary-default));
    color: var(--sys-tag-primary-text, var(--sys-color-on-primary-default));
  }

  /* ── Variant: secondary ───────────────────────────── */
  :host([variant='secondary']) [part='base'] {
    background-color: var(--sys-tag-secondary-bg, var(--sys-color-secondary-default));
    color: var(--sys-tag-secondary-text, var(--sys-color-on-secondary-default));
  }

  /* ── Variant: success ─────────────────────────────── */
  :host([variant='success']) [part='base'] {
    background-color: var(--sys-tag-success-bg, var(--sys-color-success-default, oklch(0.72 0.19 142)));
    color: var(--sys-tag-success-text, var(--sys-color-on-success-default, oklch(1 0 0)));
  }

  /* ── Variant: warning ─────────────────────────────── */
  :host([variant='warning']) [part='base'] {
    background-color: var(--sys-tag-warning-bg, var(--sys-color-warning-default, oklch(0.8 0.15 85)));
    color: var(--sys-tag-warning-text, var(--sys-color-on-warning-default, oklch(0 0 0)));
  }

  /* ── Variant: error ───────────────────────────────── */
  :host([variant='error']) [part='base'] {
    background-color: var(--sys-tag-error-bg, var(--sys-color-error-default, oklch(0.63 0.26 29)));
    color: var(--sys-tag-error-text, var(--sys-color-on-error-default, oklch(1 0 0)));
  }

  /* ── Variant: info ────────────────────────────────── */
  :host([variant='info']) [part='base'] {
    background-color: var(--sys-tag-info-bg, var(--sys-color-info-default, oklch(0.62 0.17 255)));
    color: var(--sys-tag-info-text, var(--sys-color-on-info-default, oklch(1 0 0)));
  }

  /* ── Variant: outline ─────────────────────────────── */
  :host([variant='outline']) [part='base'] {
    background-color: var(--sys-tag-outline-bg, transparent);
    color: var(--sys-tag-outline-text, var(--sys-color-on-surface-default));
    border-color: var(--sys-tag-outline-border, var(--sys-color-border-default));
  }

  /* ── Content (with truncation) ─────────────────────── */
  [part='content'] {
    display: inline-flex;
    align-items: center;
    overflow: hidden;
    text-overflow: ellipsis;
    min-inline-size: 0;
  }

  ::slotted(*) {
    overflow: hidden;
    text-overflow: ellipsis;
  }

  /* ── Icon slot ────────────────────────────────────── */
  [part='icon'] {
    display: inline-flex;
    align-items: center;
    font-size: 1.1em;
    flex-shrink: 0;
  }

  ::slotted([slot='icon']) {
    display: inline-flex;
    align-items: center;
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
    flex-shrink: 0;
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
