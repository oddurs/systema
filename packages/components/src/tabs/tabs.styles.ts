import { css } from 'lit'

export const tabsStyles = css`
  :host {
    display: block;
  }

  [part='base'] {
    display: flex;
    align-items: center;
    position: relative;
  }

  .nav {
    position: relative;
    flex: 1;
    min-width: 0;
    overflow: hidden;
  }

  [part='tab-list'] {
    display: flex;
    position: relative;
    overflow-x: auto;
    scrollbar-width: none;
    -ms-overflow-style: none;
    scroll-behavior: smooth;
    border-block-end: var(--sys-border-width-default, 1px) solid
      var(--sys-color-border-default, var(--prim-color-gray-200));
  }

  [part='tab-list']::-webkit-scrollbar {
    display: none;
  }

  :host([orientation='vertical']) [part='base'] {
    flex-direction: row;
  }

  :host([orientation='vertical']) .nav {
    overflow: visible;
  }

  :host([orientation='vertical']) [part='tab-list'] {
    flex-direction: column;
    overflow-x: visible;
    overflow-y: auto;
    border-block-end: none;
    border-inline-end: var(--sys-border-width-default, 1px) solid
      var(--sys-color-border-default, var(--prim-color-gray-200));
  }

  /* Active indicator */
  .indicator {
    position: absolute;
    bottom: 0;
    height: var(--sys-tabs-indicator-height, 2px);
    background: var(
      --sys-tabs-indicator-color,
      var(--sys-color-primary-default, var(--prim-color-blue-600))
    );
    border-radius: var(--sys-radius-full, 9999px) var(--sys-radius-full, 9999px) 0 0;
    pointer-events: none;
    opacity: 0;
    transition: opacity 150ms ease;
  }

  .indicator.visible {
    opacity: 1;
  }

  :host([orientation='vertical']) .indicator {
    bottom: auto;
    right: 0;
    left: auto;
    width: var(--sys-tabs-indicator-height, 2px);
    height: auto;
    border-radius: 0 var(--sys-radius-full, 9999px) var(--sys-radius-full, 9999px) 0;
  }

  /* Scroll buttons */
  [part*='scroll-button'] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: var(--sys-tabs-scroll-button-size, 2rem);
    height: var(--sys-tabs-scroll-button-size, 2rem);
    padding: 0;
    border: none;
    background: var(--sys-color-surface-default, white);
    color: var(--sys-color-on-surface-muted, var(--prim-color-gray-600));
    cursor: pointer;
    border-radius: var(--sys-radius-sm, 4px);
    z-index: 1;
  }

  [part*='scroll-button']:hover {
    color: var(--sys-color-on-surface-default);
    background: var(--sys-color-surface-hover, var(--prim-color-gray-100));
  }

  [part*='scroll-button'] svg {
    width: 1rem;
    height: 1rem;
  }

  /* Scroll fade indicators */
  .scroll-fade {
    position: absolute;
    top: 0;
    bottom: 0;
    width: 2rem;
    pointer-events: none;
    z-index: 1;
  }

  .scroll-fade.start {
    left: 0;
    background: linear-gradient(
      to right,
      var(--sys-color-surface-default, white),
      transparent
    );
  }

  .scroll-fade.end {
    right: 0;
    background: linear-gradient(
      to left,
      var(--sys-color-surface-default, white),
      transparent
    );
  }

  :host([orientation='vertical']) .scroll-fade.start {
    left: auto;
    right: auto;
    top: 0;
    bottom: auto;
    width: 100%;
    height: 2rem;
    background: linear-gradient(
      to bottom,
      var(--sys-color-surface-default, white),
      transparent
    );
  }

  :host([orientation='vertical']) .scroll-fade.end {
    left: auto;
    right: auto;
    top: auto;
    bottom: 0;
    width: 100%;
    height: 2rem;
    background: linear-gradient(
      to top,
      var(--sys-color-surface-default, white),
      transparent
    );
  }

  /* Body (panel container) */
  [part='body'] {
    position: relative;
  }

  /* Reduced motion */
  @media (prefers-reduced-motion: reduce) {
    [part='tab-list'] {
      scroll-behavior: auto;
    }

    .indicator {
      transition: none;
    }
  }

  /* Forced colors (high contrast) */
  @media (forced-colors: active) {
    [part='tab-list'] {
      border-color: CanvasText;
    }

    .indicator {
      background: Highlight;
    }

    [part*='scroll-button'] {
      color: ButtonText;
      background: ButtonFace;
      border: 1px solid ButtonText;
    }
  }
`
