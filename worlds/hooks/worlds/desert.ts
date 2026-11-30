// Mirage: a desert drawn like a 1970s travel poster, flat warm bands and a
// line-ray sun. A man runs to a mirage, it fades, another shows up behind him,
// and off he goes again, forever. Gusts of wind sweep dust and a tumbleweed
// through, the sand ripples shift, a camel caravan walks the far ridge, a
// scorpion and snakes cross the sand, a vulture circles, a lizard does
// push-ups, and once in a long while a cloud drifts over.

import type { ThemeStyle } from 'claude-code'

import { makeColors } from '../make-colors.js'
import { Motion } from '../motion.js'
import type { Pulse, World } from '../world.js'
import { r, seeded, svg } from '../world.js'

const INK = '#3b2416'
const RUST = '#c8553d'
const MUSTARD = '#e0a526'
const SAND = '#f1c98a'
const CREAM = '#fbf1dc'

const { theme, problems } = makeColors({
  label: 'Mirage',
  only: 'light',
  roles: { accent: '#b5562f', danger: '#b0302a', success: '#5f7f2c', warning: '#a86f14', pro: '#7b4f8f' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#efdcb8',
        'surface-1': '#f5e6c8',
        'surface-2': '#faf0dc',
        'text-primary': '#2e1c10',
        'text-secondary': '#55402c',
        'text-muted': '#6d5640',
      },
    },
  },
})

const STYLE: ThemeStyle = {
  Text: { fontFamily: ['sans'], fontSize: 15, lineHeight: 24 },
  Heading: { fontFamily: ['serif'], fontWeight: 'bold', letterSpacing: 1.5, color: '#8f3a22' },
  UserMessage: [
    { backgroundColor: RUST, color: '#fff6e8', radius: 16, padding: 16, fontWeight: 'medium', shadow: { x: 6, y: 6, blur: 0, color: MUSTARD }, rotate: -0.8 },
    { backgroundColor: '#a8462f', color: '#fff6e8', radius: 16, padding: 16, fontWeight: 'medium', shadow: { x: 6, y: 6, blur: 0, color: MUSTARD }, rotate: 0.6 },
  ],
  AssistantMessage: {
    backgroundColor: CREAM,
    color: INK,
    radius: 16,
    padding: 18,
    borderColor: '#d9a35b',
    borderWidth: 2,
    shadow: { x: 6, y: 6, blur: 0, color: '#e9c07a' },
  },
  ToolUse: { fontFamily: ['mono'], color: '#55402c', backgroundColor: '#faf0dcee', radius: 10, borderColor: '#d9a35b', borderWidth: 1, paddingX: 8 },
}

// ---- the runner and his mirages ---------------------------------------------

const LOOP = 64

/** The runner: a little poster figure in a hat, legs and arms swinging. */
function runner(m: Motion): string {
  const leg = (name: string, x: number, delay: number) =>
    `<rect x="${x}" y="-30" width="6" height="30" rx="3" fill="${INK}" style="transform-origin:${x + 3}px -30px;${m.loop(name, 0.42, '0%,100%{transform:rotate(35deg)}50%{transform:rotate(-35deg)}', delay)}"/>`
  const figure =
    leg('legA', -7, 0) +
    leg('legB', 1, 0.21) +
    `<rect x="-9" y="-62" width="18" height="34" rx="6" fill="#2f6f8f"/>` +
    `<rect x="-14" y="-60" width="5" height="26" rx="2.5" fill="#7a4a2a" style="transform-origin:-11px -58px;${m.loop('armA', 0.42, '0%,100%{transform:rotate(-40deg)}50%{transform:rotate(40deg)}')}"/>` +
    `<circle cx="0" cy="-72" r="9" fill="#9a5a34"/><path d="M-16 -76h32l-6 -4h-20z" fill="${MUSTARD}"/><path d="M-9 -80c0 -12 18 -12 18 0z" fill="${MUSTARD}"/>` +
    `<path d="M14 -58c4 -6 4 -12 0 -16" stroke="#2f6f8f" stroke-width="2" fill="none" opacity=".6"/>`

  // The run: x over time, and which way he faces. He stops and shrugs while a mirage fades.
  const path: readonly (readonly [number, number, number])[] = [
    [0, 380, 1],
    [21, 1140, 1],
    [27, 1140, -1],
    [49, 420, -1],
    [55, 420, 1],
    [64, 380, 1],
  ]
  const frames = path.map(([t, x, face]) => `${r((t / LOOP) * 100, 3)}%{transform:translate(${x}px,800px) scaleX(${face})}`).join('')
  m.keyframes('runpath', frames)
  // While he stands and looks around, the legs rest: a bob that pauses.
  const shrug = m.show('shrug', LOOP, 0, [
    [0, 'transform:translateY(0)'],
    [21, 'transform:translateY(0)'],
    [22, 'transform:translateY(-6px)'],
    [23, 'transform:translateY(0)'],
    [49, 'transform:translateY(0)'],
    [50, 'transform:translateY(-6px)'],
    [51, 'transform:translateY(0)'],
  ])
  const dots = `<text x="0" y="-96" font-family="serif" font-size="26" font-weight="700" text-anchor="middle" fill="${INK}" style="${m.show('huh', LOOP, 0, [
    [0, 'opacity:0'],
    [21.5, 'opacity:0'],
    [22, 'opacity:1'],
    [26.5, 'opacity:1'],
    [27, 'opacity:0'],
    [49.5, 'opacity:0'],
    [50, 'opacity:1'],
    [54.5, 'opacity:1'],
    [55, 'opacity:0'],
  ])}">?</text>`

  return `<g style="animation:runpath ${LOOP}s linear infinite;animation-delay:${m.at(LOOP)}"><g style="${shrug}">${figure}</g>${dots}</g>`
}

