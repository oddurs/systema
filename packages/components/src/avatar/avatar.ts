import { html, nothing, svg } from 'lit'
import { customElement, property, state } from 'lit/decorators.js'
import { SysBaseElement } from '@systema/core'
import { styles } from './avatar.styles.js'

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'
export type AvatarShape = 'circle' | 'square'
export type AvatarStatus = 'online' | 'offline' | 'busy' | 'away'

/**
 * Generates a deterministic hue from a name string.
 * Uses a simple character code sum modulo 360 for OKLCH hue.
 */
function nameToHue(name: string): number {
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = (hash + name.charCodeAt(i) * (i + 1)) % 360
  }
  return hash
}

/**
 * Extracts initials from a name string.
 * Takes the first letter of the first and last word.
 */
function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/)
  if (parts.length === 0 || parts[0] === '') return ''
  if (parts.length === 1) return parts[0][0]
  return parts[0][0] + parts[parts.length - 1][0]
}

const personIcon = svg`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>`

@customElement('sys-avatar')
export class SysAvatar extends SysBaseElement {
  static override styles = styles

  @property({ reflect: true })
  accessor size: AvatarSize = 'md'

  @property({ reflect: true })
  accessor shape: AvatarShape = 'circle'

  @property()
  accessor src: string | undefined

  @property()
  accessor name: string | undefined

  @property({ reflect: true })
  accessor status: AvatarStatus | undefined

  @property({ type: Boolean, reflect: true })
  accessor decorative: boolean = false

  @state()
  private accessor _imageError: boolean = false

  @state()
  private accessor _imageLoaded: boolean = false

  #handleImageError = () => {
    this._imageError = true
    this._imageLoaded = false
    this.emit('sys-avatar-error', { src: this.src })
  }

  #handleImageLoad = () => {
    this._imageLoaded = true
  }

  override willUpdate(changed: Map<string, unknown>): void {
    super.willUpdate(changed)
    if (changed.has('src')) {
      this._imageError = false
      this._imageLoaded = false
    }
  }

  #renderContent() {
    // Fallback chain: image -> initials -> generic icon
    if (this.src && !this._imageError) {
      return html`<img
        part="image"
        class=${this._imageLoaded ? 'loaded' : ''}
        src=${this.src}
        alt=""
        loading="lazy"
        @error=${this.#handleImageError}
        @load=${this.#handleImageLoad}
      />`
    }

    if (this.name) {
      const initials = getInitials(this.name)
      if (initials) {
        return html`<span part="initials">${initials}</span>`
      }
    }

    return html`<span part="fallback-icon">${personIcon}</span>`
  }

  override render() {
    const hue = this.name ? nameToHue(this.name) : undefined
    const bgStyle = hue !== undefined
      ? `background-color: oklch(0.65 0.15 ${hue}); color: oklch(0.98 0.01 ${hue});`
      : undefined

    return html`
      <span
        part="base"
        role=${this.decorative ? nothing : 'img'}
        aria-label=${this.decorative ? nothing : (this.name ?? 'Avatar')}
        aria-hidden=${this.decorative ? 'true' : nothing}
        style=${bgStyle ?? nothing}
      >
        ${this.#renderContent()}
        ${this.status
          ? html`<span part="status" data-status=${this.status}></span>`
          : nothing}
      </span>
    `
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sys-avatar': SysAvatar
  }
}
