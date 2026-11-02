import { css } from 'lit'

export const styles = css`
  :host {
    display: block;
    --sys-toast-padding-x: var(--sys-spacing-inline-md, 0.75rem);
    --sys-toast-padding-y: var(--sys-spacing-inset-sm, 0.5rem);
    --sys-toast-gap: var(--sys-spacing-inline-sm, 0.5rem);
    --sys-toast-radius: var(--sys-radius-default, 0.5rem);
    --sys-toast-font-size: var(--prim-font-size-md, 0.875rem);
    --sys-toast-min-width: 280px;
    --sys-toast-max-width: 420px;
    --sys-toast-shadow: 0 4px 12px oklch(0 0 0 / 0.15);

    pointer-events: auto;
    animation: sys-toast-slide-in var(--sys-duration-normal, 200ms) var(--sys-ease-default, ease) forwards;
  }

  :host([removing]) {
    animation: sys-toast-fade-out var(--sys-duration-normal, 200ms) var(--sys-ease-default, ease) forwards;
  }

  [part='base'] {
    display: flex;
    align-items: flex-start;
    gap: var(--sys-toast-gap);
    padding-inline: var(--sys-toast-padding-x);
    padding-block: var(--sys-toast-padding-y);
    border-radius: var(--sys-toast-radius);
    font-size: var(--sys-toast-font-size);
    font-family: inherit;
    line-height: var(--prim-font-line-height-normal, 1.5);
    box-shadow: var(--sys-toast-shadow);
    min-inline-size: var(--sys-toast-min-width);
    max-inline-size: var(--sys-toast-max-width);
    box-sizing: border-box;
    border: var(--sys-border-width-default, 1px) solid transparent;
    background-color: var(--sys-toast-bg, var(--sys-color-surface-default, oklch(1 0 0)));
    color: var(--sys-toast-text, var(--sys-color-on-surface-default, oklch(0.2 0 0)));
    position: relative;
    overflow: hidden;
    flex-wrap: wrap;
  }

  /* -- Variant: info -- */
  :host([variant='info']) [part='base'] {
    background-color: var(--sys-toast-info-bg, var(--sys-color-info-surface, oklch(0.97 0.02 250)));
    color: var(--sys-toast-info-text, var(--sys-color-info-on-surface, oklch(0.4 0.15 260)));
    border-color: var(--sys-toast-info-border, var(--sys-color-info-border, oklch(0.88 0.06 250)));
  }

  /* -- Variant: success -- */
  :host([variant='success']) [part='base'] {
    background-color: var(--sys-toast-success-bg, var(--sys-color-success-surface, oklch(0.98 0.02 150)));
    color: var(--sys-toast-success-text, var(--sys-color-success-on-surface, oklch(0.42 0.12 155)));
    border-color: var(--sys-toast-success-border, var(--sys-color-success-border, oklch(0.92 0.08 155)));
  }

  /* -- Variant: warning -- */
  :host([variant='warning']) [part='base'] {
    background-color: var(--sys-toast-warning-bg, var(--sys-color-warning-surface, oklch(0.99 0.02 90)));
    color: var(--sys-toast-warning-text, var(--sys-color-warning-on-surface, oklch(0.45 0.12 60)));
    border-color: var(--sys-toast-warning-border, var(--sys-color-warning-border, oklch(0.92 0.1 90)));
  }

  /* -- Variant: error -- */
  :host([variant='error']) [part='base'] {
    background-color: var(--sys-toast-error-bg, var(--sys-color-danger-surface, oklch(0.97 0.01 20)));
    color: var(--sys-toast-error-text, var(--sys-color-danger-on-surface, oklch(0.4 0.15 25)));
    border-color: var(--sys-toast-error-border, var(--sys-color-danger-border, oklch(0.88 0.06 20)));
  }

  /* -- Icon -- */
  [part='icon'] {
    display: inline-flex;
    align-items: center;
    flex-shrink: 0;
    font-size: 1.25em;
    line-height: 1;
    padding-block-start: 0.1em;
  }

  /* -- Message -- */
  [part='message'] {
    flex: 1;
    min-inline-size: 0;
    word-break: break-word;
  }

  /* -- Action -- */
  [part='action'] {
    display: inline-flex;
    align-items: center;
    background: none;
    border: none;
    padding: 0;
    font: inherit;
    font-weight: var(--prim-font-weight-medium, 500);
    color: inherit;
    cursor: pointer;
    text-decoration: underline;
    flex-shrink: 0;
    opacity: 0.9;
    transition: opacity 100ms ease, transform 100ms ease;
  }

  [part='action']:hover {
    opacity: 1;
  }

  [part='action']:active {
    transform: scale(0.97);
  }

  [part='action']:focus-visible {
    outline: var(--sys-focus-ring-width, 2px) solid var(--sys-focus-ring-color, var(--sys-color-outline-default));
    outline-offset: var(--sys-focus-ring-offset, 2px);
    border-radius: 2px;
  }

  /* -- Close button -- */
  [part='close-button'] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: none;
    border: none;
    padding: 0.125rem;
    cursor: pointer;
    color: inherit;
    opacity: 0.6;
    flex-shrink: 0;
    border-radius: var(--sys-radius-default, 0.25rem);
    line-height: 1;
    font-size: 1.125em;
    transition: opacity 100ms ease;
  }

  [part='close-button']:hover {
    opacity: 1;
  }

  [part='close-button']:focus-visible {
    outline: var(--sys-focus-ring-width, 2px) solid var(--sys-focus-ring-color, var(--sys-color-outline-default));
    outline-offset: var(--sys-focus-ring-offset, 2px);
    opacity: 1;
  }

  /* -- Progress bar -- */
  [part='progress-bar'] {
    position: absolute;
    inset-block-end: 0;
    inset-inline-start: 0;
    inline-size: 100%;
    block-size: var(--sys-toast-progress-height, 3px);
    background: currentColor;
    opacity: 0.3;
    transform-origin: left center;
  }

  :host(:dir(rtl)) [part='progress-bar'] {
    transform-origin: right center;
  }

  /* -- Animations -- */
  @keyframes sys-toast-slide-in {
    from {
      opacity: 0;
      transform: translateX(1rem);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }

  @keyframes sys-toast-fade-out {
    from {
      opacity: 1;
      transform: translateX(0);
    }
    to {
      opacity: 0;
      transform: translateX(1rem);
    }
  }

  /* -- RTL support -- */
  :host(:dir(rtl)) {
    animation-name: sys-toast-slide-in-rtl;
  }

  :host(:dir(rtl)[removing]) {
    animation-name: sys-toast-fade-out-rtl;
  }

  @keyframes sys-toast-slide-in-rtl {
    from {
      opacity: 0;
      transform: translateX(-1rem);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }

  @keyframes sys-toast-fade-out-rtl {
    from {
      opacity: 1;
      transform: translateX(0);
    }
    to {
      opacity: 0;
      transform: translateX(-1rem);
    }
  }

  /* -- Reduced motion -- */
  @media (prefers-reduced-motion: reduce) {
    :host {
      animation: sys-toast-fade-in var(--sys-duration-fast, 100ms) var(--sys-ease-default, ease) forwards;
    }

    :host([removing]) {
      animation: sys-toast-simple-fade-out var(--sys-duration-fast, 100ms) var(--sys-ease-default, ease) forwards;
    }

    @keyframes sys-toast-fade-in {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    @keyframes sys-toast-simple-fade-out {
      from { opacity: 1; }
      to { opacity: 0; }
    }
  }

  /* -- Forced colors (high contrast) -- */
  @media (forced-colors: active) {
    [part='base'] {
      border-color: ButtonBorder;
      color: ButtonText;
      background-color: Canvas;
    }

    [part='close-button'] {
      color: ButtonText;
    }

    [part='close-button']:focus-visible {
      outline-color: Highlight;
    }

    [part='action']:focus-visible {
      outline-color: Highlight;
    }

    [part='progress-bar'] {
      background: ButtonText;
    }
  }
`
