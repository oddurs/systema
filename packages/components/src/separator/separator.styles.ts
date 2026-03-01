import { css } from 'lit'

export const styles = css`
  :host {
    display: block;
    --sys-separator-color: var(--sys-color-border-default, oklch(0.8 0 0));
    --sys-separator-spacing: var(--sys-spacing-block-md, 0.5rem);
    --sys-separator-label-gap: var(--sys-spacing-inline-md, 0.5rem);
    --sys-separator-label-color: var(--sys-color-on-surface-muted, oklch(0.55 0 0));
    --sys-separator-label-font-size: var(--prim-font-size-sm, 0.8rem);
  }

  /* ── Size variants ─────────────────────────────── */
  :host([size='sm']) {
    --sys-separator-width: 1px;
  }

  :host([size='md']) {
    --sys-separator-width: 2px;
  }

  :host([size='lg']) {
    --sys-separator-width: 4px;
  }

  /* -- Horizontal -- */
  :host([orientation='horizontal']) {
    padding-block: var(--sys-separator-spacing);
  }

  :host([orientation='horizontal']) [part='base'] {
    display: flex;
    align-items: center;
    border-block-start: var(--sys-separator-width, 1px) solid var(--sys-separator-color);
  }

  :host([orientation='horizontal']) [part='base']:has([part='label']),
  :host([orientation='horizontal']) [part='base']:has([part='content']:not(:empty)) {
    border-block-start: none;
    gap: var(--sys-separator-label-gap);
  }

  :host([orientation='horizontal']) [part='base']:has([part='label'])::before,
  :host([orientation='horizontal']) [part='base']:has([part='label'])::after,
  :host([orientation='horizontal']) [part='base']:has([part='content']:not(:empty))::before,
  :host([orientation='horizontal']) [part='base']:has([part='content']:not(:empty))::after {
    content: '';
    flex: 1;
    border-block-start: var(--sys-separator-width, 1px) solid var(--sys-separator-color);
  }

  /* -- Vertical -- */
  :host([orientation='vertical']) {
    display: inline-block;
    padding-inline: var(--sys-separator-spacing);
    align-self: stretch;
  }

  :host([orientation='vertical']) [part='base'] {
    border-inline-start: var(--sys-separator-width, 1px) solid var(--sys-separator-color);
    block-size: 100%;
  }

  /* -- Label -- */
  [part='label'] {
    color: var(--sys-separator-label-color);
    font-size: var(--sys-separator-label-font-size);
    white-space: nowrap;
    line-height: 1;
  }

  /* -- Content slot -- */
  [part='content'] {
    color: var(--sys-separator-label-color);
    font-size: var(--sys-separator-label-font-size);
    white-space: nowrap;
    line-height: 1;
  }

  /* Hide empty content slot container to prevent layout shift */
  [part='content']:empty {
    display: none;
  }

  /* -- Forced colors (high contrast) -- */
  @media (forced-colors: active) {
    :host([orientation='horizontal']) [part='base'] {
      border-color: CanvasText;
    }

    :host([orientation='horizontal']) [part='base']:has([part='label'])::before,
    :host([orientation='horizontal']) [part='base']:has([part='label'])::after,
    :host([orientation='horizontal']) [part='base']:has([part='content']:not(:empty))::before,
    :host([orientation='horizontal']) [part='base']:has([part='content']:not(:empty))::after {
      border-color: CanvasText;
    }

    :host([orientation='vertical']) [part='base'] {
      border-color: CanvasText;
    }

    [part='label'],
    [part='content'] {
      color: CanvasText;
    }
  }
`
