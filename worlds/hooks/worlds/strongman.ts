// Strong Man: a pop-art comic strongman, halftone dots and a sunburst behind
// him, who works along with the conversation. Send a message and he catches
// it overhead (HUP!). While Claude works he presses a barbell, rep after rep,
// sweating (HNNG!), counting. When the answer is done he drops it (THUD!)
// and takes a bow in a burst of confetti. In between he flexes, twirls his
// mustache, kisses his biceps, and lifts a tiny pink dumbbell with his pinky.

import type { ThemeStyle } from 'claude-code'

import { makeColors } from '../make-colors.js'
import { Motion } from '../motion.js'
import type { Pulse, World } from '../world.js'
import { r, seeded, since, svg } from '../world.js'

const INK = '#141014'
const RED = '#e8333a'
const YELLOW = '#ffd93a'
const BLUE = '#2a6ae8'
const SKIN = '#f2b48a'
const BANG = `font-family="Impact,'Arial Black','Helvetica Neue',sans-serif" font-weight="900"`

const { theme, problems } = makeColors({
  label: 'Strong Man',
  only: 'light',
  roles: { accent: '#1f55c8', danger: '#c8222a', success: '#2a8a3a', warning: '#a86a00', pro: '#7a3ab0' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#f2ead8',
        'surface-1': '#f7f1e3',
        'surface-2': '#fcf8ef',
        'text-primary': '#181418',
        'text-secondary': '#3c3438',
        'text-muted': '#5a5054',
      },
    },
  },
})

// Comic panels and a speech balloon.
const STYLE: ThemeStyle = {
  Text: { fontFamily: ['sans'], fontSize: 15, lineHeight: 24 },
  Heading: { fontFamily: ['sans'], fontWeight: 'bold', italic: true, letterSpacing: 0.5, color: '#c8222a' },
  UserMessage: {
    backgroundColor: YELLOW,
    color: INK,
    fontWeight: 'semibold',
    radius: 22,
    padding: 16,
    borderColor: INK,
    borderWidth: 3,
    shadow: { x: 5, y: 5, blur: 0, color: INK },
  },
  AssistantMessage: {
    backgroundColor: '#fffdf6',
    color: INK,
    radius: 4,
    padding: 18,
    borderColor: INK,
    borderWidth: 3,
    shadow: { x: 6, y: 6, blur: 0, color: RED },
  },
  ToolUse: { fontFamily: ['mono'], color: '#3c3438', backgroundColor: '#fcf8efee', radius: 4, borderColor: INK, borderWidth: 2, paddingX: 8 },
}

