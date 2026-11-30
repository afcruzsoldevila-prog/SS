import type { ThemeBackdropGlass, ThemeColors, ThemeSound, ThemeStyle } from 'claude-code'

import type { WorldsPulse } from '../types'

export type Pulse = WorldsPulse

/** One world: its look, its sound, and a scene drawn from the clock. */
export type World = {
  id: string
  name: string
  /** One line for /world. */
  blurb: string
  /** What the scene shows, for a reader that cannot see it. */
  alt: string
  scheme: 'dark' | 'light'
  colors: ThemeColors
  /** makeColors' contrast notes. */
  problems: readonly string[]
  style: ThemeStyle
  sound?: ThemeSound
  glass?: ThemeBackdropGlass
  /** Where the scene's main subject is, across its 1600 width: phones, which show a narrow strip, center on it. Absent, the middle. */
  focus?: number
  /** Whether the scene answers prompts, tool calls and finished answers (it is redrawn on each). */
  reacts?: boolean
  /** The whole scene as SVG, every motion phased from `seconds`; `pulse` for scenes that react. */
  scene: (seconds: number, pulse: Pulse) => string
}

/** Wraps a scene's body in the root SVG every world uses: 1600 by 1000, cropped to fill any screen. */
export function svg(body: string, css: string, defs = ''): string {
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">` +
    `<defs>${defs}</defs><style>${css}</style>${body}</svg>`
  )
}

/** A small seeded random, so a scene draws the same every time. */
export function seeded(seed: number): () => number {
  let s = seed >>> 0

  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)

    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Rounds for compact markup. */
export const r = (value: number, places = 1): number => Math.round(value * 10 ** places) / 10 ** places

/** Seconds since a pulse, or a large number when there was none. */
export function since(pulse: Pulse, seconds: number): number {
  return pulse.kind === 'idle' ? 1e6 : Math.max(0, seconds - pulse.at)
}

/**
 * The scene for a phone: a tall screen shows only a narrow strip of a wide
 * scene, so start the strip at the world's subject instead of the middle.
 */
export function forPhone(source: string, focus = 800): string {
  // A phone in portrait shows about 460 of the 1600 units; keep the subject in the middle of that strip.
  const x0 = Math.round(Math.min(Math.max(focus - 231, 0), 1600 - 462))

  return source.replace('viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice"', `viewBox="${x0} 0 ${1600 - x0} 1000" preserveAspectRatio="xMinYMid slice"`)
}
