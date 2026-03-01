import { css } from 'lit'

export const styles = css`
  :host {
    display: block;
    --sys-skeleton-color: var(--sys-color-surface-overlay, oklch(0.5 0 0 / 0.12));
    --sys-skeleton-radius: var(--sys-radius-default, 0.25rem);
    --sys-skeleton-width: 100%;
    --sys-skeleton-height: 1em;
  }

  /* ── Base skeleton ─────────────────────────────────── */
  [part='skeleton'] {
    display: block;
    background-color: var(--sys-skeleton-color);
    border-radius: var(--sys-skeleton-radius);
    inline-size: var(--sys-skeleton-width);
    block-size: var(--sys-skeleton-height);
  }

  /* ── Shape: circular ───────────────────────────────── */
  :host([shape='circular']) {
    --sys-skeleton-width: 3rem;
    --sys-skeleton-height: 3rem;
    --sys-skeleton-radius: var(--sys-radius-full, 9999px);
  }

  /* ── Shape: rectangular ────────────────────────────── */
  :host([shape='rectangular']) {
    --sys-skeleton-height: 8rem;
  }

  /* ── Shape: text (default) ─────────────────────────── */
  :host([shape='text']),
  :host(:not([shape])) {
    --sys-skeleton-height: 1em;
    --sys-skeleton-radius: var(--sys-radius-default, 0.25rem);
  }

  /* ── Multi-line text mode ──────────────────────────── */
  .skeleton-lines {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .skeleton-line {
    display: block;
    background-color: var(--sys-skeleton-color);
    border-radius: var(--sys-skeleton-radius);
    block-size: var(--sys-skeleton-height);
    inline-size: 100%;
  }

  .skeleton-line:last-child {
    inline-size: 80%;
  }

  /* ── Animation: pulse (default) ────────────────────── */
  :host([animation='pulse']) [part='skeleton'],
  :host(:not([animation])) [part='skeleton'],
  :host([animation='pulse']) .skeleton-line,
  :host(:not([animation])) .skeleton-line {
    animation: sys-skeleton-pulse 1.5s ease-in-out infinite;
  }

  @keyframes sys-skeleton-pulse {
    0% {
      opacity: 1;
    }
    50% {
      opacity: 0.4;
    }
    100% {
      opacity: 1;
    }
  }

  /* ── Animation: wave ───────────────────────────────── */
  :host([animation='wave']) [part='skeleton'],
  :host([animation='wave']) .skeleton-line {
    position: relative;
    overflow: hidden;
  }

  :host([animation='wave']) [part='skeleton']::after,
  :host([animation='wave']) .skeleton-line::after {
    content: '';
    position: absolute;
    inset: 0;
    transform: translateX(-100%);
    background: linear-gradient(
      90deg,
      transparent,
      oklch(1 0 0 / 0.3),
      transparent
    );
    animation: sys-skeleton-wave 1.6s linear infinite;
  }

  @keyframes sys-skeleton-wave {
    100% {
      transform: translateX(100%);
    }
  }

  /* ── Animation: none ───────────────────────────────── */
  :host([animation='none']) [part='skeleton'],
  :host([animation='none']) .skeleton-line {
    animation: none;
  }

  /* ── Reduced motion ────────────────────────────────── */
  @media (prefers-reduced-motion: reduce) {
    [part='skeleton'],
    .skeleton-line {
      animation: none !important;
    }

    :host([animation='wave']) [part='skeleton']::after,
    :host([animation='wave']) .skeleton-line::after {
      animation: none !important;
    }
  }

  /* ── Forced colors (high contrast) ─────────────────── */
  @media (forced-colors: active) {
    [part='skeleton'],
    .skeleton-line {
      background-color: GrayText;
    }
  }
`
