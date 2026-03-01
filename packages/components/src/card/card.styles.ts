import { css } from 'lit'

export const styles = css`
  :host {
    display: block;
    container-type: inline-size;
    --sys-card-padding: var(--sys-spacing-inset-md, 1rem);
    --sys-card-border-radius: var(--sys-radius-default, 0.5rem);
    --sys-card-gap: var(--sys-spacing-stack-sm, 0.5rem);
    --sys-card-bg: var(--sys-color-surface-default, #fff);
    --sys-card-border-color: var(--sys-color-border-default, #e0e0e0);
    --sys-card-shadow: var(
      --sys-shadow-md,
      0 1px 3px oklch(0 0 0 / 0.12),
      0 1px 2px oklch(0 0 0 / 0.06)
    );
    --sys-card-hover-shadow: var(
      --sys-shadow-lg,
      0 4px 6px oklch(0 0 0 / 0.1),
      0 2px 4px oklch(0 0 0 / 0.06)
    );
    --sys-card-hover-translate: -2px;
  }

  /* ── Variant: elevated (default) ────────────────── */
  :host([variant='elevated']),
  :host(:not([variant])) {
    [part='base'] {
      box-shadow: var(--sys-card-shadow);
      border: var(--sys-border-width-default, 1px) solid transparent;
    }
  }

  /* ── Variant: outlined ──────────────────────────── */
  :host([variant='outlined']) [part='base'] {
    border: var(--sys-border-width-default, 1px) solid var(--sys-card-border-color);
    box-shadow: none;
  }

  /* ── Variant: filled ────────────────────────────── */
  :host([variant='filled']) [part='base'] {
    background-color: var(--sys-color-surface-container, #f5f5f5);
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
    display: grid;
    grid-template-rows: auto auto 1fr auto;
    background-color: var(--sys-card-bg);
    border-radius: var(--sys-card-border-radius);
    overflow: hidden;
    position: relative;
    transition:
      box-shadow 200ms var(--sys-ease-default, ease),
      transform 200ms var(--sys-ease-default, ease),
      border-color 200ms var(--sys-ease-default, ease);
  }

  /* ── Subgrid support for card grids ─────────────── */
  :host {
    grid-row: span 4;
  }

  @supports (grid-template-rows: subgrid) {
    :host {
      grid-template-rows: subgrid;
    }

    [part='base'] {
      grid-row: span 4;
      grid-template-rows: subgrid;
    }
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
    background-color: var(--sys-color-surface-container, #f5f5f5);
    box-shadow: none;
  }

  :host([variant='quiet']) .card--interactive:active {
    background-color: var(--sys-color-surface-container, #f5f5f5);
    box-shadow: none;
    transform: translateY(0);
  }

  /* ── Selection state ────────────────────────────── */
  .card--selected {
    outline: 2px solid var(--sys-color-primary-default, #0066cc);
    outline-offset: -2px;
  }

  /* ── Selection indicator (checkbox overlay) ─────── */
  .selection-indicator {
    position: absolute;
    top: var(--sys-spacing-inset-sm, 0.5rem);
    inset-inline-end: var(--sys-spacing-inset-sm, 0.5rem);
    z-index: 3;
    width: 1.25rem;
    height: 1.25rem;
    color: var(--sys-color-primary-default, #0066cc);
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
    grid-template-rows: auto 1fr auto;
    grid-template-columns: auto 1fr;
  }

  .card--horizontal [part='media'],
  .card--horizontal ::slotted([slot='media']) {
    grid-row: 1 / -1;
    grid-column: 1;
  }

  .card--horizontal [part='header'],
  .card--horizontal [part='body'],
  .card--horizontal [part='footer'] {
    grid-column: 2;
  }

  :host([horizontal]) [part='media']::slotted(*) {
    inline-size: auto;
    block-size: 100%;
    max-inline-size: 12rem;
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

  [part='media']::slotted(*) {
    display: block;
    inline-size: 100%;
    block-size: auto;
    object-fit: cover;
  }

  /* ── Header ─────────────────────────────────────── */
  [part='header'] {
    padding-inline: var(--sys-card-padding);
    padding-block-start: var(--sys-card-padding);
    font-weight: var(--prim-font-weight-semibold, 600);
    font-size: var(--prim-font-size-lg, 1.125rem);
  }

  /* ── Body ───────────────────────────────────────── */
  [part='body'] {
    padding-inline: var(--sys-card-padding);
    padding-block: var(--sys-card-gap);
  }

  /* ── Footer ─────────────────────────────────────── */
  [part='footer'] {
    padding-inline: var(--sys-card-padding);
    padding-block-end: var(--sys-card-padding);
    display: flex;
    align-items: center;
    gap: var(--sys-card-gap);
  }

  /* Interactive elements inside linked card need z-index above overlay */
  ::slotted(a),
  ::slotted(button),
  ::slotted(sys-button),
  ::slotted(input) {
    position: relative;
    z-index: 2;
  }

  /* ── Container query: compact at narrow widths ──── */
  @container (max-width: 200px) {
    [part='header'] {
      font-size: var(--prim-font-size-sm, 0.875rem);
    }

    [part='header'],
    [part='body'],
    [part='footer'] {
      padding-inline: var(--sys-spacing-inset-sm, 0.5rem);
    }

    [part='header'] {
      padding-block-start: var(--sys-spacing-inset-sm, 0.5rem);
    }

    [part='footer'] {
      padding-block-end: var(--sys-spacing-inset-sm, 0.5rem);
    }
  }

  /* ── Container query: wide layout ───────────────── */
  @container (min-width: 500px) {
    [part='header'] {
      font-size: var(--prim-font-size-xl, 1.25rem);
    }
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
