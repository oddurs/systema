import { css } from 'lit'

export const radioStyles = css`
  :host {
    display: inline-flex;
  }

  :host([disabled]) {
    opacity: var(--sys-opacity-disabled, 0.4);
    pointer-events: none;
  }

  [part='base'] {
    display: inline-flex;
    align-items: center;
    gap: var(--sys-spacing-inline-sm, 0.25rem);
    cursor: pointer;
    font-family: inherit;
    font-size: var(--prim-font-size-md, 1rem);
    line-height: var(--prim-font-line-height-normal, 1.5);
    color: var(--sys-color-on-surface-default);
  }

  :host([disabled]) [part='base'] {
    cursor: default;
  }

  [part='control'] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    inline-size: 1.25rem;
    block-size: 1.25rem;
    border: var(--sys-border-width-strong, 2px) solid var(--sys-color-border-strong, var(--prim-color-gray-300));
    border-radius: var(--sys-radius-full, 9999px);
    background: transparent;
    flex-shrink: 0;
    transition:
      border-color var(--sys-duration-fast, 100ms) var(--sys-ease-default, ease),
      background-color var(--sys-duration-fast, 100ms) var(--sys-ease-default, ease);
  }

  [part='control']:focus-visible {
    outline: var(--sys-focus-ring-width, 2px) solid var(--sys-focus-ring-color, var(--sys-color-outline-default));
    outline-offset: var(--sys-focus-ring-offset, 2px);
    transition: outline-offset 150ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  :host([checked]) [part='control'] {
    border-color: var(--sys-color-primary-default);
  }

  [part='indicator'] {
    display: flex;
    align-items: center;
    justify-content: center;
    inline-size: 100%;
    block-size: 100%;
  }

  .dot {
    display: block;
    inline-size: 0.5rem;
    block-size: 0.5rem;
    border-radius: var(--sys-radius-full, 9999px);
    background-color: var(--sys-color-primary-default);
    animation: dot-scale-in 150ms cubic-bezier(0.16, 1, 0.3, 1) both;
  }

  @keyframes dot-scale-in {
    from {
      transform: scale(0);
    }
    to {
      transform: scale(1);
    }
  }

  /* Reduced motion */
  @media (prefers-reduced-motion: reduce) {
    [part='control'] {
      transition: none;
    }

    .dot {
      animation: none;
    }
  }

  /* Forced colors (high contrast) */
  @media (forced-colors: active) {
    [part='control'] {
      border-color: ButtonBorder;
    }

    :host([checked]) [part='control'] {
      border-color: Highlight;
    }

    .dot {
      background-color: Highlight;
    }

    :host([disabled]) [part='control'] {
      border-color: GrayText;
    }

    :host([disabled]) .dot {
      background-color: GrayText;
    }

    [part='control']:focus-visible {
      outline-color: Highlight;
    }
  }
`
