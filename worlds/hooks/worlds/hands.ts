// Hands: a calm deep-cyan ground, and hands that come in from the edges of the
// screen: a man's hands, drawn clean with soft shading, a watch on one wrist,
// shirt cuffs. They wave, point, give a thumbs up, make a peace sign, drum
// their fingers. Cat paws join in: one bats at a ball of yarn a hand dangles,
// one kneads, and one slowly pushes a coffee cup off the ledge.

import type { ThemeStyle } from 'claude-code'

import { makeColors } from '../make-colors.js'
import { Motion } from '../motion.js'
import type { Pulse, World } from '../world.js'
import { r, svg } from '../world.js'

const SKIN = '#e2b08c'
const SKIN_DARK = '#c48d68'
const SKIN_LIGHT = '#f0c8a6'
const NAIL = '#f4d9c8'

const { theme, problems } = makeColors({
  label: 'Hands',
  only: 'dark',
  roles: { accent: '#7fe6e0', danger: '#ff8a7a', success: '#8ae0a0', warning: '#ffd27a', pro: '#c8a8ff' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#08333a',
        'surface-1': '#0a3b43',
        'surface-2': '#0c424b',
        'surface-3': '#0f4952',
        'text-primary': '#f3fbfb',
        'text-secondary': '#cde6e6',
        'text-muted': '#a2c4c6',
      },
    },
  },
})

const STYLE: ThemeStyle = {
  Text: { fontFamily: ['sans'], fontSize: 15, lineHeight: 24 },
  Heading: { fontFamily: ['cursive'], fontWeight: 'bold', fontSize: 20, color: '#ffd27a' },
  UserMessage: {
    backgroundColor: '#fdf3e7',
    color: '#0a3b43',
    fontWeight: 'medium',
    radius: 28,
    padding: 16,
    paddingX: 20,
    shadow: { x: 0, y: 6, blur: 16, color: '#00000044' },
  },
  AssistantMessage: {
    backgroundColor: '#0a3f47',
    color: '#f3fbfb',
    radius: 22,
    padding: 18,
    shadow: { x: 0, y: 8, blur: 22, color: '#00000055' },
  },
  ToolUse: { fontFamily: ['mono'], color: '#cde6e6', backgroundColor: '#08333aee', radius: 14, paddingX: 10 },
}

// ---- a hand made of parts that bend ---------------------------------------------------

/** How a hand is held: each finger's sideways angle and how far it is stretched (1 straight, .25 curled), the thumb, and the wrist's turn. */
type Pose = { spread: readonly [number, number, number, number]; ext: readonly [number, number, number, number]; thumb: readonly [number, number]; wrist: number }

const OPEN: Pose = { spread: [-12, -3, 5, 14], ext: [1, 1, 1, 1], thumb: [-48, 1], wrist: 0 }
const REST: Pose = { spread: [-6, -2, 3, 8], ext: [0.9, 0.95, 0.9, 0.85], thumb: [-30, 0.9], wrist: 0 }
const POINT: Pose = { spread: [-4, 0, 2, 4], ext: [1, 0.25, 0.25, 0.25], thumb: [-10, 0.6], wrist: 0 }
const PEACE: Pose = { spread: [-14, 8, 2, 4], ext: [1, 1, 0.25, 0.25], thumb: [-8, 0.55], wrist: 0 }
const FIST: Pose = { spread: [-2, 0, 2, 4], ext: [0.25, 0.25, 0.25, 0.25], thumb: [-6, 0.5], wrist: 0 }
const THUMB: Pose = { spread: [-2, 0, 2, 4], ext: [0.25, 0.25, 0.25, 0.25], thumb: [-80, 1], wrist: 0 }

// Where each finger leaves the palm, its three segment lengths, and its width.
const FINGERS = [
  { x: -50, y: -156, seg: [54, 34, 28], w: 30 },
  { x: -16, y: -166, seg: [60, 38, 30], w: 31 },
  { x: 18, y: -162, seg: [56, 35, 28], w: 30 },
  { x: 50, y: -148, seg: [44, 28, 24], w: 26 },
] as const

