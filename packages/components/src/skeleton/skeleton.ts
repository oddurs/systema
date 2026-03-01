import { html } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import { SysBaseElement } from '@systema/core'
import { styles } from './skeleton.styles.js'

export type SkeletonShape = 'text' | 'circle' | 'rectangle'
export type SkeletonAnimation = 'pulse' | 'sheen' | 'none'

@customElement('sys-skeleton')
export class SysSkeleton extends SysBaseElement {
  static override styles = styles

  @property({ reflect: true })
  accessor shape: SkeletonShape = 'text'

  @property({ reflect: true })
  accessor animation: SkeletonAnimation = 'pulse'

  @property()
  accessor width: string | undefined

  @property()
  accessor height: string | undefined

  @property({ type: Number })
  accessor lines: number = 1

  @property()
  accessor label: string = 'Loading'

  @property({ attribute: 'clip-path' })
  accessor clipPath: string | undefined

  override connectedCallback(): void {
    super.connectedCallback()
    this.setAttribute('aria-busy', 'true')
    this.setAttribute('role', 'status')
    if (!this.hasAttribute('aria-label')) {
      this.setAttribute('aria-label', this.label)
    }
  }

  override updated(changed: Map<string, unknown>): void {
    super.updated(changed)

    if (changed.has('label')) {
      this.setAttribute('aria-label', this.label)
    }

    if (changed.has('width')) {
      if (this.width) {
        this.style.setProperty('--sys-skeleton-width', this.width)
      } else {
        this.style.removeProperty('--sys-skeleton-width')
      }
    }

    if (changed.has('height')) {
      if (this.height) {
        this.style.setProperty('--sys-skeleton-height', this.height)
      } else {
        this.style.removeProperty('--sys-skeleton-height')
      }
    }

    if (changed.has('clipPath')) {
      if (this.clipPath) {
        this.style.setProperty('--sys-skeleton-clip-path', this.clipPath)
      } else {
        this.style.removeProperty('--sys-skeleton-clip-path')
      }
    }
  }

  override render() {
    if (this.shape === 'text' && this.lines > 1) {
      const items = []
      for (let i = 0; i < this.lines; i++) {
        items.push(html`<span class="skeleton-line"></span>`)
      }
      return html`<div part="base" class="skeleton-lines">${items}</div>`
    }

    return html`<div part="base"></div>`
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sys-skeleton': SysSkeleton
  }
}
