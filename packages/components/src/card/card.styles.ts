import { css } from 'lit'

export const styles = css`
  :host {
    display: block;
    container-type: inline-size;
    --sys-card-padding: var(--sys-spacing-inset-md, 1rem);
    --sys-card-radius: var(--sys-radius-default, 0.5rem);
    --sys-card-gap: var(--sys-spacing-stack-sm, 0.5rem);
    --sys-card-bg: var(--sys-color-surface-default, #fff);
    --sys-card-border-color: var(--sys-color-border-default, #e0e0e0);
    --sys-card-shadow: var(--sys-shadow-md, 0 1px 3px oklch(0 0 0 / 0.12), 0 1px 2px oklch(0 0 0 / 0.06));
  }

  /* ── Variant: elevated (default) ────────────────── */
  :host([variant='elevated']),
  :host(:not([variant])) {
    [part='card'] {
      box-shadow: var(--sys-card-shadow);
      border: var(--sys-border-width-default, 1px) solid transparent;
    }
  }

  /* ── Variant: outlined ──────────────────────────── */
  :host([variant='outlined']) [part='card'] {
    border: var(--sys-border-width-default, 1px) solid var(--sys-card-border-color);
    box-shadow: none;
  }

  /* ── Variant: filled ────────────────────────────── */
  :host([variant='filled']) [part='card'] {
    background-color: var(--sys-color-surface-container, #f5f5f5);
    border: var(--sys-border-width-default, 1px) solid transparent;
    box-shadow: none;
  }

  /* ── Card container ─────────────────────────────── */
  [part='card'] {
    display: grid;
    grid-template-rows: auto auto 1fr auto;
    background-color: var(--sys-card-bg);
    border-radius: var(--sys-card-radius);
    overflow: hidden;
    position: relative;
    transition:
      box-shadow var(--sys-duration-fast, 100ms) var(--sys-ease-default, ease),
      transform var(--sys-duration-fast, 100ms) var(--sys-ease-default, ease);
  }

  /* ── Subgrid support for card grids ─────────────── */
  :host {
    grid-row: span 4;
  }

  @supports (grid-template-rows: subgrid) {
    :host {
      grid-template-rows: subgrid;
    }

    [part='card'] {
      grid-row: span 4;
      grid-template-rows: subgrid;
    }
  }

  /* ── Linked card hover ──────────────────────────── */
  :host([href]) [part='card'] {
    cursor: pointer;
  }

  :host([href]) [part='card']:hover {
    box-shadow: var(--sys-shadow-lg, 0 4px 6px oklch(0 0 0 / 0.1), 0 2px 4px oklch(0 0 0 / 0.06));
    transform: translateY(-1px);
  }

  :host([href][variant='outlined']) [part='card']:hover {
    border-color: var(--sys-color-primary-default, #0066cc);
    box-shadow: none;
  }

  /* ── Anchor overlay for linked card ─────────────── */
  .card-link {
    position: absolute;
    inset: 0;
    z-index: 1;
    text-decoration: none;
    outline: none;
    border-radius: var(--sys-card-radius);
  }

  .card-link:focus-visible {
    outline: var(--sys-focus-ring-width, 2px) solid var(--sys-focus-ring-color, var(--sys-color-outline-default));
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
    [part='card'] {
      transition: none;
    }
  }

  /* ── Forced colors (high contrast) ──────────────── */
  @media (forced-colors: active) {
    [part='card'] {
      border: 1px solid ButtonBorder;
      box-shadow: none;
    }

    .card-link:focus-visible {
      outline-color: Highlight;
    }
  }
`