/** One finger, straight up from its base; drawn as rounded segments with creases and a nail. */
function finger(seg: readonly number[], w: number, nail: boolean): string {
  const total = seg.reduce((a, b) => a + b, 0)
  const half = w / 2
  let creases = ''
  let y = 0

  for (let i = 0; i < seg.length - 1; i++) {
    y -= seg[i] ?? 0
    creases += `M${r(-half * 0.6)} ${r(y + 3)}q${r(half * 0.6)} 4 ${r(half * 1.2)} 0`
  }

  return (
    `<rect x="${-half}" y="${-total}" width="${w}" height="${total + 10}" rx="${half}" fill="url(#skin)"/>` +
    `<rect x="${-half + 4}" y="${-total + 4}" width="${w * 0.3}" height="${total - 6}" rx="${w * 0.15}" fill="${SKIN_LIGHT}" opacity=".5"/>` +
    `<path d="${creases}" stroke="${SKIN_DARK}" stroke-width="1.6" fill="none" opacity=".8"/>` +
    (nail ? `<rect x="${-half + 5}" y="${-total + 4}" width="${w - 10}" height="${(seg[2] ?? 20) * 0.7}" rx="${(w - 10) / 2}" fill="${NAIL}" stroke="${SKIN_DARK}" stroke-width="1"/>` : '')
  )
}

/**
 * A right hand, palm toward us, fingers up, wrist at 0,0, with a shirt cuff
 * (and a watch if asked) running off below. `poses` are [seconds, pose] over
 * `cycle` seconds; every joint eases from one to the next.
 */
function hand(m: Motion, id: string, cycle: number, start: number, poses: readonly (readonly [number, Pose])[], cuff: string, watch: boolean, back = false): string {
  let count = 0
  const kf = (pick: (p: Pose) => string) => {
    const name = `${id}k${count++}`
    const frames = poses.map(([t, p]) => `${r((t / cycle) * 100, 3)}%{transform:${pick(p)};animation-timing-function:ease-in-out}`).join('')
    const last = poses[poses.length - 1]?.[1]
    m.keyframes(name, `${frames}100%{transform:${last === undefined ? 'none' : pick(last)}}`)

    return `animation:${name} ${cycle}s linear infinite;animation-delay:${m.at(cycle, -start)}`
  }

  const fingers = FINGERS.map((f, i) => {
    const style = kf(p => `rotate(${p.spread[i]}deg) scaleY(${p.ext[i]})`)

    return `<g transform="translate(${f.x} ${f.y})"><g style="${style}">${finger(f.seg, f.w, !back)}</g></g>`
  }).join('')
  const thumb = `<g transform="translate(-62 -60)"><g style="${kf(p => `rotate(${p.thumb[0]}deg) scaleY(${p.thumb[1]})`)}">${finger([50, 38, 30], 36, !back)}</g></g>`
  const palm =
    `<path d="M-70 -20C-78 -80 -74 -140 -62 -168C-30 -180 30 -178 66 -160C74 -120 76 -60 66 -10C40 8 -40 8 -70 -20Z" fill="url(#skin)"/>` +
    (back
      ? `<path d="M-40 -150l-6 120M-10 -160l-2 130M20 -156l2 126M48 -142l6 110" stroke="${SKIN_DARK}" stroke-width="2" opacity=".35"/>`
      : `<path d="M-60 -110C-20 -96 30 -104 62 -126M-58 -70C-10 -60 30 -76 44 -96M-30 -30C-40 -70 -40 -110 -20 -150" stroke="${SKIN_DARK}" stroke-width="2" fill="none" opacity=".55"/>`)
  const sleeve =
    `<path d="M-64 -4C-66 100 -70 400 -74 700H74C70 400 66 100 66 -4Z" fill="url(#skin)"/>` +
    `<path d="M-90 60H90V900H-90Z" fill="${cuff}"/><path d="M-90 60H90V96H-90Z" fill="${cuff}" stroke="#00000033" stroke-width="2"/><circle cx="60" cy="78" r="6" fill="#f3fbfb" stroke="#00000033"/>` +
    (watch ? `<rect x="-70" y="-4" width="140" height="34" rx="8" fill="#2a2a2e"/><circle cx="0" cy="13" r="26" fill="#d8d8de" stroke="#2a2a2e" stroke-width="6"/><circle cx="0" cy="13" r="20" fill="#f6f6f8"/><path d="M0 13V0M0 13l10 4" stroke="#2a2a2e" stroke-width="2.5" stroke-linecap="round"/>` : '')

  const wrist = kf(p => `rotate(${p.wrist}deg)`)

  return `<g style="${wrist}">${sleeve}${thumb}${palm}${fingers}</g>`
}

