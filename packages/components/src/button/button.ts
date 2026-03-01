import { html, nothing } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import { ifDefined } from 'lit/directives/if-defined.js'
import {
  SysBaseElement,
  FormMixin,
  SizeMixin,
  DisabledMixin,
  LoadingMixin,
} from '@systema/core'
import type { Variant } from '@systema/core'
import { styles } from './button.styles.js'

export type SysButtonType = 'button' | 'submit' | 'reset'

@customElement('sys-button')
export class SysButton extends LoadingMixin(
  DisabledMixin(SizeMixin(FormMixin(SysBaseElement))),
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
  }

  override formResetCallback(): void {
    this.value = ''
  }

  focus(options?: FocusOptions): void {
    const inner = this.shadowRoot?.querySelector('[part="button"]') as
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

    // loading suppression is handled by LoadingMixin
    if (this.loading) {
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
    if (this.disabled || this.loading) return
    if (this.href && (e.key === 'Enter' || e.key === ' ')) {
      // For link mode, Enter is handled natively by <a>.
      // Space needs manual activation for links.
      if (e.key === ' ') {
        e.preventDefault()
        const inner = this.shadowRoot?.querySelector(
          '[part="button"]',
        ) as HTMLAnchorElement | undefined
        inner?.click()
      }
    }
  }

  override render() {
    const isLink = !!this.href
    const showSpinner = this.loading

    const innerContent = html`
      <span class="button-inner">
        ${showSpinner
          ? html`<span part="spinner" aria-hidden="true"></span>`
          : nothing}
        <span part="icon-start">
          <slot name="icon-start"></slot>
        </span>
        <span part="label" aria-hidden=${showSpinner || nothing}>
          <slot></slot>
        </span>
        <span part="icon-end">
          <slot name="icon-end"></slot>
        </span>
      </span>
    `

    if (isLink) {
      return html`
        <a
          part="button"
          href=${ifDefined(this.href)}
          target=${ifDefined(this.target)}
          rel=${ifDefined(this.rel)}
          role="button"
          aria-disabled=${this.disabled || nothing}
          aria-busy=${this.loading || nothing}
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
        part="button"
        type=${this.type}
        ?disabled=${this.disabled}
        aria-disabled=${this.disabled || nothing}
        aria-busy=${this.loading || nothing}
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
