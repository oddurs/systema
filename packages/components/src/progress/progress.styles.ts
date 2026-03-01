import { css } from 'lit'

export const styles = css`
  :host {
    display: block;
    --sys-progress-height: 0.5rem;
    --sys-progress-border-radius: var(--sys-radius-full, 9999px);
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
    flex-direction: column;
    align-items: stretch;
    gap: var(--sys-spacing-inline-sm, 0.5rem);
  }

  /* -- Side label layout ---------------------------------- */
  .label-side {
    flex-direction: row;
    align-items: center;
  }

  [part='track'] {
    flex: 1;
    block-size: var(--sys-progress-height);
    border-radius: var(--sys-progress-border-radius);
    background-color: var(--sys-progress-track-color);
    overflow: hidden;
    position: relative;
  }

  [part='fill'] {
    block-size: 100%;
    border-radius: var(--sys-progress-border-radius);
    background-color: var(--sys-progress-fill-color);
    transition: inline-size 300ms var(--sys-ease-default, ease);
  }

  [part='label'] {
    font-size: var(--sys-progress-label-font-size);
    color: var(--sys-color-on-surface-default, inherit);
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
    opacity: 0;
    transition: opacity 200ms var(--sys-ease-default, ease);
  }

  /* Label visible on hover/focus of the progress element */
  :host(:hover) [part='label'],
  :host(:focus-within) [part='label'],
  :host([show-label]) [part='label'] {
    opacity: 1;
  }

  /* -- Indeterminate linear (two-bar pattern) ------------- */
  .indeterminate [part='fill']:first-of-type {
    position: absolute;
    inset-block: 0;
    inline-size: 40%;
    animation: sys-progress-indeterminate-primary 1.5s ease-in-out infinite;
  }

  .indeterminate .fill-secondary {
    position: absolute;
    inset-block: 0;
    inline-size: 30%;
    animation: sys-progress-indeterminate-secondary 1.5s ease-in-out infinite 0.4s;
  }

  @keyframes sys-progress-indeterminate-primary {
    0% {
      inset-inline-start: -40%;
    }
    60% {
      inset-inline-start: 100%;
    }
    100% {
      inset-inline-start: 100%;
    }
  }

  @keyframes sys-progress-indeterminate-secondary {
    0% {
      inset-inline-start: -30%;
    }
    80% {
      inset-inline-start: 100%;
    }
    100% {
      inset-inline-start: 100%;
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
    transition: stroke-dashoffset 300ms var(--sys-ease-default, ease);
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

    .indeterminate [part='fill']:first-of-type,
    .indeterminate .fill-secondary {
      animation: none;
      position: static;
      inset-inline-start: auto;
    }

    .indeterminate [part='fill']:first-of-type {
      inline-size: 40%;
    }

    .circular .fill-circle {
      transition: none;
    }

    .circular.indeterminate svg {
      animation-duration: 6s;
    }

    [part='label'] {
      transition: none;
    }
  }

  /* -- RTL support ---------------------------------------- */
  :host(:dir(rtl)) .indeterminate [part='fill']:first-of-type {
    animation-name: sys-progress-indeterminate-primary-rtl;
  }

  :host(:dir(rtl)) .indeterminate .fill-secondary {
    animation-name: sys-progress-indeterminate-secondary-rtl;
  }

  @keyframes sys-progress-indeterminate-primary-rtl {
    0% {
      inset-inline-start: 100%;
    }
    60% {
      inset-inline-start: -40%;
    }
    100% {
      inset-inline-start: -40%;
    }
  }

  @keyframes sys-progress-indeterminate-secondary-rtl {
    0% {
      inset-inline-start: 100%;
    }
    80% {
      inset-inline-start: -30%;
    }
    100% {
      inset-inline-start: -30%;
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
