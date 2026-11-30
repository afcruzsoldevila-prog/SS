// Road Trip: a rider on a sleek black superbike and a white dog in goggles,
// head out and tongue flapping, on an endless road around the world, drawn in
// low-poly facets. The land changes slowly: sea cliffs, red mesas, snowy
// mountains, a city, rice fields under a volcano, a savanna. Now and then they
// change lanes, or brake for something in the road and the dog turns to look.

import type { ThemeStyle } from 'claude-code'

import { makeColors } from '../make-colors.js'
import { Motion } from '../motion.js'
import type { Pulse, World } from '../world.js'
import { r, seeded, svg } from '../world.js'

const NEON = '#3ff0c8'

const { theme, problems } = makeColors({
  label: 'Road Trip',
  only: 'dark',
  roles: { accent: NEON, danger: '#ff6a5a', success: '#7ad96a', warning: '#ffc24a', pro: '#a88cff' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#12161c',
        'surface-1': '#181d25',
        'surface-2': '#1d232c',
        'surface-3': '#232a34',
        'text-primary': '#f2f5f7',
        'text-secondary': '#c9d1d8',
        'text-muted': '#9ea8b2',
      },
    },
  },
})

// Faceted plates, like the bike's bodywork.
const STYLE: ThemeStyle = {
  Text: { fontFamily: ['sans'], fontSize: 15, lineHeight: 23 },
  Heading: { fontFamily: ['sans'], fontWeight: 'bold', italic: true, letterSpacing: 1, color: NEON },
  UserMessage: {
    backgroundColor: '#1f2a33',
    color: '#f2f5f7',
    padding: 16,
    fontWeight: 'medium',
    fill: {
      vector: {
        viewBox: 64,
        slice: 20,
        paths: [
          { d: 'M8 0H64V56L56 64H0V8Z', color: '#1f2a33' },
          { d: 'M8 0H40L0 40V8Z', color: '#26333e' },
          { d: 'M64 50V56L56 64H44Z', color: NEON },
        ],
      },
    },
  },
  AssistantMessage: {
    backgroundColor: '#161b22',
    color: '#f2f5f7',
    padding: 18,
    fill: {
      vector: {
        viewBox: 64,
        slice: 20,
        paths: [
          { d: 'M0 0H56L64 8V64H0Z', color: '#161b22' },
          { d: 'M64 24V64H24Z', color: '#1b222b' },
          { d: 'M0 0H14L0 14Z', color: NEON },
        ],
      },
    },
  },
  ToolUse: { fontFamily: ['mono'], color: '#c9d1d8', backgroundColor: '#12161cee', radius: 0, paddingX: 8 },
}

// ---- the world around the road ---------------------------------------------------

type Biome = { sky: readonly [string, string]; far: string; near: string; ground: string; extra: (m: Motion) => string }

/** A low-poly ridge: triangles with a lit and a shaded facet each, tiled twice so it scrolls round. */
function ridge(seed: number, base: number, height: number, lit: string, shade: string, period: number, m: Motion, name: string): string {
  const rand = seeded(seed)
  let litD = ''
  let shadeD = ''
  let x = 0

  while (x < 1600) {
    const w = 120 + rand() * 220
    const h = height * (0.5 + rand() * 0.5)
    const peak = x + w * (0.35 + rand() * 0.3)
    litD += `M${r(x)} ${base}L${r(peak)} ${r(base - h)}L${r(peak)} ${base}Z`
    shadeD += `M${r(peak)} ${base}L${r(peak)} ${r(base - h)}L${r(x + w)} ${base}Z`
    x += w * 0.8
  }

  const tile = `<path d="${litD}" fill="${lit}"/><path d="${shadeD}" fill="${shade}"/><rect x="0" y="${base}" width="1600" height="${880 - base}" fill="${shade}"/>`

  return `<g style="${m.loop(name, period, 'from{transform:translateX(0)}to{transform:translateX(-1600px)}')}">${tile}<g transform="translate(1600 0)">${tile}</g></g>`
}

/** Things passing by the roadside, scrolling at road speed, tiled twice. */
function roadside(m: Motion, items: string, period: number, name: string): string {
  return `<g style="${m.loop(name, period, 'from{transform:translateX(0)}to{transform:translateX(-1600px)}')}">${items}<g transform="translate(1600 0)">${items}</g></g>`
}

