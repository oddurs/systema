import { html, nothing, type PropertyValues } from 'lit'
import { customElement, property, state } from 'lit/decorators.js'
import { classMap } from 'lit/directives/class-map.js'
import {
  SysBaseElement,
  FormMixin,
  SizeMixin,
  DisabledMixin,
  AnimatableMixin,
  setDefaultAnimation,
  getAnimation,
} from '@systema/core'
import { selectStyles } from './select.styles.js'
import type { SysOption } from './option.js'

// Register default select animations
setDefaultAnimation('sys-select', 'select.show', {
  keyframes: [
    { opacity: 0, transform: 'translateY(-0.25rem)' },
    { opacity: 1, transform: 'translateY(0)' },
  ],
  options: { duration: 150, easing: 'ease-out', fill: 'both' },
})

setDefaultAnimation('sys-select', 'select.hide', {
  keyframes: [
    { opacity: 1, transform: 'translateY(0)' },
    { opacity: 0, transform: 'translateY(-0.25rem)' },
  ],
  options: { duration: 100, easing: 'ease-in', fill: 'both' },
})

setDefaultAnimation('sys-select', 'select.tag-in', {
  keyframes: [
    { opacity: 0, transform: 'scale(0.8)' },
    { opacity: 1, transform: 'scale(1)' },
  ],
  options: { duration: 150, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'both' },
})

setDefaultAnimation('sys-select', 'select.tag-out', {
  keyframes: [
    { opacity: 1, transform: 'scale(1)' },
    { opacity: 0, transform: 'scale(0.8)' },
  ],
  options: { duration: 100, easing: 'ease-in', fill: 'both' },
})

