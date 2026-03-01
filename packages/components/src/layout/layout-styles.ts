/**
 * Shared style injection for layout primitives.
 *
 * Layout components use light DOM (no Shadow DOM) so styles must be injected
 * into the document. This module ensures the stylesheet is added only once.
 */

const STYLE_ID = 'sys-layout-styles'

const layoutCSS = /* css */ `
/* ── sys-stack ────────────────────────────────────── */
sys-stack {
  display: flex;
  flex-direction: column;
  gap: var(--sys-stack-gap, 1rem);
  align-items: var(--sys-stack-align, stretch);
}

sys-stack[align="start"] { --sys-stack-align: start; }
sys-stack[align="center"] { --sys-stack-align: center; }
sys-stack[align="end"] { --sys-stack-align: end; }
sys-stack[align="stretch"] { --sys-stack-align: stretch; }

sys-stack[separator] > * + * {
  border-block-start: var(--sys-stack-separator-width, 1px) solid var(--sys-stack-separator-color, var(--sys-color-border-default, currentColor));
  padding-block-start: var(--sys-stack-gap, 1rem);
}

/* ── sys-cluster ──────────────────────────────────── */
sys-cluster {
  display: flex;
  flex-wrap: var(--sys-cluster-wrap, wrap);
  gap: var(--sys-cluster-gap, 1rem);
  justify-content: var(--sys-cluster-justify, start);
  align-items: var(--sys-cluster-align, center);
}

sys-cluster[wrap="false"] { --sys-cluster-wrap: nowrap; }

sys-cluster[justify="start"] { --sys-cluster-justify: start; }
sys-cluster[justify="center"] { --sys-cluster-justify: center; }
sys-cluster[justify="end"] { --sys-cluster-justify: end; }
sys-cluster[justify="space-between"] { --sys-cluster-justify: space-between; }

sys-cluster[align="start"] { --sys-cluster-align: start; }
sys-cluster[align="center"] { --sys-cluster-align: center; }
sys-cluster[align="end"] { --sys-cluster-align: end; }
sys-cluster[align="stretch"] { --sys-cluster-align: stretch; }

/* ── sys-grid ─────────────────────────────────────── */
sys-grid {
  display: grid;
  gap: var(--sys-grid-gap, 1rem);
  grid-template-columns: repeat(auto-fit, minmax(var(--sys-grid-min, 250px), 1fr));
}

/* ── sys-container ────────────────────────────────── */
sys-container {
  display: block;
  max-inline-size: var(--sys-container-max-width, 1200px);
  margin-inline: auto;
  padding-inline: var(--sys-container-padding, 1rem);
  box-sizing: border-box;
}

sys-container[max-width="sm"] { --sys-container-max-width: 640px; }
sys-container[max-width="md"] { --sys-container-max-width: 768px; }
sys-container[max-width="lg"] { --sys-container-max-width: 1024px; }
sys-container[max-width="xl"] { --sys-container-max-width: 1280px; }
sys-container[max-width="full"] { --sys-container-max-width: 100%; }

/* ── sys-center ───────────────────────────────────── */
sys-center {
  display: block;
  box-sizing: border-box;
  max-inline-size: var(--sys-center-max-width, 60ch);
  margin-inline: auto;
  padding-inline: var(--sys-center-gutters, 1rem);
  text-align: center;
}

/* ── sys-sidebar ──────────────────────────────────── */
sys-sidebar {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sys-sidebar-gap, 1rem);
}

sys-sidebar > :first-child {
  flex-basis: var(--sys-sidebar-side-width, 20rem);
  flex-grow: 1;
}

sys-sidebar > :last-child {
  flex-basis: 0;
  flex-grow: 999;
  min-inline-size: var(--sys-sidebar-content-min, 50%);
}

sys-sidebar[side="end"] {
  flex-direction: row-reverse;
}

/* ── sys-switcher ─────────────────────────────────── */
sys-switcher {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sys-switcher-gap, 1rem);
}

sys-switcher > * {
  flex-grow: 1;
  flex-basis: calc((var(--sys-switcher-threshold, 30rem) - 100%) * 999);
}

/* ── sys-cover ────────────────────────────────────── */
sys-cover {
  display: flex;
  flex-direction: column;
  min-block-size: var(--sys-cover-min-height, 100vh);
  padding: var(--sys-cover-padding, 1rem);
}

sys-cover > * {
  margin-block: auto;
}

sys-cover > :first-child:not([data-cover-center]) {
  margin-block-start: 0;
}

sys-cover > :last-child:not([data-cover-center]) {
  margin-block-end: 0;
}

/* ── sys-frame ────────────────────────────────────── */
sys-frame {
  display: block;
  aspect-ratio: var(--sys-frame-ratio, 16 / 9);
  overflow: hidden;
}

sys-frame > * {
  inline-size: 100%;
  block-size: 100%;
  object-fit: cover;
}
`

let injected = false

export function injectLayoutStyles(): void {
  if (injected) return
  if (typeof document === 'undefined') return
  if (document.getElementById(STYLE_ID)) {
    injected = true
    return
  }
  const style = document.createElement('style')
  style.id = STYLE_ID
  style.textContent = layoutCSS
  document.head.appendChild(style)
  injected = true
}
