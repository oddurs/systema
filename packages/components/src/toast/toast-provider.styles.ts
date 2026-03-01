import { css } from 'lit'

export const styles = css`
  :host {
    display: block;
    position: fixed;
    z-index: var(--sys-toast-provider-z-index, 9999);
    pointer-events: none;
    inset: 0;
    padding: var(--sys-toast-provider-padding, 1rem);
    box-sizing: border-box;
  }

  [part='container'] {
    display: flex;
    flex-direction: column;
    gap: var(--sys-toast-provider-gap, 0.5rem);
    position: absolute;
    max-block-size: 100%;
    overflow: hidden;
  }

  /* -- Position: top-right (default) -- */
  :host([position='top-right']) [part='container'],
  :host(:not([position])) [part='container'] {
    inset-block-start: var(--sys-toast-provider-padding, 1rem);
    inset-inline-end: var(--sys-toast-provider-padding, 1rem);
    align-items: flex-end;
  }

  /* -- Position: top-left -- */
  :host([position='top-left']) [part='container'] {
    inset-block-start: var(--sys-toast-provider-padding, 1rem);
    inset-inline-start: var(--sys-toast-provider-padding, 1rem);
    align-items: flex-start;
  }

  /* -- Position: top-center -- */
  :host([position='top-center']) [part='container'] {
    inset-block-start: var(--sys-toast-provider-padding, 1rem);
    inset-inline-start: 50%;
    transform: translateX(-50%);
    align-items: center;
  }

  /* -- Position: bottom-right -- */
  :host([position='bottom-right']) [part='container'] {
    inset-block-end: var(--sys-toast-provider-padding, 1rem);
    inset-inline-end: var(--sys-toast-provider-padding, 1rem);
    align-items: flex-end;
    flex-direction: column-reverse;
  }

  /* -- Position: bottom-left -- */
  :host([position='bottom-left']) [part='container'] {
    inset-block-end: var(--sys-toast-provider-padding, 1rem);
    inset-inline-start: var(--sys-toast-provider-padding, 1rem);
    align-items: flex-start;
    flex-direction: column-reverse;
  }

  /* -- Position: bottom-center -- */
  :host([position='bottom-center']) [part='container'] {
    inset-block-end: var(--sys-toast-provider-padding, 1rem);
    inset-inline-start: 50%;
    transform: translateX(-50%);
    align-items: center;
    flex-direction: column-reverse;
  }
`
