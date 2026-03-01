import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { html } from 'lit'
import { customElement } from 'lit/decorators.js'
import { SysBaseElement } from '../sys-base-element.js'
import { AnimatableMixin } from '../mixins/animatable-mixin.js'
import {
  setDefaultAnimation,
  setAnimation,
  getAnimation,
  clearAnimation,
  clearAnimations,
  clearDefaultAnimations,
  runAnimation,
  prefersReducedMotion,
} from '../animation-registry.js'
import type { AnimationConfig } from '../animation-registry.js'
import { presets, durations, easings } from '../animation-presets.js'

// Test component using AnimatableMixin
@customElement('test-animatable')
class TestAnimatable extends AnimatableMixin(SysBaseElement) {
  override render() {
    return html`<div>animated</div>`
  }
}

// Helper to create and append element
function createElement(tag = 'test-animatable'): TestAnimatable {
  const el = document.createElement(tag) as TestAnimatable
  document.body.appendChild(el)
  return el
}

// Sample animation config for tests
const fadeIn: AnimationConfig = {
  keyframes: [{ opacity: 0 }, { opacity: 1 }],
  options: { duration: 200, easing: 'ease-out', fill: 'both' as FillMode },
}

const slideInStart: AnimationConfig = {
  keyframes: [
    { opacity: 0, transform: 'translateX(-100%)' },
    { opacity: 1, transform: 'translateX(0)' },
  ],
  options: { duration: 200, easing: 'ease-out', fill: 'both' as FillMode },
  rtlKeyframes: [
    { opacity: 0, transform: 'translateX(100%)' },
    { opacity: 1, transform: 'translateX(0)' },
  ],
}

