import { css } from 'lit'

export const styles = css`
  :host {
    display: contents;
  }

  /* ── Tooltip container ─────────────────────────────── */
  [part='tooltip'] {
    position: fixed;
    inset: unset;
    margin: 0;
    border: var(--sys-tooltip-border-width, var(--sys-border-width-default, 1px)) solid
      var(--sys-tooltip-border-color, var(--sys-color-border-default, oklch(0.8 0 0)));
    border-radius: var(--sys-tooltip-radius, var(--sys-radius-default, 0.375rem));
    padding: var(--sys-tooltip-padding, var(--sys-spacing-xs, 0.375rem) var(--sys-spacing-sm, 0.5rem));
    background: var(--sys-tooltip-bg, var(--sys-color-surface-inverse, #333));
    color: var(--sys-tooltip-text, var(--sys-color-on-surface-inverse, #fff));
    font-family: inherit;
    font-size: var(--sys-tooltip-font-size, var(--sys-font-size-sm, 0.875rem));
    max-inline-size: var(--sys-tooltip-max-width, 16rem);
    z-index: var(--sys-tooltip-z-index, auto);
    box-sizing: border-box;
    overflow: visible;
    pointer-events: none;
  }

  /* ── Native popover reset ──────────────────────────── */
  [part='tooltip'][popover] {
    inset: unset;
  }

  /* ── Arrow ─────────────────────────────────────────── */
  [part='arrow'] {
    position: absolute;
    inline-size: var(--sys-tooltip-arrow-size, 6px);
    block-size: var(--sys-tooltip-arrow-size, 6px);
    background: var(--sys-tooltip-bg, var(--sys-color-surface-inverse, #333));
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
  [part='tooltip'] {
    opacity: 0;
    transition:
      opacity var(--sys-duration-fast, 150ms) var(--sys-ease-default, ease),
      overlay var(--sys-duration-fast, 150ms) allow-discrete,
      display var(--sys-duration-fast, 150ms) allow-discrete;
  }

  [part='tooltip']:popover-open,
  [part='tooltip'].open {
    opacity: 1;
  }

  @starting-style {
    [part='tooltip']:popover-open,
    [part='tooltip'].open {
      opacity: 0;
    }
  }

  /* ── Offset / gap ──────────────────────────────────── */
  :host([placement='top']) [part='tooltip'],
  :host(:not([placement])) [part='tooltip'] {
    margin-block-end: var(--sys-tooltip-offset, 6px);
  }
  :host([placement='bottom']) [part='tooltip'] {
    margin-block-start: var(--sys-tooltip-offset, 6px);
  }
  :host([placement='left']) [part='tooltip'] {
    margin-inline-end: var(--sys-tooltip-offset, 6px);
  }
  :host([placement='right']) [part='tooltip'] {
    margin-inline-start: var(--sys-tooltip-offset, 6px);
  }

  /* ── Reduced motion ────────────────────────────────── */
  @media (prefers-reduced-motion: reduce) {
    [part='tooltip'] {
      transition: none;
    }
  }

  /* ── Forced colors (high contrast) ─────────────────── */
  @media (forced-colors: active) {
    [part='tooltip'] {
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
