// Two ships of our own design, in pixels, each drawn around 0,0 in scene units:
// a long grey capital ship that cruises sideways under a steady blue drive, and a
// small red fighter that climbs on a flickering orange flame that sheds sparks.

import type { Motion } from './motion.js'
import { Canvas, sprite } from './pixel.js'

const P = 4

/** Whether point px,py is inside the polygon. */
function inside(poly: readonly (readonly [number, number])[], px: number, py: number): boolean {
  let hit = false

  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i] ?? [0, 0]
    const [xj, yj] = poly[j] ?? [0, 0]

    if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) {
      hit = !hit
    }
  }

  return hit
}

function fill(canvas: Canvas, poly: readonly (readonly [number, number])[], color: (x: number, y: number) => string | undefined): void {
  const xs = poly.map(p => p[0])
  const ys = poly.map(p => p[1])

  canvas.paint(Math.floor(Math.min(...xs)), Math.floor(Math.min(...ys)), Math.ceil(Math.max(...xs)), Math.ceil(Math.max(...ys)), (x, y) =>
    inside(poly, x + 0.5, y + 0.5) ? color(x, y) : undefined,
  )
}

// ---- The capital ship -------------------------------------------------------

export function capitalShip(motion: Motion): string {
  const hull = new Canvas()
  const top = (x: number): number => -5 + ((x + 36) / 74) * 5
  const bottom = (x: number): number => 6 - ((x + 36) / 74) * 4

  // A long wedge, forked at the bow.
  fill(hull, [[-36, -5], [38, 0], [38, 2], [-36, 6]], (x, y) => {
    if (x > 27 && y === 1) {
      return undefined
    }
    if (y + 0.5 < top(x) + 1.2) {
      return '#d4d0df'
    }
    if (y + 0.5 > bottom(x) - 1.2) {
      return '#5a5772'
    }
    if (x % 7 === 0) {
      return '#6f6c88'
    }
    if ((y === -2 || y === 2) && x % 3 === 0 && x < 24) {
      return '#ffe9b0'
    }

    return y < 1 ? '#a7a4ba' : '#8a879f'
  })
  // The stepped tower and its mast.
  fill(hull, [[-31, -8], [-11, -8], [-9, -5], [-33, -5]], (x, y) => (y === -8 ? '#e2deeb' : x % 4 === 0 ? '#6f6c88' : '#b3b0c5'))
  fill(hull, [[-27, -11], [-17, -11], [-16, -8], [-28, -8]], (x, y) => (y === -11 ? '#ece8f4' : y === -9 && x % 2 === 0 ? '#ffe9b0' : '#a19eb6'))
  for (let y = -15; y < -11; y++) {
    hull.set(-22, y, '#c9c5d6')
  }
  hull.set(-23, -15, '#c9c5d6')
  hull.set(-21, -15, '#c9c5d6')
  // A keel fin underneath.
  fill(hull, [[-22, 5], [0, 3], [-12, 10]], (x, y) => (y > 7 ? '#47445e' : '#5f5c78'))
  // The engine block.
  fill(hull, [[-41, -4], [-36, -5], [-36, 6], [-41, 5]], () => '#47445e')
  for (const y of [-3, 0, 3]) {
    hull.set(-42, y, '#2c2a40')
    hull.set(-42, y + 1, '#2c2a40')
  }

  // A steady blue drive from three nozzles, breathing a little.
  const plume = (length: number): string => {
    const c = new Canvas()

    for (const y of [-3, 0, 3]) {
      for (let i = 0; i < length; i++) {
        const x = -43 - i
        const color = i < 3 ? '#e8f6ff' : i < 7 ? '#9fd3ff' : i < length - 3 ? '#5b8ee8cc' : '#3b5fb088'
        c.set(x, y, color)
        c.set(x, y + 1, i < length - 4 ? color : '#3b5fb055')
      }
    }

    return sprite(c, 0, 0, P)
  }

  // Running lights: red at the bow, white on the mast, blinking slowly.
  const lights = (isOn: boolean): string => {
    const c = new Canvas()

    if (isOn) {
      c.set(38, 0, '#ff5a4a')
      c.set(-22, -16, '#ffffff')
    }

    return sprite(c, 0, 0, P)
  }

  return motion.frames([plume(13), plume(17), plume(15), plume(16)], 1.6) + sprite(hull, 0, 0, P) + motion.frames([lights(true), lights(false), lights(false)], 3)
}

// ---- The red fighter --------------------------------------------------------

