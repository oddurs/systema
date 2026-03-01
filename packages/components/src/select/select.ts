import { html, nothing, type PropertyValues } from 'lit'
import { customElement, property, state } from 'lit/decorators.js'
import { classMap } from 'lit/directives/class-map.js'
import {
  SysBaseElement,
  FormMixin,
  SizeMixin,
  DisabledMixin,
} from '@systema/core'
import { selectStyles } from './select.styles.js'
import type { SysOption } from './option.js'

@customElement('sys-select')
export class SysSelect extends DisabledMixin(SizeMixin(FormMixin(SysBaseElement))) {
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

  #options: SysOption[] = []
  #defaultValue: string | string[] = ''
  #typeAheadBuffer = ''
  #typeAheadTimeout: ReturnType<typeof setTimeout> | undefined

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

  toggleOpen(): void {
    if (this.disabled) return
    this.open = !this.open
    if (this.open) {
      this.emit('sys-open')
    } else {
      this.emit('sys-close')
      this._activeDescendant = ''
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
      this.open = false
      this.emit('sys-close')
    }

    this.emit('sys-change', { value: this.value })
  }

  #onKeydown = (e: KeyboardEvent): void => {
    if (this.disabled) return

    switch (e.key) {
      case 'ArrowDown': {
        e.preventDefault()
        if (!this.open) {
          this.open = true
          this.emit('sys-open')
          this.#activateFirst()
        } else {
          this.#activateNext()
        }
        break
      }
      case 'ArrowUp': {
        e.preventDefault()
        if (!this.open) {
          this.open = true
          this.emit('sys-open')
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
          this.open = true
          this.emit('sys-open')
        }
        break
      }
      case ' ': {
        // Only toggle open if we're not in the search input
        if (this.searchable && this.open) return
        e.preventDefault()
        if (!this.open) {
          this.open = true
          this.emit('sys-open')
        } else if (this._activeDescendant) {
          this.#selectActive()
        }
        break
      }
      case 'Escape': {
        if (this.open) {
          e.preventDefault()
          this.open = false
          this.emit('sys-close')
          this._activeDescendant = ''
          // Return focus to trigger
          const trigger = this.shadowRoot?.querySelector('[part="trigger"]') as HTMLElement | undefined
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
      case 'Tab': {
        if (this.open) {
          this.open = false
          this.emit('sys-close')
          this._activeDescendant = ''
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

    const options = this.#getEnabledVisibleOptions()
    const match = options.find(o =>
      o.displayLabel.toLowerCase().startsWith(this.#typeAheadBuffer),
    )
    if (match) {
      this._activeDescendant = match.id
      this.#updateActiveVisual()
      if (!this.open) {
        // Type-ahead can also just open and highlight
        this.open = true
        this.emit('sys-open')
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
      this.open = false
      this.emit('sys-close')
    }

    this.emit('sys-change', { value: this.value })
  }

  #updateActiveVisual(): void {
    for (const option of this.#options) {
      const inner = option.shadowRoot?.querySelector('[part="option"]')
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
      this.open = false
      this.emit('sys-close')
      this._activeDescendant = ''
    }
  }

  override firstUpdated(): void {
    document.addEventListener('click', this.#onClickOutside)
    this.#collectOptions()
    this.#syncOptionSelected()
  }

  override render() {
    const displayVal = this.displayValue
    const showPlaceholder = !displayVal

    return html`
      <div
        part="trigger"
        role="combobox"
        aria-expanded=${this.open}
        aria-haspopup="listbox"
        aria-activedescendant=${this._activeDescendant || nothing}
        tabindex=${this.disabled ? -1 : 0}
        @click=${this.#onTriggerClick}
      >
        <span
          part="display-value"
          class=${classMap({ placeholder: showPlaceholder })}
        >${showPlaceholder ? this.placeholder : displayVal}</span>
        <span part="chevron" class="chevron" aria-hidden="true">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="4,6 8,10 12,6" />
          </svg>
        </span>
      </div>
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
    `
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sys-select': SysSelect
  }
}
