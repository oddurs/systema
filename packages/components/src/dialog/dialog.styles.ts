import { css } from 'lit'

export const styles = css`
  :host {
    display: contents;
  }

  /* ── Native dialog reset ──────────────────────────── */
  [part='dialog'] {
    box-sizing: border-box;
    max-inline-size: min(90vw, var(--sys-dialog-max-width, 32rem));
    max-block-size: min(85vh, var(--sys-dialog-max-height, fit-content));
    inline-size: var(--sys-dialog-width, auto);
    padding: 0;
    border: var(--sys-border-width-default, 1px) solid
      var(--sys-dialog-border, var(--sys-color-border-default, transparent));
    border-radius: var(--sys-dialog-radius, var(--sys-radius-lg, 0.75rem));
    background-color: var(
      --sys-dialog-bg,
      var(--sys-color-surface-default, Canvas)
    );
    color: var(
      --sys-dialog-text,
      var(--sys-color-on-surface-default, CanvasText)
    );
    box-shadow: var(--sys-dialog-shadow, var(--sys-shadow-xl, 0 8px 32px oklch(0 0 0 / 0.2)));
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }

  /* ── Open/close animation ─────────────────────────── */
  [part='dialog'] {
    opacity: 0;
    transform: translateY(1rem);
    transition:
      opacity var(--sys-duration-normal, 200ms) var(--sys-ease-default, ease),
      transform var(--sys-duration-normal, 200ms) var(--sys-ease-default, ease),
      overlay var(--sys-duration-normal, 200ms) var(--sys-ease-default, ease) allow-discrete,
      display var(--sys-duration-normal, 200ms) var(--sys-ease-default, ease) allow-discrete;
  }

  [part='dialog'][open] {
    opacity: 1;
    transform: translateY(0);
  }

  @starting-style {
    [part='dialog'][open] {
      opacity: 0;
      transform: translateY(1rem);
    }
  }

  /* ── Backdrop ─────────────────────────────────────── */
  [part='dialog']::backdrop {
    background-color: var(--sys-dialog-backdrop-bg, oklch(0 0 0 / 0.4));
    opacity: 0;
    transition:
      opacity var(--sys-duration-normal, 200ms) var(--sys-ease-default, ease),
      overlay var(--sys-duration-normal, 200ms) var(--sys-ease-default, ease) allow-discrete,
      display var(--sys-duration-normal, 200ms) var(--sys-ease-default, ease) allow-discrete;
  }

  [part='dialog'][open]::backdrop {
    opacity: 1;
  }

  @starting-style {
    [part='dialog'][open]::backdrop {
      opacity: 0;
    }
  }

  /* ── Header ───────────────────────────────────────── */
  [part='header'] {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--sys-spacing-md, 0.75rem);
    padding-inline: var(--sys-dialog-padding-x, var(--sys-spacing-lg, 1.5rem));
    padding-block-start: var(--sys-dialog-padding-y, var(--sys-spacing-lg, 1.5rem));
    padding-block-end: var(--sys-spacing-sm, 0.5rem);
  }

  .header-content {
    flex: 1;
    min-inline-size: 0;
  }

  /* ── Body ─────────────────────────────────────────── */
  [part='body'] {
    flex: 1;
    overflow-y: auto;
    padding-inline: var(--sys-dialog-padding-x, var(--sys-spacing-lg, 1.5rem));
    padding-block: var(--sys-spacing-sm, 0.5rem);
  }

  /* ── Footer ───────────────────────────────────────── */
  [part='footer'] {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: var(--sys-spacing-sm, 0.5rem);
    padding-inline: var(--sys-dialog-padding-x, var(--sys-spacing-lg, 1.5rem));
    padding-block-start: var(--sys-spacing-sm, 0.5rem);
    padding-block-end: var(--sys-dialog-padding-y, var(--sys-spacing-lg, 1.5rem));
  }

  /* ── Close button ─────────────────────────────────── */
  [part='close-button'] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    padding: var(--sys-spacing-xs, 0.25rem);
    border: none;
    border-radius: var(--sys-radius-sm, 0.25rem);
    background: none;
    color: inherit;
    cursor: pointer;
    font-size: 1.25rem;
    line-height: 1;
  }

  [part='close-button']:hover {
    background-color: var(--sys-color-surface-overlay, oklch(0 0 0 / 0.05));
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

  /* ── Reduced motion ──────────────────────────────── */
  @media (prefers-reduced-motion: reduce) {
    [part='dialog'],
    [part='dialog']::backdrop {
      transition: none;
    }

    [part='dialog'] {
      transform: none;
    }
  }

  /* ── Forced colors (high contrast) ───────────────── */
  @media (forced-colors: active) {
    [part='dialog'] {
      border-color: CanvasText;
      background-color: Canvas;
      color: CanvasText;
      box-shadow: none;
    }

    [part='dialog']::backdrop {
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
  }
`
