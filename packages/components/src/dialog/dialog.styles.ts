import { css } from 'lit'

export const styles = css`
  :host {
    display: contents;
  }

  /* ── Native dialog reset ──────────────────────────── */
  [part='base'] {
    box-sizing: border-box;
    max-inline-size: min(
      90vw,
      var(--sys-dialog-width, var(--_dialog-size, 32rem))
    );
    max-block-size: min(
      85vh,
      var(--sys-dialog-max-height, fit-content)
    );
    inline-size: var(--sys-dialog-width, var(--_dialog-size, auto));
    padding: 0;
    border: none;
    border-radius: 0;
    background: transparent;
    color: inherit;
    box-shadow: none;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }

  /* ── Open/close animation (CSS-driven, enhanced by JS registry) ── */
  [part='base'] {
    opacity: 0;
    transform: scale(0.95);
    transition:
      opacity var(--sys-dialog-open-duration, 150ms)
        var(--sys-ease-spring, cubic-bezier(0.16, 1, 0.3, 1)),
      transform var(--sys-dialog-open-duration, 150ms)
        var(--sys-ease-spring, cubic-bezier(0.16, 1, 0.3, 1)),
      overlay var(--sys-dialog-open-duration, 150ms) allow-discrete,
      display var(--sys-dialog-open-duration, 150ms) allow-discrete;
  }

  [part='base'][open] {
    opacity: 1;
    transform: scale(1);
  }

  @starting-style {
    [part='base'][open] {
      opacity: 0;
      transform: scale(0.95);
    }
  }

  /* ── Backdrop ─────────────────────────────────────── */
  [part='base']::backdrop {
    background-color: var(--sys-dialog-backdrop-bg, oklch(0 0 0 / 0.4));
    opacity: 0;
    transition:
      opacity 200ms var(--sys-ease-entrance, ease-out),
      overlay 200ms allow-discrete,
      display 200ms allow-discrete;
  }

  [part='base'][open]::backdrop {
    opacity: 1;
  }

  @starting-style {
    [part='base'][open]::backdrop {
      opacity: 0;
    }
  }

  /* ── Panel ─────────────────────────────────────────── */
  [part='panel'] {
    display: flex;
    flex-direction: column;
    max-block-size: inherit;
    border: var(--sys-border-width-default, 1px) solid
      var(--sys-dialog-border, var(--sys-color-border-default, transparent));
    border-radius: var(
      --sys-dialog-radius,
      var(--sys-radius-lg, 0.75rem)
    );
    background-color: var(
      --sys-dialog-bg,
      var(--sys-color-surface-default, Canvas)
    );
    color: var(
      --sys-dialog-text,
      var(--sys-color-on-surface-default, CanvasText)
    );
    box-shadow: var(
      --sys-dialog-shadow,
      var(--sys-shadow-xl, 0 8px 32px oklch(0 0 0 / 0.2))
    );
    overflow: hidden;
  }

  .panel--full {
    border-radius: 0;
    max-block-size: 100vh;
    min-block-size: 100vh;
  }

  /* ── Header ───────────────────────────────────────── */
  [part='header'] {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--sys-spacing-sm, 0.5rem);
    padding-inline: var(
      --sys-dialog-header-padding,
      var(--sys-dialog-padding-x, var(--sys-spacing-lg, 1.25rem))
    );
    padding-block-start: var(
      --sys-dialog-header-padding,
      var(--sys-dialog-padding-y, var(--sys-spacing-lg, 1.25rem))
    );
    padding-block-end: 0;
    flex-shrink: 0;
  }

  [part='title'] {
    flex: 1;
    min-inline-size: 0;
    font-weight: var(--prim-font-weight-semibold, 600);
    font-size: var(--prim-font-size-md, 0.9375rem);
    line-height: var(--prim-font-line-height-tight, 1.3);
  }

  /* Reset slotted headings so native h2/h3 don't override */
  [part='title'] ::slotted(*) {
    font: inherit;
    margin: 0;
  }

  .header-content {
    flex: 1;
    min-inline-size: 0;
  }

  [part='header-actions'] {
    display: flex;
    align-items: center;
    gap: var(--sys-spacing-xs, 0.25rem);
    flex-shrink: 0;
  }

  /* ── Body ─────────────────────────────────────────── */
  [part='body'] {
    flex: 1;
    overflow-y: auto;
    padding-inline: var(
      --sys-dialog-body-padding,
      var(--sys-dialog-padding-x, var(--sys-spacing-lg, 1.25rem))
    );
    padding-block: var(--sys-spacing-sm, 0.5rem);
    font-size: var(--prim-font-size-sm, 0.875rem);
    line-height: var(--prim-font-line-height-normal, 1.5);
    color: var(--sys-color-on-surface-muted, oklch(0.45 0 0));
    position: relative;
  }

  /* ── Scroll shadows ────────────────────────────────── */
  .body--scroll-top {
    box-shadow: inset 0 6px 6px -6px oklch(0 0 0 / 0.15);
  }

  .body--scroll-bottom {
    box-shadow: inset 0 -6px 6px -6px oklch(0 0 0 / 0.15);
  }

  .body--scroll-top.body--scroll-bottom {
    box-shadow:
      inset 0 6px 6px -6px oklch(0 0 0 / 0.15),
      inset 0 -6px 6px -6px oklch(0 0 0 / 0.15);
  }

  /* ── Footer ───────────────────────────────────────── */
  [part='footer'] {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: var(--sys-spacing-sm, 0.5rem);
    padding-inline: var(
      --sys-dialog-footer-padding,
      var(--sys-dialog-padding-x, var(--sys-spacing-lg, 1.25rem))
    );
    padding-block-start: var(--sys-spacing-sm, 0.5rem);
    padding-block-end: var(
      --sys-dialog-footer-padding,
      var(--sys-dialog-padding-y, var(--sys-spacing-lg, 1.25rem))
    );
    flex-shrink: 0;
  }

  /* ── Close button ─────────────────────────────────── */
  [part='close-button'] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    inline-size: 2rem;
    block-size: 2rem;
    padding: 0;
    border: none;
    border-radius: var(--sys-radius-full, 9999px);
    background: oklch(0 0 0 / 0.04);
    color: var(--sys-color-on-surface-muted, oklch(0.4 0 0));
    cursor: pointer;
    line-height: 1;
    transition:
      color 120ms ease,
      background-color 120ms ease;
  }

  [part='close-button'] svg {
    display: block;
    inline-size: 1rem;
    block-size: 1rem;
    stroke-width: 2.5;
  }

  [part='close-button']:hover {
    color: var(--sys-color-on-surface-default, oklch(0.15 0 0));
    background-color: oklch(0 0 0 / 0.08);
  }

  [part='close-button']:active {
    background-color: oklch(0 0 0 / 0.12);
  }

  [part='close-button']:focus-visible {
    outline: var(--sys-focus-ring-width, 2px) solid
      var(--sys-focus-ring-color, var(--sys-color-outline-default));
    outline-offset: var(--sys-focus-ring-offset, 2px);
  }

  /* ── Hide empty slots ─────────────────────────────── */
  .header-content:has(slot:not([name])[data-empty]),
  [part='footer']:has(slot[data-empty]) {
    display: none;
  }

  /* ── Size presets ──────────────────────────────────── */
  :host([size='sm']) [part='base'] {
    max-inline-size: min(90vw, 28rem);
  }

  :host([size='md']) [part='base'] {
    max-inline-size: min(90vw, 32rem);
  }

  :host([size='lg']) [part='base'] {
    max-inline-size: min(90vw, 40rem);
  }

  :host([size='xl']) [part='base'] {
    max-inline-size: min(90vw, 48rem);
  }

  :host([size='full']) [part='base'] {
    max-inline-size: 100vw;
    max-block-size: 100vh;
    inline-size: 100vw;
  }

  /* ── Fullscreen on mobile ──────────────────────────── */
  @media (max-width: 640px) {
    [part='base'] {
      max-inline-size: 100vw;
      max-block-size: 100vh;
      inline-size: 100vw;
    }

    [part='panel'] {
      border-radius: 0;
      min-block-size: 100vh;
    }
  }

  /* ── Reduced motion ──────────────────────────────── */
  @media (prefers-reduced-motion: reduce) {
    [part='base'],
    [part='base']::backdrop {
      transition: none;
    }

    [part='base'] {
      transform: none;
    }
  }

  /* ── Forced colors (high contrast) ───────────────── */
  @media (forced-colors: active) {
    [part='panel'] {
      border-color: CanvasText;
      background-color: Canvas;
      color: CanvasText;
      box-shadow: none;
    }

    [part='base']::backdrop {
      background-color: Canvas;
      opacity: 0.8;
    }

    [part='close-button']:focus-visible {
      outline-color: Highlight;
    }

    [part='close-button']:hover {
      background-color: Highlight;
      color: HighlightText;
    }

    .body--scroll-top,
    .body--scroll-bottom,
    .body--scroll-top.body--scroll-bottom {
      box-shadow: none;
    }
  }
`