/** Brings a hand in from off-screen and back out: [seconds, css] keys over the hand's cycle. */
function enter(m: Motion, name: string, cycle: number, start: number, x: number, y: number, angle: number, out: readonly [number, number], inside: readonly [number, number], times: readonly [number, number, number, number], inner: string): string {
  const [a, b, c, d] = times
  const at = (p: readonly [number, number]) => `transform:translate(${x + p[0]}px,${y + p[1]}px) rotate(${angle}deg)`

  return `<g style="${m.show(name, cycle, start, [
    [0, at(out)],
    [a, `${at(out)};animation-timing-function:ease-out`],
    [b, at(inside)],
    [c, `${at(inside)};animation-timing-function:ease-in`],
    [d, at(out)],
  ])}">${inner}</g>`
}

// ---- the paws ---------------------------------------------------------------------------

function paw(color: string, stripe: string): string {
  const bean = (x: number, y: number, s: number) => `<ellipse cx="${x}" cy="${y}" rx="${9 * s}" ry="${11 * s}" fill="#f2a0b0"/>`

  return (
    `<path d="M-60 900V40C-64 -10 -40 -44 0 -44C40 -44 64 -10 60 40V900Z" fill="${color}"/>` +
    `<path d="M-60 120c30 10 90 10 120 0M-60 200c30 10 90 10 120 0M-60 280c30 10 90 10 120 0" stroke="${stripe}" stroke-width="10" fill="none" opacity=".6"/>` +
    // Toes and the soft pads underneath.
    `<circle cx="-36" cy="-34" r="20" fill="${color}"/><circle cx="-12" cy="-50" r="20" fill="${color}"/><circle cx="14" cy="-50" r="20" fill="${color}"/><circle cx="38" cy="-34" r="20" fill="${color}"/>` +
    bean(-36, -34, 1) +
    bean(-12, -52, 1) +
    bean(14, -52, 1) +
    bean(38, -34, 1) +
    `<path d="M-26 6C-26 -16 26 -16 26 6C26 22 -26 22 -26 6Z" fill="#f2a0b0"/>` +
    // A few fur tufts.
    `<path d="M-60 40l-10 -6l8 14M60 40l10 -6l-8 14" fill="${color}"/>`
  )
}

