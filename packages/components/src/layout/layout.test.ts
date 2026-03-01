import { describe, it, expect, afterEach } from 'vitest'
import { SysStack } from './stack.js'
import { SysCluster } from './cluster.js'
import { SysGrid } from './grid.js'
import { SysContainer } from './container.js'
import { SysCenter } from './center.js'
import { SysSidebar } from './sidebar.js'
import { SysSwitcher } from './switcher.js'
import { SysCover } from './cover.js'
import { SysFrame } from './frame.js'

let cleanup: HTMLElement[] = []

function createElement<T extends HTMLElement>(
  tag: string,
  attrs: Record<string, string | boolean> = {},
): T {
  const el = document.createElement(tag) as T
  for (const [key, value] of Object.entries(attrs)) {
    if (typeof value === 'boolean') {
      if (value) el.setAttribute(key, '')
    } else {
      el.setAttribute(key, value)
    }
  }
  document.body.appendChild(el)
  return el
}

afterEach(() => {
  for (const el of cleanup) el.remove()
  cleanup = []
})

function track<T extends HTMLElement>(el: T): T {
  cleanup.push(el)
  return el
}

// ── sys-stack ─────────────────────────────────────
describe('sys-stack', () => {
  it('is a custom element with no shadow root', () => {
    const el = track(createElement<SysStack>('sys-stack'))
    expect(el).toBeInstanceOf(SysStack)
    expect(el.shadowRoot).toBeNull()
  })

  it('sets gap via CSS custom property', () => {
    const el = track(createElement<SysStack>('sys-stack', { gap: '2rem' }))
    expect(el.style.getPropertyValue('--sys-stack-gap')).toBe('2rem')
  })

  it('reflects align attribute', () => {
    const el = track(createElement<SysStack>('sys-stack', { align: 'center' }))
    expect(el.getAttribute('align')).toBe('center')
    expect(el.align).toBe('center')
  })

  it('supports separator attribute', () => {
    const el = track(createElement<SysStack>('sys-stack', { separator: true }))
    expect(el.hasAttribute('separator')).toBe(true)
    expect(el.separator).toBe(true)
  })

  it('updates gap when property changes', () => {
    const el = track(createElement<SysStack>('sys-stack'))
    el.gap = '3rem'
    expect(el.style.getPropertyValue('--sys-stack-gap')).toBe('3rem')
  })

  it('removes custom property when gap is cleared', () => {
    const el = track(createElement<SysStack>('sys-stack', { gap: '2rem' }))
    expect(el.style.getPropertyValue('--sys-stack-gap')).toBe('2rem')
    el.removeAttribute('gap')
    expect(el.style.getPropertyValue('--sys-stack-gap')).toBe('')
  })
})

// ── sys-cluster ───────────────────────────────────
describe('sys-cluster', () => {
  it('is a custom element with no shadow root', () => {
    const el = track(createElement<SysCluster>('sys-cluster'))
    expect(el).toBeInstanceOf(SysCluster)
    expect(el.shadowRoot).toBeNull()
  })

  it('sets gap via CSS custom property', () => {
    const el = track(createElement<SysCluster>('sys-cluster', { gap: '0.5rem' }))
    expect(el.style.getPropertyValue('--sys-cluster-gap')).toBe('0.5rem')
  })

  it('reflects justify attribute', () => {
    const el = track(createElement<SysCluster>('sys-cluster', { justify: 'space-between' }))
    expect(el.getAttribute('justify')).toBe('space-between')
    expect(el.justify).toBe('space-between')
  })

  it('reflects align attribute', () => {
    const el = track(createElement<SysCluster>('sys-cluster', { align: 'stretch' }))
    expect(el.getAttribute('align')).toBe('stretch')
    expect(el.align).toBe('stretch')
  })
})

// ── sys-grid ──────────────────────────────────────
describe('sys-grid', () => {
  it('is a custom element with no shadow root', () => {
    const el = track(createElement<SysGrid>('sys-grid'))
    expect(el).toBeInstanceOf(SysGrid)
    expect(el.shadowRoot).toBeNull()
  })

  it('sets min column width via CSS custom property', () => {
    const el = track(createElement<SysGrid>('sys-grid', { min: '300px' }))
    expect(el.style.getPropertyValue('--sys-grid-min')).toBe('300px')
  })

  it('sets gap via CSS custom property', () => {
    const el = track(createElement<SysGrid>('sys-grid', { gap: '2rem' }))
    expect(el.style.getPropertyValue('--sys-grid-gap')).toBe('2rem')
  })

  it('updates min when property changes', () => {
    const el = track(createElement<SysGrid>('sys-grid'))
    el.min = '200px'
    expect(el.style.getPropertyValue('--sys-grid-min')).toBe('200px')
  })
})

