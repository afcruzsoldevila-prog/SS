// Storm: a figure made of white light on a stormy hilltop, holding the power
// of the lightning and loving it. It gathers a ball of energy, flings it to
// the clouds, leaps for joy, runs, cartwheels, spins, catches a bolt in its
// hand, then stands with arms wide in the wind, free. Bolts fork far off, the
// clouds roll, the grass streams, rain slants through.

import type { ThemeStyle } from 'claude-code'

import { makeColors } from '../make-colors.js'
import { Motion } from '../motion.js'
import type { Pulse, World } from '../world.js'
import { r, seeded, svg } from '../world.js'

const BOLT = '#e8f4ff'
const ELECTRIC = '#7ab8ff'
const VIOLET = '#9a7aff'

const { theme, problems } = makeColors({
  label: 'Storm',
  only: 'dark',
  roles: { accent: ELECTRIC, danger: '#ff6a8a', success: '#6ae0b0', warning: '#ffd86a', pro: VIOLET },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0a0d1c',
        'surface-1': '#0f1326',
        'surface-2': '#13182e',
        'surface-3': '#181d36',
        'text-primary': '#f2f6ff',
        'text-secondary': '#c8d0e8',
        'text-muted': '#9aa4c4',
      },
    },
  },
})

const STYLE: ThemeStyle = {
  Text: { fontFamily: ['sans'], fontSize: 15, lineHeight: 24 },
  Heading: { fontFamily: ['sans'], fontWeight: 'bold', italic: true, letterSpacing: 1, color: '#aee0ff' },
  UserMessage: {
    backgroundColor: '#3a2f9a',
    color: '#ffffff',
    fontWeight: 'medium',
    radius: 18,
    padding: 16,
    fill: { gradient: { angle: 120, stops: ['#4a3ab8', '#2a5ac8'] } },
    shadow: { x: 0, y: 0, blur: 20, color: '#7ab8ff55' },
  },
  AssistantMessage: {
    backgroundColor: '#0f1326',
    color: '#f2f6ff',
    radius: 18,
    padding: 18,
    borderColor: '#7ab8ff77',
    borderWidth: 1,
    shadow: { x: 0, y: 0, blur: 18, color: '#7ab8ff33' },
  },
  ToolUse: { fontFamily: ['mono'], color: '#c8d0e8', backgroundColor: '#0a0d1cee', radius: 10, paddingX: 8 },
}

// ---- the figure of light -----------------------------------------------------------------

/** Joint angles, in degrees: lean of the torso, then [upper, lower] for each arm and leg. */
type Pose = { lean: number; al: readonly [number, number]; ar: readonly [number, number]; ll: readonly [number, number]; lr: readonly [number, number] }

// Angles: 0 hangs a limb straight down; positive swings it back (it faces right), negative forward.
const STAND: Pose = { lean: 0, al: [8, -6], ar: [-8, 6], ll: [4, 0], lr: [-4, 0] }
const GATHER: Pose = { lean: 6, al: [-60, -50], ar: [-70, -40], ll: [-10, 20], lr: [10, 10] }
const FLING: Pose = { lean: -6, al: [175, 0], ar: [-175, 0], ll: [0, 0], lr: [0, 0] }
const LEAP: Pose = { lean: -4, al: [150, 10], ar: [-150, -10], ll: [-60, 80], lr: [30, 60] }
const WIDE: Pose = { lean: -6, al: [120, 0], ar: [-120, 0], ll: [6, 0], lr: [-6, 0] }
const RUN_A: Pose = { lean: 10, al: [40, -60], ar: [-50, -70], ll: [-45, 30], lr: [30, 60] }
const RUN_B: Pose = { lean: 10, al: [-50, -70], ar: [40, -60], ll: [30, 60], lr: [-45, 30] }
const CATCH: Pose = { lean: -8, al: [70, 0], ar: [-170, -10], ll: [0, 0], lr: [-8, 0] }

const LOOP = 48

