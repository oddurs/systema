import { css } from 'lit'

export const breadcrumbItemStyles = css`
  :host {
    display: inline-flex;
    align-items: center;
    gap: var(--sys-breadcrumb-gap, var(--sys-spacing-inline-sm, 0.5rem));
    font-size: var(--sys-breadcrumb-font-size, var(--prim-font-size-sm, 0.875rem));
    line-height: var(--prim-font-line-height-tight, 1.4);
    color: var(--sys-breadcrumb-text, var(--sys-color-on-surface-default));
  }

  :host(:last-of-type) [part='separator'] {
    display: none;
  }

  [part='base'] {
    display: inline-flex;
    align-items: center;
  }

  [part='base'] a {
    color: var(--sys-breadcrumb-link-text, var(--sys-color-primary-default));
    text-decoration: none;
    border-radius: var(--sys-radius-sm, 0.25rem);
    transition: color 150ms ease;
  }

  [part='base'] a:hover {
    text-decoration: underline;
    color: var(--sys-breadcrumb-link-text-hover, color-mix(in oklch, var(--sys-color-primary-default), black 15%));
  }

  [part='base'] a:focus-visible {
    outline: var(--sys-focus-ring-width, 2px) solid
      var(--sys-focus-ring-color, var(--sys-color-outline-default));
    outline-offset: var(--sys-focus-ring-offset, 2px);
  }

  [part='base'] span {
    color: var(--sys-breadcrumb-current-text, var(--sys-color-on-surface-default));
    font-weight: var(--sys-breadcrumb-current-font-weight, var(--prim-font-weight-medium, 500));
  }

  [part='separator'] {
    display: inline-flex;
    align-items: center;
    color: var(
      --sys-breadcrumb-separator-text,
      var(--sys-color-on-surface-muted, oklch(0.55 0 0))
    );
    user-select: none;
    opacity: 1;
    transition: opacity 150ms ease;
  }

  /* Reduced motion */
  @media (prefers-reduced-motion: reduce) {
    [part='base'] a {
      transition: none;
    }

    [part='separator'] {
      transition: none;
    }
  }

  /* Forced colors (high contrast) */
  @media (forced-colors: active) {
    [part='base'] a {
      color: LinkText;
    }

    [part='base'] a:hover {
      color: LinkText;
    }

    [part='base'] a:focus-visible {
      outline-color: Highlight;
    }

    [part='base'] span {
      color: CanvasText;
    }

    [part='separator'] {
      color: CanvasText;
    }
  }
`
