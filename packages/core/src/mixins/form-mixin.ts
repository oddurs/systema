import type { LitElement } from 'lit'
import type { Constructor } from '../types.js'

/** The interface added by {@link FormMixin}. */
export interface FormMixinInterface {
  readonly form: HTMLFormElement | null
  readonly validity: ValidityState
  readonly validationMessage: string
  setFormValue(value: FormData | string | null): void
  setValidity(
    flags?: ValidityStateFlags,
    message?: string,
    anchor?: HTMLElement,
  ): void
  checkValidity(): boolean
  reportValidity(): boolean
  formResetCallback(): void
  formStateRestoreCallback(state: string | FormData, mode: string): void
  formDisabledCallback(disabled: boolean): void
  formAssociatedCallback(form: HTMLFormElement | null): void
}

/**
 * Form-associated custom element mixin.
 *
 * Attaches `ElementInternals` and exposes the standard form participation API:
 * `setFormValue`, `setValidity`, `checkValidity`, `reportValidity`, and the
 * four form lifecycle callbacks.
 *
 * @example
 * ```ts
 * class SysInput extends FormMixin(SysBaseElement) {
 *   override updated(changed: PropertyValues) {
 *     super.updated(changed)
 *     if (changed.has('value')) {
 *       this.setFormValue(this.value)
 *     }
 *   }
 *
 *   override formResetCallback() {
 *     this.value = ''
 *   }
 * }
 * ```
 */
export function FormMixin<T extends Constructor<LitElement>>(Base: T) {
  class FormElement extends Base {
    static formAssociated = true

    #internals!: ElementInternals

    constructor(...args: any[]) {
      super(...args)
      this.#internals = this.attachInternals()
    }

    /** The form element this component is associated with, or `null`. */
    get form(): HTMLFormElement | null {
      return this.#internals.form
    }

    /** The current validity state of the component. */
    get validity(): ValidityState {
      return this.#internals.validity
    }

    /** The current validation message. */
    get validationMessage(): string {
      return this.#internals.validationMessage
    }

    /**
     * Sets the component's value for form submission.
     *
     * @param value - The form value, or `null` to clear it.
     */
    setFormValue(value: FormData | string | null): void {
      this.#internals.setFormValue(value)
    }

    /**
     * Sets custom validity flags and message.
     *
     * @param flags - Validity state flags (e.g. `{ valueMissing: true }`).
     * @param message - The validation message to display.
     * @param anchor - The element to anchor native validation UI to.
     */
    setValidity(
      flags?: ValidityStateFlags,
      message?: string,
      anchor?: HTMLElement,
    ): void {
      if (flags && message) {
        this.#internals.setValidity(flags, message, anchor)
      } else {
        this.#internals.setValidity({})
      }
    }

    /**
     * Checks whether the component satisfies its validation constraints.
     *
     * @returns `true` if valid, `false` otherwise.
     */
    checkValidity(): boolean {
      return this.#internals.checkValidity()
    }

    /**
     * Checks validity and shows the browser's native constraint validation UI
     * if the component is invalid.
     *
     * @returns `true` if valid, `false` otherwise.
     */
    reportValidity(): boolean {
      return this.#internals.reportValidity()
    }

    /** Called when the parent `<form>` is reset. Override in subclasses. */
    formResetCallback(): void {
      // Override in subclass
    }

    /** Called when the browser restores form state (bfcache, autofill). Override in subclasses. */
    formStateRestoreCallback(_state: string | FormData, _mode: string): void {
      // Override in subclass
    }

    /** Called when a parent `<fieldset>` is disabled/enabled. Override in subclasses. */
    formDisabledCallback(_disabled: boolean): void {
      // Override in subclass
    }

    /** Called when the component is associated with or dissociated from a form. Override in subclasses. */
    formAssociatedCallback(_form: HTMLFormElement | null): void {
      // Override in subclass
    }
  }

  return FormElement as Constructor<FormMixinInterface> & T & { formAssociated: boolean }
}
