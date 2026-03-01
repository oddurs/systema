import { css } from 'lit'

export const optionGroupStyles = css`
  :host {
    display: block;
    box-sizing: border-box;
  }

  .option-group__label {
    padding-inline: var(--sys-spacing-inline-md, 0.5rem);
    padding-block: var(--sys-spacing-inset-xs, 0.25rem);
    font-size: 0.75em;
    font-weight: var(--prim-font-weight-semibold, 600);
    color: var(--sys-color-on-surface-muted);
    text-transform: uppercase;
    letter-spacing: 0.05em;
    user-select: none;
  }

  :host(:not(:first-child)) {
    margin-block-start: var(--sys-spacing-inset-xs, 0.25rem);
    border-block-start: var(--sys-border-width-default, 1px) solid var(--sys-color-border-default);
    padding-block-start: var(--sys-spacing-inset-xs, 0.25rem);
  }

  /* -- Forced colors (high contrast) ----------------------- */
  @media (forced-colors: active) {
    .option-group__label {
      color: GrayText;
    }

    :host(:not(:first-child)) {
      border-block-start-color: ButtonBorder;
    }
  }
`
