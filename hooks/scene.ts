// The pixel deep-space scene: one SVG string, built from the weekly usage (0 to
// 1) and the clock. Always there: the sun in its Dyson sphere (top left), Earth
// and the Moon (bottom right), stars, nebulae and a few asteroids. Everything
// else is a visitor that comes and goes on a schedule, one at a time, so the sky
// never gets crowded. Every motion's phase comes from the clock, so a redraw
// picks up where the last one was.

import { andromeda, asteroid, blackHole, comet, pinwheel, ringedPlanet, smallPlanet } from './bodies.js'
import { earth } from './earth.js'
import { ALIEN_DEFS, alien, banana, jellyfish, teapot, voyager, whale } from './extras.js'
import { Motion } from './motion.js'
import { Canvas, seeded, sprite } from './pixel.js'
import { capitalShip, fighter } from './ships.js'
import { sun, sunGlow } from './sun.js'
import { work } from './work.js'
import type { ShipName, WorkPhase } from './work.js'

const W = 1600
const H = 1000
const P = 4
const SUN = [210, 190] as const
const EARTH = [1320, 776] as const

/**
 * When each visitor crosses: seconds into its own repeating cycle, and from where
 * to where. The starts are chosen so that, over the whole 40-hour round of all
 * the cycles, two visitors at most are on screen at once,
 * save about six minutes in twenty hours with three.
 */
export const VISITORS = {
  planet: { cycle: 1600, start: 0, duration: 360, from: [1900, 200], to: [-300, 168] },
  andromeda: { cycle: 1600, start: 400, duration: 360, from: [-320, 560], to: [1920, 480] },
  blackhole: { cycle: 1600, start: 800, duration: 360, from: [1800, 500], to: [-200, 580] },
  spiral: { cycle: 1600, start: 1200, duration: 360, from: [-160, 420], to: [1760, 360] },
  comet: { cycle: 800, start: 200, duration: 32, from: [640, -80], to: [1720, 300] },
  capital: { cycle: 2400, start: 840, duration: 420, from: [-260, 128], to: [1860, 128] },
  fighter: { cycle: 3600, start: 2580, duration: 80, from: [1120, 1120], to: [1120, -160] },
  whale: { cycle: 3600, start: 120, duration: 300, from: [1900, 460], to: [-320, 520] },
  jellyfish: { cycle: 2400, start: 540, duration: 240, from: [760, 1080], to: [820, -120] },
  banana: { cycle: 2400, start: 2080, duration: 80, from: [-100, 140], to: [1700, 520] },
  teapot: { cycle: 4800, start: 400, duration: 120, from: [1700, 640], to: [-100, 560] },
  voyager: { cycle: 4800, start: 3940, duration: 420, from: [-160, 560], to: [1760, 520] },
  // The other planets: small and far, one at a time, each by its own kind of path.
  mercury: { cycle: 3600, start: 0, duration: 300, from: [1700, -40], to: [-60, 1040] },
  venus: { cycle: 3600, start: 600, duration: 420, from: [-60, 700], to: [1660, 660] },
  mars: { cycle: 3600, start: 1200, duration: 360, from: [1000, -40], to: [1040, 1040] },
  jupiter: { cycle: 3600, start: 1800, duration: 480, from: [1680, 120], to: [-80, 140] },
  uranus: { cycle: 3600, start: 2400, duration: 420, from: [-60, 1040], to: [1660, -40] },
  neptune: { cycle: 3600, start: 3000, duration: 420, from: [760, 1040], to: [700, -40] },
  // The alien's show: it swoops in from `from` and stops at `to` for a few seconds.
  alien: { cycle: 6000, start: 4920, duration: 12, from: [1960, 180], to: [1060, 440] },
} as const satisfies Record<string, { cycle: number; start: number; duration: number; from: readonly [number, number]; to: readonly [number, number] }>

export type VisitorName = keyof typeof VISITORS

// ---- Stars and nebulae ------------------------------------------------------

