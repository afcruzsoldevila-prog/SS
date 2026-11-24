// The rare and the silly, in pixels, each drawn around 0,0 in scene units: a
// funny alien in a saucer, a space whale, a jellyfish, a banana, a teapot and
// Voyager. They come by seldom; the alien seldomest of all.

import type { Motion } from './motion.js'
import { Canvas, inDisc, sprite } from './pixel.js'
import { pixelText } from './sun.js'

const P = 4

/** Paints cells inside an ellipse centred on cx,cy. */
function ellipse(c: Canvas, cx: number, cy: number, rx: number, ry: number, color: (x: number, y: number) => string | undefined): void {
  c.paint(Math.floor(cx - rx), Math.floor(cy - ry), Math.ceil(cx + rx), Math.ceil(cy + ry), (x, y) =>
    ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1 ? color(x, y) : undefined,
  )
}

function line(c: Canvas, x0: number, y0: number, x1: number, y1: number, color: string): void {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1)

  for (let i = 0; i <= n; i++) {
    c.set(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), color)
  }
}

// ---- The alien --------------------------------------------------------------

/**
 * A twelve-second show, once every `cycle` seconds from `start`: a saucer swoops
 * in and stops with a squash, its dome pops off, a little green alien springs up,
 * waves, holds up a sign, ducks back down, and the saucer zips away.
 */