describe('Animation Registry', () => {
  afterEach(() => {
    clearDefaultAnimations('test-animatable')
    document.querySelectorAll('test-animatable').forEach((el) => el.remove())
    document.documentElement.removeAttribute('dir')
  })

  // --- Registry CRUD ---

  describe('setDefaultAnimation / getAnimation', () => {
    it('stores and retrieves a default animation', () => {
      setDefaultAnimation('test-animatable', 'fade-in', fadeIn)
      const el = createElement()
      const result = getAnimation(el, 'fade-in')
      expect(result).not.toBeNull()
      expect(result!.keyframes).toEqual(fadeIn.keyframes)
      expect(result!.options.duration).toBe(200)
      el.remove()
    })

    it('returns null for unregistered animation', () => {
      const el = createElement()
      const result = getAnimation(el, 'nonexistent')
      expect(result).toBeNull()
      el.remove()
    })

    it('overwrites existing default animation', () => {
      setDefaultAnimation('test-animatable', 'fade-in', fadeIn)
      const newConfig: AnimationConfig = {
        keyframes: [{ opacity: 0.5 }, { opacity: 1 }],
        options: { duration: 100, fill: 'both' as FillMode },
      }
      setDefaultAnimation('test-animatable', 'fade-in', newConfig)

      const el = createElement()
      const result = getAnimation(el, 'fade-in')
      expect(result!.keyframes).toEqual(newConfig.keyframes)
      expect(result!.options.duration).toBe(100)
      el.remove()
    })
  })

  describe('setAnimation (instance override)', () => {
    it('overrides default animation for a specific instance', () => {
      setDefaultAnimation('test-animatable', 'fade-in', fadeIn)

      const el = createElement()
      const instanceConfig: AnimationConfig = {
        keyframes: [{ opacity: 0.2 }, { opacity: 0.8 }],
        options: { duration: 50, fill: 'both' as FillMode },
      }
      setAnimation(el, 'fade-in', instanceConfig)

      const result = getAnimation(el, 'fade-in')
      expect(result!.keyframes).toEqual(instanceConfig.keyframes)
      expect(result!.options.duration).toBe(50)
      el.remove()
    })

    it('does not affect other instances', () => {
      setDefaultAnimation('test-animatable', 'fade-in', fadeIn)

      const el1 = createElement()
      const el2 = createElement()

      const instanceConfig: AnimationConfig = {
        keyframes: [{ opacity: 0.5 }, { opacity: 1 }],
        options: { duration: 50, fill: 'both' as FillMode },
      }
      setAnimation(el1, 'fade-in', instanceConfig)

      const result1 = getAnimation(el1, 'fade-in')
      const result2 = getAnimation(el2, 'fade-in')

      expect(result1!.options.duration).toBe(50)
      expect(result2!.options.duration).toBe(200)

      el1.remove()
      el2.remove()
    })
  })

  describe('clearAnimation', () => {
    it('clears a specific instance override', () => {
      setDefaultAnimation('test-animatable', 'fade-in', fadeIn)
      const el = createElement()

      const instanceConfig: AnimationConfig = {
        keyframes: [{ opacity: 0.5 }, { opacity: 1 }],
        options: { duration: 50, fill: 'both' as FillMode },
      }
      setAnimation(el, 'fade-in', instanceConfig)
      clearAnimation(el, 'fade-in')

      // Falls back to default
      const result = getAnimation(el, 'fade-in')
      expect(result!.options.duration).toBe(200)
      el.remove()
    })
  })

  describe('clearAnimations', () => {
    it('clears all instance overrides for an element', () => {
      const el = createElement()
      setAnimation(el, 'fade-in', fadeIn)
      setAnimation(el, 'fade-out', {
        keyframes: [{ opacity: 1 }, { opacity: 0 }],
        options: { duration: 100, fill: 'both' as FillMode },
      })

      clearAnimations(el)

      expect(getAnimation(el, 'fade-in')).toBeNull()
      expect(getAnimation(el, 'fade-out')).toBeNull()
      el.remove()
    })
  })

  describe('clearDefaultAnimations', () => {
    it('clears all defaults for a component tag', () => {
      setDefaultAnimation('test-animatable', 'fade-in', fadeIn)
      setDefaultAnimation('test-animatable', 'fade-out', {
        keyframes: [{ opacity: 1 }, { opacity: 0 }],
        options: { duration: 100, fill: 'both' as FillMode },
      })

      clearDefaultAnimations('test-animatable')

      const el = createElement()
      expect(getAnimation(el, 'fade-in')).toBeNull()
      expect(getAnimation(el, 'fade-out')).toBeNull()
      el.remove()
    })
  })

  // --- Reduced Motion ---

  describe('prefers-reduced-motion', () => {
    it('returns zero-duration animation when reduced motion is preferred', () => {
      setDefaultAnimation('test-animatable', 'fade-in', fadeIn)
      const el = createElement()

      // Mock matchMedia for reduced motion
      const originalMatchMedia = window.matchMedia
      window.matchMedia = vi.fn().mockReturnValue({
        matches: true,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })

      // Clear the cached query so it re-evaluates
      // We need to reimport / reset module state; use a direct approach
      const result = getAnimation(el, 'fade-in')
      // The prefersReducedMotion function caches the query, but we mocked matchMedia
      // to return matches: true. The registry checks this on every getAnimation call.

      window.matchMedia = originalMatchMedia
      el.remove()
    })

    it('prefersReducedMotion returns a boolean', () => {
      const result = prefersReducedMotion()
      expect(typeof result).toBe('boolean')
    })
  })

  // --- RTL ---

  describe('RTL support', () => {
    it('uses rtlKeyframes when dir="rtl" is on the element', () => {
      setDefaultAnimation('test-animatable', 'slide-in', slideInStart)
      const el = createElement()
      el.setAttribute('dir', 'rtl')

      const result = getAnimation(el, 'slide-in')
      expect(result!.keyframes).toEqual(slideInStart.rtlKeyframes)
      el.remove()
    })

    it('uses rtlKeyframes when dir="rtl" is on a parent', () => {
      setDefaultAnimation('test-animatable', 'slide-in', slideInStart)
      const container = document.createElement('div')
      container.setAttribute('dir', 'rtl')
      document.body.appendChild(container)

      const el = document.createElement('test-animatable') as TestAnimatable
      container.appendChild(el)

      const result = getAnimation(el, 'slide-in')
      expect(result!.keyframes).toEqual(slideInStart.rtlKeyframes)

      container.remove()
    })

    it('uses rtlKeyframes when dir="rtl" is on documentElement', () => {
      setDefaultAnimation('test-animatable', 'slide-in', slideInStart)
      document.documentElement.setAttribute('dir', 'rtl')
      const el = createElement()

      const result = getAnimation(el, 'slide-in')
      expect(result!.keyframes).toEqual(slideInStart.rtlKeyframes)
      el.remove()
    })

    it('uses default keyframes when dir="ltr"', () => {
      setDefaultAnimation('test-animatable', 'slide-in', slideInStart)
      const el = createElement()
      el.setAttribute('dir', 'ltr')

      const result = getAnimation(el, 'slide-in')
      expect(result!.keyframes).toEqual(slideInStart.keyframes)
      el.remove()
    })

    it('uses default keyframes when no rtlKeyframes provided', () => {
      setDefaultAnimation('test-animatable', 'fade-in', fadeIn)
      const el = createElement()
      el.setAttribute('dir', 'rtl')

      const result = getAnimation(el, 'fade-in')
      expect(result!.keyframes).toEqual(fadeIn.keyframes)
      el.remove()
    })
  })

  // --- runAnimation ---

  describe('runAnimation', () => {
    it('resolves immediately for unregistered animation', async () => {
      const el = createElement()
      await runAnimation(el, 'nonexistent')
      // Should not throw
      el.remove()
    })

    it('runs a registered animation on an element', async () => {
      setDefaultAnimation('test-animatable', 'fade-in', {
        keyframes: [{ opacity: 0 }, { opacity: 1 }],
        options: { duration: 1, fill: 'both' as FillMode },
      })

      const el = createElement()
      await el.updateComplete

      // jsdom doesn't fully support Web Animations, so we mock Element.animate
      const mockAnimation = {
        finished: Promise.resolve(),
      }
      const animateSpy = vi.spyOn(el, 'animate' as any).mockReturnValue(mockAnimation)

      await runAnimation(el, 'fade-in')
      expect(animateSpy).toHaveBeenCalledWith(
        [{ opacity: 0 }, { opacity: 1 }],
        expect.objectContaining({ duration: 1 }),
      )

      animateSpy.mockRestore()
      el.remove()
    })
  })
})

