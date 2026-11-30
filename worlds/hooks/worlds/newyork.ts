// Big Apple: New York at dusk in chunky pixel art, seen across the river from a
// rooftop. The Big Apple itself flies loops over the skyline on little wings.
// Windows light up one by one, taxis stream over the bridge, a ferry crosses,
// an elevated train rattles by, pigeons peck at the ledge, a rat runs off with
// a slice of pizza, a helicopter passes, and now and then fireworks go up.

import type { ThemeStyle } from 'claude-code'

import { makeColors } from '../make-colors.js'
import { Motion } from '../motion.js'
import { art, Canvas, discPath, ramp, sprite } from '../pixel.js'
import type { Pulse, World } from '../world.js'
import { r, seeded, svg } from '../world.js'

const P = 8
const TAXI = '#f6c418'

const { theme, problems } = makeColors({
  label: 'Big Apple',
  only: 'dark',
  roles: { accent: '#5aa9ff', danger: '#ee352e', success: '#2fbf71', warning: TAXI, pro: '#b06bd8' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#11131c',
        'surface-1': '#171a25',
        'surface-2': '#1c1f2c',
        'surface-3': '#222634',
        'text-primary': '#f5f3ee',
        'text-secondary': '#d0ccc2',
        'text-muted': '#a7a296',
      },
    },
  },
})

const STYLE: ThemeStyle = {
  Text: { fontFamily: ['sans'], fontSize: 15, lineHeight: 23 },
  Heading: { fontFamily: ['sans'], fontWeight: 'bold', letterSpacing: 0.5, color: TAXI },
  // Yours: taxi yellow with a checker strip.
  UserMessage: {
    backgroundColor: TAXI,
    color: '#111111',
    fontWeight: 'semibold',
    radius: 4,
    padding: 16,
    paddingBottom: 22,
    shadow: { x: 4, y: 4, blur: 0, color: '#00000088' },
    fill: {
      vector: {
        viewBox: 64,
        slice: 12,
        paths: [
          { d: 'M0 0H64V64H0Z', color: TAXI },
          { d: 'M0 58H64V64H0Z', color: '#111111' },
          { d: 'M0 58h3v3h-3zM6 58h3v3h-3zM12 58h3v3h-3zM18 58h3v3h-3zM24 58h3v3h-3zM30 58h3v3h-3zM36 58h3v3h-3zM42 58h3v3h-3zM48 58h3v3h-3zM54 58h3v3h-3zM60 58h3v3h-3zM3 61h3v3h-3zM9 61h3v3h-3zM15 61h3v3h-3zM21 61h3v3h-3zM27 61h3v3h-3zM33 61h3v3h-3zM39 61h3v3h-3zM45 61h3v3h-3zM51 61h3v3h-3zM57 61h3v3h-3z', color: TAXI },
        ],
      },
    },
  },
  // Claude's: a black subway sign with a colored line stripe.
  AssistantMessage: {
    backgroundColor: '#17171b',
    color: '#f5f3ee',
    radius: 4,
    padding: 18,
    paddingLeft: 24,
    fill: {
      vector: {
        viewBox: 64,
        slice: 16,
        paths: [
          { d: 'M0 0H64V64H0Z', color: '#17171b' },
          { d: 'M0 0H6V64H0Z', color: '#ee352e' },
          { d: 'M6 0H64V2H6Z', color: '#ffffff22' },
        ],
      },
    },
  },
  ToolUse: { fontFamily: ['mono'], color: '#d0ccc2', backgroundColor: '#11131cee', radius: 2, paddingX: 8 },
}

// ---- sprites ------------------------------------------------------------------

