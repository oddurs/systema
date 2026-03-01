import { css } from 'lit'

export const styles = css`
  :host {
    display: block;
    --sys-textarea-padding-x: var(--sys-spacing-inline-md, 0.5rem);
    --sys-textarea-padding-y: var(--sys-spacing-inset-xs, 0.25rem);
    --sys-textarea-radius: var(--sys-radius-default, 0.5rem);
    --sys-textarea-font-size: var(--prim-font-size-md, 1rem);
    --sys-textarea-border-color: var(--sys-color-border-default);
    --sys-textarea-bg: var(--sys-color-surface-raised, #fff);
    --sys-textarea-text: var(--sys-color-on-surface-default);
  }

  /* ── Size presets ─────────────────────────────────── */
  :host([size='sm']) {
    --sys-textarea-padding-x: var(--sys-spacing-inline-sm, 0.25rem);
    --sys-textarea-padding-y: var(--sys-spacing-inset-xs, 0.25rem);
    --sys-textarea-font-size: var(--prim-font-size-sm, 0.8rem);
  }

  :host([size='md']) {
    --sys-textarea-padding-x: var(--sys-spacing-inline-md, 0.5rem);
    --sys-textarea-padding-y: var(--sys-spacing-inset-xs, 0.25rem);
    --sys-textarea-font-size: var(--prim-font-size-md, 1rem);
  }

  :host([size='lg']) {
    --sys-textarea-padding-x: var(--sys-spacing-inline-lg, 1rem);
    --sys-textarea-padding-y: var(--sys-spacing-inset-sm, 0.5rem);
    --sys-textarea-font-size: var(--prim-font-size-lg, 1.25rem);
  }

  /* ── Disabled state ──────────────────────────────── */
  :host([disabled]) {
    opacity: var(--sys-opacity-disabled, 0.4);
    pointer-events: none;
  }

  /* ── Wrapper ─────────────────────────────────────── */
  [part='base'] {
    position: relative;
    display: flex;
    flex-direction: column;
    border: var(--sys-border-width-default, 1px) solid var(--sys-textarea-border-color);
    border-radius: var(--sys-textarea-radius);
    background-color: var(--sys-textarea-bg);
    transition:
      border-color var(--sys-duration-fast, 100ms) var(--sys-ease-default, ease),
      box-shadow var(--sys-duration-fast, 100ms) var(--sys-ease-default, ease);
  }

  [part='base']:focus-within {
    border-color: var(--sys-color-focus-default, var(--sys-color-outline-default));
    outline: var(--sys-focus-ring-width, 2px) solid var(--sys-focus-ring-color, var(--sys-color-outline-default));
    outline-offset: var(--sys-focus-ring-offset, 2px);
  }

  /* ── Error state ─────────────────────────────────── */
  :host([data-invalid]) [part='base'] {
    border-color: var(--sys-color-danger-default);
  }

  :host([data-invalid]) [part='base']:focus-within {
    outline-color: var(--sys-color-danger-default);
  }

  /* ── Readonly state ──────────────────────────────── */
  :host([readonly]) [part='base'] {
    background-color: var(--sys-color-surface-default);
  }

  /* ── Textarea ────────────────────────────────────── */
  [part='textarea'] {
    display: block;
    inline-size: 100%;
    padding-inline: var(--sys-textarea-padding-x);
    padding-block: var(--sys-textarea-padding-y);
    border: none;
    border-radius: var(--sys-textarea-radius);
    background: transparent;
    color: var(--sys-textarea-text);
    font-family: inherit;
    font-size: var(--sys-textarea-font-size);
    line-height: var(--prim-font-line-height-normal, 1.5);
    outline: none;
    box-sizing: border-box;
    margin: 0;
  }

  [part='textarea']::placeholder {
    color: var(--sys-color-on-surface-muted);
    opacity: var(--sys-opacity-placeholder, 0.5);
  }

  /* ── Counter ─────────────────────────────────────── */
  [part='counter'] {
    position: absolute;
    inset-block-end: var(--sys-spacing-inset-xs, 0.25rem);
    inset-inline-end: var(--sys-spacing-inline-sm, 0.25rem);
    font-size: var(--prim-font-size-xs, 0.64rem);
    color: var(--sys-color-on-surface-muted);
    pointer-events: none;
    user-select: none;
  }

  /* ── Reduced motion ──────────────────────────────── */
  @media (prefers-reduced-motion: reduce) {
    [part='base'] {
      transition: none;
    }
  }

  /* ── Forced colors (high contrast) ───────────────── */
  @media (forced-colors: active) {
    [part='base'] {
      border-color: ButtonBorder;
    }

    [part='base']:focus-within {
      outline-color: Highlight;
    }

    [part='textarea'] {
      color: ButtonText;
      background-color: ButtonFace;
    }

    :host([disabled]) [part='textarea'] {
      color: GrayText;
    }
  }
`