// ── sys-container ─────────────────────────────────
describe('sys-container', () => {
  it('is a custom element with no shadow root', () => {
    const el = track(createElement<SysContainer>('sys-container'))
    expect(el).toBeInstanceOf(SysContainer)
    expect(el.shadowRoot).toBeNull()
  })

  it('reflects max-width preset attribute', () => {
    const el = track(createElement<SysContainer>('sys-container', { 'max-width': 'lg' }))
    expect(el.getAttribute('max-width')).toBe('lg')
    expect(el.maxWidth).toBe('lg')
  })

  it('sets custom max-width via CSS property', () => {
    const el = track(createElement<SysContainer>('sys-container'))
    el.maxWidth = '900px'
    expect(el.style.getPropertyValue('--sys-container-max-width')).toBe('900px')
  })

  it('does not set inline style for preset max-width values', () => {
    const el = track(createElement<SysContainer>('sys-container', { 'max-width': 'lg' }))
    expect(el.style.getPropertyValue('--sys-container-max-width')).toBe('')
  })

  it('sets padding via CSS custom property', () => {
    const el = track(createElement<SysContainer>('sys-container', { padding: '2rem' }))
    expect(el.style.getPropertyValue('--sys-container-padding')).toBe('2rem')
  })
})

// ── sys-center ────────────────────────────────────
describe('sys-center', () => {
  it('is a custom element with no shadow root', () => {
    const el = track(createElement<SysCenter>('sys-center'))
    expect(el).toBeInstanceOf(SysCenter)
    expect(el.shadowRoot).toBeNull()
  })

  it('sets max-width via CSS custom property', () => {
    const el = track(createElement<SysCenter>('sys-center', { 'max-width': '40ch' }))
    expect(el.style.getPropertyValue('--sys-center-max-width')).toBe('40ch')
  })

  it('sets gutters via CSS custom property', () => {
    const el = track(createElement<SysCenter>('sys-center', { gutters: '2rem' }))
    expect(el.style.getPropertyValue('--sys-center-gutters')).toBe('2rem')
  })
})

// ── sys-sidebar ───────────────────────────────────
describe('sys-sidebar', () => {
  it('is a custom element with no shadow root', () => {
    const el = track(createElement<SysSidebar>('sys-sidebar'))
    expect(el).toBeInstanceOf(SysSidebar)
    expect(el.shadowRoot).toBeNull()
  })

  it('defaults side to start', () => {
    const el = track(createElement<SysSidebar>('sys-sidebar'))
    expect(el.side).toBe('start')
  })

  it('reflects side attribute', () => {
    const el = track(createElement<SysSidebar>('sys-sidebar', { side: 'end' }))
    expect(el.getAttribute('side')).toBe('end')
    expect(el.side).toBe('end')
  })

  it('sets side-width via CSS custom property', () => {
    const el = track(createElement<SysSidebar>('sys-sidebar', { 'side-width': '15rem' }))
    expect(el.style.getPropertyValue('--sys-sidebar-side-width')).toBe('15rem')
  })

  it('sets content-min via CSS custom property', () => {
    const el = track(createElement<SysSidebar>('sys-sidebar', { 'content-min': '60%' }))
    expect(el.style.getPropertyValue('--sys-sidebar-content-min')).toBe('60%')
  })
})

// ── sys-switcher ──────────────────────────────────
describe('sys-switcher', () => {
  it('is a custom element with no shadow root', () => {
    const el = track(createElement<SysSwitcher>('sys-switcher'))
    expect(el).toBeInstanceOf(SysSwitcher)
    expect(el.shadowRoot).toBeNull()
  })

  it('sets threshold via CSS custom property', () => {
    const el = track(createElement<SysSwitcher>('sys-switcher', { threshold: '40rem' }))
    expect(el.style.getPropertyValue('--sys-switcher-threshold')).toBe('40rem')
  })

  it('sets gap via CSS custom property', () => {
    const el = track(createElement<SysSwitcher>('sys-switcher', { gap: '1.5rem' }))
    expect(el.style.getPropertyValue('--sys-switcher-gap')).toBe('1.5rem')
  })
})