const ink = (w = 5) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`

// ---- the strongman, front view, feet at 0,0 --------------------------------------------------

/** Arm angles: [upper, forearm] for his left (our left) and right; 0 hangs down. */
type Arms = { l: readonly [number, number]; r: readonly [number, number] }

const FLEX: Arms = { l: [92, 88], r: [-92, -88] }
const HANG: Arms = { l: [14, 6], r: [-14, -6] }
const PRESS_UP: Arms = { l: [168, 8], r: [-168, -8] }
const PRESS_DOWN: Arms = { l: [62, 112], r: [-62, -112] }
const CURL_UP: Arms = { l: [10, 150], r: [-10, -150] }
const CURL_DOWN: Arms = { l: [10, 20], r: [-10, -20] }
const BOW: Arms = { l: [120, 30], r: [-30, -20] }
const KISS: Arms = { l: [92, 88], r: [-14, -6] }
const PINKY: Arms = { l: [14, 6], r: [-60, -100] }

function arm(side: 1 | -1, style: { upper: string; lower: string }, hold = ''): string {
  // Upper arm: a huge bulging bicep; forearm: thick, with a fist.
  const upper = `<path d="M-26 0C-34 30 -30 70 -18 86H18C30 70 34 30 26 0Z" fill="${SKIN}" ${ink()}/><path d="M${-side * 4} 20c${side * 14} 8 ${side * 14} 30 0 44" stroke="#d8906a" stroke-width="4" fill="none"/>`
  const lower = `<path d="M-18 0C-22 30 -18 56 -14 70H14C18 56 22 30 18 0Z" fill="${SKIN}" ${ink()}/><circle cy="78" r="18" fill="${SKIN}" ${ink()}/>${hold}`

  return `<g style="${style.upper}">${upper}<g transform="translate(0 80)"><g style="${style.lower}">${lower}</g></g></g>`
}

function man(m: Motion, id: string, cycle: number, start: number, poses: readonly (readonly [number, Arms])[], holdL: string, holdR: string, extra: { body?: string; face?: string } = {}): string {
  let count = 0
  const kf = (pick: (a: Arms) => number) => {
    const name = `${id}${count++}`
    m.keyframes(name, poses.map(([t, a]) => `${r((t / cycle) * 100, 3)}%{transform:rotate(${pick(a)}deg);animation-timing-function:ease-in-out}`).join(''))

    return `animation:${name} ${cycle}s linear infinite;animation-delay:${m.at(cycle, -start)}`
  }

  const legs =
    `<path d="M-60 -150L-70 -10H-24L-14 -150ZM14 -150L24 -10H70L60 -150Z" fill="${INK}"/>` +
    `<path d="M-80 -14h60v14h-64zM20 -14h60l4 14h-64z" fill="#5a3a2a" ${ink(4)}/>`
  // A barrel chest in a red-and-white striped leotard with one strap.
  const torso =
    `<path d="M-90 -330C-110 -300 -100 -200 -70 -150H70C100 -200 110 -300 90 -330C40 -350 -40 -350 -90 -330Z" fill="${SKIN}" ${ink()}/>` +
    `<path d="M-84 -250C-90 -200 -80 -170 -70 -150H70C80 -170 90 -200 84 -250C40 -262 -40 -262 -84 -250Z" fill="#fff6ea"/>` +
    `<path d="M-86 -236H86M-84 -212H84M-80 -188H80M-74 -164H74" stroke="${RED}" stroke-width="12"/>` +
    `<path d="M-84 -250C-90 -200 -80 -170 -70 -150H70C80 -170 90 -200 84 -250C40 -262 -40 -262 -84 -250Z" fill="none" ${ink()}/>` +
    `<path d="M40 -250L70 -330" stroke="${RED}" stroke-width="16"/><path d="M40 -250L70 -330" stroke="${INK}" stroke-width="3" opacity=".5"/>` +
    `<path d="M-40 -310c20 10 60 10 80 0" stroke="#d8906a" stroke-width="4" fill="none"/>` +
    `<path d="M-80 -158h160v14h-160z" fill="${INK}"/><rect x="-14" y="-162" width="28" height="22" fill="${YELLOW}" ${ink(3)}/>`
  // Bald head, big curled mustache that twirls, brows.
  const head =
    `<g transform="translate(0 -350)"><path d="M-24 10h48v14h-48z" fill="${SKIN}"/>` +
    `<path d="M-46 -40C-50 -90 50 -90 46 -40C48 -10 30 14 0 14C-30 14 -48 -10 -46 -40Z" fill="${SKIN}" ${ink()}/>` +
    `<path d="M-30 -70c10 -8 20 -10 30 -8" stroke="#fff" stroke-width="5" opacity=".6"/>` +
    `<path d="M-28 -46h18M10 -46h18" ${ink(6)}/><circle cx="-18" cy="-34" r="4" fill="${INK}"/><circle cx="18" cy="-34" r="4" fill="${INK}"/>` +
    `<g style="transform-origin:0 -16px;${m.loop('stache', 6, '0%,80%,100%{transform:rotate(0)}85%{transform:rotate(-6deg)}90%{transform:rotate(6deg)}', 1)}"><path d="M0 -18C-14 -26 -30 -22 -36 -10C-42 0 -52 -2 -54 -12C-50 0 -40 6 -30 0C-20 -6 -10 -10 0 -10C10 -10 20 -6 30 0C40 6 50 0 54 -12C52 -2 42 0 36 -10C30 -22 14 -26 0 -18Z" fill="${INK}"/></g>` +
    (extra.face ?? '') +
    `</g>`

  return (
    `<ellipse cx="0" cy="6" rx="130" ry="14" fill="#00000033"/>` +
    legs +
    torso +
    (extra.body ?? '') +
    `<g transform="translate(-92 -316)">${arm(1, { upper: kf(a => a.l[0]), lower: kf(a => a.l[1]) }, holdL)}</g>` +
    `<g transform="translate(92 -316)">${arm(-1, { upper: kf(a => a.r[0]), lower: kf(a => a.r[1]) }, holdR)}</g>` +
    head
  )
}

/** A comic sound word in a jagged burst. */
function bang(m: Motion, word: string, x: number, y: number, color: string, style: string, size = 64): string {
  const n = 12
  let d = ''

  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2
    const rad = i % 2 === 0 ? size * 2.1 : size * 1.4
    d += `${i === 0 ? 'M' : 'L'}${r(Math.cos(a) * rad * 1.3)} ${r(Math.sin(a) * rad * 0.8)}`
  }

  return `<g transform="translate(${x} ${y})"><g style="${style}"><path d="${d}Z" fill="${color}" ${ink(5)}/><text y="${size * 0.35}" ${BANG} font-size="${size}" text-anchor="middle" fill="#fffdf6" stroke="${INK}" stroke-width="4" paint-order="stroke">${word}</text></g></g>`
}

// ---- what he's doing ------------------------------------------------------------------

const BARBELL = `<g><path d="M-190 0H190" stroke="#8a8a96" stroke-width="10"/><rect x="-200" y="-46" width="30" height="92" rx="6" fill="${INK}"/><rect x="-232" y="-36" width="30" height="72" rx="6" fill="${INK}"/><rect x="170" y="-46" width="30" height="92" rx="6" fill="${INK}"/><rect x="202" y="-36" width="30" height="72" rx="6" fill="${INK}"/><text x="0" y="-16" ${BANG} font-size="28" text-anchor="middle" fill="${RED}" stroke="${INK}" stroke-width="2" paint-order="stroke">500 KG</text></g>`

/** Pressing the barbell: rep after rep, with a counter and sweat, while Claude works. */
function lifting(m: Motion, reps: number): string {
  const cycle = 3
  const poses: readonly (readonly [number, Arms])[] = [
    [0, PRESS_DOWN],
    [1.3, PRESS_UP],
    [1.8, PRESS_UP],
    [3, PRESS_DOWN],
  ]
  const bar = `<g style="${m.loop('bar', cycle, '0%{transform:translateY(0);animation-timing-function:ease-in-out}43%{transform:translateY(-150px);animation-timing-function:ease-in-out}60%{transform:translateY(-150px);animation-timing-function:ease-in-out}100%{transform:translateY(0)}')}"><g transform="translate(0 -320)">${BARBELL}</g></g>`
  const sweat = [-50, 50]
    .map((x, i) => `<path d="M${x} -380c-6 10 -6 16 0 18c6 -2 6 -8 0 -18z" fill="#7ac8ff" ${ink(2)} style="${m.loop('sweat', 1.5, '0%{transform:translateY(0);opacity:1}100%{transform:translateY(60px);opacity:0}', i * 0.7)}"/>`)
    .join('')
  const strain = `<path d="M-14 4c8 -6 20 -6 28 0" ${ink(5)} fill="none"/><path d="M-30 -52l14 6M30 -52l-14 6" ${ink(5)}/>`
  const hnng = bang(m, 'HNNG!', -330, -560, BLUE, m.loop('hnng', cycle, '0%,30%{transform:scale(0);opacity:0}40%{transform:scale(1.1);opacity:1}60%{transform:scale(1);opacity:1}70%,100%{transform:scale(0);opacity:0}'), 44)
  const counter = `<g transform="translate(240 -560)"><rect x="-70" y="-46" width="140" height="64" fill="#fffdf6" ${ink(4)}/><text y="4" ${BANG} font-size="40" text-anchor="middle" fill="${INK}">REP ${reps}</text></g>`

  return man(m, 'lift', cycle, 0, poses, '', '', { body: sweat, face: strain }) + bar + hnng + counter
}

/** Catching your message overhead. */
function catching(m: Motion, age: number, at: number): string {
  const box =
    `<g><rect x="-175" y="-70" width="350" height="110" rx="12" fill="${YELLOW}" ${ink(5)}/><path d="M-80 40l-30 40l70 -40z" fill="${YELLOW}" ${ink(5)}/><path d="M-80 38h50" stroke="${YELLOW}" stroke-width="8"/>` +
    `<text y="4" ${BANG} font-size="36" text-anchor="middle" fill="${INK}">YOUR MESSAGE</text></g>`
  const fall = `<g style="${m.once('drop', 1.4, age, '0%{transform:translateY(-900px);animation-timing-function:ease-in}100%{transform:translateY(0)}')}"><g style="${m.once('wobble', 3, age - 1.4, '0%{transform:translateY(0)}10%{transform:translateY(24px)}25%{transform:translateY(-6px)}40%,100%{transform:translateY(0)}')}"><g transform="translate(0 -560)">${box}</g></g></g>`
  const poses: readonly (readonly [number, Arms])[] = [
    [0, HANG],
    [1, PRESS_UP],
    [8, PRESS_UP],
  ]

  return man(m, 'catch', 600, at, poses, '', '') + fall + bang(m, 'HUP!', -320, -620, RED, m.once('hup', 3, age - 1.3, '0%{transform:scale(0) rotate(-10deg)}15%{transform:scale(1.15) rotate(4deg)}25%{transform:scale(1) rotate(0)}80%{opacity:1}100%{opacity:0;transform:scale(1)}'), 56)
}

/** Curling dumbbells while Claude thinks, before any tool runs. */
function curling(m: Motion): string {
  const bell = `<g transform="translate(0 78) rotate(90)"><rect x="-6" y="-40" width="12" height="80" fill="#8a8a96"/><rect x="-22" y="-52" width="44" height="22" rx="4" fill="${INK}"/><rect x="-22" y="30" width="44" height="22" rx="4" fill="${INK}"/></g>`
  const poses: readonly (readonly [number, Arms])[] = [
    [0, CURL_DOWN],
    [1, { l: CURL_UP.l, r: CURL_DOWN.r }],
    [2, CURL_DOWN],
    [3, { l: CURL_DOWN.l, r: CURL_UP.r }],
    [4, CURL_DOWN],
  ]
  const think = `<g transform="translate(-260 -520)"><circle r="60" fill="#fffdf6" ${ink(4)}/><circle cx="50" cy="70" r="14" fill="#fffdf6" ${ink(3)}/><circle cx="74" cy="100" r="8" fill="#fffdf6" ${ink(3)}/><text y="14" ${BANG} font-size="44" text-anchor="middle" fill="${INK}" style="${m.loop('dots', 1.5, '0%{opacity:.3}50%{opacity:1}100%{opacity:.3}')}">...</text></g>`

  return man(m, 'curl', 4, 0, poses, bell, bell) + think
}

/** The answer is done: the barbell drops, he bows, confetti flies. */
function victory(m: Motion, age: number, at: number): string {
  const poses: readonly (readonly [number, Arms])[] = [
    [0, PRESS_UP],
    [0.6, HANG],
    [1.6, FLEX],
    [4, FLEX],
    [5, BOW],
    [8, BOW],
    [9, HANG],
  ]
  const drop = `<g style="${m.once('bardrop', 1, age, '0%{transform:translate(0,-470px);animation-timing-function:ease-in}60%{transform:translate(0,-40px)}75%{transform:translate(0,-60px)}100%{transform:translate(0,-40px)}')}"><g transform="translate(-60 0) scale(.9)">${BARBELL}</g></g>`
  const rand = seeded(7)
  const confetti = Array.from({ length: 30 }, (_, i) => {
    const color = [RED, YELLOW, BLUE, '#2a8a3a'][i % 4] ?? RED
    const dx = (rand() - 0.5) * 900
    const dy = -300 - rand() * 400

    return `<rect x="-6" y="-4" width="12" height="8" fill="${color}" ${ink(1.5)} style="${m.once(`conf${i}`, 4, age - 1, `0%{transform:translate(0,-400px) rotate(0);opacity:0}5%{opacity:1}40%{transform:translate(${r(dx * 0.7)}px,${r(dy - 400)}px) rotate(300deg)}100%{transform:translate(${r(dx)}px,${r(dy + 260)}px) rotate(720deg);opacity:0}`)}"/>`
  }).join('')

  return (
    man(m, 'win', 600, at, poses, '', '') +
    drop +
    bang(m, 'THUD!', 200, -60, YELLOW, m.once('thud', 2.5, age - 0.6, '0%{transform:scale(0)}15%{transform:scale(1.1)}30%{transform:scale(1)}80%{opacity:1}100%{opacity:0;transform:scale(1)}'), 40) +
    bang(m, 'DONE!', -300, -560, RED, m.once('donebang', 6, age - 1.4, '0%{transform:scale(0) rotate(-8deg)}10%{transform:scale(1.15) rotate(3deg)}20%{transform:scale(1) rotate(0)}85%{opacity:1}100%{opacity:0;transform:scale(1)}'), 60) +
    confetti
  )
}

/** In between: flexing, a kiss on the bicep, and a tiny pink dumbbell lifted with a pinky. */
function idle(m: Motion): string {
  const cycle = 36
  const poses: readonly (readonly [number, Arms])[] = [
    [0, HANG],
    [2, FLEX],
    [8, FLEX],
    [9, KISS],
    [12, KISS],
    [13, HANG],
    [20, HANG],
    [21, PINKY],
    [22, { l: PINKY.l, r: [-60, -150] }],
    [23, PINKY],
    [24, { l: PINKY.l, r: [-60, -150] }],
    [25, PINKY],
    [27, HANG],
    [36, HANG],
  ]
  const tiny = `<g style="${m.show('tiny', cycle, 0, [
    [0, 'opacity:0'],
    [20.8, 'opacity:0'],
    [21, 'opacity:1'],
    [26.8, 'opacity:1'],
    [27, 'opacity:0'],
  ])}"><g transform="translate(0 92) scale(.5)"><rect x="-6" y="-24" width="12" height="48" fill="#ff8ac8" ${ink(3)}/><rect x="-16" y="-30" width="32" height="14" rx="4" fill="#ff5aa8" ${ink(3)}/><rect x="-16" y="16" width="32" height="14" rx="4" fill="#ff5aa8" ${ink(3)}/></g></g>`
  const heart = `<path d="M-110 -470c-10 -14 -30 -4 -20 12l20 16l20 -16c10 -16 -10 -26 -20 -12z" fill="${RED}" ${ink(3)} style="${m.show('kissheart', cycle, 0, [
    [0, 'opacity:0;transform:translateY(0)'],
    [9.5, 'opacity:0;transform:translateY(0)'],
    [10, 'opacity:1;transform:translateY(-10px)'],
    [12, 'opacity:0;transform:translateY(-50px)'],
  ])}"/>`
  const wow = bang(m, 'WOW', -300, -560, YELLOW, m.show('wow', cycle, 0, [
    [0, 'transform:scale(0)'],
    [3, 'transform:scale(0)'],
    [3.4, 'transform:scale(1.1)'],
    [3.7, 'transform:scale(1)'],
    [6.5, 'transform:scale(1)'],
    [7, 'transform:scale(0)'],
  ]), 44)

  return man(m, 'idle', cycle, 0, poses, '', tiny) + heart + wow
}

