import { html } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import { SysBaseElement, DisabledMixin } from '@systema/core'
import type { PropertyValues } from 'lit'
import { toggleGroupStyles } from './toggle-group.styles.js'
import type { SysToggleItem } from './toggle-item.js'

export type ToggleOrientation = 'horizontal' | 'vertical'

@customElement('sys-toggle-group')
export class SysToggleGroup extends DisabledMixin(SysBaseElement) {
  static override styles = toggleGroupStyles

  /** Allow multiple items to be selected simultaneously. */
  @property({ type: Boolean, reflect: true })
  accessor multiple = false

  /** Layout orientation. */
  @property({ reflect: true })
  accessor orientation: ToggleOrientation = 'horizontal'

  /**
   * Selected value(s).
   * - Single mode: a string (the selected item's value, or '' if none).
   * - Multiple mode: a comma-separated string or set via the `values` property.
   */
  @property()
  accessor value = ''

  /** Selected values as an array. Useful in multiple mode. */
  get values(): string[] {
    if (!this.value) return []
    return this.value.split(',').filter(Boolean)
  }

  set values(v: string[]) {
    this.value = v.join(',')
  }

  override connectedCallback(): void {
    super.connectedCallback()
    this.addEventListener(
      'sys-toggle-item-click',
      this.#onItemClick as EventListener,
    )
    this.addEventListener('keydown', this.#onKeydown)
  }

  override disconnectedCallback(): void {
    this.removeEventListener(
      'sys-toggle-item-click',
      this.#onItemClick as EventListener,
    )
    this.removeEventListener('keydown', this.#onKeydown)
    super.disconnectedCallback()
  }

  override updated(changed: PropertyValues): void {
    super.updated(changed)

    if (changed.has('value') || changed.has('disabled') || changed.has('multiple')) {
      this.#syncItems()
    }
  }

  #getItems(): SysToggleItem[] {
    return Array.from(this.querySelectorAll('sys-toggle-item')) as SysToggleItem[]
  }

  #getEnabledItems(): SysToggleItem[] {
    return this.#getItems().filter((item) => !item.disabled)
  }

  #syncItems(): void {
    const items = this.#getItems()
    const enabledItems = this.#getEnabledItems()
    const selectedValues = this.values
    const firstEnabled = enabledItems[0]

    for (const item of items) {
      const isSelected = selectedValues.includes(item.value)
      item.selected = isSelected
      item.multiple = this.multiple

      if (this.disabled || item.disabled) {
        item.tabIndex = -1
      } else if (isSelected && enabledItems.some((i) => selectedValues.includes(i.value) && i === item)) {
        // First selected enabled item gets tab focus
        const firstSelectedEnabled = enabledItems.find((i) => selectedValues.includes(i.value))
        item.tabIndex = item === firstSelectedEnabled ? 0 : -1
      } else if (selectedValues.length === 0 && item === firstEnabled) {
        item.tabIndex = 0
      } else {
        item.tabIndex = -1
      }
    }

    // If we have selected items but none of the enabled ones are selected,
    // the first enabled item should be tabbable
    if (selectedValues.length > 0) {
      const hasSelectedEnabled = enabledItems.some((i) => selectedValues.includes(i.value))
      if (!hasSelectedEnabled && firstEnabled) {
        firstEnabled.tabIndex = 0
      }
    }
  }

  #onSlotChange(): void {
    this.#syncItems()
  }

  #onItemClick = (e: CustomEvent<{ value: string }>): void => {
    e.stopPropagation()
    if (this.disabled) return

    const clickedValue = e.detail.value

    if (this.multiple) {
      const current = this.values
      const index = current.indexOf(clickedValue)
      if (index >= 0) {
        current.splice(index, 1)
      } else {
        current.push(clickedValue)
      }
      this.values = current
      this.emit('sys-change', { values: this.values })
    } else {
      if (clickedValue !== this.value) {
        this.value = clickedValue
        this.emit('sys-change', { value: this.value })
      }
    }
  }

  #onKeydown = (e: KeyboardEvent): void => {
    if (this.disabled) return

    const isHorizontal = this.orientation === 'horizontal'
    const nextKeys = isHorizontal
      ? ['ArrowRight', 'ArrowDown']
      : ['ArrowDown', 'ArrowRight']
    const prevKeys = isHorizontal
      ? ['ArrowLeft', 'ArrowUp']
      : ['ArrowUp', 'ArrowLeft']

    if ([...nextKeys, ...prevKeys].includes(e.key)) {
      e.preventDefault()
      const enabledItems = this.#getEnabledItems()
      if (enabledItems.length === 0) return

      let currentIndex = enabledItems.findIndex(
        (item) =>
          item === document.activeElement ||
          item.shadowRoot?.activeElement != null,
      )

      if (currentIndex === -1) {
        currentIndex = enabledItems.findIndex((item) => item.selected)
      }

      let nextIndex: number
      if (nextKeys.includes(e.key)) {
        nextIndex =
          currentIndex === -1 ? 0 : (currentIndex + 1) % enabledItems.length
      } else {
        nextIndex =
          currentIndex === -1
            ? enabledItems.length - 1
            : (currentIndex - 1 + enabledItems.length) % enabledItems.length
      }

      const nextItem = enabledItems[nextIndex]
      // Focus the item's button
      nextItem.updateComplete.then(() => {
        nextItem.buttonElement?.focus()
      })
    }
  }

  override render() {
    return html`
      <div
        part="group"
        role="group"
        aria-orientation=${this.orientation}
      >
        <slot @slotchange=${this.#onSlotChange}></slot>
      </div>
    `
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sys-toggle-group': SysToggleGroup
  }
}
