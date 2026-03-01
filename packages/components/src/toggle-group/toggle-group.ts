import { html } from 'lit'
import { customElement, property, query, state } from 'lit/decorators.js'
import { SysBaseElement, DisabledMixin, RovingTabindexController, prefersReducedMotion } from '@systema/core'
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

  /** Reduce gap between items. */
  @property({ type: Boolean, reflect: true })
  accessor compact = false

  /** Stretch items to fill available width. */
  @property({ type: Boolean, reflect: true })
  accessor justified = false

  /**
   * Selected value(s).
   * - Single mode: a string (the selected item's value, or '' if none).
   * - Multiple mode: a comma-separated string or set via the `values` property.
   */
  @property()
  accessor value = ''

  @state()
  private accessor _indicatorLeft = 0

  @state()
  private accessor _indicatorWidth = 0

  @state()
  private accessor _indicatorVisible = false

  @query('[part="indicator"]')
  private accessor _indicator!: HTMLElement

  #previousIndicatorLeft = -1
  #previousIndicatorWidth = -1
  #initialized = false
  #resizeObserver: ResizeObserver | null = null

  /** Selected values as an array. Useful in multiple mode. */
  get values(): string[] {
    if (!this.value) return []
    return this.value.split(',').filter(Boolean)
  }

  set values(v: string[]) {
    this.value = v.join(',')
  }

  #rovingController = new RovingTabindexController(this, {
    elements: () => this.#getButtonElements(),
    mode: 'horizontal',
    wrap: true,
    focusInIndex: () => {
      const items = this.#getItems()
      const selectedIdx = items.findIndex((i) => i.selected)
      return selectedIdx >= 0 ? selectedIdx : 0
    },
    isFocusableElement: (el: HTMLElement) => {
      return !(el as HTMLButtonElement).disabled
    },
  })

  override connectedCallback(): void {
    super.connectedCallback()
    this.addEventListener(
      'sys-toggle-item-click',
      this.#onItemClick as EventListener,
    )

    if (typeof ResizeObserver !== 'undefined') {
      this.#resizeObserver = new ResizeObserver(() => {
        this.#updateIndicator(false)
      })
    }
  }

  override disconnectedCallback(): void {
    this.removeEventListener(
      'sys-toggle-item-click',
      this.#onItemClick as EventListener,
    )
    this.#resizeObserver?.disconnect()
    this.#resizeObserver = null
    super.disconnectedCallback()
  }

  override firstUpdated(): void {
    this.#syncItems()

    const base = this.shadowRoot?.querySelector('[part="base"]') as HTMLElement
    if (base) {
      this.#resizeObserver?.observe(base)
    }

    // Position indicator after layout
    requestAnimationFrame(() => {
      this.#updateIndicator(false)
      requestAnimationFrame(() => {
        this._indicatorVisible = true
        this.#initialized = true
      })
    })
  }

  override updated(changed: PropertyValues): void {
    super.updated(changed)

    if (changed.has('value') || changed.has('disabled') || changed.has('multiple')) {
      this.#syncItems()
      this.#updateIndicator(this.#initialized)
    }
  }

  #getItems(): SysToggleItem[] {
    return Array.from(this.querySelectorAll('sys-toggle-item')) as SysToggleItem[]
  }

  #getButtonElements(): HTMLElement[] {
    return this.#getItems().map((item) => item.buttonElement ?? item) as HTMLElement[]
  }

  #getEnabledItems(): SysToggleItem[] {
    return this.#getItems().filter((item) => !item.disabled)
  }

  #syncItems(): void {
    const items = this.#getItems()
    const selectedValues = this.values

    for (const item of items) {
      const isSelected = selectedValues.includes(item.value)
      item.selected = isSelected
      item.multiple = this.multiple
    }
  }

  #updateIndicator(animate: boolean): void {
    if (this.multiple) return // No sliding indicator in multiple mode

    const items = this.#getItems()
    const selectedItem = items.find((i) => i.selected)
    if (!selectedItem) {
      this._indicatorVisible = false
      return
    }

    const base = this.shadowRoot?.querySelector('[part="base"]') as HTMLElement
    if (!base) return

    const baseRect = base.getBoundingClientRect()
    const itemRect = selectedItem.getBoundingClientRect()

    const isHorizontal = this.orientation === 'horizontal'
    const newLeft = isHorizontal
      ? itemRect.left - baseRect.left
      : itemRect.top - baseRect.top
    const newWidth = isHorizontal ? itemRect.width : itemRect.height

    if (animate && this._indicator && !prefersReducedMotion() && typeof this._indicator.animate === 'function') {
      const fromLeft = this.#previousIndicatorLeft >= 0 ? this.#previousIndicatorLeft : newLeft
      const fromWidth = this.#previousIndicatorWidth >= 0 ? this.#previousIndicatorWidth : newWidth

      if (isHorizontal) {
        this._indicator.animate(
          [
            { left: `${fromLeft}px`, width: `${fromWidth}px` },
            { left: `${newLeft}px`, width: `${newWidth}px` },
          ],
          { duration: 200, easing: 'ease-out', fill: 'forwards' },
        ).onfinish = () => {
          this._indicatorLeft = newLeft
          this._indicatorWidth = newWidth
        }
      } else {
        this._indicator.animate(
          [
            { top: `${fromLeft}px`, height: `${fromWidth}px` },
            { top: `${newLeft}px`, height: `${newWidth}px` },
          ],
          { duration: 200, easing: 'ease-out', fill: 'forwards' },
        ).onfinish = () => {
          this._indicatorLeft = newLeft
          this._indicatorWidth = newWidth
        }
      }
    } else {
      this._indicatorLeft = newLeft
      this._indicatorWidth = newWidth
    }

    this.#previousIndicatorLeft = newLeft
    this.#previousIndicatorWidth = newWidth
    this._indicatorVisible = true
  }

  #onSlotChange(): void {
    this.#syncItems()
    requestAnimationFrame(() => {
      this.#updateIndicator(false)
    })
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

  override render() {
    const isHorizontal = this.orientation === 'horizontal'
    const indicatorStyle = isHorizontal
      ? `left: ${this._indicatorLeft}px; width: ${this._indicatorWidth}px;`
      : `top: ${this._indicatorLeft}px; height: ${this._indicatorWidth}px;`

    return html`
      <div
        part="base"
        role="toolbar"
        aria-orientation=${this.orientation}
      >
        <slot @slotchange=${this.#onSlotChange}></slot>
        ${!this.multiple
          ? html`<div
              part="indicator"
              class="indicator ${this._indicatorVisible ? 'visible' : ''}"
              style=${indicatorStyle}
            ></div>`
          : ''}
      </div>
    `
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sys-toggle-group': SysToggleGroup
  }
}
