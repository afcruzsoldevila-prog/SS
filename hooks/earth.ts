// Earth in pixels, lit from the upper left where the sun is: continents and
// clouds turning past, storms with the odd lightning on the night side, city
// lights in the dark, a glint on the water, a rare soft rainbow, meteors
// burning up at the edge of the air, and the Moon going round.

import type { Motion } from './motion.js'
import { Canvas, discPath, inDisc, ramp, seeded, spansPath, sprite, wrappingNoise } from './pixel.js'

const P = 4
const R = 26
const STRIP = 112
const SPIN = 300
const CLOUD_SPIN = 190
const LIGHT = (() => {
  const v = [-0.62, -0.55, 0.56]
  const len = Math.hypot(...v)

  return v.map(c => c / len) as [number, number, number]
})()

/** How directly the sun lights the cell's spot on the globe, -1 to 1, or undefined off the globe. */
function lambert(x: number, y: number, r = R): number | undefined {
  const nx = (x + 0.5) / r
  const ny = (y + 0.5) / r
  const zz = 1 - nx * nx - ny * ny

  if (zz < 0) {
    return undefined
  }

  return nx * LIGHT[0] + ny * LIGHT[1] + Math.sqrt(zz) * LIGHT[2]
}

const land = wrappingNoise(41, STRIP, 13)
const landFine = wrappingNoise(42, STRIP, 5)
const wet = wrappingNoise(43, STRIP, 9)
const lights = wrappingNoise(44, STRIP, 3)
const cloudBig = wrappingNoise(51, STRIP, 9)
const cloudFine = wrappingNoise(52, STRIP, 4)

const isLand = (x: number, y: number): boolean => land(x, y) * 0.68 + landFine(x, y) * 0.32 > 0.55

/** The continents, one strip that scrolls round. */
export function landStrip(): Canvas {
  const canvas = new Canvas()

  return canvas.paint(0, -R, STRIP, R, (x, y) => {
    const lat = Math.abs((y + 0.5) / R)

    if (lat > 0.9) {
      return '#e8eef0'
    }
    if (!isLand(x, y)) {
      return lat > 0.82 && wet(x, y) > 0.5 ? '#dfe8ec' : undefined
    }
    if (lat > 0.78) {
      return '#d5dfe2'
    }
    const height = land(x, y)

    if (lat > 0.12 && lat < 0.45 && wet(x, y) < 0.42) {
      return height > 0.7 ? '#9c8256' : '#b59c68'
    }

    return height > 0.68 ? '#2f5d39' : height > 0.6 ? '#3d7543' : '#58884a'
  })
}

/** City lights on the land, warm specks. */
export function cityStrip(): Canvas {
  const random = seeded(45)
  const canvas = new Canvas()

  return canvas.paint(0, -R, STRIP, R, (x, y) => {
    const lat = Math.abs((y + 0.5) / R)
    const r = random()

    if (lat > 0.75 || !isLand(x, y) || lights(x, y) < 0.55 || r > 0.55) {
      return undefined
    }

    return r < 0.12 ? '#fff1c4' : '#ffc965'
  })
}

/** Where the three storms sit on the cloud strip. */
const STORMS = [
  { x: 16, y: -9, turns: 2.2 },
  { x: 58, y: 8, turns: 2.6 },
  { x: 92, y: -15, turns: 2 },
]