const tri = (x: number, y: number, w: number, h: number, a: string, b: string) =>
  `<path d="M${x - w / 2} ${y}L${x} ${y - h}L${x} ${y}Z" fill="${a}"/><path d="M${x} ${y}L${x} ${y - h}L${x + w / 2} ${y}Z" fill="${b}"/>`

const BIOMES: readonly Biome[] = [
  {
    // Sea cliffs.
    sky: ['#5fa8d8', '#bfe4f2'],
    far: '#4a7fa8',
    near: '#3f6f5a',
    ground: '#2f4a3a',
    extra: m =>
      `<rect y="560" width="1600" height="150" fill="#2f7fb8"/><path d="M0 600h1600M0 640h1600" stroke="#7fc8f0" stroke-width="3" stroke-dasharray="40 80" style="${m.loop('sea', 20, 'from{stroke-dashoffset:0}to{stroke-dashoffset:-240}')}"/>` +
      `<path d="M1200 560l40 -30l40 30z" fill="#f2f5f7"/><path d="M1240 530v-40l20 30z" fill="#f2f5f7"/>`,
  },
  {
    // Red mesas.
    sky: ['#f0a060', '#fde0b0'],
    far: '#c8603a',
    near: '#a84a2a',
    ground: '#8a3a22',
    extra: () => `<path d="M200 600v-120h260v120zM900 600v-90h180v90z" fill="#b8542e"/><path d="M200 480h260l-20 20h-220z" fill="#d8704a"/><path d="M900 510h180l-14 14h-152z" fill="#d8704a"/>`,
  },
  {
    // Snowy mountains and pines.
    sky: ['#7a9ad8', '#dfe8f8'],
    far: '#e8eef8',
    near: '#5a7aa8',
    ground: '#3a5a4a',
    extra: () => [80, 260, 520, 800, 1080, 1340, 1520].map(x => tri(x, 700, 60, 120, '#2f5a3a', '#244a2f')).join(''),
  },
  {
    // A city skyline.
    sky: ['#3a3a7a', '#f08a8a'],
    far: '#4a4a8a',
    near: '#2a2a5a',
    ground: '#22223a',
    extra: () => {
      const rand = seeded(6)
      let d = ''
      let x = 0

      while (x < 1600) {
        const w = 50 + rand() * 80
        const h = 80 + rand() * 220
        d += `M${r(x)} 700V${r(700 - h)}h${r(w)}V700Z`
        x += w + 10
      }

      return `<path d="${d}" fill="#1a1a40"/>`
    },
  },
  {
    // Rice terraces under a volcano.
    sky: ['#8ac8e8', '#f0f8e0'],
    far: '#6a7aa8',
    near: '#7ab84a',
    ground: '#4a8a3a',
    extra: () =>
      `<path d="M500 600L760 300L1040 600Z" fill="#5a6a98"/><path d="M500 600L760 300V600Z" fill="#6a7aa8"/><path d="M700 370L760 300L820 370L790 360L760 380L730 360Z" fill="#f2f5f7"/>` +
      `<path d="M0 640h1600M0 670h1600M0 700h1600" stroke="#9ad86a" stroke-width="4"/>`,
  },
  {
    // Savanna with acacias and a big orange sun.
    sky: ['#f0b040', '#fde8a0'],
    far: '#d89040',
    near: '#b8a040',
    ground: '#8a7a30',
    extra: () =>
      `<circle cx="1100" cy="460" r="110" fill="#ffd060"/>` +
      [300, 900, 1400].map(x => `<path d="M${x} 700v-90" stroke="#4a3a20" stroke-width="8"/><path d="M${x - 90} 610l90 -40l90 40l-30 10h-120z" fill="#4a5a20"/>`).join(''),
  },
]

const LEG = 110