/** A mirage: a shimmering pool with a palm, at `x`, shown between two moments of the loop. */
function mirage(m: Motion, name: string, x: number, on: number, off: number): string {
  const pool =
    `<g transform="translate(${x} 790)"><g style="${m.loop('shimmer', 1.8, '0%,100%{transform:scaleY(1)}50%{transform:scaleY(.82)}', 0, 'ease-in-out')}">` +
    `<ellipse rx="130" ry="16" fill="#7cc7d6"/><ellipse rx="96" ry="8" fill="#b9e6ee"/>` +
    `<path d="M-60 -2h40M10 4h50M-30 8h30" stroke="#fff" stroke-width="2" opacity=".8"/>` +
    // The palm and its upside-down reflection.
    `<path d="M40 0q-6 -50 6 -110" stroke="#7a4a2a" stroke-width="6" fill="none"/>` +
    `<path d="M46 -110q-40 -10 -64 14M46 -110q40 -14 60 12M46 -110q-14 -30 -44 -34M46 -110q20 -30 50 -28" stroke="#4f7f3a" stroke-width="8" fill="none" stroke-linecap="round"/>` +
    `<g transform="scale(1 -.35)" opacity=".35"><path d="M40 0q-6 -50 6 -110" stroke="#4f7f8a" stroke-width="6" fill="none"/></g></g></g>`

  return `<g opacity="0" style="${m.show(name, LOOP, 0, [
    [0, 'opacity:0'],
    [on, 'opacity:0'],
    [on + 2, 'opacity:.9'],
    [off - 3, 'opacity:.9'],
    [off, 'opacity:0'],
  ])}">${pool}</g>`
}

// ---- wildlife and wind ------------------------------------------------------

function camels(m: Motion): string {
  const camel = (x: number, d: number) =>
    `<g transform="translate(${x} 0)"><path d="M-30 -20c0 -14 10 -22 18 -20c6 -12 16 -12 20 0c6 -6 14 -4 16 2l6 -16h8l-6 22c-2 8 -8 12 -14 12h-44z" fill="#6b3e22"/>` +
    [-24, -14, 4, 14].map((lx, i) => `<rect x="${lx}" y="-4" width="4" height="20" fill="#6b3e22" style="transform-origin:${lx + 2}px -4px;${m.loop(`cl${i % 2}`, 1.6, '0%,100%{transform:rotate(12deg)}50%{transform:rotate(-12deg)}', d + i * 0.4)}"/>`).join('') +
    `</g>`

  return m.visit('caravan', `<g transform="scale(.7)">${camel(0, 0)}${camel(70, 0.5)}${camel(140, 1)}<path d="M-40 -6h220" stroke="#6b3e22" stroke-width="1" opacity=".5"/></g>`, 300, 20, 200, [-180, 588], [1760, 588])
}