/** The clouds: broad drifts and three spiral storms, one strip that scrolls round a little faster. */
export function cloudStrip(): Canvas {
  const canvas = new Canvas()

  canvas.paint(0, -R, STRIP, R, (x, y) => {
    const lat = (y + 0.5) / R
    const band = Math.cos(lat * Math.PI * 2.6) * 0.12
    const v = cloudBig(x, y) * 0.62 + cloudFine(x, y) * 0.38 + band

    return v > 0.66 ? '#f2f0eadd' : v > 0.61 ? '#c9c8c6aa' : undefined
  })

  // Hurricanes: a white swirl with a spiral groove and a clear eye.
  for (const storm of STORMS) {
    const size = 4 + storm.turns

    for (let y = -6; y <= 6; y++) {
      for (let x = -8; x <= 8; x++) {
        const dx = x + 0.5
        const dy = (y + 0.5) / 0.72
        const rho = Math.hypot(dx, dy)

        if (rho > size) {
          continue
        }
        const groove = Math.sin(2 * Math.atan2(dy, dx) + rho * 1.25)
        const cell = (((storm.x + x) % STRIP) + STRIP) % STRIP
        const color = rho < 0.9 ? '#7d93ad' : groove < -0.45 ? (rho > size - 1.5 ? undefined : '#b9bec4cc') : rho > size - 1.2 ? '#e6e4dfaa' : '#f7f5f0'

        if (color !== undefined) {
          canvas.set(cell, storm.y + y, color)
        }
      }
    }
  }

  return canvas
}

/** A little zigzag of light inside each storm. */
function bolt(cx: number, cy: number, seed: number): Canvas {
  const random = seeded(seed)
  const canvas = new Canvas()
  let x = cx
  let y = cy - 2

  for (let i = 0; i < 5; i++) {
    canvas.set(x, y, i === 2 ? '#ffffff' : '#dfe8ffee')
    x += random() < 0.5 ? 1 : -1
    y += 1
  }
  canvas.set(cx - 1, cy, '#a9c2ff88')
  canvas.set(cx + 1, cy, '#a9c2ff88')

  return canvas
}

/** Two copies of a strip side by side, scrolling one cell at a time, once round each `period`. */
function scrolling(motion: Motion, id: string, canvas: Canvas, period: number, offset = 0): string {
  const name = motion.keyframes('scroll', `from{transform:translateX(0)}to{transform:translateX(-${STRIP}px)}`)

  return (
    `<g style="animation:${name} ${period}s steps(${STRIP},end) infinite;animation-delay:${motion.at(period, offset)}">` +
    `<g id="${id}" fill="none" stroke-width="1">${canvas.paths()}</g><use href="#${id}" x="${STRIP}"/>` +
    `</g>`
  )
}

/** The spans of the night side, for clipping city lights and lightning to it. */
function nightSpans(): { y: number; x0: number; x1: number }[] {
  const spans = []

  for (let y = -R; y < R; y++) {
    let x0: number | undefined

    for (let x = -R; x < R; x++) {
      const l = lambert(x, y)

      if (l !== undefined && l < 0.02 && x0 === undefined) {
        x0 = x
      }
    }
    if (x0 !== undefined) {
      const w = Math.round(Math.sqrt(Math.max(0, R * R - (y + 0.5) ** 2)))
      spans.push({ y, x0, x1: w })
    }
  }

  return spans
}

/** The Moon, small and cratered. */
function moon(): Canvas {
  const r = 7
  const craters = [
    [-2, -3, 1.6],
    [2, 1, 2],
    [-3, 3, 1.2],
    [3, -3, 1],
  ] as const
  const canvas = new Canvas()

  return canvas.paint(-r, -r, r, r, (x, y) => {
    if (!inDisc(x, y, r)) {
      return undefined
    }
    const l = lambert(x, y, r) ?? 0
    const inCrater = craters.some(([cx, cy, cr]) => Math.hypot(x + 0.5 - cx, y + 0.5 - cy) < cr)

    return ramp(inCrater ? ['#1b1a2c', '#4a4658', '#8f8a90', '#bdb4a8'] : ['#1d1c30', '#5a5568', '#b3aba2', '#e9e0cf'], (l + 0.35) / 1.35, x, y, 0.5)
  })
}

