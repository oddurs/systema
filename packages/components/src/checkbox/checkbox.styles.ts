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
  [part='label'] {
    display: inline-flex;
    align-items: center;
    gap: var(--sys-checkbox-gap);
    font-size: var(--sys-checkbox-font-size);
    font-family: inherit;
    line-height: var(--prim-font-line-height-normal, 1.5);
    cursor: pointer;
    user-select: none;
  }

  :host([disabled]) [part='label'] {
    cursor: default;
  }

  /* ── Checkbox box ────────────────────────────────── */
  [part='checkbox'] {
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

  [part='checkbox']:hover {
    border-color: var(--sys-color-primary-default);
  }

  [part='checkbox']:focus-visible {
    outline: var(--sys-focus-ring-width, 2px) solid var(--sys-focus-ring-color, var(--sys-color-outline-default));
    outline-offset: var(--sys-focus-ring-offset, 2px);
  }

  /* ── Checked state ───────────────────────────────── */
  :host([checked]) [part='checkbox'] {
    background-color: var(--sys-color-primary-default);
    border-color: var(--sys-color-primary-default);
  }

  :host([checked]) [part='checkbox']:hover {
    background-color: var(--sys-color-primary-hover);
    border-color: var(--sys-color-primary-hover);
  }

  /* ── Indeterminate state ─────────────────────────── */
  :host([indeterminate]) [part='checkbox'] {
    background-color: var(--sys-color-primary-default);
    border-color: var(--sys-color-primary-default);
  }

  :host([indeterminate]) [part='checkbox']:hover {
    background-color: var(--sys-color-primary-hover);
    border-color: var(--sys-color-primary-hover);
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

  /* ── Reduced motion ──────────────────────────────── */
  @media (prefers-reduced-motion: reduce) {
    [part='checkbox'] {
      transition: none;
    }
  }

  /* ── Forced colors (high contrast) ───────────────── */
  @media (forced-colors: active) {
    [part='checkbox'] {
      border-color: ButtonBorder;
      background-color: ButtonFace;
      color: ButtonText;
    }

    :host([checked]) [part='checkbox'],
    :host([indeterminate]) [part='checkbox'] {
      background-color: Highlight;
      border-color: Highlight;
      color: HighlightText;
    }

    :host([disabled]) [part='checkbox'] {
      border-color: GrayText;
    }

    [part='checkbox']:focus-visible {
      outline-color: Highlight;
    }
  }
`