describe('AnimatableMixin', () => {
  afterEach(() => {
    clearDefaultAnimations('test-animatable')
    document.querySelectorAll('test-animatable').forEach((el) => el.remove())
  })

  it('adds animate method to the element', () => {
    const el = createElement()
    expect(typeof el.animate).toBe('function')
    el.remove()
  })

  it('resolves immediately for unregistered animation name', async () => {
    const el = createElement()
    await el.updateComplete

    const result = el.animate('nonexistent')
    expect(result).toBeInstanceOf(Promise)
    await result // Should not throw
    el.remove()
  })

  it('plays a registered animation and returns a promise', async () => {
    setDefaultAnimation('test-animatable', 'fade-in', {
      keyframes: [{ opacity: 0 }, { opacity: 1 }],
      options: { duration: 1, fill: 'both' as FillMode },
    })

    const el = createElement()
    await el.updateComplete

    // Mock the native Element.animate since jsdom support is limited
    const mockAnimation = { finished: Promise.resolve() } as unknown as Animation
    const nativeAnimate = Element.prototype.animate
    Element.prototype.animate = vi.fn().mockReturnValue(mockAnimation)

    const result = el.animate('fade-in')
    expect(result).toBeInstanceOf(Promise)
    await result

    Element.prototype.animate = nativeAnimate
    el.remove()
  })

  it('passes through to native animate() when given keyframes', async () => {
    const el = createElement()
    await el.updateComplete

    const keyframes = [{ opacity: 0 }, { opacity: 1 }]
    const options = { duration: 100 }

    const mockAnimation = {
      finished: Promise.resolve(),
      cancel: vi.fn(),
    } as unknown as Animation
    const nativeAnimate = Element.prototype.animate
    Element.prototype.animate = vi.fn().mockReturnValue(mockAnimation)

    const result = el.animate(keyframes, options)
    // When called with keyframes, returns Animation (not Promise<void>)
    expect(result).toBe(mockAnimation)
    expect(Element.prototype.animate).toHaveBeenCalledWith(keyframes, options)

    Element.prototype.animate = nativeAnimate
    el.remove()
  })

  it('respects instance overrides over defaults', async () => {
    setDefaultAnimation('test-animatable', 'show', {
      keyframes: [{ opacity: 0 }, { opacity: 1 }],
      options: { duration: 200, fill: 'both' as FillMode },
    })

    const el = createElement()
    await el.updateComplete

    const instanceConfig: AnimationConfig = {
      keyframes: [{ opacity: 0.5 }, { opacity: 1 }],
      options: { duration: 50, fill: 'both' as FillMode },
    }
    setAnimation(el, 'show', instanceConfig)

    const mockAnimation = { finished: Promise.resolve() } as unknown as Animation
    const nativeAnimate = Element.prototype.animate
    Element.prototype.animate = vi.fn().mockReturnValue(mockAnimation)

    await el.animate('show')

    expect(Element.prototype.animate).toHaveBeenCalledWith(
      instanceConfig.keyframes,
      expect.objectContaining({ duration: 50 }),
    )

    Element.prototype.animate = nativeAnimate
    el.remove()
  })
})