// ── sys-cover ─────────────────────────────────────
describe('sys-cover', () => {
  it('is a custom element with no shadow root', () => {
    const el = track(createElement<SysCover>('sys-cover'))
    expect(el).toBeInstanceOf(SysCover)
    expect(el.shadowRoot).toBeNull()
  })

  it('sets min-height via CSS custom property', () => {
    const el = track(createElement<SysCover>('sys-cover', { 'min-height': '50vh' }))
    expect(el.style.getPropertyValue('--sys-cover-min-height')).toBe('50vh')
  })

  it('sets padding via CSS custom property', () => {
    const el = track(createElement<SysCover>('sys-cover', { padding: '2rem' }))
    expect(el.style.getPropertyValue('--sys-cover-padding')).toBe('2rem')
  })
})

// ── sys-frame ─────────────────────────────────────
describe('sys-frame', () => {
  it('is a custom element with no shadow root', () => {
    const el = track(createElement<SysFrame>('sys-frame'))
    expect(el).toBeInstanceOf(SysFrame)
    expect(el.shadowRoot).toBeNull()
  })

  it('converts ratio "16:9" to CSS aspect-ratio format', () => {
    const el = track(createElement<SysFrame>('sys-frame', { ratio: '16:9' }))
    expect(el.style.getPropertyValue('--sys-frame-ratio')).toBe('16 / 9')
  })

  it('converts ratio "4:3" to CSS aspect-ratio format', () => {
    const el = track(createElement<SysFrame>('sys-frame', { ratio: '4:3' }))
    expect(el.style.getPropertyValue('--sys-frame-ratio')).toBe('4 / 3')
  })

  it('converts ratio "1:1" to CSS aspect-ratio format', () => {
    const el = track(createElement<SysFrame>('sys-frame', { ratio: '1:1' }))
    expect(el.style.getPropertyValue('--sys-frame-ratio')).toBe('1 / 1')
  })

  it('accepts raw CSS aspect-ratio value', () => {
    const el = track(createElement<SysFrame>('sys-frame', { ratio: '2' }))
    expect(el.style.getPropertyValue('--sys-frame-ratio')).toBe('2')
  })
})

// ── Composition ───────────────────────────────────
describe('nested layout composition', () => {
  it('sys-stack inside sys-container works', () => {
    const container = track(createElement<SysContainer>('sys-container', { 'max-width': 'lg' }))
    const stack = document.createElement('sys-stack') as SysStack
    stack.gap = '2rem'
    container.appendChild(stack)
    cleanup.push(stack)
    expect(container.querySelector('sys-stack')).toBe(stack)
    expect(stack.style.getPropertyValue('--sys-stack-gap')).toBe('2rem')
  })

  it('sys-grid inside sys-stack works', () => {
    const stack = track(createElement<SysStack>('sys-stack', { gap: '1rem' }))
    const grid = document.createElement('sys-grid') as SysGrid
    grid.min = '200px'
    stack.appendChild(grid)
    cleanup.push(grid)
    expect(stack.querySelector('sys-grid')).toBe(grid)
    expect(grid.style.getPropertyValue('--sys-grid-min')).toBe('200px')
  })

  it('sys-cluster inside sys-sidebar works', () => {
    const sidebar = track(createElement<SysSidebar>('sys-sidebar'))
    const nav = document.createElement('div')
    const main = document.createElement('div')
    const cluster = document.createElement('sys-cluster') as SysCluster
    cluster.gap = '0.5rem'
    main.appendChild(cluster)
    sidebar.appendChild(nav)
    sidebar.appendChild(main)
    cleanup.push(cluster)
    expect(sidebar.querySelector('sys-cluster')).toBe(cluster)
  })
})

// ── Shared stylesheet injection ───────────────────
describe('stylesheet injection', () => {
  it('injects shared stylesheet into document head', () => {
    track(createElement<SysStack>('sys-stack'))
    const style = document.getElementById('sys-layout-styles')
    expect(style).toBeTruthy()
    expect(style!.tagName).toBe('STYLE')
  })

  it('only injects stylesheet once with multiple components', () => {
    track(createElement<SysStack>('sys-stack'))
    track(createElement<SysCluster>('sys-cluster'))
    track(createElement<SysGrid>('sys-grid'))
    const styles = document.querySelectorAll('#sys-layout-styles')
    expect(styles.length).toBe(1)
  })
})
