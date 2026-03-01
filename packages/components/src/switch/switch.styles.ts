import { css } from 'lit'

export const styles = css`
  :host {
    display: inline-flex;
    --sys-switch-track-width: 40px;
    --sys-switch-track-height: 22px;
    --sys-switch-thumb-size: 18px;
    --sys-switch-thumb-offset: 2px;
    --sys-switch-label-gap: var(--sys-spacing-inline-sm, 0.25rem);
  }

  /* ── Size presets ─────────────────────────────────── */
  :host([size='sm']) {
    --sys-switch-track-width: 32px;
    --sys-switch-track-height: 18px;
    --sys-switch-thumb-size: 14px;
  }

  :host([size='md']) {
    --sys-switch-track-width: 40px;
    --sys-switch-track-height: 22px;
    --sys-switch-thumb-size: 18px;
  }

  :host([size='lg']) {
    --sys-switch-track-width: 48px;
    --sys-switch-track-height: 26px;
    --sys-switch-thumb-size: 22px;
  }

  /* ── Disabled state ───────────────────────────────── */
  :host([disabled]) {
    opacity: var(--sys-opacity-disabled, 0.4);
    pointer-events: none;
  }

  /* ── Label wrapper ────────────────────────────────── */
  [part='base'] {
    display: inline-flex;
    align-items: center;
    gap: var(--sys-switch-label-gap);
    cursor: pointer;
    user-select: none;
  }

  :host([disabled]) [part='base'] {
    cursor: default;
  }

  /* ── Switch (role=switch container) ───────────────── */
  [part='control'] {
    position: relative;
    display: inline-flex;
    align-items: center;
    flex-shrink: 0;
    inline-size: var(--sys-switch-track-width);
    block-size: var(--sys-switch-track-height);
    border-radius: var(--sys-radius-full, 9999px);
    outline: none;
    cursor: pointer;
  }

  [part='control']:focus-visible {
    outline: var(--sys-focus-ring-width, 2px) solid var(--sys-focus-ring-color, var(--sys-color-outline-default));
    outline-offset: var(--sys-focus-ring-offset, 2px);
    transition: outline-offset 150ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  /* ── Track ────────────────────────────────────────── */
  [part='track'] {
    position: absolute;
    inset: 0;
    border-radius: var(--sys-radius-full, 9999px);
    background-color: var(--sys-switch-track-bg, var(--sys-color-border-strong, oklch(0.78 0.016 260)));
    transition: background-color 200ms var(--sys-ease-default, ease);
  }

  :host([checked]) [part='track'] {
    background-color: var(--sys-switch-track-bg-checked, var(--sys-color-primary-default));
  }

  /* ── Thumb ────────────────────────────────────────── */
  [part='thumb'] {
    position: absolute;
    inline-size: var(--sys-switch-thumb-size);
    block-size: var(--sys-switch-thumb-size);
    border-radius: var(--sys-radius-full, 9999px);
    background-color: var(--sys-switch-thumb-bg, var(--sys-color-surface-raised, white));
    inset-inline-start: var(--sys-switch-thumb-offset);
    transition: var(--sys-switch-thumb-transition, transform 200ms cubic-bezier(0.34, 1.56, 0.64, 1));
    box-shadow: var(--sys-shadow-sm, 0px 1px 3px 0px oklch(0 0 0 / 0.05));
  }

  /* ── Pressed squish ────────────────────────────────── */
  [part='control']:active [part='thumb'] {
    transform: scaleX(1.1);
  }

  :host([checked]) [part='control']:active [part='thumb'] {
    transform: translateX(
      calc(
        var(--sys-switch-track-width) - var(--sys-switch-thumb-size) -
          var(--sys-switch-thumb-offset) * 2
      )
    ) scaleX(1.1);
  }

  :host([checked]) [part='thumb'] {
    transform: translateX(
      calc(
        var(--sys-switch-track-width) - var(--sys-switch-thumb-size) -
          var(--sys-switch-thumb-offset) * 2
      )
    );
  }

  /* ── RTL support ─────────────────────────────────── */
  :host(:dir(rtl)[checked]) [part='thumb'] {
    transform: translateX(
      calc(
        -1 * (var(--sys-switch-track-width) - var(--sys-switch-thumb-size) -
          var(--sys-switch-thumb-offset) * 2)
      )
    );
  }

  :host(:dir(rtl)[checked]) [part='control']:active [part='thumb'] {
    transform: translateX(
      calc(
        -1 * (var(--sys-switch-track-width) - var(--sys-switch-thumb-size) -
          var(--sys-switch-thumb-offset) * 2)
      )
    ) scaleX(1.1);
  }

  /* ── Reduced motion ───────────────────────────────── */
  @media (prefers-reduced-motion: reduce) {
    [part='track'],
    [part='thumb'] {
      transition-duration: 0s;
    }
  }

  /* ── Forced colors (high contrast) ────────────────── */
  @media (forced-colors: active) {
    [part='track'] {
      background-color: ButtonBorder;
    }

    :host([checked]) [part='track'] {
      background-color: Highlight;
    }

    [part='thumb'] {
      background-color: ButtonText;
    }

    :host([checked]) [part='thumb'] {
      background-color: HighlightText;
    }

    :host([disabled]) [part='track'] {
      background-color: GrayText;
    }

    [part='control']:focus-visible {
      outline-color: Highlight;
    }
  }
`
