import { css } from 'lit'

export const styles = css`
  :host {
    display: inline-flex;
    align-items: center;
    inline-size: 100%;
    --sys-slider-track-height: 4px;
    --sys-slider-thumb-size: 18px;
    --sys-slider-thumb-border: 2px;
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
  [part='slider'] {
    display: flex;
    align-items: center;
    position: relative;
    inline-size: 100%;
    min-block-size: var(--sys-slider-thumb-size);
    cursor: pointer;
    touch-action: none;
    outline: none;
  }

  [part='slider']:focus-visible {
    outline: var(--sys-focus-ring-width, 2px) solid var(--sys-focus-ring-color, var(--sys-color-outline-default));
    outline-offset: var(--sys-focus-ring-offset, 2px);
    border-radius: var(--sys-radius-sm, 0.25rem);
  }

  /* ── Track ────────────────────────────────────────── */
  [part='track'] {
    position: relative;
    inline-size: 100%;
    block-size: var(--sys-slider-track-height);
    background-color: var(--sys-slider-track-bg, var(--sys-color-border-default, var(--prim-color-gray-200)));
    border-radius: var(--sys-radius-full, 9999px);
    overflow: hidden;
  }

  /* ── Fill ──────────────────────────────────────────── */
  [part='fill'] {
    position: absolute;
    inset-block: 0;
    inset-inline-start: 0;
    background-color: var(--sys-slider-fill-bg, var(--sys-color-primary-default));
    border-radius: inherit;
    transition: width var(--sys-duration-fast, 100ms) var(--sys-ease-default, ease);
  }

  /* ── Thumb ────────────────────────────────────────── */
  [part='thumb'] {
    position: absolute;
    inset-block-start: 50%;
    inline-size: var(--sys-slider-thumb-size);
    block-size: var(--sys-slider-thumb-size);
    border-radius: var(--sys-radius-full, 9999px);
    background-color: var(--sys-slider-thumb-bg, var(--prim-color-white, #fff));
    border: var(--sys-slider-thumb-border) solid var(--sys-slider-thumb-border-color, var(--sys-color-primary-default));
    box-shadow: var(--sys-shadow-sm, 0px 1px 3px 0px oklch(0 0 0 / 0.05));
    transform: translate(-50%, -50%);
    transition:
      transform var(--sys-duration-fast, 100ms) var(--sys-ease-default, ease),
      box-shadow var(--sys-duration-fast, 100ms) var(--sys-ease-default, ease);
    box-sizing: border-box;
  }

  [part='thumb']:hover {
    transform: translate(-50%, -50%) scale(1.15);
  }

  /* ── Active (dragging) ────────────────────────────── */
  :host([dragging]) [part='slider'] {
    cursor: grabbing;
  }

  :host([dragging]) [part='thumb'] {
    transform: translate(-50%, -50%) scale(1.2);
    box-shadow: var(--sys-shadow-md, 0px 4px 8px -1px oklch(0 0 0 / 0.06));
  }

  :host([dragging]) [part='fill'],
  :host([dragging]) [part='thumb'] {
    transition: none;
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

    :host([disabled]) [part='track'] {
      background-color: GrayText;
    }

    :host([disabled]) [part='fill'] {
      background-color: GrayText;
    }

    :host([disabled]) [part='thumb'] {
      border-color: GrayText;
    }

    [part='slider']:focus-visible {
      outline-color: Highlight;
    }
  }

  /* ── RTL ──────────────────────────────────────────── */
  :host(:dir(rtl)) [part='thumb'] {
    transform: translate(50%, -50%);
  }

  :host(:dir(rtl)) [part='thumb']:hover {
    transform: translate(50%, -50%) scale(1.15);
  }

  :host(:dir(rtl)[dragging]) [part='thumb'] {
    transform: translate(50%, -50%) scale(1.2);
  }
`
