import { css } from 'lit'

export const accordionItemStyles = css`
  :host {
    display: block;
  }

  :host([disabled]) {
    opacity: var(--sys-opacity-disabled, 0.4);
    pointer-events: none;
  }

  /* ── Heading ──────────────────────────────────────── */
  .heading {
    margin: 0;
    font: inherit;
  }

  /* ── Header ──────────────────────────────────────── */
  [part='header'] {
    display: flex;
    align-items: center;
    inline-size: 100%;
    padding-inline: var(
      --sys-accordion-header-padding,
      var(--sys-accordion-header-padding-x, var(--sys-spacing-inline-md, 0.5rem))
    );
    padding-block: var(
      --sys-accordion-header-padding-y,
      var(--sys-spacing-inset-sm, 0.5rem)
    );
    border: none;
    border-radius: var(--sys-accordion-header-radius, 0);
    background: none;
    color: inherit;
    font-family: inherit;
    font-size: var(--sys-accordion-header-font-size, var(--prim-font-size-md, 1rem));
    font-weight: var(--sys-accordion-header-font-weight, var(--prim-font-weight-medium, 500));
    line-height: var(--prim-font-line-height-normal, 1.5);
    cursor: pointer;
    text-align: start;
    gap: var(--sys-spacing-inline-sm, 0.25rem);
    transition: background 150ms ease;
  }

  [part='header']:hover:not(:disabled) {
    background: oklch(0 0 0 / 0.03);
  }

  [part='header']:active:not(:disabled) {
    background: oklch(0 0 0 / 0.05);
  }

  [part='header']:focus-visible {
    outline: var(--sys-focus-ring-width, 2px) solid var(--sys-focus-ring-color, var(--sys-color-outline-default));
    outline-offset: var(--sys-focus-ring-offset, 2px);
  }

  /* ── Header content ──────────────────────────────── */
  [part='header-content'] {
    flex: 1;
  }

  /* ── Indicator (expand/collapse indicator) ────────── */
  [part='indicator'] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    transition: transform var(--sys-accordion-transition-duration, 250ms) var(--sys-ease-default, ease);
  }

  :host([open]) [part='indicator'] {
    transform: rotate(180deg);
  }

  .chevron {
    display: block;
    inline-size: 1em;
    block-size: 1em;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  /* ── Panel (collapsible panel) ─────────────────────── */
  [part='panel'] {
    overflow: clip;
    height: 0;
    transition: height var(--sys-accordion-transition-duration, 250ms) var(--sys-ease-default, ease);
  }

  :host([open]) [part='panel'] {
    height: auto;
  }

  @supports not (interpolate-size: allow-keywords) {
    [part='panel'] {
      transition: none;
    }
  }

  /* ── Content (inner padding wrapper) ─────────────── */
  [part='content'] {
    padding-inline: var(
      --sys-accordion-content-padding,
      var(--sys-accordion-content-padding-x, var(--sys-spacing-inline-md, 0.5rem))
    );
    padding-block: var(
      --sys-accordion-content-padding-y,
      var(--sys-spacing-inset-sm, 0.5rem)
    );
    font-size: var(--sys-accordion-content-font-size, var(--prim-font-size-sm, 0.875rem));
    line-height: var(--prim-font-line-height-relaxed, 1.625);
    color: var(--sys-accordion-content-color, var(--sys-color-on-surface-muted, oklch(0.45 0 0)));
  }

  /* ── Reduced motion ──────────────────────────────── */
  @media (prefers-reduced-motion: reduce) {
    [part='indicator'] {
      transition: none;
    }

    [part='panel'] {
      transition: none;
    }
  }

  /* ── Forced colors (high contrast) ───────────────── */
  @media (forced-colors: active) {
    [part='header'] {
      border-color: ButtonBorder;
      color: ButtonText;
    }

    [part='header']:focus-visible {
      outline-color: Highlight;
    }

    :host([disabled]) [part='header'] {
      color: GrayText;
    }

    .chevron {
      stroke: currentColor;
    }
  }
`