@customElement('sys-select')
export class SysSelect extends AnimatableMixin(
  DisabledMixin(SizeMixin(FormMixin(SysBaseElement))),
) {
  static override styles = selectStyles

  @property()
  accessor name: string | undefined

  @property()
  accessor value: string | string[] = ''

  @property({ type: Boolean, reflect: true })
  accessor multiple = false

  @property({ type: Boolean, reflect: true })
  accessor searchable = false

  @property({ type: Boolean, reflect: true })
  accessor required = false

  @property()
  accessor placeholder: string = ''

  @property({ type: Boolean, reflect: true })
  accessor open = false

  @state()
  accessor _searchQuery = ''

  @state()
  accessor _activeDescendant: string = ''

  @state()
  accessor _typeAheadDisplay = ''

  #options: SysOption[] = []
  #defaultValue: string | string[] = ''
  #typeAheadBuffer = ''
  #typeAheadTimeout: ReturnType<typeof setTimeout> | undefined
  #typeAheadDisplayTimeout: ReturnType<typeof setTimeout> | undefined
  #closing = false

  override connectedCallback(): void {
    super.connectedCallback()
    this.addEventListener('keydown', this.#onKeydown)
    this.addEventListener('sys-option-select', this.#onOptionSelect as EventListener)
    // Store initial value for form reset
    this.#defaultValue = this.multiple
      ? (Array.isArray(this.value) ? [...this.value] : [])
      : this.value
  }

  override disconnectedCallback(): void {
    this.removeEventListener('keydown', this.#onKeydown)
    this.removeEventListener('sys-option-select', this.#onOptionSelect as EventListener)
    if (this.#typeAheadTimeout) clearTimeout(this.#typeAheadTimeout)
    if (this.#typeAheadDisplayTimeout) clearTimeout(this.#typeAheadDisplayTimeout)
    document.removeEventListener('click', this.#onClickOutside)
    super.disconnectedCallback()
  }

  override updated(changed: PropertyValues): void {
    super.updated(changed)

    // Re-collect options in case slotchange didn't fire (jsdom)
    if (this.#options.length === 0) {
      this.#collectOptions()
    }

    if (changed.has('value') || changed.has('name')) {
      this.#syncFormValue()
    }

    if (changed.has('value')) {
      this.#syncOptionSelected()
      this.#validateRequired()
    }

    if (changed.has('required')) {
      this.#validateRequired()
    }

    if (changed.has('open')) {
      if (this.open) {
        this._searchQuery = ''
        this.#filterOptions()
      }
    }
  }

  override formResetCallback(): void {
    this.value = this.multiple
      ? (Array.isArray(this.#defaultValue) ? [...this.#defaultValue] : [])
      : this.#defaultValue
    this._searchQuery = ''
    this.#syncOptionSelected()
  }

  get displayValue(): string {
    // Ensure options are collected (slotchange may not fire in jsdom)
    if (this.#options.length === 0) {
      this.#collectOptions()
    }
    if (this.multiple && Array.isArray(this.value)) {
      if (this.value.length === 0) return ''
      const labels = this.value.map(v => {
        const opt = this.#options.find(o => o.value === v)
        return opt?.displayLabel ?? v
      })
      return labels.join(', ')
    }
    if (!this.value) return ''
    const opt = this.#options.find(o => o.value === this.value)
    return opt?.displayLabel ?? String(this.value)
  }

  get selectedOptions(): SysOption[] {
    return this.#options.filter(o => o.selected)
  }

  #syncFormValue(): void {
    if (!this.name) {
      this.setFormValue(null)
      return
    }
    if (this.multiple && Array.isArray(this.value)) {
      if (this.value.length === 0) {
        this.setFormValue(null)
      } else {
        const fd = new FormData()
        for (const v of this.value) {
          fd.append(this.name, v)
        }
        this.setFormValue(fd)
      }
    } else {
      this.setFormValue(this.value ? String(this.value) : null)
    }
  }

  #validateRequired(): void {
    if (this.required) {
      const empty = this.multiple
        ? (Array.isArray(this.value) ? this.value.length === 0 : !this.value)
        : !this.value
      if (empty) {
        this.setValidity(
          { valueMissing: true },
          'Please select an option.',
        )
      } else {
        this.setValidity({})
      }
    } else {
      this.setValidity({})
    }
  }

  #syncOptionSelected(): void {
    for (const option of this.#options) {
      if (this.multiple && Array.isArray(this.value)) {
        option.selected = this.value.includes(option.value)
      } else {
        option.selected = option.value === this.value
      }
    }
  }

  #getVisibleOptions(): SysOption[] {
    return this.#options.filter(o => !o.hasAttribute('hidden'))
  }

  #getEnabledVisibleOptions(): SysOption[] {
    return this.#getVisibleOptions().filter(o => !o.disabled)
  }

  async toggleOpen(): Promise<void> {
    if (this.disabled) return
    if (this.open) {
      await this.#closeDropdown()
    } else {
      await this.#openDropdown()
    }
  }

  async #openDropdown(): Promise<void> {
    if (this.open) return
    this.open = true
    this.emit('sys-open')
    await this.updateComplete
    const listbox = this.shadowRoot?.querySelector('[part="listbox"]') as HTMLElement | null
    if (listbox) {
      await this.#animateListbox('select.show', listbox)
    }
  }

  async #closeDropdown(): Promise<void> {
    if (!this.open || this.#closing) return
    this.#closing = true
    const listbox = this.shadowRoot?.querySelector('[part="listbox"]') as HTMLElement | null
    if (listbox) {
      await this.#animateListbox('select.hide', listbox)
    }
    this.open = false
    this.emit('sys-close')
    this._activeDescendant = ''
    this.#closing = false
  }

  async #animateListbox(animationName: string, target: HTMLElement): Promise<void> {
    const config = getAnimation(this, animationName)
    if (!config) return
    if (typeof target.animate !== 'function') return
    try {
      const animation = target.animate(config.keyframes, config.options)
      await animation.finished
    } catch {
      // Animation not supported in test environment
    }
  }

  #onTriggerClick = (): void => {
    this.toggleOpen()
  }

  #onOptionSelect = (e: CustomEvent<{ value: string; option: SysOption }>): void => {
    e.stopPropagation()
    const option = e.detail.option
    if (option.disabled) return

    if (this.multiple) {
      const currentValue = Array.isArray(this.value) ? [...this.value] : []
      const idx = currentValue.indexOf(option.value)
      if (idx >= 0) {
        currentValue.splice(idx, 1)
      } else {
        currentValue.push(option.value)
      }
      this.value = currentValue
    } else {
      this.value = option.value
      this.#closeDropdown()
    }

    this.emit('sys-change', { value: this.value })
  }

  clearAll(): void {
    if (!this.multiple || this.disabled) return
    this.value = []
    this.emit('sys-change', { value: this.value })
  }

  #onClearClick = (e: Event): void => {
    e.stopPropagation()
    this.clearAll()
  }

  #removeTag = (tagValue: string, e: Event): void => {
    e.stopPropagation()
    if (!this.multiple || this.disabled) return
    const currentValue = Array.isArray(this.value) ? [...this.value] : []
    const idx = currentValue.indexOf(tagValue)
    if (idx >= 0) {
      currentValue.splice(idx, 1)
      this.value = currentValue
      this.emit('sys-change', { value: this.value })
    }
  }

  #onKeydown = (e: KeyboardEvent): void => {
    if (this.disabled) return

    switch (e.key) {
      case 'ArrowDown': {
        e.preventDefault()
        if (!this.open) {
          this.#openDropdown()
          this.#activateFirst()
        } else {
          this.#activateNext()
        }
        break
      }
      case 'ArrowUp': {
        e.preventDefault()
        if (!this.open) {
          this.#openDropdown()
          this.#activateLast()
        } else {
          this.#activatePrev()
        }
        break
      }
      case 'Enter': {
        e.preventDefault()
        if (this.open && this._activeDescendant) {
          this.#selectActive()
        } else if (!this.open) {
          this.#openDropdown()
        }
        break
      }
      case ' ': {
        // Only toggle open if we're not in the search input
        if (this.searchable && this.open) return
        e.preventDefault()
        if (!this.open) {
          this.#openDropdown()
        } else if (this._activeDescendant) {
          this.#selectActive()
        }
        break
      }
      case 'Escape': {
        if (this.open) {
          e.preventDefault()
          this.#closeDropdown()
          // Return focus to trigger
          const trigger = this.shadowRoot?.querySelector('[part="combobox"]') as HTMLElement | undefined
          trigger?.focus()
        }
        break
      }
      case 'Home': {
        if (this.open) {
          e.preventDefault()
          this.#activateFirst()
        }
        break
      }
      case 'End': {
        if (this.open) {
          e.preventDefault()
          this.#activateLast()
        }
        break
      }
      case 'PageDown': {
        if (this.open) {
          e.preventDefault()
          this.#activatePageDown()
        }
        break
      }
      case 'PageUp': {
        if (this.open) {
          e.preventDefault()
          this.#activatePageUp()
        }
        break
      }
      case 'Tab': {
        if (this.open) {
          this.#closeDropdown()
        }
        break
      }
      default: {
        // Type-ahead: single printable characters
        if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
          if (this.searchable && this.open) return // search input handles it
          this.#handleTypeAhead(e.key)
        }
        break
      }
    }
  }

  #handleTypeAhead(char: string): void {
    this.#typeAheadBuffer += char.toLowerCase()
    if (this.#typeAheadTimeout) clearTimeout(this.#typeAheadTimeout)
    this.#typeAheadTimeout = setTimeout(() => {
      this.#typeAheadBuffer = ''
    }, 500)

    // Show type-ahead visual feedback
    this._typeAheadDisplay = this.#typeAheadBuffer
    if (this.#typeAheadDisplayTimeout) clearTimeout(this.#typeAheadDisplayTimeout)
    this.#typeAheadDisplayTimeout = setTimeout(() => {
      this._typeAheadDisplay = ''
    }, 800)

    const options = this.#getEnabledVisibleOptions()
    const match = options.find(o =>
      o.displayLabel.toLowerCase().startsWith(this.#typeAheadBuffer),
    )
    if (match) {
      this._activeDescendant = match.id
      this.#updateActiveVisual()
      if (!this.open) {
        // Type-ahead can also just open and highlight
        this.#openDropdown()
      }
    }
  }

  #activateFirst(): void {
    const options = this.#getEnabledVisibleOptions()
    if (options.length > 0) {
      this._activeDescendant = options[0].id
      this.#updateActiveVisual()
    }
  }

  #activateLast(): void {
    const options = this.#getEnabledVisibleOptions()
    if (options.length > 0) {
      this._activeDescendant = options[options.length - 1].id
      this.#updateActiveVisual()
    }
  }

  #activateNext(): void {
    const options = this.#getEnabledVisibleOptions()
    if (options.length === 0) return
    const idx = options.findIndex(o => o.id === this._activeDescendant)
    const next = idx < options.length - 1 ? idx + 1 : 0
    this._activeDescendant = options[next].id
    this.#updateActiveVisual()
  }

  #activatePrev(): void {
    const options = this.#getEnabledVisibleOptions()
    if (options.length === 0) return
    const idx = options.findIndex(o => o.id === this._activeDescendant)
    const prev = idx > 0 ? idx - 1 : options.length - 1
    this._activeDescendant = options[prev].id
    this.#updateActiveVisual()
  }

  #activatePageDown(): void {
    const options = this.#getEnabledVisibleOptions()
    if (options.length === 0) return
    const idx = options.findIndex(o => o.id === this._activeDescendant)
    const pageSize = 10
    const next = Math.min(idx + pageSize, options.length - 1)
    this._activeDescendant = options[next < 0 ? 0 : next].id
    this.#updateActiveVisual()
  }

  #activatePageUp(): void {
    const options = this.#getEnabledVisibleOptions()
    if (options.length === 0) return
    const idx = options.findIndex(o => o.id === this._activeDescendant)
    const pageSize = 10
    const prev = Math.max((idx < 0 ? 0 : idx) - pageSize, 0)
    this._activeDescendant = options[prev].id
    this.#updateActiveVisual()
  }

  #selectActive(): void {
    const option = this.#options.find(o => o.id === this._activeDescendant)
    if (!option || option.disabled) return

    if (this.multiple) {
      const currentValue = Array.isArray(this.value) ? [...this.value] : []
      const idx = currentValue.indexOf(option.value)
      if (idx >= 0) {
        currentValue.splice(idx, 1)
      } else {
        currentValue.push(option.value)
      }
      this.value = currentValue
    } else {
      this.value = option.value
      this.#closeDropdown()
    }

    this.emit('sys-change', { value: this.value })
  }

  #updateActiveVisual(): void {
    for (const option of this.#options) {
      const inner = option.shadowRoot?.querySelector('[part="base"]')
      if (inner) {
        if (option.id === this._activeDescendant) {
          inner.classList.add('active')
          option.scrollIntoView?.({ block: 'nearest' })
        } else {
          inner.classList.remove('active')
        }
      }
    }
  }

  #collectOptions(): void {
    // Try slot-based collection first (works in real browsers)
    const slot = this.shadowRoot?.querySelector('slot:not([name])') as HTMLSlotElement | null
    if (slot) {
      const assigned = slot
        .assignedElements({ flatten: true })
        .filter((el): el is SysOption => el.tagName === 'SYS-OPTION')
      if (assigned.length > 0) {
        this.#options = assigned
        return
      }
    }
    // Fallback: query light DOM children directly (needed in jsdom)
    this.#options = Array.from(
      this.querySelectorAll<SysOption>('sys-option'),
    )
  }

  #onSlotChange = (): void => {
    this.#collectOptions()
    this.#syncOptionSelected()
  }

  #onSearchInput = (e: Event): void => {
    const input = e.target as HTMLInputElement
    this._searchQuery = input.value
    this.#filterOptions()
  }

  #filterOptions(): void {
    const query = this._searchQuery.toLowerCase()
    for (const option of this.#options) {
      const text = option.displayLabel.toLowerCase()
      if (query && !text.includes(query)) {
        option.setAttribute('hidden', '')
      } else {
        option.removeAttribute('hidden')
      }
    }
  }

  #onClickOutside = (e: MouseEvent): void => {
    if (!this.open) return
    const path = e.composedPath()
    if (!path.includes(this)) {
      this.#closeDropdown()
    }
  }

  override firstUpdated(): void {
    document.addEventListener('click', this.#onClickOutside)
    this.#collectOptions()
    this.#syncOptionSelected()
  }

  #renderTags() {
    if (!this.multiple || !Array.isArray(this.value) || this.value.length === 0) {
      return nothing
    }

    return html`
      <span part="tags" class="tags">
        ${this.value.map(v => {
          const opt = this.#options.find(o => o.value === v)
          const label = opt?.displayLabel ?? v
          return html`
            <span part="tag" class="tag">
              <span class="tag__label">${label}</span>
              <button
                part="tag__remove"
                class="tag__remove"
                aria-label="Remove ${label}"
                @click=${(e: Event) => this.#removeTag(v, e)}
              >
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <line x1="4" y1="4" x2="12" y2="12" />
                  <line x1="12" y1="4" x2="4" y2="12" />
                </svg>
              </button>
            </span>
          `
        })}
      </span>
    `
  }

  override render() {
    const displayVal = this.displayValue
    const showPlaceholder = !displayVal && !(this.multiple && Array.isArray(this.value) && this.value.length > 0)
    const hasMultipleValues = this.multiple && Array.isArray(this.value) && this.value.length > 0

    return html`
      <div part="base" class="select">
        <div
          part="combobox"
          role="combobox"
          aria-expanded=${this.open}
          aria-haspopup="listbox"
          aria-activedescendant=${this._activeDescendant || nothing}
          tabindex=${this.disabled ? -1 : 0}
          @click=${this.#onTriggerClick}
        >
          ${hasMultipleValues
            ? this.#renderTags()
            : html`<span
                part="display"
                class=${classMap({ placeholder: showPlaceholder })}
              >${showPlaceholder ? this.placeholder : displayVal}</span>`
          }
          ${hasMultipleValues
            ? html`<button
                part="clear-button"
                class="clear-button"
                aria-label="Clear all"
                @click=${this.#onClearClick}
                tabindex="-1"
              >
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <line x1="4" y1="4" x2="12" y2="12" />
                  <line x1="12" y1="4" x2="4" y2="12" />
                </svg>
              </button>`
            : nothing
          }
          <span part="expand-icon" class="chevron" aria-hidden="true">
            ${this.searchable && !this.open
              ? html`<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="7" cy="7" r="4" />
                  <line x1="10" y1="10" x2="14" y2="14" />
                </svg>`
              : html`<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="4,6 8,10 12,6" />
                </svg>`
            }
          </span>
        </div>
        ${this._typeAheadDisplay
          ? html`<span part="type-ahead" class="type-ahead" aria-live="polite">${this._typeAheadDisplay}</span>`
          : nothing
        }
        <div
          part="listbox"
          role="listbox"
          aria-multiselectable=${this.multiple || nothing}
          class=${classMap({ open: this.open })}
        >
          ${this.searchable
            ? html`<input
                part="search-input"
                type="text"
                .value=${this._searchQuery}
                @input=${this.#onSearchInput}
                placeholder="Search..."
                aria-label="Search options"
              />`
            : nothing}
          <slot @slotchange=${this.#onSlotChange}></slot>
        </div>
      </div>
    `
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sys-select': SysSelect
  }
}
