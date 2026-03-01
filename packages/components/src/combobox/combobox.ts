import { html, nothing, type PropertyValues, type TemplateResult } from 'lit'
import { customElement, property, state } from 'lit/decorators.js'
import { classMap } from 'lit/directives/class-map.js'
import {
  SysBaseElement,
  FormMixin,
  SizeMixin,
  DisabledMixin,
} from '@systema/core'
import { comboboxStyles } from './combobox.styles.js'
import type { SysOption } from '../select/option.js'

export interface ComboboxOption {
  label: string
  value: string
  disabled?: boolean
}

let comboboxIdCounter = 0

@customElement('sys-combobox')
export class SysCombobox extends DisabledMixin(SizeMixin(FormMixin(SysBaseElement))) {
  static override styles = comboboxStyles

  @property()
  accessor name: string | undefined

  @property()
  accessor value: string | string[] = ''

  @property({ type: Boolean, reflect: true })
  accessor multiple = false

  @property({ type: Boolean, reflect: true, attribute: 'allow-create' })
  accessor allowCreate = false

  @property({ type: Boolean, reflect: true })
  accessor loading = false

  @property({ type: Number })
  accessor debounce = 0

  @property({ type: Boolean, reflect: true })
  accessor open = false

  @property()
  accessor placeholder: string = ''

  @property({ type: Boolean, reflect: true })
  accessor required = false

  @property({ type: Array })
  accessor options: ComboboxOption[] = []

  @state()
  accessor _inputValue = ''

  @state()
  accessor _activeDescendant: string = ''

  #slottedOptions: SysOption[] = []
  #defaultValue: string | string[] = ''
  #debounceTimer: ReturnType<typeof setTimeout> | undefined
  #uid = `sys-combobox-${++comboboxIdCounter}`