const TWINKLE = [6.3, 8.1, 9.7]

/** A layer of pixel stars one screen wide, split by twinkle so each group can blink on its own. */
function starTile(motion: Motion, id: string, seed: number, count: number, sparkle: number, colors: readonly string[]): string {
  const random = seeded(seed)
  const groups = [new Canvas(), new Canvas(), new Canvas(), new Canvas()]

  for (let i = 0; i < count; i++) {
    const x = Math.floor(random() * (W / P))
    const y = Math.floor(random() * (H / P))
    const color = colors[Math.floor(random() * colors.length)] ?? '#fff3df'
    const group = groups[random() < 0.6 ? 0 : 1 + Math.floor(random() * 3)] ?? groups[0]

    if (group === undefined) {
      continue
    }
    group.set(x, y, color)

    if (random() < sparkle) {
      const arm = `${color.slice(0, 7)}88`
      group.set(x - 1, y, arm)
      group.set(x + 1, y, arm)
      group.set(x, y - 1, arm)
      group.set(x, y + 1, arm)
    }
  }
  const name = motion.keyframes('twinkle', '0%,100%{opacity:1}50%{opacity:.3}')
  const twinkling = groups
    .slice(1)
    .map((g, i) => {
      const period = TWINKLE[i] ?? 7

      return `<g style="animation:${name} ${period}s steps(2,end) infinite;animation-delay:${motion.at(period, seed + i)}">${sprite(g, 0, 0, P)}</g>`
    })
    .join('')

  return `<g id="${id}">${sprite(groups[0] ?? new Canvas(), 0, 0, P)}${twinkling}</g>`
}

/** Chunky contour-banded nebulae, in big pixels, with a dithered heart. */
function nebulae(): string {
  const big = 8
  const canvas = new Canvas()
  const cloud = (cx: number, cy: number, r: number, squash: number, seed: number, bands: readonly string[], heart: string): void => {
    const random = seeded(seed)
    const waves = [2, 3, 5].map(k => ({ k, a: 0.07 + random() * 0.09, p: random() * Math.PI * 2 }))
    const reach = (a: number): number => 1 + waves.reduce((sum, w) => sum + w.a * Math.sin(w.k * a + w.p), 0)

    canvas.paint(Math.floor(cx - r * 1.4), Math.floor(cy - r * 1.4), Math.ceil(cx + r * 1.4), Math.ceil(cy + r * 1.4), (x, y) => {
      const dx = x + 0.5 - cx
      const dy = (y + 0.5 - cy) / squash
      const d = Math.hypot(dx, dy) / (r * reach(Math.atan2(dy, dx)))

      if (d > 1) {
        return canvas.get(x, y)
      }
      if (d < 0.32) {
        return (x + y) % 2 === 0 ? heart : bands[bands.length - 1]
      }

      return bands[Math.min(bands.length - 1, Math.floor((1 - d) * bands.length * 1.2))]
    })
  }

  cloud(52, 76, 44, 0.6, 101, ['#0f0d3e', '#171452', '#211c68'], '#3a2f8a')
  cloud(148, 36, 30, 0.58, 211, ['#170f30', '#2a1640', '#45204a'], '#6e3456')

  return sprite(canvas, 0, 0, big)
}

/** A layer that drifts left one pixel at a time, a screen width every `period` seconds, two copies wide. */
function drifting(motion: Motion, id: string, inner: string, period: number): string {
  const name = motion.keyframes('drift', `from{transform:translateX(0)}to{transform:translateX(-${W}px)}`)

  return `<g style="animation:${name} ${period}s steps(${W / P},end) infinite;animation-delay:${motion.at(period)}">${inner}<use href="#${id}" x="${W}"/></g>`
}

// ---- The scene --------------------------------------------------------------

/**
 * The whole scene.
 * @param usage weekly usage, 0 to 1
 * @param seconds the clock in seconds (plus any shift a preview asked for)
 * @param label the words under the sun
 */