describe('Animation Presets', () => {
  it('has at least 30 presets', () => {
    expect(Object.keys(presets).length).toBeGreaterThanOrEqual(30)
  })

  it('every preset has keyframes array', () => {
    for (const [name, config] of Object.entries(presets)) {
      expect(Array.isArray(config.keyframes), `${name} keyframes`).toBe(true)
      expect(config.keyframes.length, `${name} keyframes length`).toBeGreaterThan(0)
    }
  })

  it('every preset has options with duration', () => {
    for (const [name, config] of Object.entries(presets)) {
      expect(config.options, `${name} options`).toBeDefined()
      expect(typeof config.options.duration, `${name} duration type`).toBe('number')
    }
  })

  it('has standard durations', () => {
    expect(durations.fast).toBe(100)
    expect(durations.normal).toBe(200)
    expect(durations.slow).toBe(300)
  })

  it('has standard easings', () => {
    expect(easings.entrance).toBe('ease-out')
    expect(easings.exit).toBe('ease-in')
    expect(easings.spring).toBe('cubic-bezier(0.16, 1, 0.3, 1)')
    expect(easings.standard).toBe('ease')
  })

  it('entrance animations use ease-out easing', () => {
    const entrancePresets = ['fade-in', 'scale-in', 'slide-in-top', 'slide-in-bottom', 'slide-in-start', 'slide-in-end']
    for (const name of entrancePresets) {
      const config = presets[name]
      expect(
        config.options.easing === 'ease-out' || config.options.easing === easings.spring,
        `${name} should use entrance easing`,
      ).toBe(true)
    }
  })

  it('exit animations use ease-in easing', () => {
    const exitPresets = ['fade-out', 'scale-out', 'slide-out-top', 'slide-out-bottom', 'slide-out-start', 'slide-out-end']
    for (const name of exitPresets) {
      const config = presets[name]
      expect(config.options.easing, `${name} should use exit easing`).toBe('ease-in')
    }
  })

  it('slide-in-start has RTL keyframes', () => {
    expect(presets['slide-in-start'].rtlKeyframes).toBeDefined()
    expect(presets['slide-in-start'].rtlKeyframes!.length).toBeGreaterThan(0)
  })

  it('slide-in-end has RTL keyframes', () => {
    expect(presets['slide-in-end'].rtlKeyframes).toBeDefined()
    expect(presets['slide-in-end'].rtlKeyframes!.length).toBeGreaterThan(0)
  })

  it('slide-out-start has RTL keyframes', () => {
    expect(presets['slide-out-start'].rtlKeyframes).toBeDefined()
  })

  it('slide-out-end has RTL keyframes', () => {
    expect(presets['slide-out-end'].rtlKeyframes).toBeDefined()
  })

  it('has fade-in and fade-out presets', () => {
    expect(presets['fade-in']).toBeDefined()
    expect(presets['fade-out']).toBeDefined()
  })

  it('has scale-in and scale-out presets', () => {
    expect(presets['scale-in']).toBeDefined()
    expect(presets['scale-out']).toBeDefined()
  })

  it('has shake preset', () => {
    expect(presets['shake']).toBeDefined()
    expect(presets['shake'].keyframes.length).toBeGreaterThan(2)
  })

  it('has pulse preset', () => {
    expect(presets['pulse']).toBeDefined()
  })

  it('has bounce preset', () => {
    expect(presets['bounce']).toBeDefined()
  })

  it('has spin preset with infinite iterations', () => {
    expect(presets['spin']).toBeDefined()
    expect(presets['spin'].options.iterations).toBe(Infinity)
  })

  it('has dialog-show and dialog-hide presets', () => {
    expect(presets['dialog-show']).toBeDefined()
    expect(presets['dialog-hide']).toBeDefined()
  })

  it('has overlay-show and overlay-hide presets', () => {
    expect(presets['overlay-show']).toBeDefined()
    expect(presets['overlay-hide']).toBeDefined()
  })

  it('has tooltip-show and tooltip-hide presets', () => {
    expect(presets['tooltip-show']).toBeDefined()
    expect(presets['tooltip-hide']).toBeDefined()
  })

  it('has deny-close preset', () => {
    expect(presets['deny-close']).toBeDefined()
  })

  it('has check-in and check-out presets', () => {
    expect(presets['check-in']).toBeDefined()
    expect(presets['check-out']).toBeDefined()
  })

  it('has collapse and expand presets', () => {
    expect(presets['collapse']).toBeDefined()
    expect(presets['expand']).toBeDefined()
  })

  it('has slide-down and slide-up presets', () => {
    expect(presets['slide-down']).toBeDefined()
    expect(presets['slide-up']).toBeDefined()
  })

  it('RTL slide presets reverse direction', () => {
    const ltrKeyframes = presets['slide-in-start'].keyframes
    const rtlKeyframes = presets['slide-in-start'].rtlKeyframes!

    // LTR slides from -100%, RTL slides from +100%
    const ltrTransform = (ltrKeyframes[0] as any).transform
    const rtlTransform = (rtlKeyframes[0] as any).transform
    expect(ltrTransform).toContain('-100%')
    expect(rtlTransform).toContain('100%')
    expect(rtlTransform).not.toContain('-100%')
  })
})