export function alien(motion: Motion, cycle: number, start: number, at: [number, number]): string {
  const [hx, hy] = at
  const show = (name: string, frames: [number, string][]): string => motion.show(name, cycle, start, frames)

  const saucer = new Canvas()
  ellipse(saucer, 0, 1, 15, 3.4, (x, y) => (y < 1 ? '#d9d5e4' : y < 2 ? '#a7a4ba' : '#6d6a85'))
  ellipse(saucer, 0, 4, 6, 1.6, () => '#47445e')
  const lights = (shift: number): string => {
    const c = new Canvas()
    const colors = ['#ff5a4a', '#ffd166', '#5cc690']
    ;[-12, -8, -4, 0, 4, 8, 12].forEach((x, i) => c.set(x, 2, colors[(i + shift) % 3] ?? '#ffd166'))

    return sprite(c, 0, 0, P)
  }

  const dome = new Canvas()
  ellipse(dome, 0, -1, 7.5, 7, (x, y) => (y >= -1 ? undefined : (x === -4 && y === -5) || (x === -3 && y === -6) ? '#ffffffcc' : '#9fe3e855'))
  for (let x = -7; x <= 6; x++) {
    dome.set(x, -2, '#c9f2f4aa')
  }

  // The alien: a big green head, huge eyes, antennae with bobbles, a grin.
  const head = (eyes: 'open' | 'shut'): string => {
    const c = new Canvas()
    line(c, -2, -10, -4, -14, '#7ed957')
    line(c, 2, -10, 4, -14, '#7ed957')
    ellipse(c, -4.5, -14.5, 1.3, 1.3, () => '#ffd166')
    ellipse(c, 4.5, -14.5, 1.3, 1.3, () => '#ffd166')
    ellipse(c, 0, -6, 5.5, 4.8, (x, y) => (x > 2 && y > -6 ? '#5cb83c' : '#7ed957'))
    ellipse(c, 0, 0, 3, 3, (x) => (x > 0 ? '#5cb83c' : '#7ed957'))

    if (eyes === 'open') {
      ellipse(c, -2.2, -6.5, 1.6, 2.2, () => '#10101a')
      ellipse(c, 2.2, -6.5, 1.6, 2.2, () => '#10101a')
      c.set(-3, -8, '#ffffff')
      c.set(1, -8, '#ffffff')
    } else {
      line(c, -3, -6, -1, -6, '#10101a')
      line(c, 1, -6, 3, -6, '#10101a')
    }
    // The grin, and a cheeky tongue.
    line(c, -2, -3, 2, -3, '#10101a')
    c.set(-3, -4, '#10101a')
    c.set(3, -4, '#10101a')
    c.set(1, -2, '#ff7fa0')

    return sprite(c, 0, 0, P)
  }
  const arm = (raised: boolean): string => {
    const c = new Canvas()

    if (raised) {
      line(c, 3, -1, 6, -5, '#7ed957')
      ellipse(c, 6.5, -6.5, 1.4, 1.4, () => '#7ed957')
    } else {
      line(c, 3, -1, 7, -3, '#7ed957')
      ellipse(c, 7.5, -3.5, 1.4, 1.4, () => '#7ed957')
    }

    return sprite(c, 0, 0, P)
  }
  const sign = (() => {
    const c = new Canvas()
    c.paint(-21, -15, -8, -7, (x, y) => (y === -15 || y === -8 || x === -21 || x === -9 ? '#c9b27a' : '#fff8ec'))
    line(c, -15, -7, -15, -1, '#8a6a45')
    line(c, -14, -1, -4, -1, '#7ed957')

    return sprite(c, 0, 0, P) + sprite(pixelText('HI!', '#ec6a45'), -15 * P, -14 * P, P)
  })()

  const blink = motion.frames([head('open'), head('open'), head('open'), head('open'), head('shut')], 3.5)
  const wave = motion.frames([arm(true), arm(false)], 0.6)

  // The timeline, in seconds of the show.
  const move = show('ufo-move', [
    [0, 'transform:translate(' + (hx + 900) + 'px,' + (hy - 260) + 'px);opacity:1;animation-timing-function:cubic-bezier(.2,.7,.3,1.2)'],
    [1.3, `transform:translate(${hx}px,${hy}px);opacity:1`],
    [9.6, `transform:translate(${hx}px,${hy}px);opacity:1;animation-timing-function:cubic-bezier(.6,0,.9,.4)`],
    [10.5, `transform:translate(${hx - 700}px,${hy - 600}px);opacity:1`],
    [10.6, `transform:translate(${hx - 700}px,${hy - 600}px);opacity:0`],
  ])
  const squash = show('ufo-squash', [
    [0, 'transform:scale(1.25,.8)'],
    [1.3, 'transform:scale(1,1)'],
    [1.45, 'transform:scale(1.18,.82)'],
    [1.65, 'transform:scale(.94,1.08)'],
    [1.85, 'transform:scale(1,1)'],
    [9.55, 'transform:scale(1,1)'],
    [9.8, 'transform:scale(.8,1.25)'],
    [10.2, 'transform:scale(1.5,.6)'],
  ])
  const domeMove = show('ufo-dome', [
    [0, 'transform:translate(0,0)'],
    [2, 'transform:translate(0,0);animation-timing-function:cubic-bezier(.3,1.6,.6,1)'],
    [2.4, 'transform:translate(0,-84px)'],
    [8.6, 'transform:translate(0,-84px);animation-timing-function:ease-in'],
    [9, 'transform:translate(0,0)'],
  ])
  const pop = show('ufo-pop', [
    [0, 'transform:translateY(64px)'],
    [2.3, 'transform:translateY(64px);animation-timing-function:cubic-bezier(.3,1.8,.6,1)'],
    [2.8, 'transform:translateY(0)'],
    [8.2, 'transform:translateY(0);animation-timing-function:ease-in'],
    [8.6, 'transform:translateY(64px)'],
  ])
  const showSign = show('ufo-sign', [
    [0, 'opacity:0;transform:translateY(20px)'],
    [4.8, 'opacity:0;transform:translateY(20px);animation-timing-function:cubic-bezier(.3,1.7,.6,1)'],
    [5.1, 'opacity:1;transform:translateY(0)'],
    [7.6, 'opacity:1;transform:translateY(0)'],
    [7.8, 'opacity:0;transform:translateY(20px)'],
  ])
  const bob = motion.keyframes('bob', 'from{transform:translateY(-4px)}to{transform:translateY(4px)}')

  const centre = 'transform-box:view-box;transform-origin:0 0;'

  return (
    `<g opacity="0" style="${move}">` +
    `<g style="animation:${bob} .8s steps(2,end) infinite alternate">` +
    `<g style="${centre}${squash}">` +
    // The alien sits in the saucer's well, behind its rim.
    `<g clip-path="url(#ufoWell)"><g style="${pop}"><g transform="translate(0 -8)">${blink}${wave}<g style="${showSign}">${sign}</g></g></g></g>` +
    sprite(saucer, 0, 0, P) +
    motion.frames([lights(0), lights(1), lights(2)], 1.2) +
    `<g style="${domeMove}">${sprite(dome, 0, 0, P)}</g>` +
    `</g></g></g>`
  )
}

