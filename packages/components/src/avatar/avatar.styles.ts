import { css } from 'lit'

export const styles = css`
  :host {
    display: inline-flex;
    position: relative;
    --sys-avatar-size: 2.5rem;
    --sys-avatar-font-size: 1rem;
    --sys-avatar-border-radius: var(--sys-radius-full, 9999px);
    --sys-avatar-bg: var(--sys-color-surface-overlay, oklch(0.7 0.1 0));
    --sys-avatar-color: var(--sys-color-on-surface-default, oklch(1 0 0));
    --sys-avatar-status-size: 0.625rem;
  }

  /* ── Size presets ─────────────────────────────────── */
  :host([size='xs']) {
    --sys-avatar-size: 1.5rem;
    --sys-avatar-font-size: 0.625rem;
    --sys-avatar-status-size: 0.375rem;
  }

  :host([size='sm']) {
    --sys-avatar-size: 2rem;
    --sys-avatar-font-size: 0.75rem;
    --sys-avatar-status-size: 0.5rem;
  }

  :host([size='md']) {
    --sys-avatar-size: 2.5rem;
    --sys-avatar-font-size: 1rem;
    --sys-avatar-status-size: 0.625rem;
  }

  :host([size='lg']) {
    --sys-avatar-size: 3rem;
    --sys-avatar-font-size: 1.25rem;
    --sys-avatar-status-size: 0.75rem;
  }

  :host([size='xl']) {
    --sys-avatar-size: 4rem;
    --sys-avatar-font-size: 1.5rem;
    --sys-avatar-status-size: 0.875rem;
  }

  :host([size='2xl']) {
    --sys-avatar-size: 6rem;
    --sys-avatar-font-size: 2rem;
    --sys-avatar-status-size: 1rem;
  }

  /* ── Shape ────────────────────────────────────────── */
  :host([shape='square']) {
    --sys-avatar-border-radius: var(--sys-radius-default, 0.5rem);
  }

  /* ── Avatar container ─────────────────────────────── */
  [part='base'] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    position: relative;
    inline-size: var(--sys-avatar-size);
    block-size: var(--sys-avatar-size);
    border-radius: var(--sys-avatar-border-radius);
    background-color: var(--sys-avatar-bg);
    color: var(--sys-avatar-color);
    font-size: var(--sys-avatar-font-size);
    font-weight: var(--prim-font-weight-medium, 500);
    line-height: 1;
    overflow: hidden;
    flex-shrink: 0;
    user-select: none;
  }

  /* ── Image ────────────────────────────────────────── */
  [part='image'] {
    inline-size: 100%;
    block-size: 100%;
    object-fit: cover;
    border-radius: inherit;
    opacity: 0;
    transition: opacity 200ms ease-out;
  }

  [part='image'].loaded {
    opacity: 1;
  }

  /* ── Initials ─────────────────────────────────────── */
  [part='initials'] {
    text-transform: uppercase;
    letter-spacing: 0.025em;
  }

  /* ── Generic icon (fallback) ────────────────────────── */
  [part='fallback-icon'] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    inline-size: 60%;
    block-size: 60%;
  }

  [part='fallback-icon'] svg {
    inline-size: 100%;
    block-size: 100%;
    stroke: currentColor;
  }

  /* ── Status indicator ─────────────────────────────── */
  [part='status'] {
    position: absolute;
    inset-block-end: 0;
    inset-inline-end: 0;
    inline-size: var(--sys-avatar-status-size);
    block-size: var(--sys-avatar-status-size);
    border-radius: var(--sys-radius-full, 9999px);
    border: 2px solid var(--sys-color-surface-default, oklch(1 0 0));
    box-sizing: content-box;
    animation: avatar-status-in 200ms cubic-bezier(0.16, 1, 0.3, 1) both;
  }

  @keyframes avatar-status-in {
    from {
      transform: scale(0);
    }
    to {
      transform: scale(1);
    }
  }

  [part='status'][data-status='online'] {
    background-color: var(--sys-color-success-default, oklch(0.72 0.19 142));
  }

  [part='status'][data-status='offline'] {
    background-color: var(--sys-color-neutral-default, oklch(0.55 0 0));
  }

  [part='status'][data-status='busy'] {
    background-color: var(--sys-color-danger-default, oklch(0.63 0.21 25));
  }

  [part='status'][data-status='away'] {
    background-color: var(--sys-color-warning-default, oklch(0.8 0.15 85));
  }

  /* ── Reduced motion ───────────────────────────────── */
  @media (prefers-reduced-motion: reduce) {
    [part='image'] {
      transition: none;
      opacity: 1;
    }

    [part='status'] {
      animation: none;
    }
  }

  /* ── Forced colors (high contrast) ───────────────── */
  @media (forced-colors: active) {
    [part='base'] {
      border: 1px solid CanvasText;
    }

    [part='status'] {
      border-color: Canvas;
      forced-color-adjust: none;
    }
  }
`
