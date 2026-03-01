import { html, nothing } from 'lit'
import { customElement, property, state } from 'lit/decorators.js'
import { classMap } from 'lit/directives/class-map.js'
import { ifDefined } from 'lit/directives/if-defined.js'
import {
  SysBaseElement,
  FormMixin,
  SizeMixin,
  DisabledMixin,
  PendingMixin,
  AnimatableMixin,
} from '@systema/core'
import type { Variant } from '@systema/core'
import { styles } from './button.styles.js'

export type SysButtonType = 'button' | 'submit' | 'reset'

@customElement('sys-button')
export class SysButton extends AnimatableMixin(
  PendingMixin(DisabledMixin(SizeMixin(FormMixin(SysBaseElement)))),
) {
  static override styles = styles

  static override shadowRootOptions = {
    ...SysBaseElement.shadowRootOptions,
    delegatesFocus: true,
  }

  @property({ reflect: true })
  accessor variant: Variant = 'primary'

  @property({ reflect: true })
  accessor type: SysButtonType = 'submit'

  @property()
  accessor href: string | undefined

  @property()
  accessor target: string | undefined

  @property()
  accessor rel: string | undefined

  @property({ type: Boolean, reflect: true })
  accessor pressed: boolean | undefined

  @property({ type: Boolean, reflect: true })
  accessor expanded: boolean | undefined

  @property()
  accessor controls: string | undefined

  @property()
  accessor name: string | undefined

  @property()
  accessor value: string = ''

  @state()
  private accessor _iconOnly = false

  #defaultSlotElements: Node[] = []

  override connectedCallback(): void {
    super.connectedCallback()
    this.addEventListener('click', this.#handleClick)
    this.addEventListener('keydown', this.#handleKeydown)
  }

  override disconnectedCallback(): void {
    this.removeEventListener('click', this.#handleClick)
    this.removeEventListener('keydown', this.#handleKeydown)
    super.disconnectedCallback()
  }

  override updated(changed: Map<string, unknown>): void {
    super.updated(changed)

    if (changed.has('name') || changed.has('value')) {
      if (this.name) {
        this.setFormValue(this.value)
      } else {
        this.setFormValue(null)
      }
    }

    // Animate spinner entrance when it becomes visible
    if (this.showSpinner) {
      const spinner = this.shadowRoot?.querySelector('[part="spinner"]') as HTMLElement | null
      if (spinner && typeof spinner.animate === 'function') {
        spinner.animate(
          [
            { opacity: 0, transform: 'scale(0.8)' },
            { opacity: 1, transform: 'scale(1)' },
          ],
          { duration: 150, easing: 'ease-out', fill: 'both' as FillMode },
        )
      }
    }
  }

  override formResetCallback(): void {
    this.value = ''
  }

  focus(options?: FocusOptions): void {
    const inner = this.shadowRoot?.querySelector('[part="base"]') as
      | HTMLElement
      | undefined
    inner?.focus(options)
  }

  #handleClick = (e: Event): void => {
    if (this.disabled) {
      e.preventDefault()
      e.stopImmediatePropagation()
      return
    }

    // pending suppression
    if (this.pending) {
      return
    }

    // Toggle button logic
    if (this.pressed !== undefined) {
      this.pressed = !this.pressed
      this.emit('sys-toggle', { pressed: this.pressed })
    }

    this.emit('sys-press', { value: this.value })

    // Form participation
    const form = this.form ?? this.closest('form')
    if (this.type === 'submit' && form) {
      form.requestSubmit()
    } else if (this.type === 'reset' && form) {
      form.reset()
    }
  }

  #handleKeydown = (e: KeyboardEvent): void => {
    if (this.disabled || this.pending) return
    if (this.href && (e.key === 'Enter' || e.key === ' ')) {
      // For link mode, Enter is handled natively by <a>.
      // Space needs manual activation for links.
      if (e.key === ' ') {
        e.preventDefault()
        const inner = this.shadowRoot?.querySelector(
          '[part="base"]',
        ) as HTMLAnchorElement | undefined
        inner?.click()
      }
    }
  }

  #handleDefaultSlotChange = (e: Event): void => {
    const slot = e.target as HTMLSlotElement
    this.#defaultSlotElements = slot.assignedNodes({ flatten: true })
    this.#updateIconOnly()
  }

  #handleIconSlotChange = (): void => {
    this.#updateIconOnly()
  }

  #updateIconOnly(): void {
    const hasLabel = this.#defaultSlotElements.some(
      (node) =>
        node.nodeType === Node.ELEMENT_NODE ||
        (node.nodeType === Node.TEXT_NODE && node.textContent?.trim() !== ''),
    )
    const hasIcons =
      this.shadowRoot
        ?.querySelector<HTMLSlotElement>('slot[name="icon-start"]')
        ?.assignedNodes({ flatten: true }).length! > 0 ||
      this.shadowRoot
        ?.querySelector<HTMLSlotElement>('slot[name="icon-end"]')
        ?.assignedNodes({ flatten: true }).length! > 0

    this._iconOnly = !hasLabel && hasIcons
  }

  override render() {
    const isLink = !!this.href
    const spinnerVisible = this.showSpinner

    const innerContent = html`
      <span class=${classMap({ 'button-inner': true, 'is-icon-only': this._iconOnly })}>
        ${spinnerVisible
          ? html`<span part="spinner" aria-hidden="true"></span>`
          : nothing}
        <span part="prefix">
          <slot name="icon-start" @slotchange=${this.#handleIconSlotChange}></slot>
        </span>
        <span part="label" aria-hidden=${spinnerVisible || nothing}>
          <slot @slotchange=${this.#handleDefaultSlotChange}></slot>
        </span>
        <span part="suffix">
          <slot name="icon-end" @slotchange=${this.#handleIconSlotChange}></slot>
        </span>
      </span>
    `

    if (isLink) {
      return html`
        <a
          part="base"
          href=${ifDefined(this.href)}
          target=${ifDefined(this.target)}
          rel=${ifDefined(this.rel)}
          role="button"
          aria-disabled=${this.disabled || nothing}
          aria-busy=${this.pending || nothing}
          aria-pressed=${this.pressed !== undefined
            ? String(this.pressed)
            : nothing}
          aria-expanded=${this.expanded !== undefined
            ? String(this.expanded)
            : nothing}
          aria-controls=${ifDefined(this.controls)}
          tabindex=${this.disabled ? -1 : 0}
        >
          ${innerContent}
        </a>
      `
    }

    return html`
      <button
        part="base"
        type=${this.type}
        ?disabled=${this.disabled}
        aria-disabled=${this.disabled || nothing}
        aria-busy=${this.pending || nothing}
        aria-pressed=${this.pressed !== undefined
          ? String(this.pressed)
          : nothing}
        aria-expanded=${this.expanded !== undefined
          ? String(this.expanded)
          : nothing}
        aria-controls=${ifDefined(this.controls)}
      >
        ${innerContent}
      </button>
    `
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sys-button': SysButton
  }
}
