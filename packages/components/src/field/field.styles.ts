import { css } from 'lit'

export const styles = css`
  :host {
    display: block;
    --sys-field-label-font-size: var(--prim-font-size-md, 1rem);
    --sys-field-label-font-weight: var(--prim-font-weight-medium, 500);
    --sys-field-label-color: var(--sys-color-on-surface-default);
    --sys-field-description-font-size: var(--prim-font-size-sm, 0.8rem);
    --sys-field-description-color: var(--sys-color-on-surface-muted);
    --sys-field-error-font-size: var(--prim-font-size-sm, 0.8rem);
    --sys-field-error-color: var(--sys-color-danger-default);
    --sys-field-required-color: var(--sys-color-danger-default);
    --sys-field-label-inline-size: 8rem;
  }

  /* -- Layout: top (default) -------------------------------- */
  [part='field'] {
    display: flex;
    flex-direction: column;
    gap: var(--sys-spacing-stack-xs, 0.25rem);
  }

  /* -- Layout: start (inline) ------------------------------- */
  [part='field'].start {
    flex-direction: row;
    align-items: flex-start;
  }

  [part='field'].start [part='label'] {
    inline-size: var(--sys-field-label-inline-size);
    flex-shrink: 0;
    padding-block-start: var(--sys-spacing-inset-xs, 0.25rem);
  }

  /* -- Label ------------------------------------------------ */
  [part='label'] {
    display: flex;
    align-items: baseline;
    gap: var(--sys-spacing-inline-xs, 0.125rem);
    font-size: var(--sys-field-label-font-size);
    font-weight: var(--sys-field-label-font-weight);
    color: var(--sys-field-label-color);
    line-height: var(--prim-font-line-height-normal, 1.5);
  }

  /* -- Required indicator ----------------------------------- */
  [part='required-indicator'] {
    color: var(--sys-field-required-color);
  }

  /* -- Content ---------------------------------------------- */
  [part='content'] {
    display: flex;
    flex-direction: column;
    gap: var(--sys-spacing-stack-xs, 0.25rem);
    flex: 1;
    min-inline-size: 0;
  }

  /* -- Description ------------------------------------------ */
  [part='description'] {
    font-size: var(--sys-field-description-font-size);
    color: var(--sys-field-description-color);
    line-height: var(--prim-font-line-height-normal, 1.5);
  }

  /* -- Error ------------------------------------------------ */
  [part='error'] {
    font-size: var(--sys-field-error-font-size);
    color: var(--sys-field-error-color);
    line-height: var(--prim-font-line-height-normal, 1.5);
  }

  /* -- Forced colors (high contrast) ------------------------ */
  @media (forced-colors: active) {
    [part='required-indicator'] {
      color: Mark;
    }

    [part='error'] {
      color: Mark;
    }
  }
`