export function fighter(motion: Motion): string {
  const ship = new Canvas()
  const red = (x: number): string => (x < -1 ? '#e45a46' : x >= 1 ? '#8e2620' : '#c8372d')

  // Forward-swept wings, wingtip fins and tail fins.
  fill(ship, [[-2, 9], [-2, 4], [-12, -1], [-13, 2]], x => (x < -9 ? '#e45a46' : '#c8372d'))
  fill(ship, [[2, 9], [2, 4], [12, -1], [13, 2]], x => (x > 9 ? '#7a1f1f' : '#a52c25'))
  fill(ship, [[-13, -4], [-11, -4], [-11, 3], [-13, 3]], () => '#f2ece4')
  fill(ship, [[11, -4], [13, -4], [13, 3], [11, 3]], () => '#c9c3d6')
  fill(ship, [[-3, 7], [-7, 13], [-5, 13], [-2, 10]], () => '#b3322a')
  fill(ship, [[3, 7], [7, 13], [5, 13], [2, 10]], () => '#7a1f1f')
  // The fuselage, nose up, a white stripe down it.
  fill(ship, [[-1, -15], [1, -15], [2, -10], [2, 11], [-2, 11], [-2, -10]], x => red(x))
  for (let y = -6; y < 9; y++) {
    ship.set(-1, y, '#f2ece4')
  }
  // The canopy.
  fill(ship, [[-1, -9], [1, -9], [1, -4], [-1, -4]], (x, y) => (y === -9 && x === -1 ? '#fff8d8' : '#f0c75a'))
  // A long thin cannon along the right side.
  for (let y = -24; y < -6; y++) {
    ship.set(2, y, y < -22 ? '#ffffff' : '#c9c3d6')
  }
  ship.set(2, -7, '#6d6a85')
  // The nozzle.
  fill(ship, [[-2, 11], [2, 11], [2, 13], [-2, 13]], () => '#3a3558')

  // An orange flame that flickers, a different shape each frame.
  const flame = (length: number, lean: number): string => {
    const c = new Canvas()

    for (let i = 0; i < length; i++) {
      const half = i < 2 ? 2 : i < length - 2 ? 1 : 0
      const color = i < 2 ? '#fff1b0' : i < 4 ? '#ffc24a' : i < length - 1 ? '#f2742c' : '#c8372d88'

      for (let x = -half; x < Math.max(1, half); x++) {
        c.set(x + (i > 3 ? lean : 0), 13 + i, color)
      }
    }

    return sprite(c, 0, 0, P)
  }

  // Sparks shed behind, falling away and fading.
  const sparkName = motion.keyframes('spark', `0%{transform:translateY(0);opacity:1}100%{transform:translateY(${8 * P}px);opacity:0}`)
  const sparks = [
    { x: -1, delay: 0, color: '#ffc24a' },
    { x: 1, delay: 0.3, color: '#fff1b0' },
    { x: 0, delay: 0.6, color: '#f2742c' },
  ]
    .map(s => `<rect x="${s.x * P}" y="${20 * P}" width="${P}" height="${P}" fill="${s.color}" style="animation:${sparkName} .9s steps(6,end) infinite;animation-delay:${motion.at(0.9, s.delay)}"/>`)
    .join('')

  return motion.frames([flame(8, 0), flame(11, -1), flame(9, 1)], 0.75) + sparks + sprite(ship, 0, 0, P)
}

// ---- Sonnet's scout and Haiku's dart ------------------------------------------

/** Sonnet's ship: a sleek teal scout with twin pods, nose to the right, on a green ion drive. */
export function scout(motion: Motion): string {
  const ship = new Canvas()

  fill(ship, [[-14, -2], [10, -1], [16, 0], [10, 1], [-14, 3]], (x, y) => (y < 0 ? '#7fe0c8' : y > 1 ? '#2a7f74' : '#47b8a4'))
  fill(ship, [[-12, -7], [-2, -4], [-4, -2], [-13, -3]], () => '#3a9c8c')
  fill(ship, [[-12, 8], [-2, 5], [-4, 3], [-13, 4]], () => '#2a7f74')
  fill(ship, [[2, -2], [7, -1], [7, 0], [2, 0]], () => '#d8fff4')
  ship.set(-11, -6, '#ffe9b0')
  ship.set(-11, 6, '#ffe9b0')
  const drive = (length: number): string => {
    const c = new Canvas()

    for (const y of [0, 1]) {
      for (let i = 0; i < length; i++) {
        c.set(-15 - i, y, i < 2 ? '#e8fff6' : i < 5 ? '#7affc8' : '#3acf9a88')
      }
    }

    return sprite(c, 0, 0, P)
  }

  return motion.frames([drive(6), drive(9), drive(7)], 0.9) + sprite(ship, 0, 0, P)
}

/** Haiku's ship: a small white dart in a gold ring, nose to the right, puffing short pulses. */
export function dart(motion: Motion): string {
  const ship = new Canvas()

  fill(ship, [[-6, -2], [7, 0], [-6, 2]], (x, y) => (y < 0 ? '#ffffff' : '#c9c3d6'))
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * 2 * Math.PI
    ship.set(Math.round(-1 + 5 * Math.cos(a)), Math.round(4.6 * Math.sin(a)), '#f0c75a')
  }
  ship.set(2, 0, '#7fc4f0')
  const puff = (on: boolean): string => {
    const c = new Canvas()

    if (on) {
      c.set(-7, 0, '#fff1b0')
      c.set(-8, 0, '#ffc24a')
      c.set(-9, 0, '#ffc24a88')
    }

    return sprite(c, 0, 0, P)
  }

  return motion.frames([puff(true), puff(false)], 0.5) + sprite(ship, 0, 0, P)
}
