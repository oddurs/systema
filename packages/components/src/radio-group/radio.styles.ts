import { css } from 'lit'

export const radioStyles = css`
  :host {
    display: inline-flex;
  }

  :host([disabled]) {
    opacity: var(--sys-opacity-disabled, 0.4);
    pointer-events: none;
  }

  [part='label'] {
    display: inline-flex;
    align-items: center;
    gap: var(--sys-spacing-inline-sm, 0.25rem);
    cursor: pointer;
    font-family: inherit;
    font-size: var(--prim-font-size-md, 1rem);
    line-height: var(--prim-font-line-height-normal, 1.5);
    color: var(--sys-color-on-surface-default);
  }

  :host([disabled]) [part='label'] {
    cursor: default;
  }

  [part='radio'] {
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

  [part='radio']:focus-visible {
    outline: var(--sys-focus-ring-width, 2px) solid var(--sys-focus-ring-color, var(--sys-color-outline-default));
    outline-offset: var(--sys-focus-ring-offset, 2px);
  }

  :host([checked]) [part='radio'] {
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
  }

  /* Reduced motion */
  @media (prefers-reduced-motion: reduce) {
    [part='radio'] {
      transition: none;
    }
  }

  /* Forced colors (high contrast) */
  @media (forced-colors: active) {
    [part='radio'] {
      border-color: ButtonBorder;
    }

    :host([checked]) [part='radio'] {
      border-color: Highlight;
    }

    .dot {
      background-color: Highlight;
    }

    :host([disabled]) [part='radio'] {
      border-color: GrayText;
    }

    :host([disabled]) .dot {
      background-color: GrayText;
    }

    [part='radio']:focus-visible {
      outline-color: Highlight;
    }
  }
`
