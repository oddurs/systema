import { css } from 'lit'

export const styles = css`
  :host {
    display: contents;
  }

  /* ── Popover container ────────────────────────────── */
  [part='base'] {
    position: fixed;
    inset: unset;
    margin: 0;
    border: var(--sys-popover-border-width, var(--sys-border-width-default, 1px)) solid
      var(--sys-popover-border-color, var(--sys-color-border-default, oklch(0.8 0 0)));
    border-radius: var(--sys-popover-radius, var(--sys-radius-default, 0.5rem));
    padding: 0;
    background: var(--sys-popover-bg, var(--sys-color-surface-default, oklch(1 0 0)));
    color: var(--sys-popover-text, var(--sys-color-on-surface-default, oklch(0 0 0)));
    box-shadow: var(--sys-popover-shadow, var(--sys-shadow-md, 0 4px 16px oklch(0 0 0 / 0.12)));
    font-family: inherit;
    font-size: var(--sys-popover-font-size, var(--sys-font-size-md, 1rem));
    max-inline-size: var(--sys-popover-max-width, 20rem);
    z-index: var(--sys-popover-z-index, auto);
    box-sizing: border-box;
    overflow: visible;
    /* GPU-accelerated positioning */
    will-change: transform, opacity;
  }

  /* ── Body (content wrapper) ────────────────────────── */
  [part='body'] {
    padding: var(--sys-popover-padding, var(--sys-spacing-md, 0.75rem));
  }

  /* ── Native popover reset ─────────────────────────── */
  [part='base'][popover] {
    /* Reset default popover styles from UA sheet */
    inset: unset;
  }

  /* ── CSS Anchor Positioning (progressive enhancement) */
  @supports (anchor-name: --x) {
    :host {
      --_anchor-name: var(--sys-popover-anchor-name, --sys-popover-anchor);
    }

    [part='base'] {
      position-anchor: var(--_anchor-name);
      position: fixed;
      inset: unset;
      /* top/left auto so anchor positioning takes over */
      top: auto;
      left: auto;
    }

    /* ── Placement position-area values ────────────── */
    [part='base'][data-placement='top'] {
      position-area: top center;
    }
    [part='base'][data-placement='top-start'] {
      position-area: top left;
    }
    [part='base'][data-placement='top-end'] {
      position-area: top right;
    }
    [part='base'][data-placement='bottom'] {
      position-area: bottom center;
    }
    [part='base'][data-placement='bottom-start'] {
      position-area: bottom left;
    }
    [part='base'][data-placement='bottom-end'] {
      position-area: bottom right;
    }
    [part='base'][data-placement='left'] {
      position-area: left center;
    }
    [part='base'][data-placement='left-start'] {
      position-area: left top;
    }
    [part='base'][data-placement='left-end'] {
      position-area: left bottom;
    }
    [part='base'][data-placement='right'] {
      position-area: right center;
    }
    [part='base'][data-placement='right-start'] {
      position-area: right top;
    }
    [part='base'][data-placement='right-end'] {
      position-area: right bottom;
    }

    /* ── Auto-flip fallback ────────────────────────── */
    [part='base'] {
      position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline;
    }
  }

  /* ── Arrow ────────────────────────────────────────── */
  [part='arrow'] {
    position: absolute;
    inline-size: var(--sys-popover-arrow-size, 8px);
    block-size: var(--sys-popover-arrow-size, 8px);
    background: var(--sys-popover-arrow-color, var(--sys-popover-bg, var(--sys-color-surface-default, oklch(1 0 0))));
    border: var(--sys-popover-border-width, var(--sys-border-width-default, 1px)) solid
      var(--sys-popover-border-color, var(--sys-color-border-default, oklch(0.8 0 0)));
    transform: rotate(45deg);
    z-index: -1;
    /* Smooth repositioning transition */
    transition: top 150ms ease, left 150ms ease, right 150ms ease, bottom 150ms ease;
  }

  /* ── Arrow placement ──────────────────────────────── */
  :host([placement^='top']) [part='arrow'],
  [part='base'][data-placement^='top'] ~ [part='arrow'],
  :host(:not([placement])) [part='arrow'] {
    /* Default: popover is above, arrow at bottom */
    bottom: calc(-1 * var(--sys-popover-arrow-size, 8px) / 2);
    left: 50%;
    translate: -50% 0;
    border-top: none;
    border-left: none;
  }

  :host([placement^='bottom']) [part='arrow'],
  [part='base'][data-placement^='bottom'] ~ [part='arrow'] {
    top: calc(-1 * var(--sys-popover-arrow-size, 8px) / 2);
    left: 50%;
    translate: -50% 0;
    border-bottom: none;
    border-right: none;
  }

  :host([placement^='left']) [part='arrow'],
  [part='base'][data-placement^='left'] ~ [part='arrow'] {
    right: calc(-1 * var(--sys-popover-arrow-size, 8px) / 2);
    top: 50%;
    translate: 0 -50%;
    border-bottom: none;
    border-left: none;
  }

  :host([placement^='right']) [part='arrow'],
  [part='base'][data-placement^='right'] ~ [part='arrow'] {
    left: calc(-1 * var(--sys-popover-arrow-size, 8px) / 2);
    top: 50%;
    translate: 0 -50%;
    border-top: none;
    border-right: none;
  }

  /* ── Entry/exit animations ────────────────────────── */
  [part='base'] {
    opacity: 0;
    transform: scale(0.95);
    transition:
      opacity 150ms var(--sys-ease-spring, cubic-bezier(0.16, 1, 0.3, 1)),
      transform 150ms var(--sys-ease-spring, cubic-bezier(0.16, 1, 0.3, 1)),
      overlay 150ms allow-discrete,
      display 150ms allow-discrete;
  }

  [part='base']:popover-open,
  [part='base'].open {
    opacity: 1;
    transform: scale(1);
  }

  @starting-style {
    [part='base']:popover-open,
    [part='base'].open {
      opacity: 0;
      transform: scale(0.95);
    }
  }

  /* ── Offset / gap ─────────────────────────────────── */
  :host([placement^='top']) [part='base'] {
    margin-block-end: var(--sys-popover-offset, 8px);
  }
  :host([placement^='bottom']) [part='base'] {
    margin-block-start: var(--sys-popover-offset, 8px);
  }
  :host([placement^='left']) [part='base'] {
    margin-inline-end: var(--sys-popover-offset, 8px);
  }
  :host([placement^='right']) [part='base'] {
    margin-inline-start: var(--sys-popover-offset, 8px);
  }
  /* Default (no placement attr yet) */
  :host(:not([placement])) [part='base'] {
    margin-block-end: var(--sys-popover-offset, 8px);
  }

  /* ── Reduced motion ───────────────────────────────── */
  @media (prefers-reduced-motion: reduce) {
    [part='base'] {
      transition: none;
    }

    [part='arrow'] {
      transition: none;
    }
  }

  /* ── Forced colors (high contrast) ────────────────── */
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
