import { css } from 'lit'

export const toggleGroupStyles = css`
  :host {
    display: inline-flex;
  }

  :host([disabled]) {
    opacity: var(--sys-opacity-disabled, 0.4);
    pointer-events: none;
  }

  :host([justified]) {
    display: flex;
    width: 100%;
  }

  [part='base'] {
    display: inline-flex;
    flex-direction: row;
    position: relative;
    gap: 0;
  }

  :host([orientation='vertical']) [part='base'] {
    flex-direction: column;
  }

  :host([compact]) [part='base'] {
    gap: 0;
  }

  :host([justified]) [part='base'] {
    display: flex;
    width: 100%;
  }

  :host([justified]) ::slotted(sys-toggle-item) {
    flex: 1;
  }

  /* ── Sliding indicator ─────────────────────────── */
  .indicator {
    position: absolute;
    bottom: 0;
    border-radius: var(--sys-radius-md, 0.375rem);
    background: var(--sys-color-primary-subtle, oklch(0.55 0.15 250 / 0.12));
    pointer-events: none;
    z-index: 0;
    opacity: 0;
    transition: opacity 150ms ease;
  }

  :host([orientation='horizontal']) .indicator {
    top: 0;
    height: 100%;
  }

  :host([orientation='vertical']) .indicator {
    left: 0;
    width: 100%;
  }

  .indicator.visible {
    opacity: 1;
  }

  /* Reduced motion */
  @media (prefers-reduced-motion: reduce) {
    .indicator {
      transition: none;
    }
  }
`
