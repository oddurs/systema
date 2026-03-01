import { css } from 'lit'

export const styles = css`
  :host {
    display: contents;
  }

  /* ── Popover container ────────────────────────────── */
  [part='popover'] {
    position: fixed;
    inset: unset;
    margin: 0;
    border: var(--sys-popover-border-width, var(--sys-border-width-default, 1px)) solid
      var(--sys-popover-border-color, var(--sys-color-border-default, oklch(0.8 0 0)));
    border-radius: var(--sys-popover-radius, var(--sys-radius-default, 0.5rem));
    padding: var(--sys-popover-padding, var(--sys-spacing-md, 0.75rem));
    background: var(--sys-popover-bg, var(--sys-color-surface-default, #fff));
    color: var(--sys-popover-text, var(--sys-color-on-surface-default, #000));
    box-shadow: var(--sys-popover-shadow, var(--sys-shadow-md, 0 4px 16px oklch(0 0 0 / 0.12)));
    font-family: inherit;
    font-size: var(--sys-popover-font-size, var(--sys-font-size-md, 1rem));
    max-inline-size: var(--sys-popover-max-width, 20rem);
    z-index: var(--sys-popover-z-index, auto);
    box-sizing: border-box;
    overflow: visible;
  }

  /* ── Native popover reset ─────────────────────────── */
  [part='popover'][popover] {
    /* Reset default popover styles from UA sheet */
    inset: unset;
  }

  /* ── CSS Anchor Positioning (progressive enhancement) */
  @supports (anchor-name: --x) {
    :host {
      --_anchor-name: var(--sys-popover-anchor-name, --sys-popover-anchor);
    }

    [part='popover'] {
      position-anchor: var(--_anchor-name);
      position: fixed;
      inset: unset;
      /* top/left auto so anchor positioning takes over */
      top: auto;
      left: auto;
    }

    /* ── Placement position-area values ────────────── */
    [part='popover'][data-placement='top'] {
      position-area: top center;
    }
    [part='popover'][data-placement='top-start'] {
      position-area: top left;
    }
    [part='popover'][data-placement='top-end'] {
      position-area: top right;
    }
    [part='popover'][data-placement='bottom'] {
      position-area: bottom center;
    }
    [part='popover'][data-placement='bottom-start'] {
      position-area: bottom left;
    }
    [part='popover'][data-placement='bottom-end'] {
      position-area: bottom right;
    }
    [part='popover'][data-placement='left'] {
      position-area: left center;
    }
    [part='popover'][data-placement='left-start'] {
      position-area: left top;
    }
    [part='popover'][data-placement='left-end'] {
      position-area: left bottom;
    }
    [part='popover'][data-placement='right'] {
      position-area: right center;
    }
    [part='popover'][data-placement='right-start'] {
      position-area: right top;
    }
    [part='popover'][data-placement='right-end'] {
      position-area: right bottom;
    }

    /* ── Auto-flip fallback ────────────────────────── */
    [part='popover'] {
      position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline;
    }
  }

  /* ── Arrow ────────────────────────────────────────── */
  [part='arrow'] {
    position: absolute;
    inline-size: var(--sys-popover-arrow-size, 8px);
    block-size: var(--sys-popover-arrow-size, 8px);
    background: var(--sys-popover-bg, var(--sys-color-surface-default, #fff));
    border: var(--sys-popover-border-width, var(--sys-border-width-default, 1px)) solid
      var(--sys-popover-border-color, var(--sys-color-border-default, oklch(0.8 0 0)));
    transform: rotate(45deg);
    z-index: -1;
  }

  /* ── Arrow placement ──────────────────────────────── */
  :host([placement^='top']) [part='arrow'],
  [part='popover'][data-placement^='top'] ~ [part='arrow'],
  :host(:not([placement])) [part='arrow'] {
    /* Default: popover is above, arrow at bottom */
    bottom: calc(-1 * var(--sys-popover-arrow-size, 8px) / 2);
    left: 50%;
    translate: -50% 0;
    border-top: none;
    border-left: none;
  }

  :host([placement^='bottom']) [part='arrow'],
  [part='popover'][data-placement^='bottom'] ~ [part='arrow'] {
    top: calc(-1 * var(--sys-popover-arrow-size, 8px) / 2);
    left: 50%;
    translate: -50% 0;
    border-bottom: none;
    border-right: none;
  }

  :host([placement^='left']) [part='arrow'],
  [part='popover'][data-placement^='left'] ~ [part='arrow'] {
    right: calc(-1 * var(--sys-popover-arrow-size, 8px) / 2);
    top: 50%;
    translate: 0 -50%;
    border-bottom: none;
    border-left: none;
  }

  :host([placement^='right']) [part='arrow'],
  [part='popover'][data-placement^='right'] ~ [part='arrow'] {
    left: calc(-1 * var(--sys-popover-arrow-size, 8px) / 2);
    top: 50%;
    translate: 0 -50%;
    border-top: none;
    border-right: none;
  }

  /* ── Entry/exit animations ────────────────────────── */
  [part='popover'] {
    opacity: 0;
    transform: translateY(4px);
    transition:
      opacity var(--sys-duration-fast, 150ms) var(--sys-ease-default, ease),
      transform var(--sys-duration-fast, 150ms) var(--sys-ease-default, ease),
      overlay var(--sys-duration-fast, 150ms) allow-discrete,
      display var(--sys-duration-fast, 150ms) allow-discrete;
  }

  [part='popover']:popover-open,
  [part='popover'].open {
    opacity: 1;
    transform: translateY(0);
  }

  @starting-style {
    [part='popover']:popover-open,
    [part='popover'].open {
      opacity: 0;
      transform: translateY(4px);
    }
  }

  /* ── Offset / gap ─────────────────────────────────── */
  :host([placement^='top']) [part='popover'] {
    margin-block-end: var(--sys-popover-offset, 8px);
  }
  :host([placement^='bottom']) [part='popover'] {
    margin-block-start: var(--sys-popover-offset, 8px);
  }
  :host([placement^='left']) [part='popover'] {
    margin-inline-end: var(--sys-popover-offset, 8px);
  }
  :host([placement^='right']) [part='popover'] {
    margin-inline-start: var(--sys-popover-offset, 8px);
  }
  /* Default (no placement attr yet) */
  :host(:not([placement])) [part='popover'] {
    margin-block-end: var(--sys-popover-offset, 8px);
  }

  /* ── Reduced motion ───────────────────────────────── */
  @media (prefers-reduced-motion: reduce) {
    [part='popover'] {
      transition: none;
    }
  }

  /* ── Forced colors (high contrast) ────────────────── */
  @media (forced-colors: active) {
    [part='popover'] {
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
