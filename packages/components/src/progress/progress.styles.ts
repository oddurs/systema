import { css } from 'lit'

export const styles = css`
  :host {
    display: block;
    --sys-progress-height: 0.5rem;
    --sys-progress-radius: var(--sys-radius-full, 9999px);
    --sys-progress-track-color: var(--sys-color-surface-overlay, oklch(0.5 0 0 / 0.15));
    --sys-progress-fill-color: var(--sys-color-primary-default, oklch(0.55 0.15 250));
    --sys-progress-label-font-size: var(--prim-font-size-sm, 0.8rem);
    --sys-progress-circular-size: 2.5rem;
    --sys-progress-stroke-width: 3;
  }

  /* -- Size presets ---------------------------------------- */
  :host([size='sm']) {
    --sys-progress-height: 0.25rem;
    --sys-progress-label-font-size: var(--prim-font-size-xs, 0.7rem);
    --sys-progress-circular-size: 1.75rem;
    --sys-progress-stroke-width: 2.5;
  }

  :host([size='md']) {
    --sys-progress-height: 0.5rem;
    --sys-progress-label-font-size: var(--prim-font-size-sm, 0.8rem);
    --sys-progress-circular-size: 2.5rem;
    --sys-progress-stroke-width: 3;
  }

  :host([size='lg']) {
    --sys-progress-height: 0.75rem;
    --sys-progress-label-font-size: var(--prim-font-size-md, 1rem);
    --sys-progress-circular-size: 3.5rem;
    --sys-progress-stroke-width: 4;
  }

  /* -- Linear layout -------------------------------------- */
  [part='base'] {
    display: flex;
    align-items: center;
    gap: var(--sys-spacing-inline-sm, 0.5rem);
  }

  [part='track'] {
    flex: 1;
    block-size: var(--sys-progress-height);
    border-radius: var(--sys-progress-radius);
    background-color: var(--sys-progress-track-color);
    overflow: hidden;
  }

  [part='fill'] {
    block-size: 100%;
    border-radius: var(--sys-progress-radius);
    background-color: var(--sys-progress-fill-color);
    transition: inline-size var(--sys-duration-normal, 200ms) var(--sys-ease-default, ease);
  }

  [part='label'] {
    font-size: var(--sys-progress-label-font-size);
    color: var(--sys-color-on-surface-default, inherit);
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
  }

  /* -- Indeterminate linear ------------------------------- */
  .indeterminate [part='fill'] {
    inline-size: 40% !important;
    animation: sys-progress-indeterminate 1.5s var(--sys-ease-default, ease-in-out) infinite;
  }

  @keyframes sys-progress-indeterminate {
    0% {
      transform: translateX(-100%);
    }
    100% {
      transform: translateX(300%);
    }
  }

  /* -- Circular layout ------------------------------------ */
  .circular {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    position: relative;
    inline-size: var(--sys-progress-circular-size);
    block-size: var(--sys-progress-circular-size);
  }

  .circular svg {
    inline-size: 100%;
    block-size: 100%;
  }

  .circular .track-circle {
    stroke: var(--sys-progress-track-color);
    stroke-width: var(--sys-progress-stroke-width);
  }

  .circular .fill-circle {
    stroke: var(--sys-progress-fill-color);
    stroke-width: var(--sys-progress-stroke-width);
    stroke-linecap: round;
    transition: stroke-dashoffset var(--sys-duration-normal, 200ms) var(--sys-ease-default, ease);
  }

  .circular [part='label'] {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: calc(var(--sys-progress-label-font-size) * 0.75);
  }

  /* -- Indeterminate circular ----------------------------- */
  .circular.indeterminate svg {
    animation: sys-progress-spin 1.5s linear infinite;
  }

  @keyframes sys-progress-spin {
    to {
      transform: rotate(360deg);
    }
  }

  /* -- Reduced motion ------------------------------------- */
  @media (prefers-reduced-motion: reduce) {
    [part='fill'] {
      transition: none;
    }

    .indeterminate [part='fill'] {
      animation: none;
      transform: translateX(0);
    }

    .circular .fill-circle {
      transition: none;
    }

    .circular.indeterminate svg {
      animation-duration: 6s;
    }
  }

  /* -- RTL support ---------------------------------------- */
  :host(:dir(rtl)) .indeterminate [part='fill'] {
    animation-name: sys-progress-indeterminate-rtl;
  }

  @keyframes sys-progress-indeterminate-rtl {
    0% {
      transform: translateX(100%);
    }
    100% {
      transform: translateX(-300%);
    }
  }

  /* -- Forced colors (high contrast) ---------------------- */
  @media (forced-colors: active) {
    [part='track'],
    .circular .track-circle {
      background-color: ButtonFace;
      stroke: ButtonBorder;
    }

    [part='fill'],
    .circular .fill-circle {
      background-color: Highlight;
      stroke: Highlight;
    }
  }
`
