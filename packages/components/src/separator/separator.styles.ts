import { css } from 'lit'

export const styles = css`
  :host {
    display: block;
    --sys-separator-color: var(--sys-color-border-default, oklch(0.8 0 0));
    --sys-separator-width: var(--sys-border-width-default, 1px);
    --sys-separator-spacing: var(--sys-spacing-block-md, 0.5rem);
    --sys-separator-label-gap: var(--sys-spacing-inline-md, 0.5rem);
    --sys-separator-label-color: var(--sys-color-on-surface-muted, oklch(0.55 0 0));
    --sys-separator-label-font-size: var(--prim-font-size-sm, 0.8rem);
  }

  /* -- Horizontal -- */
  :host([orientation='horizontal']) {
    padding-block: var(--sys-separator-spacing);
  }

  :host([orientation='horizontal']) [part='separator'] {
    display: flex;
    align-items: center;
    border-block-start: var(--sys-separator-width) solid var(--sys-separator-color);
  }

  :host([orientation='horizontal']) [part='separator']:has([part='label']) {
    border-block-start: none;
    gap: var(--sys-separator-label-gap);
  }

  :host([orientation='horizontal']) [part='separator']:has([part='label'])::before,
  :host([orientation='horizontal']) [part='separator']:has([part='label'])::after {
    content: '';
    flex: 1;
    border-block-start: var(--sys-separator-width) solid var(--sys-separator-color);
  }

  /* -- Vertical -- */
  :host([orientation='vertical']) {
    display: inline-block;
    padding-inline: var(--sys-separator-spacing);
    align-self: stretch;
  }

  :host([orientation='vertical']) [part='separator'] {
    border-inline-start: var(--sys-separator-width) solid var(--sys-separator-color);
    block-size: 100%;
  }

  /* -- Label -- */
  [part='label'] {
    color: var(--sys-separator-label-color);
    font-size: var(--sys-separator-label-font-size);
    white-space: nowrap;
    line-height: 1;
  }

  /* -- Forced colors (high contrast) -- */
  @media (forced-colors: active) {
    :host([orientation='horizontal']) [part='separator'] {
      border-color: CanvasText;
    }

    :host([orientation='horizontal']) [part='separator']:has([part='label'])::before,
    :host([orientation='horizontal']) [part='separator']:has([part='label'])::after {
      border-color: CanvasText;
    }

    :host([orientation='vertical']) [part='separator'] {
      border-color: CanvasText;
    }

    [part='label'] {
      color: CanvasText;
    }
  }
`
