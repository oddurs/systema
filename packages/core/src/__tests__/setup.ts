/**
 * Test setup: polyfill ElementInternals form methods that jsdom doesn't implement.
 */

const OriginalAttachInternals = HTMLElement.prototype.attachInternals

HTMLElement.prototype.attachInternals = function () {
  const internals = OriginalAttachInternals.call(this)

  // jsdom doesn't implement form-related methods on ElementInternals.
  // Polyfill them for testing purposes.
  if (typeof internals.setFormValue !== 'function') {
    let _formValue: FormData | string | null = null
    let validityFlags: ValidityStateFlags = {}
    let validationMsg = ''

    Object.defineProperty(internals, 'setFormValue', {
      value(value: FormData | string | null) {
        _formValue = value
      },
      writable: true,
    })

    Object.defineProperty(internals, 'setValidity', {
      value(flags?: ValidityStateFlags, message?: string, _anchor?: HTMLElement) {
        validityFlags = flags ?? {}
        validationMsg = message ?? ''
      },
      writable: true,
    })

    Object.defineProperty(internals, 'checkValidity', {
      value() {
        const hasErrors = Object.values(validityFlags).some(Boolean)
        return !hasErrors
      },
      writable: true,
    })

    Object.defineProperty(internals, 'reportValidity', {
      value() {
        const hasErrors = Object.values(validityFlags).some(Boolean)
        return !hasErrors
      },
      writable: true,
    })

    Object.defineProperty(internals, 'validity', {
      get() {
        return {
          badInput: validityFlags.badInput ?? false,
          customError: validityFlags.customError ?? false,
          patternMismatch: validityFlags.patternMismatch ?? false,
          rangeOverflow: validityFlags.rangeOverflow ?? false,
          rangeUnderflow: validityFlags.rangeUnderflow ?? false,
          stepMismatch: validityFlags.stepMismatch ?? false,
          tooLong: validityFlags.tooLong ?? false,
          tooShort: validityFlags.tooShort ?? false,
          typeMismatch: validityFlags.typeMismatch ?? false,
          valueMissing: validityFlags.valueMissing ?? false,
          valid: !Object.values(validityFlags).some(Boolean),
        } as ValidityState
      },
    })

    Object.defineProperty(internals, 'validationMessage', {
      get() {
        return validationMsg
      },
    })

    Object.defineProperty(internals, 'form', {
      get() {
        return null
      },
    })
  }

  return internals
}