const APPLE = art(
  [
    '.......bb.....',
    '......b.gg....',
    '...rrrbrrgg...',
    '..rrrrrrrrrr..',
    '.rrwwrrrrrrrr.',
    '.rwwrrrrrrrrr.',
    '.rrrrkrrrkrrr.',
    '.rrrrrrrrrrrr.',
    '.rrrrkrrrkrrr.',
    '.rrrrrkkkrrrr.',
    '..rrrrrrrrrr..',
    '...rrrdrrdrr..',
    '....dd..dd....',
  ],
  { r: '#e02a2a', w: '#ff9a8a', g: '#3dbb4f', b: '#6b3e1f', k: '#2a0a0a', d: '#a01818' },
)
const WING_UP = art(['ww....', 'www...', '.wwww.', '..wwww'], { w: '#f5f3ee' })
const WING_DOWN = art(['..wwww', '.wwww.', 'www...', 'ww....'], { w: '#f5f3ee' })

const CAB = art(
  ['....kkk.....', '...yyyyyyy..', '..yccyyccyy.', 'yyyyyyyyyyyy', 'yykykykykyyy', 'yyyyyyyyyyyy', '.kk.....kk..'],
  { y: TAXI, c: '#9fd6ff', k: '#111111' },
)
const CAR_RED = art(['...rrrrrr...', '..rccrrccr..', 'rrrrrrrrrrrr', 'rrrrrrrrrrrr', '.kk.....kk..'], { r: '#c93a3a', c: '#9fd6ff', k: '#111111' })

const PIGEON_UP = art(['..gg..', '.gwkg.', 'gggggo', '.gggg.', '..yy..'], { g: '#8a8fa0', w: '#d8dbe6', k: '#111', o: '#e8a030', y: '#e8a030' })
const PIGEON_DOWN = art(['......', '..gg..', '.gwkgo', 'ggggg.', '..yy..'], { g: '#8a8fa0', w: '#d8dbe6', k: '#111', o: '#e8a030', y: '#e8a030' })

const RAT = art(
  ['........tt...', 'ttt...gggg...', '..tggggggggk.', '...gggggggggp', '....g.g..g...'],
  { t: '#d9a0a0', g: '#6b6b74', k: '#111', p: '#d9a0a0' },
)
const SLICE = art(['cccccc', '.yryy.', '..yy..', '..r...'], { c: '#c98a3a', y: '#f2d06b', r: '#d23a2a' })

const HELI = art(
  ['kkkkkkkkkkkk..', '.....kk.......', '..bbbbbbb.....', '.bccbbbbbbbbbb', '.bbbbbbbb...kk', '...k...k......', '..kkkkkkk.....'],
  { k: '#2a2a33', b: '#3e5a8a', c: '#9fd6ff' },
)

// ---- the city -----------------------------------------------------------------

type Tower = { x: number; w: number; h: number; crown: 'flat' | 'needle' | 'deco' | 'step' | 'twin' }

/** The far skyline, on the 8-point grid: towers with their crowns, as one path. */
function skyline(seed: number, base: number, scale: number): { path: string; towers: Tower[] } {
  const rand = seeded(seed)
  const towers: Tower[] = []
  let x = 0

  while (x < 200) {
    const w = 3 + Math.floor(rand() * 5)
    const tall = rand()
    const h = Math.floor((6 + tall * tall * 26) * scale)
    const roll = rand()
    const crown: Tower['crown'] = roll < 0.06 ? 'needle' : roll < 0.12 ? 'deco' : roll < 0.3 ? 'step' : 'flat'
    towers.push({ x, w, h: crown === 'needle' || crown === 'deco' ? h + 10 : h, crown })
    x += w + (rand() < 0.3 ? 1 : 0)
  }

  let d = ''

  for (const t of towers) {
    const top = base - t.h
    d += `M${t.x} ${base}V${top}h${t.w}V${base}Z`

    if (t.crown === 'step') {
      d += `M${t.x + 1} ${top}v-2h${t.w - 2}v2Z`
    }
    if (t.crown === 'needle') {
      // A tall deco tower: setbacks then a mast.
      const c = t.x + Math.floor(t.w / 2)
      d += `M${t.x + 1} ${top}v-3h${t.w - 2}v3ZM${c - 1} ${top - 3}v-4h2v4ZM${c} ${top - 7}v-6h1v6Z`
    }
    if (t.crown === 'deco') {
      // A crown of stacked arches, narrowing to a spire.
      const c = t.x + Math.floor(t.w / 2)
      d += `M${t.x} ${top}v-2h${t.w}v2ZM${t.x + 1} ${top - 2}v-2h${t.w - 2}v2ZM${c - 1} ${top - 4}v-2h2v2ZM${c} ${top - 6}v-5h1v5Z`
    }
  }

  return { path: d, towers }
}

