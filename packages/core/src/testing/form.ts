/**
 * Form test helpers for testing form-associated custom elements.
 *
 * Provides utilities for creating forms, submitting, resetting,
 * and extracting FormData in test environments.
 */

/**
 * Creates a form element with the given inner HTML and appends it to the document body.
 */
export function createForm(innerHTML: string): HTMLFormElement {
  const form = document.createElement('form')
  form.innerHTML = innerHTML
  document.body.appendChild(form)
  return form
}

/**
 * Triggers a submit event on the form.
 * Calls preventDefault to avoid navigation in test environments.
 * Returns the SubmitEvent.
 */
export function submitForm(form: HTMLFormElement): SubmitEvent {
  let capturedEvent: SubmitEvent | undefined
  const handler = (e: SubmitEvent) => {
    e.preventDefault()
    capturedEvent = e
  }
  form.addEventListener('submit', handler, { once: true })
  form.requestSubmit()

  if (!capturedEvent) {
    throw new Error('submitForm(): submit event was not dispatched')
  }

  return capturedEvent
}

/**
 * Returns a FormData object constructed from the form.
 */
export function getFormData(form: HTMLFormElement): FormData {
  return new FormData(form)
}

/**
 * Triggers a reset event on the form.
 */
export function resetForm(form: HTMLFormElement): void {
  form.reset()
}