  get #listboxId(): string {
    return `${this.#uid}-listbox`
  }

  override connectedCallback(): void {
    super.connectedCallback()
    this.addEventListener('keydown', this.#onKeydown)
    this.addEventListener('sys-option-select', this.#onSlottedOptionSelect as EventListener)
    this.#defaultValue = this.multiple
      ? (Array.isArray(this.value) ? [...this.value] : [])
      : this.value
  }

  override disconnectedCallback(): void {
    this.removeEventListener('keydown', this.#onKeydown)
    this.removeEventListener('sys-option-select', this.#onSlottedOptionSelect as EventListener)
    if (this.#debounceTimer) clearTimeout(this.#debounceTimer)
    document.removeEventListener('click', this.#onClickOutside)
    super.disconnectedCallback()
  }

  override firstUpdated(): void {
    document.addEventListener('click', this.#onClickOutside)
    this.#collectSlottedOptions()
    this.#syncOptionSelected()
  }

  override updated(changed: PropertyValues): void {
    super.updated(changed)

    if (this.#slottedOptions.length === 0) {
      this.#collectSlottedOptions()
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
  }

  override formResetCallback(): void {
    this.value = this.multiple
      ? (Array.isArray(this.#defaultValue) ? [...this.#defaultValue] : [])
      : this.#defaultValue
    this._inputValue = ''
  }

  // -- Form value sync ------------------------------------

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

  // -- Options management ---------------------------------

  get #allOptions(): Array<{ id: string; label: string; value: string; disabled: boolean; source: 'slot' | 'prop' }> {
    const query = this._inputValue.toLowerCase()
    const result: Array<{ id: string; label: string; value: string; disabled: boolean; source: 'slot' | 'prop' }> = []

    // Slotted sys-option elements
    for (const opt of this.#slottedOptions) {
      const label = opt.displayLabel
      if (query && !label.toLowerCase().includes(query)) continue
      result.push({
        id: opt.id,
        label,
        value: opt.value,
        disabled: opt.disabled,
        source: 'slot',
      })
    }

    // Property-based options
    for (let i = 0; i < this.options.length; i++) {
      const opt = this.options[i]
      if (query && !opt.label.toLowerCase().includes(query)) continue
      result.push({
        id: `${this.#uid}-opt-${i}`,
        label: opt.label,
        value: opt.value,
        disabled: opt.disabled ?? false,
        source: 'prop',
      })
    }

    return result
  }

  get #visibleOptions(): Array<{ id: string; label: string; value: string; disabled: boolean; source: 'slot' | 'prop' }> {
    return this.#allOptions
  }

  get #enabledVisibleOptions(): Array<{ id: string; label: string; value: string; disabled: boolean; source: 'slot' | 'prop' }> {
    return this.#visibleOptions.filter(o => !o.disabled)
  }

  #isSelected(value: string): boolean {
    if (this.multiple && Array.isArray(this.value)) {
      return this.value.includes(value)
    }
    return this.value === value
  }

  get #selectedLabels(): string[] {
    const values = this.multiple && Array.isArray(this.value) ? this.value : (this.value ? [String(this.value)] : [])
    return values.map(v => {
      const slotOpt = this.#slottedOptions.find(o => o.value === v)
      if (slotOpt) return slotOpt.displayLabel
      const propOpt = this.options.find(o => o.value === v)
      if (propOpt) return propOpt.label
      return v
    })
  }

  get #showCreateOption(): boolean {
    if (!this.allowCreate || !this._inputValue.trim()) return false
    const query = this._inputValue.toLowerCase().trim()
    // Don't show if an exact match exists
    for (const opt of this.#slottedOptions) {
      if (opt.displayLabel.toLowerCase() === query || opt.value.toLowerCase() === query) return false
    }
    for (const opt of this.options) {
      if (opt.label.toLowerCase() === query || opt.value.toLowerCase() === query) return false
    }
    return true
  }

  get #hasNoResults(): boolean {
    return this.#visibleOptions.length === 0 && !this.#showCreateOption && !this.loading
  }

  // -- Slotted option collection --------------------------

  #collectSlottedOptions(): void {
    const slot = this.shadowRoot?.querySelector('slot:not([name])') as HTMLSlotElement | null
    if (slot) {
      const assigned = slot
        .assignedElements({ flatten: true })
        .filter((el): el is SysOption => el.tagName === 'SYS-OPTION')
      if (assigned.length > 0) {
        this.#slottedOptions = assigned
        return
      }
    }
    this.#slottedOptions = Array.from(
      this.querySelectorAll('sys-option') as NodeListOf<SysOption>,
    )
  }

  #syncOptionSelected(): void {
    for (const option of this.#slottedOptions) {
      if (this.multiple && Array.isArray(this.value)) {
        option.selected = this.value.includes(option.value)
      } else {
        option.selected = option.value === this.value
      }
    }
  }

  #onSlotChange = (): void => {
    this.#collectSlottedOptions()
    this.#syncOptionSelected()
  }

  // -- Event handlers -------------------------------------

  #onInputInput = (e: Event): void => {
    const input = e.target as HTMLInputElement
    this._inputValue = input.value

    if (!this.open) {
      this.open = true
      this.emit('sys-open')
    }

    this.emit('sys-input', { value: this._inputValue })

    // Filter slotted options visibility
    this.#filterSlottedOptions()

    // Debounced search event
    if (this.#debounceTimer) clearTimeout(this.#debounceTimer)
    this.#debounceTimer = setTimeout(() => {
      this.emit('sys-search', { value: this._inputValue })
    }, this.debounce)

    // Reset active descendant
    this._activeDescendant = ''
  }

  #filterSlottedOptions(): void {
    const query = this._inputValue.toLowerCase()
    for (const option of this.#slottedOptions) {
      const text = option.displayLabel.toLowerCase()
      if (query && !text.includes(query)) {
        option.setAttribute('hidden', '')
      } else {
        option.removeAttribute('hidden')
      }
    }
  }

  #onSlottedOptionSelect = (e: CustomEvent<{ value: string; option: SysOption }>): void => {
    e.stopPropagation()
    const option = e.detail.option
    if (option.disabled) return
    this.#selectValue(option.value)
  }

  #selectValue(val: string): void {
    if (this.multiple) {
      const currentValue = Array.isArray(this.value) ? [...this.value] : []
      const idx = currentValue.indexOf(val)
      if (idx >= 0) {
        currentValue.splice(idx, 1)
      } else {
        currentValue.push(val)
      }
      this.value = currentValue
      this._inputValue = ''
      this.#filterSlottedOptions()
    } else {
      this.value = val
      // Set input to show the selected label
      const label = this.#selectedLabels[0] ?? val
      this._inputValue = label
      this.open = false
      this.emit('sys-close')
    }

    this.emit('sys-change', { value: this.value })
  }

  #onOptionClick = (val: string): void => {
    this.#selectValue(val)
  }

  #onCreateClick = (): void => {
    const val = this._inputValue.trim()
    if (!val) return
    this.#selectValue(val)
  }

  #removeTag = (val: string): void => {
    if (!this.multiple || !Array.isArray(this.value)) return
    this.value = this.value.filter(v => v !== val)
    this.emit('sys-change', { value: this.value })
  }

  #onChevronClick = (): void => {
    if (this.disabled) return
    if (this.open) {
      this.open = false
      this.emit('sys-close')
      this._activeDescendant = ''
    } else {
      this.open = true
      this.emit('sys-open')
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

  #onInputFocus = (): void => {
    // Optionally open on focus if desired
  }

  // -- Keyboard handling ----------------------------------

  #onKeydown = (e: KeyboardEvent): void => {
    if (this.disabled) return

    switch (e.key) {
      case 'ArrowDown': {
        e.preventDefault()
        if (!this.open) {
          this.open = true
          this.emit('sys-open')
        }
        this.#activateNext()
        break
      }
      case 'ArrowUp': {
        e.preventDefault()
        if (!this.open) {
          this.open = true
          this.emit('sys-open')
        }
        this.#activatePrev()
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
      case 'Escape': {
        if (this.open) {
          e.preventDefault()
          this.open = false
          this.emit('sys-close')
          this._activeDescendant = ''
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
      case 'Backspace': {
        if (this.multiple && this._inputValue === '' && Array.isArray(this.value) && this.value.length > 0) {
          const removed = this.value[this.value.length - 1]
          this.value = this.value.slice(0, -1)
          this.emit('sys-change', { value: this.value })
          // If there was a corresponding slotted option, update its state
          const opt = this.#slottedOptions.find(o => o.value === removed)
          if (opt) opt.selected = false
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
    }
  }

  #getNavigableItems(): Array<{ id: string; value: string; type: 'option' | 'create' }> {
    const items: Array<{ id: string; value: string; type: 'option' | 'create' }> = []
    for (const opt of this.#enabledVisibleOptions) {
      items.push({ id: opt.id, value: opt.value, type: 'option' })
    }
    if (this.#showCreateOption) {
      items.push({ id: `${this.#uid}-create`, value: this._inputValue.trim(), type: 'create' })
    }
    return items
  }

  #activateFirst(): void {
    const items = this.#getNavigableItems()
    if (items.length > 0) {
      this._activeDescendant = items[0].id
    }
  }

  #activateLast(): void {
    const items = this.#getNavigableItems()
    if (items.length > 0) {
      this._activeDescendant = items[items.length - 1].id
    }
  }

  #activateNext(): void {
    const items = this.#getNavigableItems()
    if (items.length === 0) return
    const idx = items.findIndex(i => i.id === this._activeDescendant)
    const next = idx < items.length - 1 ? idx + 1 : 0
    this._activeDescendant = items[next].id
  }

  #activatePrev(): void {
    const items = this.#getNavigableItems()
    if (items.length === 0) return
    const idx = items.findIndex(i => i.id === this._activeDescendant)
    const prev = idx > 0 ? idx - 1 : items.length - 1
    this._activeDescendant = items[prev].id
  }

  #selectActive(): void {
    const items = this.#getNavigableItems()
    const active = items.find(i => i.id === this._activeDescendant)
    if (!active) return
    if (active.type === 'create') {
      this.#onCreateClick()
    } else {
      this.#selectValue(active.value)
    }
  }

  // -- Highlight matching text ----------------------------

  #highlightMatch(label: string): TemplateResult | string {
    const query = this._inputValue.toLowerCase()
    if (!query) return label
    const idx = label.toLowerCase().indexOf(query)
    if (idx === -1) return label
    const before = label.slice(0, idx)
    const match = label.slice(idx, idx + query.length)
    const after = label.slice(idx + query.length)
    return html`${before}<mark>${match}</mark>${after}`
  }

  // -- Render ---------------------------------------------

  override render() {
    const visibleOpts = this.#visibleOptions
    const showCreate = this.#showCreateOption
    const hasNoResults = this.#hasNoResults

    return html`
      <div
        part="base"
        @click=${this.#onInputAreaClick}
      >
        ${this.multiple && Array.isArray(this.value)
          ? this.value.map(v => {
              const label = this.#selectedLabels[this.value.indexOf(v)] ?? v
              return html`
                <span part="tag">
                  ${label}
                  <button
                    class="tag-remove"
                    type="button"
                    @click=${(e: Event) => { e.stopPropagation(); this.#removeTag(v) }}
                    aria-label="Remove ${label}"
                  >&times;</button>
                </span>
              `
            })
          : nothing}
        <input
          class="combobox-input"
          role="combobox"
          aria-expanded=${this.open}
          aria-autocomplete="list"
          aria-controls=${this.#listboxId}
          aria-activedescendant=${this._activeDescendant || nothing}
          .value=${this._inputValue}
          placeholder=${(!this.multiple || !Array.isArray(this.value) || this.value.length === 0) ? this.placeholder : ''}
          ?disabled=${this.disabled}
          @input=${this.#onInputInput}
          @focus=${this.#onInputFocus}
        />
        <span class="chevron" aria-hidden="true" @click=${this.#onChevronClick}>
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="4,6 8,10 12,6" />
          </svg>
        </span>
      </div>
      <div
        part="listbox"
        role="listbox"
        id=${this.#listboxId}
        aria-multiselectable=${this.multiple || nothing}
        class=${classMap({ open: this.open })}
      >
        <slot @slotchange=${this.#onSlotChange}></slot>
        ${this.options.length > 0
          ? visibleOpts.filter(o => o.source === 'prop').map((opt, i) => html`
              <div
                part="option"
                id=${opt.id}
                role="option"
                aria-selected=${this.#isSelected(opt.value)}
                aria-disabled=${opt.disabled}
                class=${classMap({
                  selected: this.#isSelected(opt.value),
                  active: this._activeDescendant === opt.id,
                })}
                style="--option-index: ${Math.min(i, 4)}"
                @click=${() => { if (!opt.disabled) this.#onOptionClick(opt.value) }}
              >${this.#highlightMatch(opt.label)}</div>
            `)
          : nothing}
        ${showCreate
          ? html`
            <div
              part="create-option"
              id="${this.#uid}-create"
              role="option"
              class=${classMap({ active: this._activeDescendant === `${this.#uid}-create` })}
              @click=${this.#onCreateClick}
            >Create "${this._inputValue.trim()}"</div>
          `
          : nothing}
        ${this.loading
          ? html`<div part="loading-indicator"><span class="spinner"></span></div>`
          : nothing}
        ${hasNoResults && !this.loading
          ? html`<div part="empty-message">No results found</div>`
          : nothing}
      </div>
    `
  }

  #onInputAreaClick = (): void => {
    // Focus the text input when clicking the wrapper area
    const input = this.shadowRoot?.querySelector('.combobox-input') as HTMLInputElement | null
    input?.focus()
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sys-combobox': SysCombobox
  }
}
