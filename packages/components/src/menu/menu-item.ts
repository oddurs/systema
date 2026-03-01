import { html, nothing } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import { SysBaseElement } from '@systema/core'
import { menuItemStyles } from './menu-item.styles.js'

// ── Types ─────────────────────────────────────────
export type MenuItemType = 'default' | 'checkbox' | 'radio'
export type MenuItemVariant = 'default' | 'danger'

// ── Component ─────────────────────────────────────
@customElement('sys-menu-item')
export class SysMenuItem extends SysBaseElement {
  // ── Static ──────────────────────────────────────
  static override styles = menuItemStyles

  // ── Reactive Properties (@property) ─────────────
  @property({ reflect: true })
  accessor type: MenuItemType = 'default'

  @property({ reflect: true })
  accessor variant: MenuItemVariant = 'default'

  @property()
  accessor value: string = ''

  @property({ type: Boolean, reflect: true })
  accessor checked: boolean = false

  @property({ type: Boolean })
  accessor disabled: boolean = false

  // ── Lifecycle ───────────────────────────────────
  override connectedCallback(): void {
    super.connectedCallback()
    this.addEventListener('click', this.#handleClick)
  }

  override disconnectedCallback(): void {
    this.removeEventListener('click', this.#handleClick)
    super.disconnectedCallback()
  }

  override updated(changed: Map<string, unknown>): void {
    super.updated(changed)

    if (changed.has('disabled')) {
      this.setAttribute('aria-disabled', String(this.disabled))
    }

    if (changed.has('checked') || changed.has('type')) {
      if (this.type === 'checkbox' || this.type === 'radio') {
        this.setAttribute('aria-checked', String(this.checked))
      } else {
        this.removeAttribute('aria-checked')
      }
    }
  }

  // ── Public Methods ──────────────────────────────
  get hasSubmenu(): boolean {
    return this.querySelector('sys-menu') !== null
  }

  // ── Private Methods ─────────────────────────────
  #handleClick = (e: Event): void => {
    if (this.disabled) {
      e.preventDefault()
      e.stopPropagation()
      return
    }

    // Don't handle click if item has a submenu (submenu handles it)
    if (this.hasSubmenu) return

    this.#activate()
  }

  activate(): void {
    if (this.disabled) return
    this.#activate()
  }

  #activate(): void {
    if (this.type === 'checkbox') {
      this.checked = !this.checked
    } else if (this.type === 'radio') {
      this.checked = true
    }

    this.emit('sys-select', {
      item: this,
      value: this.value,
      ...(this.type !== 'default' ? { checked: this.checked } : {}),
    })
  }

  // ── Render ──────────────────────────────────────
  override render() {
    const role =
      this.type === 'checkbox'
        ? 'menuitemcheckbox'
        : this.type === 'radio'
          ? 'menuitemradio'
          : 'menuitem'

    const showCheck = this.type === 'checkbox' || this.type === 'radio'

    return html`
      <div
        part="base"
        role=${role}
        tabindex="-1"
        aria-disabled=${this.disabled ? 'true' : 'false'}
        ${this.type !== 'default'
          ? html`aria-checked=${String(this.checked)}`
          : nothing}
      >
        ${showCheck
          ? html`<span part="check-indicator"
              ><svg
                class="check-icon"
                viewBox="0 0 16 16"
                fill="currentColor"
                aria-hidden="true"
              >
                <path
                  d="M13.78 4.22a.75.75 0 0 1 0 1.06l-7.25 7.25a.75.75 0 0 1-1.06 0L2.22 9.28a.75.75 0 0 1 1.06-1.06L6 10.94l6.72-6.72a.75.75 0 0 1 1.06 0z"
                />
              </svg></span
            >`
          : nothing}
        <span part="prefix"><slot name="icon"></slot></span>
        <span part="label"><slot></slot></span>
        <span part="suffix"><slot name="shortcut"></slot></span>
        ${this.hasSubmenu
          ? html`<span part="submenu-icon" aria-hidden="true">&#9654;</span>`
          : nothing}
      </div>
      <slot name="submenu"></slot>
    `
  }
}

// ── Declaration ──────────────────────────────────
declare global {
  interface HTMLElementTagNameMap {
    'sys-menu-item': SysMenuItem
  }
}