export function buildScene(
  usage: number,
  seconds: number,
  label: string,
  job?: { phase: WorkPhase; since: number; ship: ShipName },
): string {
  const u = Math.min(1, Math.max(0, usage))
  const motion = new Motion(seconds)
  const visit = (name: VisitorName, inner: string): string => {
    // While a ship is at work, the visitors step aside.
    if (job !== undefined) {
      return ''
    }
    const v = VISITORS[name]

    return motion.visit(`v-${name}`, inner, v.cycle, v.start, v.duration, [v.from[0], v.from[1]], [v.to[0], v.to[1]])
  }

  const far = starTile(motion, 'farStars', 11, 120, 0, ['#8c84bd', '#6e6a9a', '#cfc8ff'])
  const mid = starTile(motion, 'midStars', 23, 70, 0.15, ['#fff3df', '#cfc8ff', '#f3dcb5'])
  const near = starTile(motion, 'nearStars', 37, 30, 0.5, ['#ffffff', '#fff3df'])
  const random = seeded(71)
  const rocks = Array.from({ length: 7 }, (_, i) => {
    const x = Math.round((80 + random() * 1440) / P) * P
    const y = Math.round((380 + random() * 300) / P) * P

    return `<g transform="translate(${x} ${y})">${asteroid(motion, 300 + i, 3 + Math.floor(random() * 4))}</g>`
  }).join('')
  const cometPath = VISITORS.comet
  const jobLayers = job === undefined ? undefined : work(motion, job.phase, seconds - job.since, job.ship, [SUN[0], SUN[1]], [1320, 450])

  const body =
    `<defs>${ALIEN_DEFS}${jobLayers?.defs ?? ''}</defs>` +
    `<rect width="${W}" height="${H}" fill="#06061c"/>` +
    `<g class="upos">${sunGlow(motion, u, SUN[0], SUN[1])}</g>` +
    drifting(motion, 'farTile', `<g id="farTile">${nebulae()}${far}</g>`, 1800) +
    (['mercury', 'venus', 'mars', 'jupiter', 'uranus', 'neptune'] as const).map(p => visit(p, smallPlanet(p))).join('') +
    drifting(motion, 'midTile', `<g id="midTile">${mid}</g>`, 1100) +
    visit('andromeda', andromeda()) +
    visit('spiral', pinwheel(motion)) +
    visit('blackhole', blackHole(motion)) +
    visit('planet', ringedPlanet(motion)) +
    visit('voyager', voyager(motion)) +
    visit('teapot', teapot(motion)) +
    visit('whale', whale(motion)) +
    visit('jellyfish', jellyfish(motion)) +
    drifting(motion, 'nearTile', `<g id="nearTile">${near}${rocks}</g>`, 700) +
    `<g class="epos">${earth(motion, EARTH[0], EARTH[1])}</g>` +
    // The sun sits a little smaller in the top-left corner, clear of the conversation.
    (jobLayers?.back ?? '') +
    `<g class="upos"><g transform="translate(${SUN[0]} ${SUN[1]}) scale(.8) translate(${-SUN[0]} ${-SUN[1]})">${sun(motion, u, label, SUN[0], SUN[1])}</g></g>` +
    (jobLayers?.front ?? '') +
    visit('comet', comet(cometPath.to[0] - cometPath.from[0], cometPath.to[1] - cometPath.from[1])) +
    visit('capital', capitalShip(motion)) +
    visit('fighter', fighter(motion)) +
    visit('banana', banana(motion)) +
    alien(motion, VISITORS.alien.cycle, VISITORS.alien.start, [VISITORS.alien.to[0], VISITORS.alien.to[1]])

  const style =
    `<style>${motion.css()}` +
    // On a tall screen, bring the sun and Earth in toward the middle.
    `@media (max-aspect-ratio: 1/1){.upos{transform:translate(562px,0)}.epos{transform:translate(-472px,-20px)}}` +
    `</style>`

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" shape-rendering="crispEdges">` +
    style +
    body +
    `</svg>`
  )
}