function scorpion(m: Motion): string {
  const s =
    `<ellipse cx="0" cy="0" rx="16" ry="8" fill="#5a2f1a"/>` +
    `<path d="M14 -2c14 -4 20 -16 12 -26c-4 -4 -10 -2 -8 4" stroke="#5a2f1a" stroke-width="5" fill="none" stroke-linecap="round" style="transform-origin:14px -2px;${m.loop('sting', 1.6, '0%,100%{transform:rotate(0)}50%{transform:rotate(-10deg)}')}"/>` +
    `<path d="M-16 -2l-10 -8l-6 4M-16 2l-10 8l-6 -4" stroke="#5a2f1a" stroke-width="3" fill="none"/>` +
    `<path d="M-8 6l-4 8M0 6v9M8 6l4 8M-8 -6l-4 -8M0 -6v-9M8 -6l4 -8" stroke="#5a2f1a" stroke-width="2" style="${m.loop('legs', 0.3, '0%,100%{transform:translateX(0)}50%{transform:translateX(2px)}')}"/>`

  return m.visit('scorp', `<g transform="scale(1.4)">${s}</g>`, 150, 40, 50, [1700, 935], [-80, 950])
}

function snake(m: Motion, name: string, cycle: number, start: number, from: [number, number], to: [number, number], color: string, rattle: boolean): string {
  const wave = (up: number) => `<path d="M0 0${'q12 -10 24 0t24 0'.replace('-10', String(-up)).repeat(5)}" stroke="${color}" stroke-width="9" fill="none" stroke-linecap="round"/>`

  const body =
    m.frames([wave(10), wave(4), wave(-10), wave(-4)], 1) +
    `<ellipse cx="-4" cy="0" rx="10" ry="7" fill="${color}"/><circle cx="-8" cy="-3" r="1.6" fill="#fff"/>` +
    `<path d="M-14 0h-8l-4 -3M-22 0l-4 3" stroke="#c0392b" stroke-width="1.5" fill="none" style="${m.loop('tongue', 1.2, '0%,70%{opacity:0}75%,95%{opacity:1}100%{opacity:0}')}"/>` +
    (rattle ? `<path d="M240 0h14" stroke="#e9d4a3" stroke-width="7" stroke-dasharray="3 1" style="${m.loop('rattle', 0.15, '0%,100%{transform:translateY(-1px)}50%{transform:translateY(1px)}')}"/>` : '')

  return m.visit(name, `<g transform="scale(${to[0] > from[0] ? -0.8 : 0.8} .8)">${body}</g>`, cycle, start, 70, from, to)
}

function vulture(m: Motion): string {
  const bird =
    `<path d="M-40 0q20 -16 40 0q20 -16 40 0q-20 -6 -40 6q-20 -12 -40 -6z" fill="${INK}" style="transform-origin:0 0;${m.loop('flap', 3, '0%,80%,100%{transform:scaleY(1)}88%{transform:scaleY(-.6)}')}"/>`

  return `<g transform="translate(1260 200)"><g style="${m.loop('circle', 40, 'from{transform:rotate(0) translateX(110px) rotate(0)}to{transform:rotate(360deg) translateX(110px) rotate(-360deg)}')}">${bird}</g></g>`
}

/** A lizard on a rock, doing push-ups now and then. */
function lizard(m: Motion): string {
  const body =
    `<path d="M-30 0c10 -8 40 -8 50 0c-10 6 -40 6 -50 0zM20 -2c8 -4 16 -2 18 2c-2 4 -10 6 -18 2z" fill="#5f7f2c"/><path d="M-30 0c-20 2 -30 -6 -44 -2" stroke="#5f7f2c" stroke-width="5" fill="none" stroke-linecap="round"/>` +
    `<circle cx="30" cy="-1" r="1.6" fill="${INK}"/>`
  const pushups = m.show('pushups', 30, 6, [
    [0, 'transform:translateY(0)'],
    [0.5, 'transform:translateY(-8px)'],
    [1, 'transform:translateY(0)'],
    [1.5, 'transform:translateY(-8px)'],
    [2, 'transform:translateY(0)'],
    [2.5, 'transform:translateY(-8px)'],
    [3, 'transform:translateY(0)'],
  ])

  return (
    `<path d="M1380 930c10 -40 120 -50 150 0z" fill="#b8733f"/><path d="M1400 930c20 -24 80 -30 110 0z" fill="#cf8a52"/>` +
    `<g transform="translate(1450 896)"><g style="${pushups}"><path d="M-14 4l-4 10M10 4l4 10" stroke="#5f7f2c" stroke-width="3"/>${body}</g></g>`
  )
}