function world(m: Motion): string {
  const cycle = LEG * BIOMES.length

  return BIOMES.map((b, i) => {
    const layer =
      `<linearGradient id="sky${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${b.sky[0]}"/><stop offset="1" stop-color="${b.sky[1]}"/></linearGradient>` +
      `<rect width="1600" height="880" fill="url(#sky${i})"/>` +
      ridge(10 + i, 600, 260, b.far, shadeOf(b.far), 240, m, `far${i}`) +
      b.extra(m) +
      ridge(20 + i, 720, 160, b.near, shadeOf(b.near), 90, m, `near${i}`) +
      `<rect y="720" width="1600" height="160" fill="${b.ground}"/>`
    // Each land fades in, stays a while, and fades out as the next arrives.
    const start = i * LEG

    return `<g opacity="${i === 0 ? 1 : 0}" style="${m.show(`biome${i}`, cycle, start, [
      [0, 'opacity:0'],
      [12, 'opacity:1'],
      [LEG + 12, 'opacity:1'],
      [LEG + 13, 'opacity:0'],
    ])}">${layer}</g>`
  }).join('')
}

/** A darker facet of a hex color. */
function shadeOf(hex: string): string {
  const n = parseInt(hex.slice(1), 16)
  const f = (v: number) => Math.round(v * 0.78)
    .toString(16)
    .padStart(2, '0')

  return `#${f((n >> 16) & 255)}${f((n >> 8) & 255)}${f(n & 255)}`
}

// ---- the road ---------------------------------------------------------------

function road(m: Motion): string {
  return (
    `<rect y="860" width="1600" height="140" fill="#2a2e36"/><path d="M0 860h1600" stroke="#8a919e" stroke-width="6"/>` +
    `<path d="M-200 930h2000" stroke="#f2f5f7" stroke-width="6" stroke-dasharray="70 70" style="${m.loop('dash', 0.8, 'from{stroke-dashoffset:0}to{stroke-dashoffset:140}')}"/>` +
    `<path d="M0 996h1600" stroke="#f2c24a" stroke-width="6"/>` +
    roadside(
      m,
      [100, 500, 900, 1300].map(x => `<path d="M${x} 860v-70" stroke="#c9d1d8" stroke-width="5"/><path d="M${x - 4} 790h8v10h-8z" fill="#ff6a5a"/>`).join(''),
      3.2,
      'posts',
    )
  )
}

// ---- the bike, the rider and the dog --------------------------------------------------

function wheel(m: Motion, cx: number): string {
  return (
    `<g transform="translate(${cx} 0)"><circle r="44" fill="#14161a"/><circle r="30" fill="#2a2e36"/>` +
    `<g style="${m.loop('spin', 0.3, 'from{transform:rotate(0)}to{transform:rotate(360deg)}')}"><path d="M0 -28L8 0L0 28L-8 0Z" fill="${NEON}"/><path d="M-28 0L0 -8L28 0L0 8Z" fill="#5a606c"/></g>` +
    `<circle r="8" fill="#c9d1d8"/></g>`
  )
}

function dog(m: Motion, look: string): string {
  // A white dog, standing low in front of the rider, head out over the fairing, goggles on.
  const ear = (x: number, delay: number) =>
    `<path d="M${x} -38L${x - 30} -46L${x - 4} -28Z" fill="#e8e4dc" style="transform-origin:${x}px -36px;${m.loop('ear', 0.35, '0%,100%{transform:rotate(-8deg)}50%{transform:rotate(14deg)}', delay)}"/>`

  return (
    `<g transform="translate(96 -62) scale(1.3)">` +
    `<path d="M-40 10L-10 -16L20 -10L26 20L-30 24Z" fill="#f4f1ea"/><path d="M-40 10L-30 24L-10 -16Z" fill="#dcd6ca"/>` +
    `<g style="transform-origin:4px -20px;${look}">` +
    ear(-6, 0) +
    `<path d="M-10 -40L18 -46L44 -30L40 -14L10 -10L-12 -22Z" fill="#fbf9f4"/><path d="M18 -46L44 -30L22 -32Z" fill="#e8e4dc"/>` +
    `<path d="M40 -26l8 0l0 6l-6 2z" fill="#22252b"/>` +
    // Goggles.
    `<path d="M4 -42h22v12h-22z" fill="${NEON}" opacity=".8"/><path d="M2 -40h-14" stroke="#22252b" stroke-width="3"/>` +
    // The tongue, flapping.
    `<path d="M24 -14q4 14 -6 18q-6 -6 -2 -16z" fill="#ff7a8a" style="transform-origin:22px -14px;${m.loop('tongue', 0.3, '0%,100%{transform:rotate(-10deg)}50%{transform:rotate(16deg)}')}"/>` +
    ear(4, 0.15) +
    `</g></g>`
  )
}