function scene(seconds: number, _pulse: Pulse): string {
  const m = new Motion(seconds)
  const defs =
    `<radialGradient id="ground" cx=".5" cy=".5" r=".8"><stop offset="0" stop-color="#0f7480"/><stop offset="1" stop-color="#074650"/></radialGradient>` +
    `<linearGradient id="skin" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${SKIN_DARK}"/><stop offset=".35" stop-color="${SKIN}"/><stop offset=".7" stop-color="${SKIN_LIGHT}"/><stop offset="1" stop-color="${SKIN}"/></linearGradient>` +
    `<filter id="shadow" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="14" stdDeviation="14" flood-color="#00222a" flood-opacity=".5"/></filter>`

  // Soft rings on the ground, slowly breathing.
  const rings = [0, 1, 2]
    .map(i => `<circle cx="800" cy="500" r="${300 + i * 180}" fill="none" stroke="#ffffff" stroke-width="2" opacity=".05" style="transform-origin:800px 500px;${m.loop('ring', 12, '0%,100%{transform:scale(1)}50%{transform:scale(1.04)}', i * 4, 'ease-in-out')}"/>`)
    .join('')

  // 1. From the left: a wave hello, then a thumbs up.
  const waveCycle = 44
  const wavePoses: readonly (readonly [number, Pose])[] = [
    [0, REST],
    [3, OPEN],
    [4, { ...OPEN, wrist: -14 }],
    [5, { ...OPEN, wrist: 14 }],
    [6, { ...OPEN, wrist: -14 }],
    [7, { ...OPEN, wrist: 14 }],
    [8, { ...OPEN, wrist: 0 }],
    [10, FIST],
    [11, THUMB],
    [15, THUMB],
    [16, REST],
    [44, REST],
  ]
  const left = enter(m, 'inL', waveCycle, 0, 90, 400, 90, [-460, 0], [0, 0], [0, 2.5, 16, 19], `<g transform="scale(.95)">${hand(m, 'hl', waveCycle, 0, wavePoses, '#f3fbfb', true)}</g>`)

  // 2. From the bottom right: points up at the conversation, then makes a peace sign.
  const pointCycle = 52
  const pointPoses: readonly (readonly [number, Pose])[] = [
    [0, REST],
    [3, POINT],
    [6, { ...POINT, wrist: -8 }],
    [8, POINT],
    [10, PEACE],
    [14, PEACE],
    [15, REST],
    [52, REST],
  ]
  const bottomRight = enter(m, 'inBR', pointCycle, 20, 1360, 980, -30, [180, 420], [0, 0], [0, 2.5, 15, 18], hand(m, 'hb', pointCycle, 20, pointPoses, '#2f4a6a', false))

  // 3. From the right: fingers drumming, impatient, back of the hand to us.
  const drumCycle = 60
  const drumPoses: readonly (readonly [number, Pose])[] = [
    [0, REST],
    ...[0, 1, 2, 3, 4, 5].flatMap(k => {
      const t = 4 + k * 1.2

      return [
        [t, { ...REST, ext: [0.9, 0.95, 0.9, 0.55] }],
        [t + 0.3, { ...REST, ext: [0.9, 0.95, 0.6, 0.85] }],
        [t + 0.6, { ...REST, ext: [0.9, 0.6, 0.9, 0.85] }],
        [t + 0.9, { ...REST, ext: [0.6, 0.95, 0.9, 0.85] }],
      ] as const
    }),
    [12, REST],
    [60, REST],
  ]
  const right = enter(m, 'inR', drumCycle, 36, 1510, 300, -90, [460, 0], [0, 0], [0, 2.5, 13, 16], hand(m, 'hr', drumCycle, 36, drumPoses, '#8a3a3a', true, true))

  // 4. From the top: a hand dangles a ball of yarn on a string, swinging it.
  const yarnCycle = 70
  const yarnHand = hand(m, 'ht', yarnCycle, 10, [
    [0, { ...FIST, thumb: [-20, 0.7] }],
    [70, { ...FIST, thumb: [-20, 0.7] }],
  ], '#3a6a3a', false)
  const yarn =
    `<g transform="translate(0 -180)"><g style="transform-origin:0 0;${m.loop('swing', 3, '0%,100%{transform:rotate(-14deg)}50%{transform:rotate(14deg)}', 0, 'ease-in-out')}">` +
    `<path d="M0 0V-220" stroke="#e86a8a" stroke-width="3"/><circle cy="-250" r="34" fill="#e86a8a"/><path d="M-30 -260q30 -20 60 0M-28 -240q30 20 58 0M-14 -280q14 30 0 60" stroke="#c04a6a" stroke-width="3" fill="none"/></g></g>`
  const top = enter(m, 'inT', yarnCycle, 10, 420, 70, 180, [0, -560], [0, 0], [0, 3, 22, 26], `${yarnHand}${yarn}`)
  // A cat paw from the bottom left bats at the yarn while it hangs there.
  const bat = `<g style="${m.show('bat', yarnCycle, 10, [
    [0, 'transform:translate(440px,1300px) rotate(8deg)'],
    [5, 'transform:translate(440px,1300px) rotate(8deg);animation-timing-function:ease-out'],
    [6, 'transform:translate(430px,700px) rotate(8deg)'],
    [7, 'transform:translate(470px,660px) rotate(-10deg)'],
    [7.6, 'transform:translate(410px,690px) rotate(14deg)'],
    [8.4, 'transform:translate(470px,650px) rotate(-12deg)'],
    [9, 'transform:translate(430px,700px) rotate(8deg)'],
    [12, 'transform:translate(460px,660px) rotate(-6deg)'],
    [12.6, 'transform:translate(430px,700px) rotate(8deg)'],
    [15, 'transform:translate(440px,1300px) rotate(8deg)'],
  ])}"><g transform="scale(1.1)">${paw('#f0a040', '#c87a20')}</g></g>`

  // 5. The coffee cup on the ledge at the right, and the paw that pushes it off, slowly, looking at you.
  const cupCycle = 90
  const cup =
    `<g style="${m.show('cup', cupCycle, 40, [
      [0, 'transform:translate(1330px,760px) rotate(0)'],
      [5, 'transform:translate(1330px,760px) rotate(0)'],
      [7, 'transform:translate(1390px,760px) rotate(0)'],
      [8, 'transform:translate(1420px,760px) rotate(0);animation-timing-function:ease-in'],
      [9.5, 'transform:translate(1480px,1200px) rotate(160deg);opacity:1'],
      [11, 'transform:translate(1480px,1200px) rotate(160deg);opacity:0'],
      [11.1, 'transform:translate(1330px,760px) rotate(0);opacity:0'],
      [16, 'transform:translate(1330px,760px) rotate(0);opacity:1'],
    ])}"><path d="M-30 -60h60l-6 60h-48z" fill="#fdf3e7"/><path d="M30 -46c22 0 22 30 0 30" stroke="#fdf3e7" stroke-width="8" fill="none"/><path d="M-26 -54h52" stroke="#6a3a1a" stroke-width="6"/>` +
    [0, 1].map(i => `<path d="M${-8 + i * 14} -70q-8 -14 0 -28" stroke="#ffffff" stroke-width="3" fill="none" opacity=".6" style="${m.loop('steamc', 3, '0%{transform:translateY(0);opacity:0}40%{opacity:.6}100%{transform:translateY(-20px);opacity:0}', i * 1.5)}"/>`).join('') +
    `</g>`
  const ledge = `<path d="M1180 760h420v40h-420z" fill="#0a3b43"/><path d="M1180 760h420" stroke="#7fe6e0" stroke-width="2" opacity=".4"/>`
  const push = `<g style="${m.show('push', cupCycle, 40, [
    [0, 'transform:translate(1000px,1400px) rotate(80deg)'],
    [2, 'transform:translate(1000px,1400px) rotate(80deg);animation-timing-function:ease-out'],
    [4, 'transform:translate(1240px,720px) rotate(80deg)'],
    [5, 'transform:translate(1240px,720px) rotate(80deg)'],
    [7.5, 'transform:translate(1330px,720px) rotate(80deg)'],
    [10, 'transform:translate(1330px,720px) rotate(80deg)'],
    [12, 'transform:translate(1000px,1400px) rotate(80deg)'],
  ])}"><g transform="scale(.8)">${paw('#8a8a96', '#5a5a66')}</g></g>`
  const oops = `<text x="1440" y="640" font-family="sans-serif" font-size="40" font-weight="800" fill="#ffd27a" opacity="0" style="${m.show('oops', cupCycle, 40, [
    [0, 'opacity:0'],
    [9, 'opacity:0'],
    [9.3, 'opacity:1'],
    [12, 'opacity:1'],
    [12.5, 'opacity:0'],
  ])}">!</text>`

  // 6. Two paws kneading at the bottom left, taking turns.
  const knead = [0, 1]
    .map(i => `<g style="${m.show(`knead${i}`, 80, 60, [
      [0, `transform:translate(${150 + i * 110}px,1300px)`],
      [3, `transform:translate(${150 + i * 110}px,1000px)`],
      ...[0, 1, 2, 3, 4, 5].flatMap(k => [
        [3 + k * 1.4 + i * 0.7, `transform:translate(${150 + i * 110}px,960px)`] as const,
        [3.7 + k * 1.4 + i * 0.7, `transform:translate(${150 + i * 110}px,1000px)`] as const,
      ]),
      [13, `transform:translate(${150 + i * 110}px,1000px)`],
      [15, `transform:translate(${150 + i * 110}px,1300px)`],
    ])}"><g transform="scale(.8)">${paw('#f6f2ea', '#dcd4c4')}</g></g>`)
    .join('')

  const body =
    `<rect width="1600" height="1000" fill="url(#ground)"/>` +
    rings +
    `<g filter="url(#shadow)">${top}${left}${right}${bottomRight}${bat}${knead}</g>` +
    ledge +
    cup +
    `<g filter="url(#shadow)">${push}</g>` +
    oops

  return svg(body, m.css(), defs)
}