function scene(seconds: number, pulse: Pulse): string {
  const m = new Motion(seconds)
  const age = since(pulse, seconds)
  const defs =
    `<pattern id="dots" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="9" cy="9" r="3.4" fill="#e8a020" opacity=".35"/></pattern>` +
    `<pattern id="dotsblue" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="7" cy="7" r="2.6" fill="${BLUE}" opacity=".25"/></pattern>`

  // A pop-art sunburst behind him, turning very slowly, over halftone dots.
  const rays = Array.from({ length: 24 }, (_, i) => {
    const a0 = (i / 24) * Math.PI * 2
    const a1 = ((i + 0.5) / 24) * Math.PI * 2

    return `M0 0L${r(Math.cos(a0) * 1400)} ${r(Math.sin(a0) * 1400)}L${r(Math.cos(a1) * 1400)} ${r(Math.sin(a1) * 1400)}Z`
  }).join('')
  const burst = `<g transform="translate(1250 600)"><g style="${m.loop('burst', 120, 'from{transform:rotate(0)}to{transform:rotate(360deg)}')}"><path d="${rays}" fill="#ffe98a"/></g></g>`

  // A reaction plays once, then hands over to what comes after it, without waiting for a redraw.
  const then = (first: string, duration: number, after: string): string =>
    `<g style="${m.once('phaseA', duration, age, '0%,99.9%{opacity:1}100%{opacity:0}')}">${first}</g>` +
    `<g style="${m.once('phaseB', duration, age, '0%,99.9%{opacity:0}100%{opacity:1}')}">${after}</g>`

  let act: string

  if (pulse.kind === 'prompt' && age < 8) {
    act = then(catching(m, age, pulse.at), 8, curling(m))
  } else if (pulse.kind === 'prompt') {
    act = curling(m)
  } else if (pulse.kind === 'tool') {
    act = lifting(m, pulse.n)
  } else if (pulse.kind === 'done' && age < 11) {
    act = then(victory(m, age, pulse.at), 11, idle(m))
  } else {
    act = idle(m)
  }

  // A little comic panel on the left: a pigeon that has seen it all.
  const pigeon =
    `<g transform="translate(200 700)"><rect x="-150" y="-180" width="300" height="240" fill="#fffdf6" ${ink(5)}/><rect x="-150" y="-180" width="300" height="240" fill="url(#dotsblue)"/>` +
    `<g style="${m.loop('peck', 4, '0%,70%,100%{transform:rotate(0)}80%{transform:rotate(20deg)}90%{transform:rotate(0)}')};transform-origin:0 0"><ellipse cx="0" cy="0" rx="50" ry="34" fill="#9aa0b4" ${ink(4)}/><circle cx="40" cy="-34" r="22" fill="#9aa0b4" ${ink(4)}/><path d="M60 -34l18 6l-18 6z" fill="#e8a020" ${ink(3)}/><circle cx="46" cy="-38" r="4" fill="${INK}"/></g>` +
    `<path d="M-20 34v20M10 34v20" ${ink(4)}/>` +
    `<rect x="-140" y="-170" width="180" height="46" fill="${YELLOW}" ${ink(3)}/><text x="-50" y="-140" ${BANG} font-size="22" text-anchor="middle" fill="${INK}">MEANWHILE...</text></g>`

  const body =
    `<rect width="1600" height="1000" fill="#fff3c8"/>` +
    burst +
    `<rect width="1600" height="1000" fill="url(#dots)"/>` +
    // The stage he stands on.
    `<path d="M980 900H1600V1000H980Z" fill="${RED}" ${ink(5)}/><path d="M980 900H1600" ${ink(6)}/><path d="M1000 930h580" stroke="#fffdf6" stroke-width="4" opacity=".6"/>` +
    pigeon +
    `<g transform="translate(1270 900)">${act}</g>`

  return svg(body, m.css(), defs)
}

