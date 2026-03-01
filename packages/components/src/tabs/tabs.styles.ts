import { css } from 'lit'

export const tabsStyles = css`
  :host {
    display: block;
  }

  [part='tablist'] {
    display: flex;
    position: relative;
    overflow-x: auto;
    scrollbar-width: thin;
    border-block-end: var(--sys-border-width-default, 1px) solid
      var(--sys-color-border-default, var(--prim-color-gray-200));
  }

  :host([orientation='vertical']) [part='tablist'] {
    flex-direction: column;
    overflow-x: visible;
    overflow-y: auto;
    border-block-end: none;
    border-inline-end: var(--sys-border-width-default, 1px) solid
      var(--sys-color-border-default, var(--prim-color-gray-200));
  }

  /* Hide scrollbar but keep scroll functionality */
  [part='tablist']::-webkit-scrollbar {
    block-size: 4px;
  }

  [part='tablist']::-webkit-scrollbar-thumb {
    background: var(--sys-color-border-default, var(--prim-color-gray-300));
    border-radius: var(--sys-radius-full, 9999px);
  }

  /* Reduced motion */
  @media (prefers-reduced-motion: reduce) {
    [part='tablist'] {
      scroll-behavior: auto;
    }
  }

  /* Forced colors (high contrast) */
  @media (forced-colors: active) {
    [part='tablist'] {
      border-color: CanvasText;
    }
  }
`
