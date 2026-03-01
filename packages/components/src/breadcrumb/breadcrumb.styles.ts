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

  [part='collapse-menu'] {
    display: inline-flex;
    align-items: center;
    gap: var(--sys-breadcrumb-gap, var(--sys-spacing-inline-sm, 0.5rem));
    font-size: var(--sys-breadcrumb-font-size, var(--prim-font-size-sm, 0.875rem));
  }

  [part='collapse-menu'] button {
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

  [part='collapse-menu'] button:hover {
    background-color: var(--sys-color-surface-overlay);
    text-decoration: underline;
  }

  [part='collapse-menu'] button:focus-visible {
    outline: var(--sys-focus-ring-width, 2px) solid
      var(--sys-focus-ring-color, var(--sys-color-outline-default));
    outline-offset: var(--sys-focus-ring-offset, 2px);
  }

  [part='collapse-menu'] [part='separator'] {
    display: inline-flex;
    align-items: center;
    color: var(
      --sys-breadcrumb-separator-text,
      var(--sys-color-on-surface-muted, oklch(0.55 0 0))
    );
    user-select: none;
  }

  /* Forced colors (high contrast) */
  @media (forced-colors: active) {
    [part='collapse-menu'] button {
      color: LinkText;
    }

    [part='collapse-menu'] button:hover {
      background-color: Highlight;
      color: HighlightText;
    }

    [part='collapse-menu'] button:focus-visible {
      outline-color: Highlight;
    }

    [part='collapse-menu'] [part='separator'] {
      color: CanvasText;
    }
  }
`
