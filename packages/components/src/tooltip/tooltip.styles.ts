import { css } from 'lit'

export const styles = css`
  :host {
    display: contents;
  }

  /* ── Tooltip container ─────────────────────────────── */
  [part='base'] {
    position: fixed;
    inset: unset;
    margin: 0;
    border: var(--sys-tooltip-border-width, var(--sys-border-width-default, 1px)) solid
      var(--sys-tooltip-border-color, var(--sys-color-border-default, oklch(0.8 0 0)));
    border-radius: var(--sys-tooltip-radius, var(--sys-radius-default, 0.375rem));
    padding: var(--sys-tooltip-padding, var(--sys-spacing-xs, 0.375rem) var(--sys-spacing-sm, 0.5rem));
    background: var(--sys-tooltip-bg, var(--sys-color-surface-inverse, oklch(0.31 0 0)));
    color: var(--sys-tooltip-text, var(--sys-color-on-surface-inverse, oklch(1 0 0)));
    font-family: inherit;
    font-size: var(--sys-tooltip-font-size, var(--sys-font-size-sm, 0.875rem));
    max-inline-size: var(--sys-tooltip-max-width, 16rem);
    z-index: var(--sys-tooltip-z-index, auto);
    box-sizing: border-box;
    overflow: visible;
    pointer-events: none;
  }

  /* ── Interactive mode: allow pointer events ─────────── */
  :host([interactive]) [part='base'] {
    pointer-events: auto;
  }

  /* ── Native popover reset ──────────────────────────── */
  [part='base'][popover] {
    inset: unset;
  }

  /* ── Body part ──────────────────────────────────────── */
  [part='body'] {
    display: contents;
  }

  /* ── Arrow ─────────────────────────────────────────── */
  [part='arrow'] {
    position: absolute;
    inline-size: var(--sys-tooltip-arrow-size, 6px);
    block-size: var(--sys-tooltip-arrow-size, 6px);
    background: var(--sys-tooltip-bg, var(--sys-color-surface-inverse, oklch(0.31 0 0)));
    border: var(--sys-tooltip-border-width, var(--sys-border-width-default, 1px)) solid
      var(--sys-tooltip-border-color, var(--sys-color-border-default, oklch(0.8 0 0)));
    transform: rotate(45deg);
    z-index: -1;
  }

  /* ── Arrow placement ───────────────────────────────── */
  :host([placement='top']) [part='arrow'],
  :host(:not([placement])) [part='arrow'] {
    bottom: calc(-1 * var(--sys-tooltip-arrow-size, 6px) / 2);
    left: 50%;
    translate: -50% 0;
    border-top: none;
    border-left: none;
  }

  :host([placement='bottom']) [part='arrow'] {
    top: calc(-1 * var(--sys-tooltip-arrow-size, 6px) / 2);
    left: 50%;
    translate: -50% 0;
    border-bottom: none;
    border-right: none;
  }

  :host([placement='left']) [part='arrow'] {
    right: calc(-1 * var(--sys-tooltip-arrow-size, 6px) / 2);
    top: 50%;
    translate: 0 -50%;
    border-bottom: none;
    border-left: none;
  }

  :host([placement='right']) [part='arrow'] {
    left: calc(-1 * var(--sys-tooltip-arrow-size, 6px) / 2);
    top: 50%;
    translate: 0 -50%;
    border-top: none;
    border-right: none;
  }

  /* ── Visibility ────────────────────────────────────── */
  [part='base'] {
    opacity: 0;
    transition:
      opacity var(--sys-duration-fast, 150ms) var(--sys-ease-default, ease),
      overlay var(--sys-duration-fast, 150ms) allow-discrete,
      display var(--sys-duration-fast, 150ms) allow-discrete;
  }

  [part='base']:popover-open,
  [part='base'].open {
    opacity: 1;
  }

  @starting-style {
    [part='base']:popover-open,
    [part='base'].open {
      opacity: 0;
    }
  }

  /* ── Offset / gap ──────────────────────────────────── */
  :host([placement='top']) [part='base'],
  :host(:not([placement])) [part='base'] {
    margin-block-end: var(--sys-tooltip-offset, 6px);
  }
  :host([placement='bottom']) [part='base'] {
    margin-block-start: var(--sys-tooltip-offset, 6px);
  }
  :host([placement='left']) [part='base'] {
    margin-inline-end: var(--sys-tooltip-offset, 6px);
  }
  :host([placement='right']) [part='base'] {
    margin-inline-start: var(--sys-tooltip-offset, 6px);
  }

  /* ── Reduced motion ────────────────────────────────── */
  @media (prefers-reduced-motion: reduce) {
    [part='base'] {
      transition: none;
    }
  }

  /* ── Forced colors (high contrast) ─────────────────── */
  @media (forced-colors: active) {
    [part='base'] {
      border-color: CanvasText;
      background: Canvas;
      color: CanvasText;
    }

    [part='arrow'] {
      background: Canvas;
      border-color: CanvasText;
    }
  }
`
