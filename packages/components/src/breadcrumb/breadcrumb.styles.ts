import { css } from 'lit'

export const breadcrumbStyles = css`
  :host {
    display: block;
  }

  [part='base'] {
    display: block;
  }

  [part='list'] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0;
    list-style: none;
    margin: 0;
    padding: 0;
  }

  [part='overflow-trigger'] {
    display: inline-flex;
    align-items: center;
    gap: var(--sys-breadcrumb-gap, var(--sys-spacing-inline-sm, 0.5rem));
    font-size: var(--sys-breadcrumb-font-size, var(--prim-font-size-sm, 0.875rem));
  }

  .overflow-wrapper {
    position: relative;
    display: inline-flex;
    align-items: center;
  }

  [part='overflow-button'] {
    background: none;
    border: none;
    cursor: pointer;
    padding: var(--sys-spacing-inset-xs, 0.125rem) var(--sys-spacing-inline-xs, 0.25rem);
    border-radius: var(--sys-radius-sm, 0.25rem);
    color: var(--sys-breadcrumb-link-text, var(--sys-color-primary-default));
    font-size: inherit;
    line-height: 1;
    font-family: inherit;
  }

  [part='overflow-button']:hover {
    background-color: var(--sys-color-surface-overlay);
    text-decoration: underline;
  }

  [part='overflow-button']:focus-visible {
    outline: var(--sys-focus-ring-width, 2px) solid
      var(--sys-focus-ring-color, var(--sys-color-outline-default));
    outline-offset: var(--sys-focus-ring-offset, 2px);
  }

  [part='overflow-menu'] {
    position: absolute;
    top: 100%;
    left: 0;
    z-index: 10;
    min-width: 10rem;
    margin: var(--sys-spacing-block-xs, 0.25rem) 0 0;
    padding: var(--sys-spacing-inset-xs, 0.25rem) 0;
    list-style: none;
    background: var(--sys-color-surface-default, oklch(1 0 0));
    border: 1px solid var(--sys-color-border-default, oklch(0.8 0 0));
    border-radius: var(--sys-radius-md, 0.375rem);
    box-shadow: var(--sys-elevation-sm, 0 1px 3px oklch(0 0 0 / 0.12));
    animation: dropdown-enter 150ms ease-out;
  }

  @keyframes dropdown-enter {
    from {
      opacity: 0;
      transform: translateY(-4px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  [part='overflow-item'],
  [part='overflow-expand'] {
    display: block;
  }

  [part='overflow-item'] a,
  [part='overflow-item'] span,
  [part='overflow-expand'] button {
    display: block;
    width: 100%;
    padding: var(--sys-spacing-inset-sm, 0.375rem) var(--sys-spacing-inline-md, 0.75rem);
    color: var(--sys-breadcrumb-link-text, var(--sys-color-primary-default));
    text-decoration: none;
    font-size: var(--sys-breadcrumb-font-size, var(--prim-font-size-sm, 0.875rem));
    font-family: inherit;
    background: none;
    border: none;
    cursor: pointer;
    text-align: start;
    box-sizing: border-box;
  }

  [part='overflow-item'] a:hover,
  [part='overflow-item'] span:hover,
  [part='overflow-expand'] button:hover {
    background-color: var(--sys-color-surface-overlay, oklch(0.5 0 0 / 0.06));
    text-decoration: underline;
  }

  [part='overflow-item'] a:focus-visible,
  [part='overflow-item'] span:focus-visible,
  [part='overflow-expand'] button:focus-visible {
    outline: var(--sys-focus-ring-width, 2px) solid
      var(--sys-focus-ring-color, var(--sys-color-outline-default));
    outline-offset: -2px;
  }

  [part='overflow-expand'] {
    border-top: 1px solid var(--sys-color-border-default, oklch(0.8 0 0));
    margin-top: var(--sys-spacing-block-xs, 0.25rem);
    padding-top: var(--sys-spacing-block-xs, 0.25rem);
  }

  [part='overflow-expand'] button {
    font-size: var(--prim-font-size-xs, 0.75rem);
    color: var(--sys-color-on-surface-muted, oklch(0.55 0 0));
  }

  [part='overflow-trigger'] [part='separator'] {
    display: inline-flex;
    align-items: center;
    color: var(
      --sys-breadcrumb-separator-text,
      var(--sys-color-on-surface-muted, oklch(0.55 0 0))
    );
    user-select: none;
  }

  /* Reduced motion */
  @media (prefers-reduced-motion: reduce) {
    [part='overflow-menu'] {
      animation: none;
    }
  }

  /* Forced colors (high contrast) */
  @media (forced-colors: active) {
    [part='overflow-button'] {
      color: LinkText;
    }

    [part='overflow-button']:hover {
      background-color: Highlight;
      color: HighlightText;
    }

    [part='overflow-button']:focus-visible {
      outline-color: Highlight;
    }

    [part='overflow-trigger'] [part='separator'] {
      color: CanvasText;
    }

    [part='overflow-menu'] {
      border-color: CanvasText;
      background: Canvas;
    }

    [part='overflow-item'] a,
    [part='overflow-item'] span {
      color: LinkText;
    }

    [part='overflow-item'] a:hover,
    [part='overflow-item'] span:hover,
    [part='overflow-expand'] button:hover {
      background-color: Highlight;
      color: HighlightText;
    }
  }
`
