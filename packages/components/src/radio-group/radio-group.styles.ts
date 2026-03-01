import { css } from 'lit'

export const radioGroupStyles = css`
  :host {
    display: flex;
  }

  :host([disabled]) {
    opacity: var(--sys-opacity-disabled, 0.4);
    pointer-events: none;
  }

  [part='base'] {
    display: flex;
    flex-direction: row;
    gap: var(--sys-spacing-inline-lg, 1rem);
  }

  :host([orientation='vertical']) [part='base'] {
    flex-direction: column;
    gap: var(--sys-spacing-stack-sm, 0.5rem);
  }
`
