import { css } from 'lit'

export const styles = css`
  :host {
    display: inline-flex;
    align-items: center;
    --sys-avatar-group-offset: -0.75rem;
  }

  [part='base'] {
    display: inline-flex;
    align-items: center;
    flex-direction: row-reverse;
  }

  ::slotted(sys-avatar) {
    margin-inline-start: var(--sys-avatar-group-offset);
    outline: 2px solid var(--sys-color-surface-default, oklch(1 0 0));
    border-radius: var(--sys-radius-full, 9999px);
  }

  ::slotted(sys-avatar:last-child) {
    margin-inline-start: 0;
  }

  /* ── Overflow indicator ───────────────────────────── */
  [part='overflow-indicator'] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    inline-size: var(--sys-avatar-group-size, 2.5rem);
    block-size: var(--sys-avatar-group-size, 2.5rem);
    border-radius: var(--sys-radius-full, 9999px);
    background-color: var(--sys-color-surface-overlay, oklch(0.85 0 0));
    color: var(--sys-color-on-surface-default, oklch(0.3 0 0));
    font-size: var(--sys-avatar-group-font-size, 0.875rem);
    font-weight: var(--prim-font-weight-medium, 500);
    margin-inline-start: var(--sys-avatar-group-offset);
    outline: 2px solid var(--sys-color-surface-default, oklch(1 0 0));
    flex-shrink: 0;
    user-select: none;
  }

  /* ── Forced colors (high contrast) ───────────────── */
  @media (forced-colors: active) {
    ::slotted(sys-avatar) {
      outline-color: Canvas;
    }

    [part='overflow-indicator'] {
      outline-color: Canvas;
      border: 1px solid CanvasText;
    }
  }
`