export const hands: World = {
  id: 'hands',
  name: 'Hands',
  blurb: "Deep cyan, and hands that come in from the edges to wave, point and drum; cat paws bat at yarn and push a cup off the ledge.",
  alt: "A calm deep-cyan background where a man's hands come in from the edges of the screen to wave, point, give a thumbs up, make a peace sign and drum their fingers, while cat paws bat at a dangling ball of yarn, knead, and slowly push a coffee cup off a ledge.",
  scheme: 'dark',
  focus: 430,
  colors: theme,
  problems,
  style: STYLE,
  glass: { blur: 12, tint: '#08333a', opacity: 0.4 },
  sound: {
    ambience: {
      reverb: 0.5,
      layers: [
        { wave: 'sine', notes: ['F3', 'A3', 'C4'], drone: true, gain: 0.04, tremolo: { hz: 0.1, depth: 0.5 } },
        { wave: 'triangle', notes: ['F4', 'G4', 'A4', 'C5', 'D5'], scatter: 0.12, gain: 0.05, release: 1 },
        { wave: 'crackle', scatter: 0.3, gain: 0.03, filter: { type: 'lowpass', hz: 2000 } },
      ],
    },
    cues: {
      send: { layers: [{ wave: 'triangle', notes: ['C5', 'F5'], step: 0.07, gain: 0.14, release: 0.2 }] },
      done: { layers: [{ wave: 'sine', notes: ['A4', 'C5', 'F5'], step: 0.1, gain: 0.14, release: 0.6 }] },
    },
  },
  scene,
}