function cactus(x: number, y: number, s: number): string {
  return (
    `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-10 0v-110a10 10 0 0 1 20 0v110z" fill="#4f7f3a"/>` +
    `<path d="M-10 -50h-14a8 8 0 0 1 -8 -8v-26a6 6 0 0 1 12 0v20h10z" fill="#4f7f3a"/><path d="M10 -70h14a8 8 0 0 0 8 -8v-20a6 6 0 0 0 -12 0v14h-10z" fill="#4f7f3a"/>` +
    `<path d="M-2 -100v80M4 -96v70" stroke="#3b6a2c" stroke-width="2"/><circle cx="0" cy="-118" r="5" fill="#e86f8a"/></g>`
  )
}

/** A gust: streaks and dust sweeping across, with a tumbleweed rolling through. */
function gust(m: Motion): string {
  const cycle = 75
  const start = 30
  const rand = seeded(77)
  let streaks = ''

  for (let i = 0; i < 16; i++) {
    const y = 600 + rand() * 360
    const len = 80 + rand() * 160
    streaks += `<path d="M0 ${r(y)}h${r(len)}" stroke="#fff6e0" stroke-width="${r(2 + rand() * 2)}" stroke-linecap="round" opacity=".7" style="${m.show(`streak${i}`, cycle, start + rand() * 3, [
      [0, `transform:translateX(${r(-300 - rand() * 400)}px);opacity:0`],
      [0.6, 'opacity:.8'],
      [5, 'transform:translateX(1900px);opacity:0'],
    ])}"/>`
  }

  let dust = ''

  for (let i = 0; i < 40; i++) {
    const y = 700 + rand() * 280

    dust += `<circle cx="0" cy="${r(y)}" r="${r(1.5 + rand() * 2.5)}" fill="#c9965a" style="${m.show(`dust${i}`, cycle, start + rand() * 5, [
      [0, 'transform:translate(-40px,0);opacity:0'],
      [1, 'opacity:.9'],
      [6, `transform:translate(1700px,${r(-40 - rand() * 80)}px);opacity:0`],
    ])}"/>`
  }

  const weed =
    `<g style="${m.loop('roll', 1.2, 'from{transform:rotate(0)}to{transform:rotate(360deg)}')}"><circle r="26" fill="none" stroke="#9a6a3a" stroke-width="3"/>` +
    `<path d="M-24 -8q24 -20 48 6M-20 14q20 -30 40 -4M-10 -24q16 20 4 46M12 -22q-20 22 2 44" stroke="#9a6a3a" stroke-width="2" fill="none"/></g>`
  const tumble = `<g style="${m.show('tumble', cycle, start + 0.5, [
    [0, 'transform:translate(-80px,900px)'],
    [1.5, 'transform:translate(400px,860px)'],
    [3, 'transform:translate(900px,905px)'],
    [4.5, 'transform:translate(1400px,870px)'],
    [6.5, 'transform:translate(1900px,900px)'],
  ])}">${weed}</g>`

  return streaks + dust + tumble
}

/** Ripples in the sand that slide slowly, so the dunes never look quite the same. */
function ripples(m: Motion, y: number, color: string, period: number, seed: number): string {
  const rand = seeded(seed)
  let d = ''

  for (let i = 0; i < 18; i++) {
    const x = rand() * 1800 - 100
    const yy = y + rand() * 60
    d += `M${r(x)} ${r(yy)}q30 -8 60 0t60 0`
  }

  return `<path d="${d}" stroke="${color}" stroke-width="2.5" fill="none" stroke-linecap="round" style="${m.loop(`rip${seed}`, period, '0%,100%{transform:translateX(0);opacity:.8}50%{transform:translateX(-60px);opacity:.35}', 0, 'ease-in-out')}"/>`
}

function cloud(m: Motion): string {
  const c = `<path d="M0 0h220c0 -24 -24 -34 -42 -26c-6 -28 -48 -34 -64 -10c-18 -14 -46 -4 -46 18c-28 -6 -42 10 -42 18z" fill="#fff8ea"/>`

  return m.visit('cloud', c, 900, 300, 260, [-260, 150], [1800, 120])
}

