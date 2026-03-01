import { css } from 'lit'

export const styles = css`
  :host {
    display: block;
    position: fixed;
    z-index: var(--sys-toast-provider-z-index, 9999);
    pointer-events: none;
    inset: 0;
    padding: var(--sys-toast-offset, var(--sys-toast-provider-padding, 1rem));
    box-sizing: border-box;
  }

  [part='base'] {
    display: flex;
    flex-direction: column;
    gap: var(--sys-toast-gap, var(--sys-toast-provider-gap, 0.5rem));
    position: absolute;
    max-block-size: 100%;
    overflow: hidden;
  }

  /* Smooth repositioning when toasts are added/removed */
  [part='base'] > * {
    transition: transform 200ms ease;
  }

  /* -- Position: top-right (default) -- */
  :host([position='top-right']) [part='base'],
  :host(:not([position])) [part='base'] {
    inset-block-start: var(--sys-toast-offset, var(--sys-toast-provider-padding, 1rem));
    inset-inline-end: var(--sys-toast-offset, var(--sys-toast-provider-padding, 1rem));
    align-items: flex-end;
  }

  /* -- Position: top-left -- */
  :host([position='top-left']) [part='base'] {
    inset-block-start: var(--sys-toast-offset, var(--sys-toast-provider-padding, 1rem));
    inset-inline-start: var(--sys-toast-offset, var(--sys-toast-provider-padding, 1rem));
    align-items: flex-start;
  }

  /* -- Position: top-center -- */
  :host([position='top-center']) [part='base'] {
    inset-block-start: var(--sys-toast-offset, var(--sys-toast-provider-padding, 1rem));
    inset-inline-start: 50%;
    transform: translateX(-50%);
    align-items: center;
  }

  /* -- Position: bottom-right -- */
  :host([position='bottom-right']) [part='base'] {
    inset-block-end: var(--sys-toast-offset, var(--sys-toast-provider-padding, 1rem));
    inset-inline-end: var(--sys-toast-offset, var(--sys-toast-provider-padding, 1rem));
    align-items: flex-end;
    flex-direction: column-reverse;
  }

  /* -- Position: bottom-left -- */
  :host([position='bottom-left']) [part='base'] {
    inset-block-end: var(--sys-toast-offset, var(--sys-toast-provider-padding, 1rem));
    inset-inline-start: var(--sys-toast-offset, var(--sys-toast-provider-padding, 1rem));
    align-items: flex-start;
    flex-direction: column-reverse;
  }

  /* -- Position: bottom-center -- */
  :host([position='bottom-center']) [part='base'] {
    inset-block-end: var(--sys-toast-offset, var(--sys-toast-provider-padding, 1rem));
    inset-inline-start: 50%;
    transform: translateX(-50%);
    align-items: center;
    flex-direction: column-reverse;
  }
`
