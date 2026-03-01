import { css } from 'lit'

export const tabPanelStyles = css`
  :host {
    display: block;
  }

  :host([hidden]) {
    display: none;
  }

  [part='panel'] {
    padding-block: var(--sys-tabs-panel-padding-y, 0.75rem);
    padding-inline: var(--sys-tabs-panel-padding-x, 0);
  }
`
