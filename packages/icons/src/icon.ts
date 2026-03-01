import { html, nothing, type PropertyValues, type SVGTemplateResult } from 'lit'
import { customElement, property, state } from 'lit/decorators.js'
import { SysBaseElement } from '@systema/core'
import { iconStyles } from './icon.styles.js'
import { getIcon } from './registry.js'

export type IconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'

/**
 * Displays an SVG icon from the registry, a remote URL, or slotted content.
 *
 * Resolution priority:
 * 1. Slotted SVG (highest priority — rendered via `<slot>`)
 * 2. `src` attribute (fetches SVG from URL)
 * 3. `name` attribute (looks up in the icon registry)
 *
 * @fires sys-icon-loaded - After the icon has been resolved successfully.
 * @fires sys-icon-error - When an icon fetch (via `src`) fails.
 *
 * @csspart icon - The wrapper `<span>` around the icon content.
 * @cssproperty --sys-icon-size - The width and height of the icon.
 * @cssproperty --sys-icon-color - The icon color (defaults to `currentColor`).
 *
 * @example
 * ```html
 * <sys-icon name="check" size="md" label="Confirmed"></sys-icon>
 * ```
 */
@customElement('sys-icon')
export class SysIcon extends SysBaseElement {
  static override styles = iconStyles

  /** Icon name to look up in the registry. */
  @property({ type: String, reflect: true }) name = ''

  /** URL to fetch an SVG icon from. */
  @property({ type: String }) src = ''

  /** Size preset. */
  @property({ type: String, reflect: true }) size: IconSize = 'md'

  /** Accessible label. When set, the host gets `role="img"` and `aria-label`. */
  @property({ type: String }) label = ''

  /** Mirror the icon horizontally in RTL layouts. */
  @property({ type: Boolean, attribute: 'flip-rtl', reflect: true })
  flipRtl = false

  @state() private _resolvedSvg: SVGTemplateResult | undefined

  override connectedCallback(): void {
    super.connectedCallback()
    this._updateAccessibility()
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has('label')) {
      this._updateAccessibility()
    }

    if (changed.has('name') || changed.has('src')) {
      this._resolveIcon()
    }
  }

  private _updateAccessibility(): void {
    if (this.label) {
      this.setAttribute('role', 'img')
      this.setAttribute('aria-label', this.label)
      this.removeAttribute('aria-hidden')
    } else {
      this.removeAttribute('role')
      this.removeAttribute('aria-label')
      this.setAttribute('aria-hidden', 'true')
    }
  }

  private async _resolveIcon(): Promise<void> {
    // src takes precedence over name for programmatic resolution
    if (this.src) {
      try {
        const response = await fetch(this.src)
        if (!response.ok) {
          throw new Error(`Failed to fetch icon: ${response.statusText}`)
        }
        const text = await response.text()
        const parser = new DOMParser()
        const doc = parser.parseFromString(text, 'image/svg+xml')
        const svgEl = doc.querySelector('svg')
        if (!svgEl) {
          throw new Error('No SVG element found in response')
        }
        // Create a template result from the fetched SVG string
        const wrapper = document.createElement('div')
        wrapper.innerHTML = text
        this._resolvedSvg = undefined
        // Set innerHTML directly on the shadow DOM span
        this.requestUpdate()
        await this.updateComplete
        const iconPart = this.shadowRoot?.querySelector('[part="icon"]')
        if (iconPart) {
          // Insert the raw SVG before the slot
          const existingFetchedSvg = iconPart.querySelector('svg.fetched')
          if (existingFetchedSvg) existingFetchedSvg.remove()
          const fetchedSvg = svgEl.cloneNode(true) as SVGElement
          fetchedSvg.classList.add('fetched')
          iconPart.insertBefore(fetchedSvg, iconPart.firstChild)
        }
        this.emit('sys-icon-loaded', { name: this.name, src: this.src })
      } catch (err) {
        this.emit('sys-icon-error', {
          src: this.src,
          message: (err as Error).message,
        })
      }
      return
    }

    if (this.name) {
      const factory = getIcon(this.name)
      if (factory) {
        this._resolvedSvg = factory()
        this.emit('sys-icon-loaded', { name: this.name })
      } else {
        this._resolvedSvg = undefined
      }
      return
    }

    this._resolvedSvg = undefined
  }

  protected override render() {
    return html`
      <span part="icon">
        <slot>${this._resolvedSvg ?? nothing}</slot>
      </span>
    `
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sys-icon': SysIcon
  }
}
