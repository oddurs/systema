import { css } from 'lit'

export const accordionStyles = css`
  :host {
    display: block;
    interpolate-size: allow-keywords;
  }

  /* ── Variant: default — bottom border dividers ──── */
  :host([variant='default']) ::slotted(sys-accordion-item) {
    border-block-end: 1px solid var(--sys-color-border-default, oklch(0.8 0 0));
  }

  /* ── Variant: bordered — outer border, rounded ──── */
  :host([variant='bordered']) {
    border: 1px solid var(--sys-color-border-default, oklch(0.8 0 0));
    border-radius: var(--sys-radius-md, 0.5rem);
    overflow: hidden;
  }

  :host([variant='bordered']) ::slotted(sys-accordion-item:not(:last-of-type)) {
    border-block-end: 1px solid var(--sys-color-border-default, oklch(0.8 0 0));
  }

  /* ── Variant: separated — standalone cards with gap ── */
  :host([variant='separated']) {
    display: flex;
    flex-direction: column;
    gap: var(--sys-spacing-stack-sm, 0.5rem);
  }

  :host([variant='separated']) ::slotted(sys-accordion-item) {
    border: 1px solid var(--sys-color-border-default, oklch(0.8 0 0));
    border-radius: var(--sys-radius-md, 0.5rem);
    overflow: hidden;
  }

  /* ── Variant: flush — no padding, flush alignment ── */
  :host([variant='flush']) ::slotted(sys-accordion-item) {
    --sys-accordion-header-padding-x: 0;
    --sys-accordion-content-padding-x: 0;
    border-block-end: 1px solid var(--sys-color-border-default, oklch(0.8 0 0));
  }

  /* ── Density: compact ─────────────────────────────── */
  :host([density='compact']) ::slotted(sys-accordion-item) {
    --sys-accordion-header-padding-y: 0.25rem;
    --sys-accordion-header-padding-x: 0.25rem;
    --sys-accordion-content-padding-y: 0.25rem;
    --sys-accordion-content-padding-x: 0.25rem;
    --sys-accordion-header-font-size: var(--prim-font-size-sm, 0.875rem);
  }

  /* ── Density: spacious ────────────────────────────── */
  :host([density='spacious']) ::slotted(sys-accordion-item) {
    --sys-accordion-header-padding-y: 0.75rem;
    --sys-accordion-header-padding-x: 0.75rem;
    --sys-accordion-content-padding-y: 0.75rem;
    --sys-accordion-content-padding-x: 0.75rem;
    --sys-accordion-header-font-size: var(--prim-font-size-lg, 1.125rem);
  }
`
