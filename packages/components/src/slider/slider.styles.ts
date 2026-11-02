import { css } from 'lit'

export const styles = css`
  :host {
    display: inline-flex;
    align-items: center;
    inline-size: 100%;
    --sys-slider-track-height: 4px;
    --sys-slider-thumb-size: 18px;
    --sys-slider-thumb-border: 2px;
    --sys-slider-thumb-hover-scale: 1.2;
    --sys-slider-fill-color: var(--sys-color-primary-default);
    --sys-slider-track-color: var(--sys-color-border-default, var(--prim-color-gray-200));
  }

  /* ── Size presets ─────────────────────────────────── */
  :host([size='sm']) {
    --sys-slider-track-height: 3px;
    --sys-slider-thumb-size: 14px;
    --sys-slider-thumb-border: 2px;
  }

  :host([size='md']) {
    --sys-slider-track-height: 4px;
    --sys-slider-thumb-size: 18px;
    --sys-slider-thumb-border: 2px;
  }

  :host([size='lg']) {
    --sys-slider-track-height: 6px;
    --sys-slider-thumb-size: 22px;
    --sys-slider-thumb-border: 3px;
  }

  /* ── Disabled state ───────────────────────────────── */
  :host([disabled]) {
    opacity: var(--sys-opacity-disabled, 0.4);
    pointer-events: none;
  }

  /* ── Slider container ─────────────────────────────── */
  [part='base'] {
    display: flex;
    align-items: center;
    position: relative;
    inline-size: 100%;
    min-block-size: var(--sys-slider-thumb-size);
    cursor: pointer;
    touch-action: none;
    outline: none;
  }

  [part='base']:focus-visible {
    outline: var(--sys-focus-ring-width, 2px) solid var(--sys-focus-ring-color, var(--sys-color-outline-default));
    outline-offset: var(--sys-focus-ring-offset, 2px);
    border-radius: var(--sys-radius-sm, 0.25rem);
  }

  /* ── Track ────────────────────────────────────────── */
  [part='track'] {
    position: relative;
    inline-size: 100%;
    block-size: var(--sys-slider-track-height);
    background-color: var(--sys-slider-track-color);
    border-radius: var(--sys-radius-full, 9999px);
    overflow: visible;
  }

  /* ── Fill ──────────────────────────────────────────── */
  [part='fill'] {
    position: absolute;
    inset-block: 0;
    inset-inline-start: 0;
    background-color: var(--sys-slider-fill-color);
    border-radius: inherit;
    transition: inline-size var(--sys-duration-fast, 100ms) var(--sys-ease-default, ease);
  }

  /* ── Tick marks ────────────────────────────────────── */
  [part='tick'] {
    position: absolute;
    inset-block-start: 50%;
    inline-size: 2px;
    block-size: calc(var(--sys-slider-track-height) + 4px);
    background-color: var(--sys-color-border-default, var(--prim-color-gray-300));
    border-radius: var(--sys-radius-full, 9999px);
    transform: translate(-50%, -50%);
    pointer-events: none;
  }

  /* ── Thumb ────────────────────────────────────────── */
  [part='thumb'] {
    position: absolute;
    inset-block-start: 50%;
    inline-size: var(--sys-slider-thumb-size);
    block-size: var(--sys-slider-thumb-size);
    border-radius: var(--sys-radius-full, 9999px);
    background-color: var(--sys-slider-thumb-bg, var(--prim-color-white, oklch(1 0 0)));
    border: var(--sys-slider-thumb-border) solid var(--sys-slider-thumb-border-color, var(--sys-slider-fill-color));
    box-shadow: var(--sys-shadow-sm, 0px 1px 3px 0px oklch(0 0 0 / 0.05));
    transform: translate(-50%, -50%);
    transition:
      transform var(--sys-duration-fast, 100ms) cubic-bezier(0.16, 1, 0.3, 1),
      box-shadow var(--sys-duration-fast, 100ms) cubic-bezier(0.16, 1, 0.3, 1);
    box-sizing: border-box;
  }

  [part='thumb']:hover {
    transform: translate(-50%, -50%) scale(var(--sys-slider-thumb-hover-scale, 1.2));
  }

  /* ── Active (dragging) ────────────────────────────── */
  :host([dragging]) [part='base'] {
    cursor: grabbing;
  }

  :host([dragging]) [part='thumb'] {
    transform: translate(-50%, -50%) scale(1.25);
    box-shadow: var(--sys-shadow-md, 0px 4px 8px -1px oklch(0 0 0 / 0.06));
  }

  :host([dragging]) [part='fill'],
  :host([dragging]) [part='thumb'] {
    transition: none;
  }

  /* ── Value tooltip ─────────────────────────────────── */
  .value-tooltip {
    position: absolute;
    inset-block-end: calc(100% + 6px);
    inset-inline-start: 50%;
    transform: translateX(-50%);
    padding-inline: var(--sys-spacing-inline-xs, 0.25rem);
    padding-block: 2px;
    font-size: var(--prim-font-size-xs, 0.64rem);
    line-height: 1.2;
    color: var(--sys-color-on-primary-default, oklch(1 0 0));
    background-color: var(--sys-color-surface-inverse, var(--prim-color-gray-800, oklch(0.31 0 0)));
    border-radius: var(--sys-radius-sm, 0.25rem);
    white-space: nowrap;
    pointer-events: none;
    user-select: none;
    animation: sys-slider-tooltip-in var(--sys-duration-fast, 100ms) ease-out both;
  }

  @keyframes sys-slider-tooltip-in {
    from {
      opacity: 0;
      transform: translateX(-50%) translateY(2px);
    }
    to {
      opacity: 1;
      transform: translateX(-50%) translateY(0);
    }
  }

  /* ── Value display ────────────────────────────────── */
  [part='value-display'] {
    margin-inline-start: var(--sys-spacing-inline-sm, 0.25rem);
    font-size: var(--prim-font-size-sm, 0.8rem);
    color: var(--sys-color-on-surface-default);
    white-space: nowrap;
    user-select: none;
  }

  /* ── Reduced motion ───────────────────────────────── */
  @media (prefers-reduced-motion: reduce) {
    [part='fill'],
    [part='thumb'] {
      transition: none;
    }

    .value-tooltip {
      animation: none;
    }
  }

  /* ── Forced colors (high contrast) ────────────────── */
  @media (forced-colors: active) {
    [part='track'] {
      background-color: ButtonBorder;
    }

    [part='fill'] {
      background-color: Highlight;
    }

    [part='thumb'] {
      background-color: ButtonFace;
      border-color: ButtonText;
    }

    [part='tick'] {
      background-color: ButtonBorder;
    }

    .value-tooltip {
      background-color: Highlight;
      color: HighlightText;
    }

    :host([disabled]) [part='track'] {
      background-color: GrayText;
    }

    :host([disabled]) [part='fill'] {
      background-color: GrayText;
    }

    :host([disabled]) [part='thumb'] {
      border-color: GrayText;
    }

    [part='base']:focus-visible {
      outline-color: Highlight;
    }
  }

  /* ── RTL ──────────────────────────────────────────── */
  :host(:dir(rtl)) [part='thumb'] {
    transform: translate(50%, -50%);
  }

  :host(:dir(rtl)) [part='thumb']:hover {
    transform: translate(50%, -50%) scale(var(--sys-slider-thumb-hover-scale, 1.2));
  }

  :host(:dir(rtl)[dragging]) [part='thumb'] {
    transform: translate(50%, -50%) scale(1.25);
  }
`
