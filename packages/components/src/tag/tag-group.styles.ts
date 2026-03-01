import { css } from 'lit'

export const tagGroupStyles = css`
  :host {
    display: flex;
  }

  [part='tag-group'] {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sys-tag-group-gap, var(--sys-spacing-inline-sm, 0.5rem));
    align-items: center;
  }
`