/** The figure's poses over the loop. */
const POSES: readonly (readonly [number, Pose])[] = [
  [0, STAND],
  [1.5, GATHER],
  [4, GATHER],
  [4.4, FLING],
  [5.2, FLING],
  [5.8, LEAP],
  [6.8, LEAP],
  [7.4, STAND],
  // Run to the right.
  ...Array.from({ length: 12 }, (_, i) => [8 + i * 0.33, i % 2 === 0 ? RUN_A : RUN_B] as const),
  [12, LEAP],
  [14, LEAP],
  [14.4, STAND],
  [16, WIDE],
  // Run back to the left.
  ...Array.from({ length: 12 }, (_, i) => [17 + i * 0.33, i % 2 === 0 ? RUN_A : RUN_B] as const),
  [21, STAND],
  [22, CATCH],
  [24.5, CATCH],
  [25.2, LEAP],
  [26.2, LEAP],
  [27, WIDE],
  [36, WIDE],
  [37, STAND],
  [38, GATHER],
  [40, LEAP],
  [41, STAND],
  [42, LEAP],
  [43, STAND],
  [48, STAND],
]

/** Where it is: [seconds, x, y, facing, spin in degrees]. */
const PLACES: readonly (readonly [number, number, number, 1 | -1, number])[] = [
  [0, 330, 820, 1, 0],
  [5.6, 330, 820, 1, 0],
  [6.3, 330, 640, 1, 0],
  [7.4, 330, 820, 1, 0],
  [12, 640, 790, 1, 0],
  // A cartwheel: up and over.
  [12.6, 700, 660, 1, 180],
  [13.4, 760, 790, 1, 360],
  [14.4, 760, 790, 1, 360],
  // A spin on the spot.
  [15, 760, 790, -1, 360],
  [15.5, 760, 790, 1, 360],
  [16, 760, 790, -1, 360],
  [17, 760, 790, -1, 360],
  [21, 330, 820, -1, 360],
  [22, 330, 820, 1, 360],
  [25.2, 330, 820, 1, 360],
  [25.7, 330, 620, 1, 360],
  [26.4, 330, 820, 1, 360],
  [38, 330, 820, 1, 360],
  [40, 330, 700, 1, 360],
  [41, 330, 820, 1, 360],
  [42, 330, 700, 1, 360],
  [43, 330, 820, 1, 360],
  [48, 330, 820, 1, 360],
]

function figure(m: Motion): string {
  let count = 0
  const kf = (pick: (p: Pose) => string) => {
    const name = `fig${count++}`
    m.keyframes(name, POSES.map(([t, p]) => `${r((t / LOOP) * 100, 3)}%{transform:${pick(p)};animation-timing-function:ease-in-out}`).join(''))

    return `animation:${name} ${LOOP}s linear infinite;animation-delay:${m.at(LOOP)}`
  }
  const limb = (a: number, b: number, pick: (p: Pose) => readonly [number, number], extra = '') =>
    `<g style="${kf(p => `rotate(${pick(p)[0]}deg)`)}"><path d="M0 0V${a}" class="lim"/><g transform="translate(0 ${a})"><g style="${kf(p => `rotate(${pick(p)[1]}deg)`)}"><path d="M0 0V${b}" class="lim"/>${extra}</g></g></g>`

  // The orb it gathers, carried at the end of the right forearm.
  const orb = `<circle cy="34" r="14" fill="${BOLT}" filter="url(#bright)" style="${m.show('orb', LOOP, 0, [
    [0, 'opacity:0;transform:scale(.2)'],
    [1.5, 'opacity:1;transform:scale(.6)'],
    [4, 'opacity:1;transform:scale(1.6)'],
    [4.4, 'opacity:0;transform:scale(.2)'],
    [22, 'opacity:0;transform:scale(.2)'],
    [22.3, 'opacity:1;transform:scale(1.2)'],
    [24.5, 'opacity:1;transform:scale(1.2)'],
    [25, 'opacity:0;transform:scale(.2)'],
  ])}"/>`

  const body =
    `<g style="${kf(p => `rotate(${p.lean}deg)`)}">` +
    `<path d="M0 0V-70" class="lim"/><circle cy="-96" r="20" fill="${BOLT}"/>` +
    `<g transform="translate(0 -64)">${limb(36, 32, p => p.al)}${limb(36, 32, p => p.ar, orb)}</g></g>` +
    limb(44, 42, p => p.ll) +
    limb(44, 42, p => p.lr)

  const place = PLACES.map(([t, x, y, f, spin]) => `${r((t / LOOP) * 100, 3)}%{transform:translate(${x}px,${y}px) scaleX(${f}) rotate(${spin}deg)}`).join('')
  m.keyframes('place', place)

  return `<g style="animation:place ${LOOP}s linear infinite;animation-delay:${m.at(LOOP)}"><g transform="scale(1.35) translate(0 -86)"><g filter="url(#bright)">${body}</g></g></g>`
}

