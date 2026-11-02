import { css } from 'lit'

export const styles = css`
  :host {
    display: block;
    --sys-card-padding: var(--sys-spacing-inset-md, 0.75rem);
    --sys-card-border-radius: var(--sys-radius-md, 0.75rem);
    --sys-card-gap: var(--sys-spacing-stack-xs, 0.25rem);
    --sys-card-bg: var(--sys-color-surface-default, oklch(1 0 0));
    --sys-card-border-color: var(--sys-color-border-default, oklch(0.9 0 0));
    --sys-card-shadow: var(
      --sys-shadow-sm,
      0 1px 2px oklch(0 0 0 / 0.06),
      0 1px 3px oklch(0 0 0 / 0.08)
    );
    --sys-card-hover-shadow: var(
      --sys-shadow-md,
      0 2px 8px oklch(0 0 0 / 0.08),
      0 1px 3px oklch(0 0 0 / 0.06)
    );
    --sys-card-hover-translate: -1px;
  }

  /* ── Variant: elevated (default) ────────────────── */
  :host([variant='elevated']) [part='base'],
  :host(:not([variant])) [part='base'] {
    box-shadow: var(--sys-card-shadow);
    border: var(--sys-border-width-default, 1px) solid transparent;
  }

  /* ── Variant: outlined ──────────────────────────── */
  :host([variant='outlined']) [part='base'] {
    border: var(--sys-border-width-default, 1px) solid var(--sys-card-border-color);
    box-shadow: none;
  }

  /* ── Variant: filled ────────────────────────────── */
  :host([variant='filled']) [part='base'] {
    background-color: var(--sys-color-surface-container, oklch(0.97 0 0));
    border: var(--sys-border-width-default, 1px) solid transparent;
    box-shadow: none;
  }

  /* ── Variant: quiet ─────────────────────────────── */
  :host([variant='quiet']) [part='base'] {
    border: var(--sys-border-width-default, 1px) solid transparent;
    box-shadow: none;
    background-color: transparent;
  }

  /* ── Card container ─────────────────────────────── */
  [part='base'] {
    display: flex;
    flex-direction: column;
    background-color: var(--sys-card-bg);
    border-radius: var(--sys-card-border-radius);
    overflow: hidden;
    position: relative;
    transition:
      box-shadow 200ms var(--sys-ease-default, ease),
      transform 200ms var(--sys-ease-default, ease),
      border-color 200ms var(--sys-ease-default, ease);
  }

  /* ── Interactive card (linked or selectable) ────── */
  .card--interactive {
    cursor: pointer;
  }

  .card--interactive:hover {
    box-shadow: var(--sys-card-hover-shadow);
    transform: translateY(var(--sys-card-hover-translate));
  }

  .card--interactive:active {
    transform: translateY(0);
    box-shadow: var(--sys-card-shadow);
    transition-duration: 100ms;
  }

  :host([variant='outlined']) .card--interactive:hover {
    border-color: color-mix(in oklch, var(--sys-color-primary-default, oklch(0.55 0.15 250)), transparent 30%);
    box-shadow: none;
    transform: translateY(var(--sys-card-hover-translate));
  }

  :host([variant='outlined']) .card--interactive:active {
    transform: translateY(0);
  }

  :host([variant='quiet']) .card--interactive:hover {
    background-color: var(--sys-color-surface-container, oklch(0.97 0 0));
    box-shadow: none;
  }

  :host([variant='quiet']) .card--interactive:active {
    background-color: var(--sys-color-surface-container, oklch(0.97 0 0));
    box-shadow: none;
    transform: translateY(0);
  }

  /* ── Selection state ────────────────────────────── */
  .card--selected {
    outline: 2px solid var(--sys-color-primary-default, oklch(0.52 0.15 250));
    outline-offset: -2px;
  }

  /* ── Selection indicator (checkbox overlay) ─────── */
  .selection-indicator {
    position: absolute;
    top: var(--sys-spacing-inset-sm, 0.5rem);
    inset-inline-end: var(--sys-spacing-inset-sm, 0.5rem);
    z-index: 3;
    width: 1.125rem;
    height: 1.125rem;
    color: var(--sys-color-primary-default, oklch(0.52 0.15 250));
    opacity: 0;
    transition: opacity 150ms var(--sys-ease-default, ease);
    pointer-events: none;
  }

  .selection-indicator svg {
    display: block;
    width: 100%;
    height: 100%;
  }

  .card--interactive:hover .selection-indicator,
  .card--interactive:focus-visible .selection-indicator,
  .card--selected .selection-indicator {
    opacity: 1;
  }

  /* ── Focus visible on selectable card ───────────── */
  .card--interactive:focus-visible {
    outline: var(--sys-focus-ring-width, 2px) solid
      var(--sys-focus-ring-color, var(--sys-color-outline-default));
    outline-offset: var(--sys-focus-ring-offset, 2px);
  }

  /* ── Horizontal layout ──────────────────────────── */
  .card--horizontal {
    flex-direction: row;
  }

  .card--horizontal .card-content {
    flex: 1;
    min-inline-size: 0;
  }

  :host([horizontal]) [part='media']::slotted(*) {
    inline-size: auto;
    block-size: 100%;
    max-inline-size: 10rem;
    object-fit: cover;
  }

  /* ── Anchor overlay for linked card ─────────────── */
  .card-link {
    position: absolute;
    inset: 0;
    z-index: 1;
    text-decoration: none;
    outline: none;
    border-radius: var(--sys-card-border-radius);
  }

  .card-link:focus-visible {
    outline: var(--sys-focus-ring-width, 2px) solid
      var(--sys-focus-ring-color, var(--sys-color-outline-default));
    outline-offset: var(--sys-focus-ring-offset, 2px);
  }

  /* ── Media slot ─────────────────────────────────── */
  [part='media'] {
    display: block;
    overflow: hidden;
  }

  :host(:not([has-media])) [part='media'] {
    display: none;
  }

  [part='media']::slotted(*) {
    display: block;
    inline-size: 100%;
    block-size: auto;
    object-fit: cover;
  }

  /* ── Content wrapper ─────────────────────────────── */
  .card-content {
    display: flex;
    flex-direction: column;
    padding: var(--sys-card-padding);
  }

  /* ── Header ─────────────────────────────────────── */
  [part='header'] {
    font-weight: var(--prim-font-weight-medium, 500);
    font-size: var(--prim-font-size-md, 0.9375rem);
    line-height: var(--prim-font-line-height-tight, 1.3);
    margin-block-end: var(--sys-card-gap);
  }

  :host(:not([has-header])) [part='header'] {
    display: none;
  }

  /* ── Body ───────────────────────────────────────── */
  [part='body'] {
    font-size: var(--prim-font-size-sm, 0.875rem);
    line-height: var(--prim-font-line-height-normal, 1.5);
    color: var(--sys-color-on-surface-muted, oklch(0.45 0 0));
  }

  /* ── Footer ─────────────────────────────────────── */
  [part='footer'] {
    display: flex;
    align-items: center;
    gap: var(--sys-card-gap);
    margin-block-start: var(--sys-spacing-stack-sm, 0.5rem);
  }

  :host(:not([has-footer])) [part='footer'] {
    display: none;
  }

  /* Interactive elements inside linked card need z-index above overlay */
  ::slotted(a),
  ::slotted(button),
  ::slotted(sys-button),
  ::slotted(input) {
    position: relative;
    z-index: 2;
  }

  /* ── Reduced motion ─────────────────────────────── */
  @media (prefers-reduced-motion: reduce) {
    [part='base'] {
      transition: none;
    }

    .selection-indicator {
      transition: none;
    }
  }

  /* ── Forced colors (high contrast) ──────────────── */
  @media (forced-colors: active) {
    [part='base'] {
      border: 1px solid ButtonBorder;
      box-shadow: none;
    }

    .card-link:focus-visible {
      outline-color: Highlight;
    }

    .card--selected {
      outline-color: Highlight;
    }

    .card--interactive:focus-visible {
      outline-color: Highlight;
    }
  }
`