/** The clip that lets the alien rise out of the saucer, not through its floor. */
export const ALIEN_DEFS = `<clipPath id="ufoWell"><rect x="-120" y="-160" width="240" height="160"/></clipPath>`

// ---- The space whale --------------------------------------------------------

/** A big gentle whale, swimming left, flicking its tail, glowing spots along its back. */
export function whale(motion: Motion): string {
  const body = new Canvas()
  const half = (x: number): number => 8.5 * Math.sin((Math.PI * (x + 25)) / 46) ** 0.55

  body.paint(-25, -10, 21, 10, (x, y) => {
    const h = half(x + 0.5)
    const yy = y + 0.5 + (x > 8 ? (x - 8) * 0.12 : 0)

    if (Number.isNaN(h) || Math.abs(yy) > h) {
      return undefined
    }

    return yy > h * 0.35 ? '#9a94cf' : yy > -h * 0.2 ? '#4f53a8' : '#3b3f8f'
  })
  // Eye, mouth, a fin, and glowing spots.
  body.set(-18, -2, '#fff3df')
  body.set(-18, -1, '#10101a')
  line(body, -25, 2, -14, 3, '#1d1a4a')
  for (const [x, y] of [[-8, 6], [-7, 7], [-6, 8], [-5, 9], [-6, 7], [-5, 8]] as const) {
    body.set(x, y, '#3b3f8f')
  }
  const spots = new Canvas()
  ;[[-12, -6], [-6, -7], [0, -7], [6, -6], [11, -4], [-9, -4], [3, -5]].forEach(([x, y]) => spots.set(x ?? 0, y ?? 0, '#cfc8ff'))

  const tail = (up: boolean): string => {
    const c = new Canvas()

    for (let x = 20; x < 26; x++) {
      c.set(x, 2 + Math.round((x - 20) * 0.1), '#3b3f8f')
      c.set(x, 3, '#4f53a8')
    }
    const s = up ? -1 : 1
    c.paint(25, -8, 33, 9, (x, y) => {
      const t = x - 25
      const reach = 2 + t * 0.9

      return (s * (y + 0.5 - 2.5) >= 0 && Math.abs(y + 0.5 - 2.5) < reach && Math.abs(y + 0.5 - 2.5) > t * 0.3) || (t < 2 && Math.abs(y + 0.5 - 2.5) < 2)
        ? '#3b3f8f'
        : undefined
    })

    return sprite(c, 0, 0, P)
  }
  const glow = motion.keyframes('whaleglow', '0%,100%{opacity:1}50%{opacity:.35}')
  const swim = motion.keyframes('swim', 'from{transform:translateY(-12px)}to{transform:translateY(12px)}')

  return (
    `<g style="animation:${swim} 7s steps(6,end) infinite alternate;animation-delay:${motion.at(14)}">` +
    motion.frames([tail(true), tail(false)], 3.2) +
    sprite(body, 0, 0, P) +
    `<g style="animation:${glow} 5s steps(3,end) infinite;animation-delay:${motion.at(5)}">${sprite(spots, 0, 0, P)}</g>` +
    `</g>`
  )
}

// ---- The space jellyfish ----------------------------------------------------

/** A jellyfish drifting upward, its bell pulsing and its tentacles swaying. */
export function jellyfish(motion: Motion): string {
  const frame = (squeezed: boolean): string => {
    const c = new Canvas()
    const rx = squeezed ? 5.2 : 6.5
    const ry = squeezed ? 6 : 4.8

    ellipse(c, 0, 0, rx, ry, (x, y) => (y >= 0 ? undefined : y < -ry + 1.5 ? '#f6c3e6cc' : (x + y) % 3 === 0 ? '#ffd6f0dd' : '#e58fc8aa'))
    for (let x = -Math.floor(rx); x < Math.ceil(rx); x++) {
      c.set(x, 0, '#f6c3e6cc')
    }
    ;[-4, -2, 0, 2, 4].forEach((tx, k) => {
      for (let y = 1; y < 13; y++) {
        const sway = Math.round(Math.sin(y * 0.6 + k + (squeezed ? Math.PI : 0)) * 1.2)
        c.set(Math.round(tx * (squeezed ? 0.8 : 1)) + sway, y, y < 8 ? '#e58fc899' : '#e58fc855')
      }
    })

    return sprite(c, 0, 0, P)
  }

  return motion.frames([frame(false), frame(true)], 2.4)
}