// ---- lightning -------------------------------------------------------------------------------

/** A jagged bolt from (x0, y0) to (x1, y1), with a fork or two. */
function bolt(seed: number, x0: number, y0: number, x1: number, y1: number): string {
  const rand = seeded(seed)
  const steps = 12
  let d = `M${x0} ${y0}`
  let forks = ''

  for (let i = 1; i <= steps; i++) {
    const t = i / steps
    const x = x0 + (x1 - x0) * t + (i === steps ? 0 : (rand() - 0.5) * 60)
    const y = y0 + (y1 - y0) * t
    d += `L${r(x)} ${r(y)}`

    if (rand() < 0.2 && i < steps - 2) {
      forks += `M${r(x)} ${r(y)}l${r((rand() - 0.5) * 120)} ${r(40 + rand() * 60)}l${r((rand() - 0.5) * 50)} ${r(30 + rand() * 30)}`
    }
  }

  return `<path d="${d}" stroke="${BOLT}" stroke-width="5" fill="none" stroke-linejoin="bevel"/><path d="${forks}" stroke="${BOLT}" stroke-width="2.5" fill="none"/>`
}

/** Shows a bolt briefly: on, a dip, on again, then gone. */
function strike(m: Motion, name: string, cycle: number, start: number, inner: string): string {
  return `<g opacity="0" filter="url(#bright)" style="${m.show(name, cycle, start, [
    [0, 'opacity:0'],
    [0.05, 'opacity:1'],
    [0.2, 'opacity:.3'],
    [0.32, 'opacity:1'],
    [0.9, 'opacity:0'],
  ])}">${inner}</g>`
}

function storm(m: Motion): string {
  // Far bolts across the sky on their own clocks.
  const far = [
    [37, 3, 1100, 900],
    [53, 21, 500, 1250],
    [29, 13, 1400, 600],
    [61, 40, 200, 1050],
  ]
    .map(([cycle, start, x0, x1], i) => strike(m, `far${i}`, cycle ?? 40, start ?? 0, bolt(i + 1, x0 ?? 0, 120, x1 ?? 0, 620)))
    .join('')
  // The bolt the figure flings up, and the one it catches.
  const up = strike(m, 'fling', LOOP, 4.4, bolt(77, 330, 690, 520, 120))
  const down = strike(m, 'catch', LOOP, 22, bolt(78, 480, 100, 292, 700))
  // The clouds glow softly from within when a bolt goes.
  const cloudGlow = `<ellipse cx="800" cy="160" rx="800" ry="160" fill="${VIOLET}" opacity="0" style="${m.show('cglow', 37, 3, [
    [0, 'opacity:0'],
    [0.1, 'opacity:.22'],
    [1.4, 'opacity:0'],
  ])}"/>`

  return cloudGlow + far + up + down
}

function clouds(m: Motion): string {
  const layer = (y: number, color: string, period: number, seed: number, scale: number) => {
    const rand = seeded(seed)
    let d = `M0 ${y}`

    for (let x = 0; x <= 3200; x += 160) {
      d += `q80 ${r(-30 - rand() * 50 * scale)} 160 0`
    }
    d += `V0H0Z`

    return `<path d="${d}" fill="${color}" style="${m.loop(`cl${seed}`, period, 'from{transform:translateX(0)}to{transform:translateX(-1600px)}')}"/>`
  }

  return layer(260, '#1c2040', 200, 1, 1.2) + layer(190, '#262a52', 140, 2, 1) + layer(120, '#30346a', 100, 3, 0.8)
}

