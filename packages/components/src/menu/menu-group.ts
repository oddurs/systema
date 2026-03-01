import { html, css } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import { SysBaseElement } from '@systema/core'

// ── Component ─────────────────────────────────────
@customElement('sys-menu-group')
export class SysMenuGroup extends SysBaseElement {
  // ── Static ──────────────────────────────────────
  static override styles = css`
    :host {
      display: block;
    }

    [part='group'] {
      display: flex;
      flex-direction: column;
    }

    [part='group-label'] {
      display: block;
      padding: var(--sys-spacing-xs, 0.375rem) var(--sys-spacing-md, 0.75rem);
      font-size: var(--sys-font-size-sm, 0.75rem);
      font-weight: var(--sys-font-weight-semibold, 600);
      color: var(--sys-color-on-surface-subtle, oklch(0.5 0 0));
      user-select: none;
    }

    /* Forced colors (high contrast) */
    @media (forced-colors: active) {
      [part='group-label'] {
        color: CanvasText;
      }
    }
  `

  // ── Reactive Properties (@property) ─────────────
  @property()
  accessor label: string = ''

  // ── Render ──────────────────────────────────────
  override render() {
    const labelId = `group-label-${Math.random().toString(36).slice(2, 9)}`

    return html`
      <div part="group" role="group" aria-labelledby=${this.label ? labelId : ''}>
        ${this.label
          ? html`<span part="group-label" id=${labelId}>${this.label}</span>`
          : ''}
        <slot></slot>
      </div>
    `
  }
}

// ── Declaration ──────────────────────────────────
declare global {
  interface HTMLElementTagNameMap {
    'sys-menu-group': SysMenuGroup
  }
}