/** Windows on the near skyline: most steady, some lighting up and going dark slowly. */
function windows(m: Motion, towers: readonly Tower[], base: number): string {
  const rand = seeded(31)
  let steady = ''
  let warm = ''
  let blink = ''

  for (const t of towers) {
    for (let y = base - t.h + 2; y < base - 1; y += 2) {
      for (let x = t.x + 1; x < t.x + t.w - 1; x += 2) {
        const roll = rand()

        if (roll < 0.22) {
          steady += `M${x} ${y}h1v1h-1z`
        } else if (roll < 0.3) {
          warm += `M${x} ${y}h1v1h-1z`
        } else if (roll < 0.33) {
          const period = 30 + Math.floor(rand() * 60)
          blink += `<rect x="${x}" y="${y}" width="1" height="1" fill="#ffe7a0" style="${m.loop('lamp', period, '0%,45%{opacity:0}50%,95%{opacity:1}100%{opacity:0}', rand() * period, 'steps(1,end)')}"/>`
        }
      }
    }
  }

  return `<path d="${steady}" fill="#ffd36b"/><path d="${warm}" fill="#ff9e5a"/>${blink}`
}

function sky(): string {
  // A dusk sky dithered in flat bands, one cell per 8 points.
  const canvas = new Canvas()
  const colors = ['#1b1f4a', '#2e2d6b', '#5a3a83', '#9a4a86', '#d9607a', '#f08a5c', '#f7b25a']

  canvas.paint(0, 0, 200, 80, (x, y) => ramp(colors, y / 80, x, y, 0.35))

  return sprite(canvas, 0, 0, P)
}

function bridge(m: Motion): string {
  // A suspension bridge on the right, deck at y 82 (cells), two towers, cables.
  const deck = 82
  const steel = '#3a3f5c'
  let d = `M110 ${deck}h90v2h-90z`

  for (const tx of [130, 176]) {
    d += `M${tx} ${deck - 26}h4v30h-4zM${tx - 1} ${deck - 27}h6v2h-6zM${tx} ${deck - 14}h4v1h-4z`
  }

  // The main cable: up from the anchorage, a sag between the towers, down again; thin suspenders below it.
  const cableY = (x: number): number =>
    x < 132 ? deck - ((x - 110) / 22) * 26 : x < 178 ? deck - 4 - 22 * ((x - 155) / 23) ** 2 : deck - 26 + ((x - 178) / 22) * 16
  let cable = ''
  let hangers = ''

  for (let x = 110; x < 200; x++) {
    const y = Math.round(cableY(x))
    cable += `M${x} ${y}h1v1h-1z`

    if (x % 3 === 0 && y < deck - 1) {
      hangers += `M${x + 0.4} ${y + 1}h.25v${deck - y - 1}h-.25z`
    }
  }
  const cables = cable + hangers

  // Cars on the deck: two lanes, both ways.
  const lane = (y: number, dir: 1 | -1, n: number, period: number): string =>
    Array.from({ length: n }, (_, i) => {
      const car = i % 3 === 1 ? CAR_RED : CAB
      const sprite_ = dir === -1 ? `<g transform="scale(-1 1)">${sprite(car, 0, 0, 2)}</g>` : sprite(car, 0, 0, 2)

      return `<g style="${m.loop(dir === 1 ? 'deckR' : 'deckL', period, dir === 1 ? 'from{transform:translateX(860px)}to{transform:translateX(1640px)}' : 'from{transform:translateX(1640px)}to{transform:translateX(860px)}', (period / n) * i, `steps(${Math.round(780 / 4)},end)`)}"><g transform="translate(0 ${y})">${sprite_}</g></g>`
    }).join('')

  return `<g transform="scale(${P})"><path d="${d}" fill="${steel}"/><path d="${cables}" fill="#4d5478"/></g>` + lane(deck * P - 13, 1, 5, 26) + lane(deck * P - 7, -1, 4, 30)
}

