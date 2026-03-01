/**
 * Declarative Shadow DOM ponyfill.
 *
 * Browsers that do not support `<template shadowrootmode>` will leave the
 * template in the DOM unparsed. This function finds those templates and
 * manually attaches shadow roots, then removes the template elements.
 *
 * Call once after the document (or shadow root) has loaded:
 *
 * ```ts
 * import { applyDsd } from '@systema/core'
 * applyDsd()
 * ```
 *
 * @param root - The root node to search for DSD templates. Defaults to `document`.
 */
export function applyDsd(root: Document | ShadowRoot = document): void {
  root.querySelectorAll<HTMLTemplateElement>('template[shadowrootmode]').forEach((template) => {
    const mode = template.getAttribute('shadowrootmode') as ShadowRootMode
    const host = template.parentElement
    if (!host) return
    const shadow = host.attachShadow({ mode })
    shadow.appendChild(template.content)
    template.remove()
  })
}
