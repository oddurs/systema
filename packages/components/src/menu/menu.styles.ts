import { css } from 'lit'

export const menuStyles = css`
  :host {
    display: block;
  }

  [part='base'] {
    display: flex;
    flex-direction: column;
    margin: 0;
    padding: var(--sys-menu-padding, var(--sys-spacing-xs, 0.25rem)) 0;
    list-style: none;
    background: var(--sys-menu-bg, var(--sys-color-surface-default, oklch(1 0 0)));
    border: var(--sys-menu-border-width, var(--sys-border-width-default, 1px)) solid
      var(--sys-menu-border-color, var(--sys-color-border-default, oklch(0.8 0 0)));
    border-radius: var(--sys-menu-radius, var(--sys-radius-default, 0.5rem));
    box-shadow: var(--sys-menu-shadow, var(--sys-shadow-md, 0 4px 16px oklch(0 0 0 / 0.12)));
    min-inline-size: var(--sys-menu-min-width, 10rem);
    outline: none;
    box-sizing: border-box;
    overflow: visible;
  }

  /* Reduced motion */
  @media (prefers-reduced-motion: reduce) {
    [part='base'] {
      transition: none;
    }
  }

  /* Forced colors (high contrast) */
  @media (forced-colors: active) {
    [part='base'] {
      border-color: CanvasText;
      background: Canvas;
      color: CanvasText;
    }
  }
`
