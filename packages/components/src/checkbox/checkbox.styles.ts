import { css } from 'lit'

export const styles = css`
  :host {
    display: inline-flex;
    --sys-checkbox-size: 1.125rem;
    --sys-checkbox-font-size: var(--prim-font-size-md, 1rem);
    --sys-checkbox-radius: var(--sys-radius-sm, 0.25rem);
    --sys-checkbox-gap: var(--sys-spacing-inline-sm, 0.25rem);
    --sys-checkbox-border-color: var(--sys-color-border-strong, var(--prim-color-gray-300));
    --sys-checkbox-bg: transparent;
    --sys-checkbox-indicator-color: var(--sys-color-on-primary-default, white);
  }

  /* ── Size presets ─────────────────────────────────── */
  :host([size='sm']) {
    --sys-checkbox-size: 0.875rem;
    --sys-checkbox-font-size: var(--prim-font-size-sm, 0.8rem);
  }

  :host([size='md']) {
    --sys-checkbox-size: 1.125rem;
    --sys-checkbox-font-size: var(--prim-font-size-md, 1rem);
  }

  :host([size='lg']) {
    --sys-checkbox-size: 1.375rem;
    --sys-checkbox-font-size: var(--prim-font-size-lg, 1.25rem);
  }

  /* ── Disabled state ──────────────────────────────── */
  :host([disabled]) {
    opacity: var(--sys-opacity-disabled, 0.4);
    pointer-events: none;
  }

  /* ── Label ───────────────────────────────────────── */
  [part='base'] {
    display: inline-flex;
    align-items: center;
    gap: var(--sys-checkbox-gap);
    font-size: var(--sys-checkbox-font-size);
    font-family: inherit;
    line-height: var(--prim-font-line-height-normal, 1.5);
    cursor: pointer;
    user-select: none;
  }

  :host([disabled]) [part='base'] {
    cursor: default;
  }

  /* ── Checkbox box ────────────────────────────────── */
  [part='control'] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    inline-size: var(--sys-checkbox-size);
    block-size: var(--sys-checkbox-size);
    border: var(--sys-border-width-default, 1px) solid var(--sys-checkbox-border-color);
    border-radius: var(--sys-checkbox-radius);
    background-color: var(--sys-checkbox-bg);
    color: var(--sys-checkbox-indicator-color);
    box-sizing: border-box;
    transition:
      background-color var(--sys-duration-fast, 100ms) var(--sys-ease-default, ease),
      border-color var(--sys-duration-fast, 100ms) var(--sys-ease-default, ease);
  }

  [part='control']:hover {
    border-color: var(--sys-color-primary-default);
  }

  [part='control']:focus-visible {
    outline: var(--sys-focus-ring-width, 2px) solid var(--sys-focus-ring-color, var(--sys-color-outline-default));
    outline-offset: var(--sys-focus-ring-offset, 2px);
    transition: outline-offset 150ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  /* ── Checked state ───────────────────────────────── */
  :host([checked]) [part='control'] {
    background-color: var(--sys-color-primary-default);
    border-color: var(--sys-color-primary-default);
  }

  :host([checked]) [part='control']:hover {
    background-color: color-mix(in oklch, var(--sys-color-primary-default), black 10%);
    border-color: color-mix(in oklch, var(--sys-color-primary-default), black 10%);
  }

  /* ── Indeterminate state ─────────────────────────── */
  :host([indeterminate]) [part='control'] {
    background-color: var(--sys-color-primary-default);
    border-color: var(--sys-color-primary-default);
  }

  :host([indeterminate]) [part='control']:hover {
    background-color: color-mix(in oklch, var(--sys-color-primary-default), black 10%);
    border-color: color-mix(in oklch, var(--sys-color-primary-default), black 10%);
  }

  /* ── Indicator SVG ───────────────────────────────── */
  [part='indicator'] {
    inline-size: 100%;
    block-size: 100%;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  /* ── Check draw-in animation ──────────────────────── */
  [part='indicator'] polyline {
    stroke-dasharray: 20;
    stroke-dashoffset: 20;
    animation: check-draw-in 150ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
  }

  @keyframes check-draw-in {
    to {
      stroke-dashoffset: 0;
    }
  }

  /* ── Indeterminate dash animation ─────────────────── */
  [part='indicator'] line {
    stroke-dasharray: 8;
    stroke-dashoffset: 8;
    animation: dash-draw-in 150ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
  }

  @keyframes dash-draw-in {
    to {
      stroke-dashoffset: 0;
    }
  }

  /* ── Error state border pulse ─────────────────────── */
  :host([error]) [part='control'] {
    border-color: var(--sys-color-danger-default);
    animation: error-border-pulse 300ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  @keyframes error-border-pulse {
    0% { box-shadow: 0 0 0 0 var(--sys-color-danger-default); }
    50% { box-shadow: 0 0 0 3px color-mix(in oklch, var(--sys-color-danger-default) 30%, transparent); }
    100% { box-shadow: 0 0 0 0 var(--sys-color-danger-default); }
  }

  /* ── Reduced motion ──────────────────────────────── */
  @media (prefers-reduced-motion: reduce) {
    [part='control'] {
      transition: none;
    }

    [part='indicator'] polyline,
    [part='indicator'] line {
      animation: none;
      stroke-dashoffset: 0;
    }

    :host([error]) [part='control'] {
      animation: none;
    }
  }

  /* ── Forced colors (high contrast) ───────────────── */
  @media (forced-colors: active) {
    [part='control'] {
      border-color: ButtonBorder;
      background-color: ButtonFace;
      color: ButtonText;
    }

    :host([checked]) [part='control'],
    :host([indeterminate]) [part='control'] {
      background-color: Highlight;
      border-color: Highlight;
      color: HighlightText;
    }

    :host([disabled]) [part='control'] {
      border-color: GrayText;
    }

    [part='control']:focus-visible {
      outline-color: Highlight;
    }
  }
`