// ---- Odd objects ------------------------------------------------------------

/** Spins whatever it holds a quarter turn at a time about its middle. */
function tumbling(motion: Motion, inner: string, period: number, offset: number): string {
  const spin = motion.keyframes('tumble', 'to{transform:rotate(360deg)}')

  return `<g style="transform-box:view-box;transform-origin:0 0;animation:${spin} ${period}s steps(4,end) infinite;animation-delay:${motion.at(period, offset)}">${inner}</g>`
}

/** A banana. In space. */
export function banana(motion: Motion): string {
  const c = new Canvas()

  c.paint(-8, -5, 8, 4, (x, y) => {
    const px = x + 0.5
    const curve = (px / 7.5) ** 2 * 4 - 2.2
    const thick = 1.9 * (1 - (px / 8.5) ** 2)
    const d = y + 0.5 - curve

    if (Math.abs(px) > 7.5 || Math.abs(d) > thick) {
      return undefined
    }
    if (Math.abs(px) > 6.5) {
      return '#5a4a2a'
    }

    return d < -thick * 0.4 ? '#fff0a0' : d > thick * 0.35 ? '#d9a62a' : '#f7d046'
  })

  return tumbling(motion, sprite(c, 0, 0, P), 10, 3)
}

/** A china teapot, adrift: if anyone asks, it's been there all along. */
export function teapot(motion: Motion): string {
  const c = new Canvas()

  line(c, 4, 0, 8, -3, '#d8d0e4')
  line(c, 5, 1, 8, -2, '#b8b0c8')
  // The handle: a ring.
  ellipse(c, -6.5, 0.5, 3, 3, (x, y) => (Math.hypot(x + 0.5 + 6.5, y) < 1.6 ? undefined : '#d8d0e4'))
  ellipse(c, 0, 1, 5.5, 4.2, (x, y) => (y === 1 ? '#6f8fd8' : x > 2 && y > 1 ? '#b8b0c8' : '#ece6f4'))
  ellipse(c, 0, -3, 3.2, 1.4, () => '#d8d0e4')
  c.set(0, -5, '#6f8fd8')
  c.set(-2, 0, '#ffffff')

  return tumbling(motion, sprite(c, 0, 0, P), 16, 7)
}

/** Voyager: dish, golden record, long booms, still sending home. */
export function voyager(motion: Motion): string {
  const c = new Canvas()

  // The magnetometer boom, the RTG boom with its power units, the science boom.
  line(c, 3, 2, 24, 10, '#8c84bd')
  line(c, -3, 3, -11, 8, '#b7aec9')
  ellipse(c, -11, 8, 1.6, 1.6, () => '#6d6a85')
  ellipse(c, -13, 9, 1.6, 1.6, () => '#6d6a85')
  line(c, 2, 3, 6, 9, '#b7aec9')
  c.paint(5, 9, 8, 11, () => '#c9c3d6')
  // The body, with the golden record on it.
  c.paint(-3, 1, 4, 5, (x, y) => (y === 1 ? '#c9c3d6' : '#6d6a85'))
  ellipse(c, 0.5, 3, 1.4, 1.4, () => '#f0c75a')
  // The big dish, facing us.
  ellipse(c, 0.5, -4, 7, 6, (x, y) => (inDisc(x, y + 4, 1) ? '#8a879f' : x - y > 6 ? '#bcb6c8' : '#f0ece4'))
  line(c, 0, -4, 0, -11, '#b7aec9')

  const light = (on: boolean): string => {
    const l = new Canvas()

    if (on) {
      l.set(4, 4, '#ff5a4a')
    }

    return sprite(l, 0, 0, P)
  }

  return sprite(c, 0, 0, P) + motion.frames([light(true), light(false), light(false), light(false)], 4)
}
