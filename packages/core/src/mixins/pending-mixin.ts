import { property } from 'lit/decorators.js'
import type { LitElement, PropertyValues } from 'lit'
import type { Constructor } from '../types.js'
import { emit } from '../utilities/events.js'

/** The interface added by {@link PendingMixin}. */
export interface PendingMixinInterface {
  /** Whether the component is in a pending state. */
  pending: boolean
  /** Label announced to screen readers when pending. */
  pendingLabel: string
  /** Whether the spinner should be visible (true only after delay elapses). */
  readonly showSpinner: boolean
}

/**
 * Adds a smart pending/loading pattern with a configurable delay before
 * showing a spinner.
 *
 * Fast operations (completing before the delay) never flash a spinner,
 * giving a smoother UX. The delay is controlled via the
 * `--sys-pending-delay` CSS custom property (default: 1000ms).
 *
 * When `pending` is set to `true`:
 * 1. Captures the element's current `offsetWidth` to prevent layout shift.
 * 2. Sets `aria-busy="true"` on the host.
 * 3. Starts a timer for `--sys-pending-delay` milliseconds.
 * 4. After the delay elapses, sets `showSpinner` to `true` and announces
 *    `pendingLabel` via a live region.
 * 5. Emits `sys-pending-change` with `{ pending: true }`.
 *
 * When `pending` is set back to `false`:
 * 1. Clears any pending timer.
 * 2. Resets `showSpinner` to `false`.
 * 3. Removes the captured width.
 * 4. Sets `aria-busy="false"`.
 * 5. Emits `sys-pending-change` with `{ pending: false }`.
 *
 * @example
 * ```ts
 * class SysButton extends PendingMixin(SysBaseElement) {
 *   override render() {
 *     return html`
 *       ${this.showSpinner ? html`<sys-spinner></sys-spinner>` : nothing}
 *       <slot></slot>
 *     `
 *   }
 * }
 * ```
 */
export function PendingMixin<T extends Constructor<LitElement>>(Base: T) {
  class PendingElement extends Base {
    /** Whether the component is in a pending state. */
    @property({ type: Boolean, reflect: true })
    accessor pending = false

    /** Label announced to screen readers when pending becomes visible. */
    @property({ attribute: 'pending-label' })
    accessor pendingLabel = 'Loading'

    #showSpinner = false
    #delayTimer: ReturnType<typeof setTimeout> | undefined
    #capturedWidth: string | null = null

    /** Whether the spinner should be visible (true only after delay elapses). */
    get showSpinner(): boolean {
      return this.#showSpinner
    }

    override updated(changed: PropertyValues): void {
      super.updated(changed)

      if (changed.has('pending')) {
        // Skip the initial render where pending transitions undefined → false
        const wasPending = changed.get('pending')
        if (wasPending === undefined && !this.pending) return

        if (this.pending) {
          this.#startPending()
        } else {
          this.#stopPending()
        }
      }
    }

    override disconnectedCallback(): void {
      this.#clearTimer()
      super.disconnectedCallback()
    }

    #startPending(): void {
      // Capture width to prevent layout shift
      this.#capturedWidth = `${this.offsetWidth}px`
      this.style.minWidth = this.#capturedWidth

      // Set aria-busy immediately
      this.setAttribute('aria-busy', 'true')

      // Read delay from CSS custom property
      const delay = this.#getDelay()

      // Start delay timer before showing spinner
      this.#delayTimer = setTimeout(() => {
        this.#delayTimer = undefined
        this.#showSpinner = true
        this.#announceToScreenReader()
        this.requestUpdate()
      }, delay)

      emit(this, 'sys-pending-change', { pending: true })
    }

    #stopPending(): void {
      this.#clearTimer()
      this.#showSpinner = false

      // Remove captured width
      if (this.#capturedWidth !== null) {
        this.style.minWidth = ''
        this.#capturedWidth = null
      }

      this.setAttribute('aria-busy', 'false')
      emit(this, 'sys-pending-change', { pending: false })
      this.requestUpdate()
    }

    #clearTimer(): void {
      if (this.#delayTimer != null) {
        clearTimeout(this.#delayTimer)
        this.#delayTimer = undefined
      }
    }

    #getDelay(): number {
      const raw = getComputedStyle(this).getPropertyValue('--sys-pending-delay').trim()
      if (!raw) return 1000
      const parsed = parseFloat(raw)
      if (Number.isNaN(parsed)) return 1000
      // Support both "1000ms" and "1000" (treat bare numbers as ms)
      return parsed
    }

    #announceToScreenReader(): void {
      if (!this.pendingLabel) return

      // Create or reuse a visually-hidden live region
      let region = this.querySelector<HTMLElement>('[data-sys-pending-live]')
      if (!region) {
        region = document.createElement('span')
        region.setAttribute('data-sys-pending-live', '')
        region.setAttribute('role', 'status')
        region.setAttribute('aria-live', 'polite')
        // Visually hidden but accessible
        Object.assign(region.style, {
          position: 'absolute',
          width: '1px',
          height: '1px',
          padding: '0',
          margin: '-1px',
          overflow: 'hidden',
          clip: 'rect(0, 0, 0, 0)',
          whiteSpace: 'nowrap',
          borderWidth: '0',
        })
        this.appendChild(region)
      }

      region.textContent = this.pendingLabel
    }
  }

  return PendingElement as Constructor<PendingMixinInterface> & T
}
