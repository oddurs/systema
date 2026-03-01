import { html } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import { SysBaseElement } from '@systema/core'
import { visuallyHiddenStyles } from './visually-hidden.styles.js'

/**
 * Visually hides content while keeping it accessible to screen readers.
 *
 * When the `focusable` attribute is set, the content becomes visible
 * when any element inside receives focus (useful for skip links).
 *
 * @slot - Content to visually hide
 * @csspart container - The span wrapping the slotted content
 *
 * @cssprop [--sys-visually-hidden-focus-padding] - Padding when focused
 * @cssprop [--sys-visually-hidden-focus-bg] - Background color when focused
 * @cssprop [--sys-visually-hidden-focus-text] - Text color when focused
 * @cssprop [--sys-visually-hidden-focus-radius] - Border radius when focused
 * @cssprop [--sys-visually-hidden-focus-z-index] - Z-index when focused
 */
@customElement('sys-visually-hidden')
export class SysVisuallyHidden extends SysBaseElement {
  static override styles = visuallyHiddenStyles

  /** When true, content becomes visible on :focus-within. */
  @property({ type: Boolean, reflect: true })
  accessor focusable = false

  override render() {
    return html`<span part="container"><slot></slot></span>`
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sys-visually-hidden': SysVisuallyHidden
  }
}
