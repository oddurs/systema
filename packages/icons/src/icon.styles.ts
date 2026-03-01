import { css } from 'lit'

export const iconStyles = css`
  :host {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: var(--sys-icon-size, 1.25rem);
    height: var(--sys-icon-size, 1.25rem);
    color: var(--sys-icon-color, currentColor);
    vertical-align: middle;
    line-height: 0;
  }

  :host([size='xs']) {
    --sys-icon-size: 0.75rem;
  }

  :host([size='sm']) {
    --sys-icon-size: 1rem;
  }

  :host([size='md']) {
    --sys-icon-size: 1.25rem;
  }

  :host([size='lg']) {
    --sys-icon-size: 1.5rem;
  }

  :host([size='xl']) {
    --sys-icon-size: 2rem;
  }

  svg {
    width: 100%;
    height: 100%;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  :host([flip-rtl]):dir(rtl) {
    transform: scaleX(-1);
  }
`