function river(m: Motion): string {
  const rows = [
    ['#1c2a52', 84],
    ['#22335f', 90],
    ['#1a2647', 96],
    ['#152040', 104],
  ] as const
  let out = rows.map(([c, y]) => `<rect y="${y * P}" width="1600" height="${(125 - y) * P}" fill="${c}"/>`).join('')
  // Shimmering reflections: short dashes of light that flicker slowly.
  const rand = seeded(12)

  for (let i = 0; i < 50; i++) {
    const x = Math.floor(rand() * 200) * P
    const y = (87 + Math.floor(rand() * 20)) * P
    const w = (2 + Math.floor(rand() * 5)) * P
    const color = rand() < 0.5 ? '#ffd36b' : '#f08a5c'
    out += `<rect x="${x}" y="${y}" width="${w}" height="${P / 2}" fill="${color}" style="${m.loop('glint', 4 + (i % 5), '0%,100%{opacity:.7}50%{opacity:.15}', rand() * 5, 'steps(3,end)')}"/>`
  }

  return out
}

function ferry(m: Motion): string {
  const boat = art(
    ['....kk......', '..wwwwwwww..', '.wbwbwbwbww.', 'oooooooooooo', '.oooooooooo.'],
    { k: '#2a2a33', w: '#f5f3ee', b: '#4a8ad8', o: '#e86a2a' },
  )

  return m.visit('ferry', sprite(boat, 0, 0, 6), 160, 20, 110, [-80, 760], [1680, 760])
}

function train(m: Motion): string {
  const car = art(['ssssssssssssssss', 'sccsccsccsccsccs', 'ssssssssssssssss', '.kk..........kk.'], { s: '#b8bcc8', c: '#ffe7a0', k: '#222' })
  const cars = [0, 1, 2, 3].map(i => sprite(car, i * 17 * 3, 0, 3)).join('')
  const track = `<rect x="0" y="${70 * P}" width="1600" height="${P}" fill="#262a40"/>` + Array.from({ length: 20 }, (_, i) => `<rect x="${i * 80 + 20}" y="${71 * P}" width="${P}" height="${P * 6}" fill="#262a40"/>`).join('')

  return track + m.visit('train', cars, 90, 15, 14, [-220, 70 * P - 13], [1700, 70 * P - 13])
}

/** The Big Apple, flying loops over the skyline on little wings. */
function apple(m: Motion): string {
  const pair = (wing: Canvas, y: number) => sprite(wing, -5, y, 1) + `<g transform="translate(14 0) scale(-1 1)">${sprite(wing, -5, y, 1)}</g>`
  const wings = m.frames([pair(WING_UP, 2), pair(WING_DOWN, 4)], 0.5)
  const body = `<g transform="scale(5)">${wings}${APPLE.paths().replace(/<path/g, '<path fill="none" stroke-width="1"')}</g>`
  const path = [
    [0, 260, 120],
    [8, 560, 60],
    [16, 880, 140],
    [24, 1180, 70],
    [32, 1380, 200],
    [40, 1100, 260],
    [48, 700, 180],
    [56, 400, 250],
    [64, 260, 120],
  ] as const
  const style = m.show(
    'applefly',
    64,
    0,
    path.map(([t, x, y]) => [t, `transform:translate(${x}px,${y}px);animation-timing-function:ease-in-out`] as const),
  )

  return `<g style="${style}"><g style="${m.loop('appletilt', 4, '0%,100%{transform:rotate(-8deg)}50%{transform:rotate(8deg)}', 0, 'ease-in-out')};transform-origin:35px 30px">${body}</g></g>`
}