function hill(m: Motion): string {
  const rand = seeded(4)
  let grass = ''

  for (let i = 0; i < 90; i++) {
    const x = rand() * 1600
    const y = 830 + rand() * 160 - (x < 900 ? Math.sin((x / 900) * Math.PI) * 20 : 0)
    const h = 14 + rand() * 22
    grass += `<path d="M${r(x)} ${r(y)}q4 ${r(-h / 2)} ${r(10 + rand() * 6)} ${r(-h)}" stroke="#4a6aa8" stroke-width="2.5" fill="none" style="transform-origin:${r(x)}px ${r(y)}px;${m.loop('grass', 2.2, '0%,100%{transform:skewX(0)}50%{transform:skewX(-14deg)}', rand() * 2.2, 'ease-in-out')}"/>`
  }

  return (
    `<path d="M0 840C200 800 500 790 800 820S1300 880 1600 860V1000H0Z" fill="#141a36"/>` +
    `<path d="M0 840C200 800 500 790 800 820S1300 880 1600 860" stroke="${ELECTRIC}" stroke-width="2" fill="none" opacity=".3"/>` +
    grass
  )
}

function rain(m: Motion): string {
  const rand = seeded(8)
  let d = ''

  for (let i = 0; i < 120; i++) {
    d += `M${Math.floor(rand() * 1800)} ${Math.floor(rand() * 1000)}l-10 26`
  }

  return `<g opacity=".25" style="${m.loop('rain', 1.1, 'from{transform:translate(0,-1000px)}to{transform:translate(-380px,0)}')}"><path d="${d}" stroke="#aac4ff" stroke-width="1.4"/><path d="${d}" stroke="#aac4ff" stroke-width="1.4" transform="translate(0 1000)"/></g>`
}

/** Little sparks that leap from the figure's spot now and then, and fireflies of charge drifting. */
function charge(m: Motion): string {
  const rand = seeded(19)

  return Array.from({ length: 24 }, (_, i) => {
    const x = rand() * 1600
    const y = 300 + rand() * 600
    const period = 7 + rand() * 6

    return `<circle cx="${r(x)}" cy="${r(y)}" r="2.2" fill="#cfe6ff" style="${m.loop('mote', period, `0%{opacity:0;transform:translate(0,0)}30%{opacity:.9}100%{opacity:0;transform:translate(${r((rand() - 0.5) * 80)}px,-60px)}`, rand() * period + i)}"/>`
  }).join('')
}

function scene(seconds: number, _pulse: Pulse): string {
  const m = new Motion(seconds)
  const defs =
    `<linearGradient id="stormsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c0f22"/><stop offset=".55" stop-color="#1a1f44"/><stop offset=".85" stop-color="#3a3488"/><stop offset="1" stop-color="#5a4ab0"/></linearGradient>` +
    `<filter id="bright" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`

  const fig = figure(m)
  const body = `<rect width="1600" height="1000" fill="url(#stormsky)"/>` + storm(m) + clouds(m) + hill(m) + charge(m) + fig + rain(m)

  return svg(body, `.lim{stroke:${BOLT};stroke-width:15;stroke-linecap:round;fill:none}` + m.css(), defs)
}

export const lightning: World = {
  id: 'lightning',
  name: 'Storm',
  blurb: 'A figure of white light on a stormy hill holds the lightning: flings it, catches it, leaps, cartwheels and runs, free.',
  alt: 'A stormy night hilltop where a glowing white figure gathers a ball of lightning, flings it to the clouds, catches a bolt in its hand, leaps, cartwheels, runs and stands with arms wide in the wind, while bolts fork far off and rain slants through.',
  scheme: 'dark',
  focus: 520,
  colors: theme,
  problems,
  style: STYLE,
  glass: { blur: 10, tint: '#0a0d1c', opacity: 0.45 },
  sound: {
    ambience: {
      reverb: 0.6,
      layers: [
        { wave: 'pink', drone: true, gain: 0.14, filter: { type: 'lowpass', hz: 2500 } },
        { wave: 'brown', scatter: 0.05, gain: 0.3, attack: 0.08, release: 3, filter: { type: 'lowpass', hz: 180 } },
        { wave: 'crackle', scatter: 1.2, gain: 0.04, filter: { type: 'highpass', hz: 4000 } },
        { wave: 'sine', notes: ['E3', 'B3'], drone: true, gain: 0.03 },
      ],
    },
    cues: {
      send: { layers: [{ wave: 'white', gain: 0.1, attack: 0.002, release: 0.12, filter: { type: 'highpass', hz: 3000 } }, { wave: 'sine', notes: ['E5'], gain: 0.08, release: 0.3, glide: 12 }] },
      done: { reverb: 0.7, layers: [{ wave: 'brown', gain: 0.25, attack: 0.05, release: 2, filter: { type: 'lowpass', hz: 160 } }] },
    },
  },
  scene,
}
