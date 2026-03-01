import type { AnimationConfig } from './animation-registry.js'

/** Standard durations for Systema animations. */
export const durations = {
  fast: 100,
  normal: 200,
  slow: 300,
} as const

/** Standard easings for Systema animations. */
export const easings = {
  /** Use for entrance animations. */
  entrance: 'ease-out',
  /** Use for exit animations. */
  exit: 'ease-in',
  /** Snappy spring-like easing for emphasis. */
  spring: 'cubic-bezier(0.16, 1, 0.3, 1)',
  /** Standard easing for general transitions. */
  standard: 'ease',
} as const

/** All built-in animation presets. */
export const presets: Record<string, AnimationConfig> = {
  // --- Fade ---
  'fade-in': {
    keyframes: [{ opacity: 0 }, { opacity: 1 }],
    options: { duration: durations.normal, easing: easings.entrance, fill: 'both' },
  },
  'fade-out': {
    keyframes: [{ opacity: 1 }, { opacity: 0 }],
    options: { duration: durations.normal, easing: easings.exit, fill: 'both' },
  },

  // --- Scale ---
  'scale-in': {
    keyframes: [
      { opacity: 0, transform: 'scale(0.9)' },
      { opacity: 1, transform: 'scale(1)' },
    ],
    options: { duration: durations.normal, easing: easings.spring, fill: 'both' },
  },
  'scale-out': {
    keyframes: [
      { opacity: 1, transform: 'scale(1)' },
      { opacity: 0, transform: 'scale(0.9)' },
    ],
    options: { duration: durations.fast, easing: easings.exit, fill: 'both' },
  },

  // --- Slide In ---
  'slide-in-top': {
    keyframes: [
      { opacity: 0, transform: 'translateY(-100%)' },
      { opacity: 1, transform: 'translateY(0)' },
    ],
    options: { duration: durations.normal, easing: easings.entrance, fill: 'both' },
    rtlKeyframes: [
      { opacity: 0, transform: 'translateY(-100%)' },
      { opacity: 1, transform: 'translateY(0)' },
    ],
  },
  'slide-in-bottom': {
    keyframes: [
      { opacity: 0, transform: 'translateY(100%)' },
      { opacity: 1, transform: 'translateY(0)' },
    ],
    options: { duration: durations.normal, easing: easings.entrance, fill: 'both' },
  },
  'slide-in-start': {
    keyframes: [
      { opacity: 0, transform: 'translateX(-100%)' },
      { opacity: 1, transform: 'translateX(0)' },
    ],
    options: { duration: durations.normal, easing: easings.entrance, fill: 'both' },
    rtlKeyframes: [
      { opacity: 0, transform: 'translateX(100%)' },
      { opacity: 1, transform: 'translateX(0)' },
    ],
  },
  'slide-in-end': {
    keyframes: [
      { opacity: 0, transform: 'translateX(100%)' },
      { opacity: 1, transform: 'translateX(0)' },
    ],
    options: { duration: durations.normal, easing: easings.entrance, fill: 'both' },
    rtlKeyframes: [
      { opacity: 0, transform: 'translateX(-100%)' },
      { opacity: 1, transform: 'translateX(0)' },
    ],
  },

  // --- Slide Out ---
  'slide-out-top': {
    keyframes: [
      { opacity: 1, transform: 'translateY(0)' },
      { opacity: 0, transform: 'translateY(-100%)' },
    ],
    options: { duration: durations.normal, easing: easings.exit, fill: 'both' },
  },
  'slide-out-bottom': {
    keyframes: [
      { opacity: 1, transform: 'translateY(0)' },
      { opacity: 0, transform: 'translateY(100%)' },
    ],
    options: { duration: durations.normal, easing: easings.exit, fill: 'both' },
  },
  'slide-out-start': {
    keyframes: [
      { opacity: 1, transform: 'translateX(0)' },
      { opacity: 0, transform: 'translateX(-100%)' },
    ],
    options: { duration: durations.normal, easing: easings.exit, fill: 'both' },
    rtlKeyframes: [
      { opacity: 1, transform: 'translateX(0)' },
      { opacity: 0, transform: 'translateX(100%)' },
    ],
  },
  'slide-out-end': {
    keyframes: [
      { opacity: 1, transform: 'translateX(0)' },
      { opacity: 0, transform: 'translateX(100%)' },
    ],
    options: { duration: durations.normal, easing: easings.exit, fill: 'both' },
    rtlKeyframes: [
      { opacity: 1, transform: 'translateX(0)' },
      { opacity: 0, transform: 'translateX(-100%)' },
    ],
  },

  // --- Slide (subtle, for dropdowns/popovers) ---
  'slide-down': {
    keyframes: [
      { opacity: 0, transform: 'translateY(-0.5rem)' },
      { opacity: 1, transform: 'translateY(0)' },
    ],
    options: { duration: durations.fast, easing: easings.spring, fill: 'both' },
  },
  'slide-up': {
    keyframes: [
      { opacity: 1, transform: 'translateY(0)' },
      { opacity: 0, transform: 'translateY(-0.5rem)' },
    ],
    options: { duration: durations.fast, easing: easings.exit, fill: 'both' },
  },

  // --- Emphasis ---
  shake: {
    keyframes: [
      { transform: 'translateX(0)' },
      { transform: 'translateX(-4px)' },
      { transform: 'translateX(4px)' },
      { transform: 'translateX(-4px)' },
      { transform: 'translateX(4px)' },
      { transform: 'translateX(0)' },
    ],
    options: { duration: durations.slow, easing: easings.standard, fill: 'both' },
  },
  pulse: {
    keyframes: [
      { transform: 'scale(1)' },
      { transform: 'scale(1.05)' },
      { transform: 'scale(1)' },
    ],
    options: { duration: durations.slow, easing: easings.standard, fill: 'both' },
  },
  bounce: {
    keyframes: [
      { transform: 'translateY(0)' },
      { transform: 'translateY(-6px)' },
      { transform: 'translateY(0)' },
      { transform: 'translateY(-3px)' },
      { transform: 'translateY(0)' },
    ],
    options: { duration: 400, easing: easings.standard, fill: 'both' },
  },

  // --- Flash ---
  flash: {
    keyframes: [
      { opacity: 1 },
      { opacity: 0 },
      { opacity: 1 },
    ],
    options: { duration: durations.slow, easing: easings.standard, fill: 'both' },
  },

  // --- Spin ---
  spin: {
    keyframes: [
      { transform: 'rotate(0deg)' },
      { transform: 'rotate(360deg)' },
    ],
    options: { duration: 600, easing: 'linear', iterations: Infinity },
  },

  // --- Dialog/Overlay ---
  'dialog-show': {
    keyframes: [
      { opacity: 0, transform: 'scale(0.95)' },
      { opacity: 1, transform: 'scale(1)' },
    ],
    options: { duration: 150, easing: easings.spring, fill: 'both' },
  },
  'dialog-hide': {
    keyframes: [
      { opacity: 1, transform: 'scale(1)' },
      { opacity: 0, transform: 'scale(0.95)' },
    ],
    options: { duration: durations.fast, easing: easings.exit, fill: 'both' },
  },
  'overlay-show': {
    keyframes: [{ opacity: 0 }, { opacity: 1 }],
    options: { duration: durations.normal, easing: easings.entrance, fill: 'both' },
  },
  'overlay-hide': {
    keyframes: [{ opacity: 1 }, { opacity: 0 }],
    options: { duration: durations.normal, easing: easings.exit, fill: 'both' },
  },

  // --- Tooltip ---
  'tooltip-show': {
    keyframes: [
      { opacity: 0, transform: 'scale(0.9)' },
      { opacity: 1, transform: 'scale(1)' },
    ],
    options: { duration: durations.fast, easing: easings.spring, fill: 'both' },
  },
  'tooltip-hide': {
    keyframes: [
      { opacity: 1, transform: 'scale(1)' },
      { opacity: 0, transform: 'scale(0.9)' },
    ],
    options: { duration: 75, easing: easings.exit, fill: 'both' },
  },

  // --- Collapse/Expand (height-based) ---
  'collapse': {
    keyframes: [
      { opacity: 1, overflow: 'hidden' },
      { opacity: 0, overflow: 'hidden' },
    ],
    options: { duration: durations.normal, easing: easings.exit, fill: 'both' },
  },
  'expand': {
    keyframes: [
      { opacity: 0, overflow: 'hidden' },
      { opacity: 1, overflow: 'hidden' },
    ],
    options: { duration: durations.normal, easing: easings.entrance, fill: 'both' },
  },

  // --- Deny-close (for dialogs) ---
  'deny-close': {
    keyframes: [
      { transform: 'scale(1)' },
      { transform: 'scale(1.01)' },
      { transform: 'scale(1)' },
      { transform: 'scale(1.01)' },
      { transform: 'scale(1)' },
    ],
    options: { duration: durations.slow, easing: easings.standard, fill: 'both' },
  },

  // --- Check/Radio ---
  'check-in': {
    keyframes: [
      { opacity: 0, transform: 'scale(0)' },
      { opacity: 1, transform: 'scale(1)' },
    ],
    options: { duration: 150, easing: easings.spring, fill: 'both' },
  },
  'check-out': {
    keyframes: [
      { opacity: 1, transform: 'scale(1)' },
      { opacity: 0, transform: 'scale(0)' },
    ],
    options: { duration: durations.fast, easing: easings.exit, fill: 'both' },
  },
}