function fireworks(m: Motion): string {
  const cycle = 240
  const start = 100
  const colors = ['#ff6b6b', '#ffd36b', '#7fd6ff', '#c99bff']

  return [0, 1, 2]
    .map(i => {
      const cx = 420 + i * 340
      const cy = 170 + (i % 2) * 70
      const color = colors[i % colors.length] ?? '#ffd36b'
      const dots = Array.from({ length: 12 }, (_, k) => {
        const a = (k / 12) * Math.PI * 2
        const dx = Math.round((Math.cos(a) * 90) / P) * P
        const dy = Math.round((Math.sin(a) * 90) / P) * P

        return `<rect x="-4" y="-4" width="8" height="8" fill="${color}" style="${m.show(`fw${i}${k}`, cycle, start + i * 3, [
          [0, 'transform:translate(0,0);opacity:0'],
          [1.6, 'transform:translate(0,0);opacity:1'],
          [3.2, `transform:translate(${dx}px,${dy}px);opacity:1`],
          [5.5, `transform:translate(${dx}px,${dy + 40}px);opacity:0`],
        ])}"/>`
      }).join('')
      const rise = `<rect x="-2" y="0" width="4" height="12" fill="#fff3c0" style="${m.show(`fwr${i}`, cycle, start + i * 3, [
        [0, `transform:translateY(${560 - cy}px);opacity:1`],
        [1.6, 'transform:translateY(0);opacity:1'],
        [1.7, 'opacity:0'],
      ])}"/>`

      return `<g transform="translate(${cx} ${cy})">${rise}${dots}</g>`
    })
    .join('')
}

function rooftop(m: Motion): string {
  // The roof we watch from: a ledge along the bottom, a water tower on the right.
  const brick = '#5a2e2a'
  const ledge = `<rect x="0" y="${116 * P}" width="1600" height="${9 * P}" fill="${brick}"/><rect x="0" y="${115 * P}" width="1600" height="${P}" fill="#7a443c"/>`
  const tower =
    `<g transform="translate(${180 * P} ${86 * P}) scale(${P})">` +
    `<path d="M1 0h12l2 3h-16z" fill="#4a3426"/><path d="M0 3h14v16h-14z" fill="#8a5a3a"/>` +
    `<path d="M0 6h14v1h-14zM0 11h14v1h-14zM0 16h14v1h-14z" fill="#5a3a26"/>` +
    `<path d="M1 19h1v11h-1zM12 19h1v11h-1zM6 19h1v11h-1zM1 24h12v1h-12z" fill="#3a2a22"/></g>`
  const pigeons =
    `<g transform="translate(${30 * P} ${110 * P})">${m.frames([sprite(PIGEON_UP, 0, 0, 6), sprite(PIGEON_DOWN, 0, 0, 6)], 1.4)}</g>` +
    `<g transform="translate(${44 * P} ${110 * P})">${m.frames([sprite(PIGEON_DOWN, 0, 0, 6), sprite(PIGEON_UP, 0, 0, 6), sprite(PIGEON_UP, 0, 0, 6)], 2.1, 0.3)}</g>`
  const rat = m.visit('rat', `${sprite(RAT, 0, 0, 5)}${sprite(SLICE, 10, -14, 5)}`, 180, 60, 6, [1700, 107 * P], [-120, 107 * P])

  return ledge + tower + pigeons + rat
}

