import { css } from 'lit'

export const toggleGroupStyles = css`
  :host {
    display: inline-flex;
  }

  :host([disabled]) {
    opacity: var(--sys-opacity-disabled, 0.4);
    pointer-events: none;
  }

  [part='group'] {
    display: inline-flex;
    flex-direction: row;
  }

  :host([orientation='vertical']) [part='group'] {
    flex-direction: column;
  }
`