function scene(seconds: number, _pulse: Pulse): string {
  const m = new Motion(seconds)

  // The sky: flat retro bands, hot at the horizon.
  const bands = ['#9fd3c7', '#b8dcc4', '#d3e1bb', '#ecdcaf', '#f6cf99', '#f7b97f', '#f2a06b']
    .map((c, i) => `<rect y="${i * 80}" width="1600" height="${i === 6 ? 300 : 81}" fill="${c}"/>`)
    .join('')

  // The sun: a disc and separate ray lines all around, turning very slowly.
  const rays = Array.from({ length: 24 }, (_, i) => {
    const a = (i * 15 * Math.PI) / 180
    const r1 = i % 2 === 0 ? 120 : 132
    const r2 = i % 2 === 0 ? 190 : 165

    return `M${r(Math.cos(a) * r1)} ${r(Math.sin(a) * r1)}L${r(Math.cos(a) * r2)} ${r(Math.sin(a) * r2)}`
  }).join('')
  const sun =
    `<g transform="translate(300 250)"><g style="${m.loop('sunturn', 240, 'from{transform:rotate(0)}to{transform:rotate(360deg)}')}">` +
    `<path d="${rays}" stroke="#f08a3c" stroke-width="8" stroke-linecap="round"/></g>` +
    `<circle r="100" fill="#f6a03a"/><circle r="100" fill="none" stroke="#f08a3c" stroke-width="6"/>` +
    `<path d="M-96 30h192M-86 56h172M-66 80h132" stroke="#f7b97f" stroke-width="8"/></g>`

  const farDunes =
    `<path d="M0 600C200 560 380 590 560 575S940 540 1120 580S1460 560 1600 585V1000H0Z" fill="#e8a865"/>` +
    `<path d="M0 680C240 630 420 700 700 660S1180 610 1600 690V1000H0Z" fill="#efb877"/>`
  const nearDunes =
    `<path d="M0 820C300 760 520 850 820 800S1300 760 1600 820V1000H0Z" fill="${SAND}"/>` +
    `<path d="M0 900C280 870 600 930 900 890S1360 880 1600 900V1000H0Z" fill="#f6d49e"/>`

  const skull = `<g transform="translate(200 940)"><path d="M-14 0c-2 -18 30 -18 28 0v6h-28z" fill="#fbf1dc"/><circle cx="-5" cy="-4" r="3" fill="${INK}"/><circle cx="5" cy="-4" r="3" fill="${INK}"/></g>`

  const body =
    bands +
    sun +
    cloud(m) +
    vulture(m) +
    farDunes.slice(0, farDunes.indexOf('<path', 5)) +
    camels(m) +
    farDunes.slice(farDunes.indexOf('<path', 5)) +
    nearDunes +
    ripples(m, 700, '#d99a5c', 26, 1) +
    ripples(m, 840, '#e0a868', 32, 2) +
    ripples(m, 920, '#e8b878', 38, 3) +
    cactus(90, 830, 1) +
    cactus(1530, 760, 0.75) +
    cactus(980, 690, 0.4) +
    mirage(m, 'mirA', 1290, 0, 22) +
    mirage(m, 'mirB', 270, 26, 50) +
    runner(m) +
    snake(m, 'rattler', 200, 90, [-200, 960], [1800, 940], '#a8743e', true) +
    snake(m, 'sidewinder', 260, 200, [1800, 880], [-200, 900], '#8a5a8a', false) +
    scorpion(m) +
    lizard(m) +
    skull +
    gust(m)

  return svg(body, m.css())
}

export const desert: World = {
  id: 'desert',
  name: 'Mirage',
  blurb: 'A 1970s-poster desert: a line-ray sun, a man forever chasing mirages, wind and tumbleweeds, camels, snakes and a scorpion.',
  alt: 'A retro poster desert with a striped sky and a sun ringed with separate ray lines; a man runs toward a mirage that fades and reappears behind him, while camels, snakes and a scorpion cross the dunes and gusts blow dust and a tumbleweed.',
  scheme: 'light',
  colors: theme,
  problems,
  style: STYLE,
  glass: { blur: 10, tint: '#f5e6c8', opacity: 0.45 },
  sound: {
    ambience: {
      reverb: 0.3,
      layers: [
        { wave: 'pink', drone: true, gain: 0.12, filter: { type: 'bandpass', hz: 600, to: 1400 }, tremolo: { hz: 0.07, depth: 0.7 } },
        { wave: 'triangle', notes: ['D3', 'A3'], drone: true, gain: 0.04 },
        { wave: 'crackle', scatter: 0.6, gain: 0.05, filter: { type: 'highpass', hz: 3000 } },
        { wave: 'bell', notes: ['D5', 'F5', 'A5', 'C6'], scatter: 0.05, gain: 0.05, release: 2 },
      ],
    },
    cues: {
      send: { layers: [{ wave: 'triangle', notes: ['D4', 'A4'], step: 0.08, gain: 0.16, release: 0.25 }] },
      done: { reverb: 0.4, layers: [{ wave: 'bell', notes: ['A4', 'D5'], step: 0.14, gain: 0.16, release: 1.2 }] },
    },
  },
  scene,
}