function helicopter(m: Motion): string {
  const rotor = m.frames([`<rect x="0" y="0" width="12" height="1" fill="#2a2a33"/>`, `<rect x="3" y="0" width="6" height="1" fill="#2a2a33"/>`], 0.24)

  return m.visit('heli', `<g transform="scale(4)">${sprite(HELI, 0, 1, 1)}${rotor}</g>`, 200, 140, 40, [1700, 120], [-100, 80])
}

function scene(seconds: number, _pulse: Pulse): string {
  const m = new Motion(seconds)
  const far = skyline(4, 76, 0.7)
  const near = skyline(9, 84, 1)
  const sun = `<g transform="translate(${100 * P} ${70 * P}) scale(${P})"><path d="${discPath(12)}" fill="#ffcf6b"/><path d="M-12 4h24v1h-24zM-12 7h24v1h-24z" fill="#f7a55a"/></g>`
  // A torch-bearing statue on its island, far off on the left.
  const statue =
    `<g transform="translate(${16 * P} ${66 * P}) scale(${P})" fill="#2f6f6a"><path d="M0 18h10v4h-10z" fill="#3a3f5c"/><path d="M2 10h6v8h-6z" fill="#3a3f5c"/>` +
    `<path d="M4 3h2v7h-2zM3 4h1v6h-1zM6 0h1v4h-1zM3 2h4v1h-4z"/><rect x="6" y="-2" width="1" height="2" fill="#ffd36b" style="${m.loop('torch', 2, '0%,100%{opacity:1}50%{opacity:.5}', 0, 'steps(2,end)')}"/></g>`

  const body =
    `<g shape-rendering="crispEdges">` +
    sky() +
    sun +
    fireworks(m) +
    `<g transform="scale(${P})"><path d="${far.path}" fill="#3d2f5e"/></g>` +
    `<g transform="scale(${P})"><path d="${near.path}" fill="#1f2140"/>${windows(m, near.towers, 84)}</g>` +
    train(m) +
    statue +
    apple(m) +
    helicopter(m) +
    river(m) +
    ferry(m) +
    bridge(m) +
    rooftop(m) +
    `</g>`

  return svg(body, m.css())
}

export const newyork: World = {
  id: 'newyork',
  name: 'Big Apple',
  blurb: 'Pixel-art New York at dusk: the Big Apple flies loops on little wings, taxis cross the bridge, a rat runs off with a pizza slice.',
  alt: 'Pixel-art New York at dusk across the river: a skyline with windows lighting up, a suspension bridge with taxis, a ferry and an elevated train, pigeons on a rooftop ledge with a water tower, and a smiling red apple flying loops on little wings.',
  scheme: 'dark',
  focus: 1000,
  colors: theme,
  problems,
  style: STYLE,
  glass: { blur: 10, tint: '#11131c', opacity: 0.45 },
  sound: {
    ambience: {
      reverb: 0.4,
      layers: [
        { wave: 'brown', drone: true, gain: 0.14, filter: { type: 'lowpass', hz: 500 } },
        { wave: 'pink', drone: true, gain: 0.05, filter: { type: 'bandpass', hz: 1200, to: 2000 } },
        { wave: 'square', notes: ['A4', 'C5'], scatter: 0.03, gain: 0.04, step: 0.25, release: 0.2, filter: { type: 'lowpass', hz: 1500 } },
        { wave: 'triangle', notes: ['F3', 'A3', 'C4', 'E4', 'G4'], scatter: 0.15, gain: 0.05, release: 1.2 },
      ],
    },
    cues: {
      send: { layers: [{ wave: 'square', notes: ['C5', 'E5', 'G5'], step: 0.05, gain: 0.12, release: 0.08, filter: { type: 'lowpass', hz: 3000 } }] },
      done: { layers: [{ wave: 'triangle', notes: ['G4', 'C5', 'E5'], step: 0.09, gain: 0.16, release: 0.5 }] },
    },
  },
  scene,
}