export const strongman: World = {
  id: 'strongman',
  name: 'Strong Man',
  blurb: 'A pop-art comic strongman who works with you: catches your message, lifts while Claude works, drops the bar when done.',
  alt: 'A pop-art comic scene with a sunburst and halftone dots: a mustached strongman in a striped leotard catches your message overhead, presses a 500 kg barbell rep after rep while Claude works, drops it with a THUD and bows when the answer is done, and flexes in between.',
  scheme: 'light',
  focus: 1270,
  colors: theme,
  problems,
  style: STYLE,
  glass: { blur: 8, tint: '#fcf8ef', opacity: 0.4 },
  reacts: true,
  sound: {
    ambience: {
      reverb: 0.3,
      layers: [
        { wave: 'triangle', notes: ['C3', 'G3'], drone: true, gain: 0.03 },
        { wave: 'square', notes: ['C5', 'E5', 'G5', 'A5'], scatter: 0.06, gain: 0.03, release: 0.15, filter: { type: 'lowpass', hz: 2000 } },
      ],
    },
    cues: {
      send: { layers: [{ wave: 'square', notes: ['G4', 'C5'], step: 0.06, gain: 0.12, release: 0.12, filter: { type: 'lowpass', hz: 2500 } }] },
      tool: { layers: [{ wave: 'brown', gain: 0.12, attack: 0.005, release: 0.15, filter: { type: 'lowpass', hz: 300 } }] },
      done: { layers: [{ wave: 'brown', gain: 0.3, attack: 0.005, release: 0.6, filter: { type: 'lowpass', hz: 160 } }, { wave: 'triangle', notes: ['C5', 'E5', 'G5', 'C6'], step: 0.08, gain: 0.12, release: 0.4 }] },
    },
  },
  scene,
}