function bike(m: Motion, look: string): string {
  const body =
    // Sleek faceted bodywork, black with neon edges.
    `<path d="M-120 -40L-60 -78L40 -82L120 -60L150 -30L100 -20L-40 -18L-110 -20Z" fill="#14161a"/>` +
    `<path d="M40 -82L120 -60L150 -30L110 -46Z" fill="#22262e"/><path d="M-60 -78L40 -82L20 -64L-50 -62Z" fill="#2a2e36"/>` +
    `<path d="M-110 -20L100 -20" stroke="${NEON}" stroke-width="3"/><path d="M120 -60l30 30" stroke="${NEON}" stroke-width="3"/>` +
    `<path d="M150 -30l18 -4l-4 8z" fill="#fff8c0"/><path d="M168 -34L420 -70L420 10L168 -26Z" fill="url(#hl)"/>` +
    `<path d="M-118 -42l-24 6l4 6l22 -4z" fill="#ff4a5a"/>` +
    // Forks and swingarm.
    `<path d="M110 -40L130 0" stroke="#5a606c" stroke-width="8"/><path d="M-40 -20L-110 0" stroke="#5a606c" stroke-width="8"/>` +
    // Exhaust with a puff.
    `<path d="M-60 -16h-80l-6 8h80z" fill="#5a606c"/>` +
    wheel(m, -110) +
    wheel(m, 130)
  const rider =
    // Low over the tank: helmet with a visor, jacket, arms to the bars.
    `<path d="M-60 -84L-10 -140L40 -130L80 -96L30 -86Z" fill="#22252b"/><path d="M-10 -140L40 -130L20 -110Z" fill="#2e323a"/>` +
    `<path d="M30 -130L90 -100L84 -90L40 -110Z" fill="#2e323a"/>` +
    `<path d="M10 -176L60 -170L72 -146L50 -132L10 -138L0 -158Z" fill="#14161a"/><path d="M44 -166L70 -150L60 -144L40 -152Z" fill="${NEON}" opacity=".85"/>` +
    `<path d="M-40 -84L-20 -40L10 -40L-6 -80Z" fill="#22252b"/>`

  return `<g>${body}${rider}${dog(m, look)}</g>`
}

