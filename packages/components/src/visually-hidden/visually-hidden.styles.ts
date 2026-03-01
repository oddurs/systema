import { css } from 'lit'

export const visuallyHiddenStyles = css`
  :host {
    display: inline;
  }

  [part='container'] {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border-width: 0;
  }

  :host([focusable]) [part='container']:focus-within {
    position: static;
    width: auto;
    height: auto;
    padding: var(--sys-visually-hidden-focus-padding, var(--sys-spacing-inset-sm));
    margin: 0;
    overflow: visible;
    clip: auto;
    white-space: normal;
    background-color: var(
      --sys-visually-hidden-focus-bg,
      var(--sys-color-surface-raised)
    );
    color: var(
      --sys-visually-hidden-focus-text,
      var(--sys-color-on-surface-default)
    );
    border-radius: var(
      --sys-visually-hidden-focus-radius,
      var(--sys-radius-default)
    );
    z-index: var(--sys-visually-hidden-focus-z-index, 9999);
  }
`
