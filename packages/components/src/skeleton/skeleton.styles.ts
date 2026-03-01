import { css } from 'lit'

export const styles = css`
  :host {
    display: block;
    --sys-skeleton-color: var(--sys-color-surface-overlay, oklch(0.5 0 0 / 0.12));
    --sys-skeleton-sheen-color: oklch(1 0 0 / 0.3);
    --sys-skeleton-border-radius: var(--sys-radius-default, 0.25rem);
    --sys-skeleton-width: 100%;
    --sys-skeleton-height: 1em;
  }

  /* ── Base skeleton ─────────────────────────────────── */
  [part='base'] {
    display: block;
    background-color: var(--sys-skeleton-color);
    border-radius: var(--sys-skeleton-border-radius);
    inline-size: var(--sys-skeleton-width);
    block-size: var(--sys-skeleton-height);
    clip-path: var(--sys-skeleton-clip-path, none);
  }

  /* ── Shape: circle ───────────────────────────────── */
  :host([shape='circle']) {
    --sys-skeleton-width: 3rem;
    --sys-skeleton-height: 3rem;
    --sys-skeleton-border-radius: var(--sys-radius-full, 9999px);
  }

  /* ── Shape: rectangle ────────────────────────────── */
  :host([shape='rectangle']) {
    --sys-skeleton-height: 8rem;
  }

  /* ── Shape: text (default) ─────────────────────────── */
  :host([shape='text']),
  :host(:not([shape])) {
    --sys-skeleton-height: 1em;
    --sys-skeleton-border-radius: var(--sys-radius-default, 0.25rem);
  }

  /* ── Multi-line text mode (varying widths: 100%, 90%, 70%) ── */
  .skeleton-lines {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    inline-size: var(--sys-skeleton-width);
    block-size: auto;
  }

  .skeleton-line {
    display: block;
    background-color: var(--sys-skeleton-color);
    border-radius: var(--sys-skeleton-border-radius);
    block-size: var(--sys-skeleton-height);
    inline-size: 100%;
  }

  .skeleton-line:nth-child(3n + 2) {
    inline-size: 90%;
  }

  .skeleton-line:nth-child(3n + 3) {
    inline-size: 70%;
  }

  .skeleton-line:last-child {
    inline-size: 70%;
  }

  /* ── Animation: pulse (default) ────────────────────── */
  :host([animation='pulse']) [part='base'],
  :host(:not([animation])) [part='base'],
  :host([animation='pulse']) .skeleton-line,
  :host(:not([animation])) .skeleton-line {
    animation: sys-skeleton-pulse 2s ease-in-out infinite;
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

  /* ── Animation: sheen (sliding gradient at 30 deg) ── */
  :host([animation='sheen']) [part='base'],
  :host([animation='sheen']) .skeleton-line {
    position: relative;
    overflow: hidden;
  }

  :host([animation='sheen']) [part='base']::after,
  :host([animation='sheen']) .skeleton-line::after {
    content: '';
    position: absolute;
    inset: 0;
    transform: translateX(-100%);
    background: linear-gradient(
      30deg,
      transparent 25%,
      var(--sys-skeleton-sheen-color) 50%,
      transparent 75%
    );
    animation: sys-skeleton-sheen 1.5s linear infinite;
  }

  @keyframes sys-skeleton-sheen {
    100% {
      transform: translateX(100%);
    }
  }

  /* ── Animation: none ───────────────────────────────── */
  :host([animation='none']) [part='base'],
  :host([animation='none']) .skeleton-line {
    animation: none;
  }

  /* ── Reduced motion ────────────────────────────────── */
  @media (prefers-reduced-motion: reduce) {
    [part='base'],
    .skeleton-line {
      animation: none !important;
    }

    :host([animation='sheen']) [part='base']::after,
    :host([animation='sheen']) .skeleton-line::after {
      animation: none !important;
    }
  }

  /* ── Forced colors (high contrast) ─────────────────── */
  @media (forced-colors: active) {
    [part='base'],
    .skeleton-line {
      background-color: GrayText;
    }
  }
`