/** Earth at cx, cy, with all its weather, and its Moon. Returns what draws behind it and in front. */
export function earth(motion: Motion, cx: number, cy: number): string {
  const body = new Canvas()

  // The air round it, bright on the day side.
  body.paint(-R - 2, -R - 2, R + 2, R + 2, (x, y) => {
    if (inDisc(x, y, R) || !inDisc(x, y, R + 2)) {
      return undefined
    }
    const a = Math.atan2(y + 0.5, x + 0.5)
    const facing = (Math.cos(a) * LIGHT[0] + Math.sin(a) * LIGHT[1]) / Math.hypot(LIGHT[0], LIGHT[1])
    const outer = !inDisc(x, y, R + 1)

    return facing > 0.1 ? (outer ? '#5b9fe055' : '#86c4f0aa') : facing > -0.35 ? (outer ? undefined : '#3a6cc066') : undefined
  })
  // The sea, shaded.
  body.paint(-R, -R, R, R, (x, y) => {
    const l = lambert(x, y)

    return l === undefined || !inDisc(x, y, R) ? undefined : ramp(['#081a40', '#0d2858', '#143c7c', '#1c529a', '#2a6cb6'], (l + 0.25) / 1.2, x, y, 0.35)
  })

  // The glint of sun on water, shimmering.
  const gx = Math.round(LIGHT[0] * R * 0.62)
  const gy = Math.round(LIGHT[1] * R * 0.62)
  const glint = (shift: number): string => {
    const canvas = new Canvas()
    canvas.paint(gx - 4, gy - 3, gx + 4, gy + 3, (x, y) => {
      const d = Math.hypot((x + 0.5 - gx) / 3.6, (y + 0.5 - gy) / 2.4)

      return d < 0.45 ? '#dff3ffcc' : d < 1 && (x + y + shift) % 2 === 0 ? '#7fc4f088' : undefined
    })

    return canvas.paths()
  }

  // Night, with a thin warm line of dusk along its edge, and a soft shade at the day side's rim.
  const shade = new Canvas()
  shade.paint(-R, -R, R, R, (x, y) => {
    const l = lambert(x, y)

    if (l === undefined || !inDisc(x, y, R)) {
      return undefined
    }
    if (l < 0.02) {
      if (!inDisc(x, y, R - 1)) {
        return '#22336f99'
      }

      return l < -0.06 ? '#040a26dd' : (x + y) % 2 === 0 ? '#040a26dd' : '#040a2699'
    }
    if (l < 0.09) {
      return '#d98a5a3a'
    }
    const rim = Math.hypot(x + 0.5, y + 0.5) / R

    return rim > 0.9 ? '#06143044' : undefined
  })

  const night = spansPath(nightSpans())
  const disc = discPath(R)

  // Lightning: each storm has its own rhythm, two quick flickers and then quiet.
  const boltName = motion.keyframes('bolt', '0%{opacity:0}2%{opacity:1}3%{opacity:0}4.5%{opacity:.8}5.5%{opacity:0}100%{opacity:0}')
  const bolts = STORMS.map(
    (s, i) =>
      `<g opacity="0" style="animation:${boltName} ${[29, 41, 53][i]}s steps(1,end) infinite;animation-delay:${motion.at([29, 41, 53][i] ?? 29, i * 7)}"><g fill="none" stroke-width="1">${bolt(s.x, s.y, 60 + i).paths()}</g></g>`,
  ).join('')
  const boltStrip = (() => {
    const name = motion.keyframes('scroll', `from{transform:translateX(0)}to{transform:translateX(-${STRIP}px)}`)

    return (
      `<g style="animation:${name} ${CLOUD_SPIN}s steps(${STRIP},end) infinite;animation-delay:${motion.at(CLOUD_SPIN, 40)}">` +
      `<g id="earthBolts">${bolts}</g><use href="#earthBolts" x="${STRIP}"/></g>`
    )
  })()

  // A rainbow, now and then, in soft earthy colours over the day side.
  const rainbow = (() => {
    const colors = ['#b8685caa', '#c99560aa', '#cfc483a0', '#8fb487a0', '#7c9fc0a0', '#8d7fb099']
    const canvas = new Canvas()
    const rx = -14
    const ry = 4

    colors.forEach((color, i) => {
      const rad = 9 - i * 0.9

      for (let k = 0; k <= 60; k++) {
        const a = Math.PI + (k / 60) * Math.PI
        canvas.set(Math.round(rx + rad * Math.cos(a)), Math.round(ry + rad * 0.8 * Math.sin(a)), color)
      }
    })
    const name = motion.keyframes('rainbow', '0%{opacity:0}8%{opacity:0}12%{opacity:.75}22%{opacity:.75}27%{opacity:0}100%{opacity:0}')

    return `<g opacity="0" style="animation:${name} 420s steps(12,end) infinite;animation-delay:${motion.at(420, 90)}"><g fill="none" stroke-width="1">${canvas.paths()}</g></g>`
  })()

  // Meteors: short bright streaks where the air begins.
  const meteorName = motion.keyframes('meteor', '0%{opacity:0;transform:translate(0,0)}94%{opacity:0;transform:translate(0,0)}95%{opacity:1;transform:translate(0,0)}99%{opacity:1;transform:translate(3px,3px)}100%{opacity:0;transform:translate(3px,3px)}')
  const meteors = [
    { a: -1.15, period: 23 },
    { a: -0.55, period: 31 },
    { a: 2.4, period: 47 },
  ]
    .map((m, i) => {
      const x = Math.round(Math.cos(m.a) * (R + 3))
      const y = Math.round(Math.sin(m.a) * (R + 3))
      const canvas = new Canvas()
      canvas.set(x, y, '#fff6e0')
      canvas.set(x - 1, y - 1, '#ffd08a')
      canvas.set(x - 2, y - 2, '#f5a55a99')
      canvas.set(x - 3, y - 3, '#ec6a4555')

      return `<g opacity="0" style="animation:${meteorName} ${m.period}s steps(4,end) infinite;animation-delay:${motion.at(m.period, i * 5)}"><g fill="none" stroke-width="1">${canvas.paths()}</g></g>`
    })
    .join('')

  const globe =
    `<g transform="translate(${cx} ${cy}) scale(${P})">` +
    `<defs><clipPath id="earthDisc"><path d="${disc}"/></clipPath><clipPath id="earthNight"><path d="${night}"/></clipPath></defs>` +
    `<g fill="none" stroke-width="1">${body.paths()}</g>` +
    `<g fill="none" stroke-width="1">${motion.frames([glint(0), glint(1)], 7)}</g>` +
    `<g clip-path="url(#earthDisc)"><g transform="translate(${-R} 0)">` +
    scrolling(motion, 'earthLand', landStrip(), SPIN) +
    scrolling(motion, 'earthClouds', cloudStrip(), CLOUD_SPIN, 40) +
    `</g></g>` +
    `<g fill="none" stroke-width="1">${shade.paths()}</g>` +
    `<g clip-path="url(#earthNight)"><g transform="translate(${-R} 0)">${scrolling(motion, 'earthCities', cityStrip(), SPIN)}${boltStrip}</g></g>` +
    rainbow +
    meteors +
    `</g>`

  // The Moon: behind Earth on the far half of its orbit, in front on the near half.
  const period = 640
  const ax = 66 * P
  const ay = 11 * P
  const mx = motion.keyframes('moonx', `from{transform:translateX(${-2 * ax}px)}to{transform:translateX(0)}`)
  const my = motion.keyframes('moony', `from{transform:translateY(${-ay}px)}to{transform:translateY(${ay}px)}`)
  const front = motion.keyframes('moonfront', '0%{opacity:1}50%{opacity:0}100%{opacity:0}')
  const back = motion.keyframes('moonback', '0%{opacity:0}50%{opacity:1}100%{opacity:1}')
  const moonSprite = sprite(moon(), cx + ax, cy, P)
  const orbiting = (fade: string, rest: number): string =>
    `<g opacity="${rest}" style="animation:${fade} ${period}s steps(1,end) infinite;animation-delay:${motion.at(period, -period / 4)}">` +
    `<g style="animation:${mx} ${period / 2}s ease-in-out infinite alternate;animation-delay:${motion.at(period, -period / 4)}">` +
    `<g style="animation:${my} ${period / 2}s ease-in-out infinite alternate;animation-delay:${motion.at(period)}">${moonSprite}</g></g></g>`

  return orbiting(back, 0) + globe + orbiting(front, 1)
}

