import { css } from 'lit'

export const accordionStyles = css`
  :host {
    display: block;
    interpolate-size: allow-keywords;
  }

  /* Density: compact */
  :host([density='compact']) ::slotted(sys-accordion-item) {
    --sys-accordion-header-padding-y: 0.25rem;
    --sys-accordion-header-padding-x: 0.25rem;
    --sys-accordion-content-padding-y: 0.25rem;
    --sys-accordion-content-padding-x: 0.25rem;
    --sys-accordion-header-font-size: var(--prim-font-size-sm, 0.875rem);
  }

  /* Density: spacious */
  :host([density='spacious']) ::slotted(sys-accordion-item) {
    --sys-accordion-header-padding-y: 0.75rem;
    --sys-accordion-header-padding-x: 0.75rem;
    --sys-accordion-content-padding-y: 0.75rem;
    --sys-accordion-content-padding-x: 0.75rem;
    --sys-accordion-header-font-size: var(--prim-font-size-lg, 1.125rem);
  }
`