function rider(m: Motion): string {
  // Lane changes and braking, on one long cycle.
  const cycle = 90
  const lane = m.show('lane', cycle, 0, [
    [0, 'transform:translate(0,0) rotate(0)'],
    [20, 'transform:translate(0,0) rotate(0)'],
    [21.5, 'transform:translate(-20px,42px) rotate(4deg)'],
    [23, 'transform:translate(-20px,48px) rotate(0)'],
    [50, 'transform:translate(-20px,48px) rotate(0)'],
    // Brake: the bike drops back and dips its nose; the obstacle passes.
    [51, 'transform:translate(-80px,52px) rotate(3deg)'],
    [54, 'transform:translate(-100px,48px) rotate(0)'],
    [58, 'transform:translate(-20px,48px) rotate(0)'],
    [70, 'transform:translate(-20px,48px) rotate(0)'],
    [71.5, 'transform:translate(0,8px) rotate(-4deg)'],
    [73, 'transform:translate(0,0) rotate(0)'],
  ])
  // The dog's head turns back to watch the obstacle go by.
  const look = m.show('look', cycle, 0, [
    [0, 'transform:rotate(0)'],
    [51, 'transform:rotate(0)'],
    [52, 'transform:rotate(-24deg) scaleX(-1)'],
    [55, 'transform:rotate(-24deg) scaleX(-1)'],
    [56, 'transform:rotate(0)'],
  ])
  const obstacles = [
    // A traffic cone, a duck with ducklings, a sleeping cat, a giant tortoise: one per brake, in turn.
    `<path d="M-20 0L0 -60L20 0Z" fill="#ff7a2a"/><path d="M-12 -24h24l-3 -12h-18z" fill="#f2f5f7"/><path d="M-28 0h56v6h-56z" fill="#ff7a2a"/>`,
    `<g><ellipse cx="0" cy="-16" rx="22" ry="14" fill="#f2f5f7"/><circle cx="18" cy="-32" r="10" fill="#f2f5f7"/><path d="M26 -32l10 2l-10 4z" fill="#ff9a2a"/>` +
      [40, 62, 84].map(x => `<ellipse cx="${x}" cy="-8" rx="8" ry="6" fill="#ffd84a"/><circle cx="${x + 6}" cy="-14" r="4" fill="#ffd84a"/>`).join('') +
      `</g>`,
    `<path d="M-30 0C-34 -26 30 -30 30 0Z" fill="#f0a040"/><circle cx="26" cy="-14" r="12" fill="#f0a040"/><path d="M18 -24l4 -10l6 8zM30 -24l6 -8l2 10z" fill="#f0a040"/><text x="34" y="-34" font-family="sans-serif" font-size="16" fill="#f2f5f7">z</text>`,
    `<path d="M-40 0C-40 -40 40 -40 40 0Z" fill="#6a7a3a"/><path d="M-30 -10L0 -34L30 -10" stroke="#4a5a2a" stroke-width="4" fill="none"/><ellipse cx="50" cy="-10" rx="12" ry="9" fill="#8a9a5a"/>`,
  ]
  // Each lap brings the next obstacle: they take turns over four laps.
  const obstacle = obstacles
    .map(
      (o, i) =>
        `<g style="${m.show(`obst${i}`, cycle * obstacles.length, cycle * i, [
          [0, 'transform:translate(1800px,944px)'],
          [49, 'transform:translate(1800px,944px)'],
          [56, 'transform:translate(-200px,944px)'],
        ])}">${o}</g>`,
    )
    .join('')
  const exclaim = `<text x="0" y="0" font-family="sans-serif" font-size="34" font-weight="900" fill="#ffc24a" style="${m.show('excl', cycle, 0, [
    [0, 'opacity:0'],
    [50.5, 'opacity:0'],
    [51, 'opacity:1'],
    [53.5, 'opacity:1'],
    [54, 'opacity:0'],
  ])}">!</text>`

  return obstacle + `<g transform="translate(1160 878) scale(1.12)"><g style="${lane}"><g style="${m.loop('rumble', 0.25, '0%,100%{transform:translateY(0)}50%{transform:translateY(-2px)}')}">${bike(m, look)}</g><g transform="translate(60 -200)">${exclaim}</g></g></g>`
}

function scene(seconds: number, _pulse: Pulse): string {
  const m = new Motion(seconds)
  const defs = `<linearGradient id="hl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff8c0" stop-opacity=".5"/><stop offset="1" stop-color="#fff8c0" stop-opacity="0"/></linearGradient>`

  return svg(world(m) + road(m) + rider(m), m.css(), defs)
}

export const ride: World = {
  id: 'ride',
  name: 'Road Trip',
  blurb: 'A rider on a black superbike and a white dog in goggles, tongue out, on an endless road around the world.',
  alt: 'Low-poly scenery scrolling past an endless road: a rider on a sleek black superbike with a white dog in goggles poking its head out, tongue flapping; the land slowly changes from sea cliffs to mesas, snowy mountains, a city, rice fields and a savanna.',
  scheme: 'dark',
  focus: 1230,
  colors: theme,
  problems,
  style: STYLE,
  glass: { blur: 10, tint: '#12161c', opacity: 0.4 },
  sound: {
    ambience: {
      reverb: 0.2,
      layers: [
        { wave: 'saw', notes: ['A1'], drone: true, gain: 0.06, filter: { type: 'lowpass', hz: 220, to: 320 }, tremolo: { hz: 9, depth: 0.3 } },
        { wave: 'pink', drone: true, gain: 0.1, filter: { type: 'highpass', hz: 800 } },
        { wave: 'triangle', notes: ['E4', 'G4', 'A4', 'B4', 'D5'], scatter: 0.1, gain: 0.04, release: 0.8 },
      ],
    },
    cues: {
      send: { layers: [{ wave: 'saw', notes: ['A2'], gain: 0.14, attack: 0.02, release: 0.5, glide: 12, filter: { type: 'lowpass', hz: 900 } }] },
      done: { layers: [{ wave: 'square', notes: ['B4', 'B4'], step: 0.16, gain: 0.08, release: 0.1, filter: { type: 'lowpass', hz: 2000 } }] },
    },
  },
  scene,
}
