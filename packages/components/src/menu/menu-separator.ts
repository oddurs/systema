import { html, css } from 'lit'
import { customElement } from 'lit/decorators.js'
import { SysBaseElement } from '@systema/core'

// ── Component ─────────────────────────────────────
@customElement('sys-menu-separator')
export class SysMenuSeparator extends SysBaseElement {
  // ── Static ──────────────────────────────────────
  static override styles = css`
    :host {
      display: block;
    }

    [part='separator'] {
      block-size: 0;
      margin-block: var(--sys-spacing-xs, 0.25rem);
      margin-inline: 0;
      border: none;
      border-block-start: var(--sys-border-width-default, 1px) solid
        var(--sys-menu-separator-color, var(--sys-color-border-default, oklch(0.8 0 0)));
    }

    /* Forced colors (high contrast) */
    @media (forced-colors: active) {
      [part='separator'] {
        border-color: CanvasText;
      }
    }
  `

  // ── Render ──────────────────────────────────────
  override render() {
    return html`<hr part="separator" role="separator" />`
  }
}

// ── Declaration ──────────────────────────────────
declare global {
  interface HTMLElementTagNameMap {
    'sys-menu-separator': SysMenuSeparator
  }
}
