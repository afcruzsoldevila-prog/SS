// Magma: a volcano at dusk, drawn in silhouette against fire. A couple, two
// black figures, her hair streaming, play by the lava: they hug, hop from
// block to block hand in hand, dance. When the volcano throws up a magma bomb
// they run, slide down the slope into a cave, wait it out, peek, and climb back.

import type { ThemeStyle } from 'claude-code'

import { makeColors } from '../make-colors.js'
import { Motion } from '../motion.js'
import type { Pulse, World } from '../world.js'
import { r, seeded, svg } from '../world.js'

const BLACK = '#0d0606'
const LAVA = '#ff5a1a'
const GLOW = '#ffb02a'

const { theme, problems } = makeColors({
  label: 'Magma',
  only: 'dark',
  roles: { accent: '#ff8a3a', danger: '#ff4a3a', success: '#8ad46a', warning: GLOW, pro: '#d08aff' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#140b0a',
        'surface-1': '#1b0f0d',
        'surface-2': '#211311',
        'surface-3': '#281714',
        'text-primary': '#fbefe6',
        'text-secondary': '#dccabd',
        'text-muted': '#b39f92',
      },
    },
  },
})

const STYLE: ThemeStyle = {
  Text: { fontFamily: ['sans'], fontSize: 15, lineHeight: 24 },
  Heading: { fontFamily: ['sans'], fontWeight: 'bold', letterSpacing: 2, color: GLOW },
  // Yours: basalt with a molten crack along the bottom.
  UserMessage: {
    backgroundColor: '#231512',
    color: '#fbefe6',
    radius: 14,
    padding: 16,
    paddingBottom: 20,
    shadow: { x: 0, y: 6, blur: 18, color: '#ff5a1a55' },
    fill: {
      vector: {
        viewBox: 64,
        slice: 20,
        paths: [
          { d: 'M0 0H64V64H0Z', color: '#231512' },
          { d: 'M0 58L10 56L18 60L30 55L40 59L52 56L64 58V64H0Z', color: LAVA },
          { d: 'M0 60L10 58L18 62L30 57L40 61L52 58L64 60V64H0Z', color: GLOW },
        ],
      },
    },
  },
  AssistantMessage: {
    backgroundColor: '#160c0b',
    color: '#fbefe6',
    radius: 14,
    padding: 18,
    borderColor: '#ff8a3a66',
    borderWidth: 1,
    shadow: { x: 0, y: 8, blur: 24, color: '#000000aa' },
  },
  ToolUse: { fontFamily: ['mono'], color: '#dccabd', backgroundColor: '#140b0aee', radius: 8, paddingX: 8 },
}

// ---- the two figures ------------------------------------------------------------

const MAN =
  'M-5 -108a11 11 0 1 1 10 0l2 6h12c6 0 9 4 9 10l-2 34c0 4 -6 4 -6 0l1 -28l-3 2v30l4 54h-10l-6 -46l-6 46h-10l4 -54v-30l-3 -2l1 28c0 4 -6 4 -6 0l-2 -34c0 -6 3 -10 9 -10h12z'
const WOMAN =
  'M-4 -100a10 10 0 1 1 8 0l1 5h6c5 0 8 3 8 8l-2 24c0 4 -5 4 -5 0l0 -18l-2 1c0 8 -2 14 -6 18c10 10 14 24 16 38h-12l-4 54h-8l-1 -54h-0l-1 54h-8l-4 -54h-12c2 -14 6 -28 16 -38c-4 -4 -6 -10 -6 -18l-2 -1l0 18c0 4 -5 4 -5 0l-2 -24c0 -5 3 -8 8 -8h6z'
// Her hair, streaming behind her head in the hot wind.
const HAIR = 'M-8 -116c-6 -6 2 -18 12 -16c8 2 10 8 8 14c10 6 22 8 34 4c-10 10 -24 12 -36 10c4 8 0 18 -8 22c2 -10 -2 -18 -10 -20z'

// Where they are over the loop: [seconds, x, y, facing, tilt in degrees].
type Key = readonly [number, number, number, 1 | -1, number]

const LOOP = 64
const PATH: readonly Key[] = [
  [0, 1330, 800, -1, 0],
  [8, 1330, 800, -1, 0],
  [8.5, 1240, 730, -1, 0],
  [9, 1150, 840, -1, 0],
  [10.5, 1150, 840, -1, 0],
  [11, 1050, 760, -1, 0],
  [11.5, 950, 820, -1, 0],
  [13, 950, 820, -1, 0],
  [13.5, 840, 750, -1, 0],
  [14, 730, 850, -1, 0],
  [22, 730, 850, -1, 0],
  // The volcano goes: they run for the slope and slide down into the cave.
  [26, 440, 800, -1, 0],
  [26.5, 430, 800, -1, -24],
  [29, 270, 880, -1, -24],
  [29.5, 250, 882, -1, 0],
  [40, 250, 882, 1, 0],
  // Out again, and back up, and home to the far rock.
  [44, 440, 800, 1, 0],
  [48, 730, 850, 1, 0],
  [49, 840, 750, 1, 0],
  [49.5, 950, 820, 1, 0],
  [51, 950, 820, 1, 0],
  [51.5, 1050, 760, 1, 0],
  [52, 1150, 840, 1, 0],
  [53.5, 1150, 840, 1, 0],
  [54, 1240, 730, 1, 0],
  [54.5, 1330, 800, 1, 0],
  [64, 1330, 800, -1, 0],
]

function couple(m: Motion): string {
  const move = PATH.map(([t, x, y, f, tilt]) => `${r((t / LOOP) * 100, 3)}%{transform:translate(${x}px,${y}px) scaleX(${f}) rotate(${tilt}deg)}`).join('')
  m.keyframes('couple', move)

  // How far apart they stand: close for a hug at the start and end, a hand's reach otherwise.
  const apart = m.show('apart', LOOP, 0, [
    [0, 'transform:translateX(16px)'],
    [7, 'transform:translateX(16px)'],
    [8, 'transform:translateX(38px)'],
    [56, 'transform:translateX(38px)'],
    [57, 'transform:translateX(16px)'],
  ])
  // During the hug she turns to face him.
  const turn = m.show('turn', LOOP, 0, [
    [0, 'transform:scaleX(-1)'],
    [7.5, 'transform:scaleX(-1)'],
    [8, 'transform:scaleX(1)'],
    [56.5, 'transform:scaleX(1)'],
    [57, 'transform:scaleX(-1)'],
  ])
  // They dance on the middle block: a spin and a bounce.
  const dance = m.show('dance', LOOP, 0, [
    [0, 'transform:translateY(0)'],
    [15, 'transform:translateY(0)'],
    [15.4, 'transform:translateY(-26px)'],
    [15.8, 'transform:translateY(0)'],
    [17.4, 'transform:translateY(0)'],
    [17.8, 'transform:translateY(-26px)'],
    [18.2, 'transform:translateY(0)'],
    [19.8, 'transform:translateY(0)'],
    [20.2, 'transform:translateY(-26px)'],
    [20.6, 'transform:translateY(0)'],
  ])
  // Hidden in the cave while the bomb falls.
  const hide = m.show('hide', LOOP, 0, [
    [0, 'opacity:1'],
    [29.4, 'opacity:1'],
    [29.6, 'opacity:0'],
    [39.8, 'opacity:0'],
    [40.4, 'opacity:1'],
  ])
  const hair = `<path d="${HAIR}" fill="${BLACK}" style="transform-origin:0 -112px;${m.loop('hair', 1.8, '0%,100%{transform:rotate(0) scaleX(1)}50%{transform:rotate(6deg) scaleX(1.15)}', 0, 'ease-in-out')}"/>`
  const her = `<g style="${apart}"><g style="${turn}"><g transform="scale(.94)">${hair}<path d="${WOMAN}" fill="${BLACK}"/></g></g></g>`
  const hands = `<path d="M10 -64h28" stroke="${BLACK}" stroke-width="5" stroke-linecap="round" style="${m.show('hands', LOOP, 0, [
    [0, 'opacity:0'],
    [7.8, 'opacity:0'],
    [8, 'opacity:1'],
    [56, 'opacity:1'],
    [56.2, 'opacity:0'],
  ])}"/>`
  const heart = `<path d="M8 -150c-8 -10 -22 -2 -14 10l14 12l14 -12c8 -12 -6 -20 -14 -10z" fill="${LAVA}" style="${m.show('heart', LOOP, 0, [
    [0, 'opacity:0;transform:translateY(0)'],
    [2, 'opacity:1;transform:translateY(-10px)'],
    [6, 'opacity:0;transform:translateY(-40px)'],
    [58, 'opacity:0;transform:translateY(0)'],
    [60, 'opacity:1;transform:translateY(-10px)'],
    [63.9, 'opacity:0;transform:translateY(-40px)'],
  ])}"/>`

  return `<g style="animation:couple ${LOOP}s linear infinite;animation-delay:${m.at(LOOP)}"><g style="${hide}"><g style="${dance}"><g transform="scale(1.35)"><path d="${MAN}" fill="${BLACK}"/>${hands}${her}${heart}</g></g></g></g>`
}

// ---- the volcano and the lava ----------------------------------------------------

function mountain(m: Motion): string {
  const cone =
    `<path d="M380 640L700 260C730 240 790 240 820 260L1160 640Z" fill="#1c0d0b"/>` +
    `<path d="M700 260C730 250 790 250 820 260L800 280C770 270 750 270 720 280Z" fill="${LAVA}" filter="url(#hot)"/>` +
    // Lava rivers down the flank, glowing in slow pulses.
    `<path d="M752 270C740 360 780 420 730 500S700 600 690 640M790 272C820 380 800 440 860 520S900 600 930 640" stroke="${LAVA}" stroke-width="10" fill="none" filter="url(#hot)" style="${m.loop('river', 6, '0%,100%{opacity:1}50%{opacity:.6}', 0, 'ease-in-out')}"/>` +
    `<path d="M752 270C740 360 780 420 730 500S700 600 690 640M790 272C820 380 800 440 860 520S900 600 930 640" stroke="${GLOW}" stroke-width="3" fill="none"/>`
  // A plume of smoke, rolling up and drifting.
  const plume = [0, 1, 2, 3, 4]
    .map(i => `<circle cx="760" cy="240" r="${50 + i * 10}" fill="#3a2422" opacity="0" style="${m.loop('plume', 20, '0%{transform:translate(0,0) scale(.5);opacity:0}15%{opacity:.7}100%{transform:translate(220px,-300px) scale(2.4);opacity:0}', i * 4)}"/>`)
    .join('')
  // The eruption: a glowing bomb flung high, arcing to land in the lava lake; the crater flares.
  const bomb =
    `<g opacity="0" style="${m.show('bomb', LOOP, 22, [
      [0, 'opacity:1;transform:translate(760px,250px) scale(.6);animation-timing-function:ease-out'],
      [4, 'opacity:1;transform:translate(560px,-40px) scale(1.2);animation-timing-function:ease-in'],
      [8, 'opacity:1;transform:translate(330px,860px) scale(1.4)'],
      [8.3, 'opacity:0;transform:translate(330px,860px) scale(1.4)'],
    ])}"><circle r="34" fill="${LAVA}" filter="url(#hot)"/><circle r="22" fill="${GLOW}"/><path d="M0 34C10 80 -6 120 4 170" stroke="#3a2422" stroke-width="22" stroke-linecap="round" opacity=".6"/></g>` +
    `<ellipse cx="760" cy="262" rx="90" ry="40" fill="${GLOW}" opacity="0" filter="url(#hot)" style="${m.show('flare', LOOP, 21, [
      [0, 'opacity:0'],
      [1, 'opacity:.9'],
      [4, 'opacity:0'],
    ])}"/>` +
    // Where it lands: a splash of lava.
    [0, 1, 2, 3, 4, 5]
      .map(i => {
        const dx = (i - 2.5) * 40
        const dy = -80 - (i % 3) * 40

        return `<circle cx="330" cy="860" r="9" fill="${GLOW}" opacity="0" style="${m.show(`splash${i}`, LOOP, 30, [
          [0, 'opacity:0;transform:translate(0,0)'],
          [0.2, 'opacity:1;transform:translate(0,0);animation-timing-function:ease-out'],
          [1, `opacity:1;transform:translate(${dx}px,${dy}px);animation-timing-function:ease-in`],
          [2, `opacity:0;transform:translate(${dx * 1.6}px,20px)`],
        ])}"/>`
      })
      .join('')

  return plume + cone + bomb
}

function lavaLake(m: Motion): string {
  const lake = `<path d="M0 880C300 860 600 900 900 880S1400 870 1600 890V1000H0Z" fill="${LAVA}" filter="url(#hot)"/><path d="M0 900C300 884 600 920 900 900S1400 890 1600 910V1000H0Z" fill="#ff7a2a"/>`
  // Crust plates drifting on the lava.
  const crust = `<g style="${m.loop('crust', 40, 'from{transform:translateX(0)}to{transform:translateX(-200px)}')}">` +
    Array.from({ length: 12 }, (_, i) => `<path d="M${i * 170} ${930 + (i % 3) * 20}l40 -6l50 8l-10 12l-60 2z" fill="#3a1410"/>`).join('') +
    `</g>`
  // Bubbles that swell and pop.
  const rand = seeded(5)
  const bubbles = Array.from({ length: 9 }, (_, i) => {
    const x = 100 + rand() * 1400
    const y = 920 + rand() * 60

    return `<circle cx="${r(x)}" cy="${r(y)}" r="10" fill="${GLOW}" style="transform-origin:${r(x)}px ${r(y)}px;${m.loop('bubble', 5 + (i % 3), '0%{transform:scale(0);opacity:1}70%{transform:scale(1.4);opacity:1}80%{transform:scale(1.8);opacity:0}100%{transform:scale(0);opacity:0}', rand() * 6)}"/>`
  }).join('')

  return lake + crust + bubbles
}

function rocks(): string {
  // Black blocks they hop between, the slope down to the cave on the left, the cave mouth.
  const block = (x: number, y: number, w: number) => `<path d="M${x - w / 2} ${y}l10 -6h${w - 20}l10 6l-6 ${90}h${-w + 12}z" fill="${BLACK}"/><path d="M${x - w / 2 + 10} ${y - 4}h${w - 20}" stroke="${LAVA}" stroke-width="2" opacity=".6"/>`

  return (
    `<path d="M0 640C80 620 200 640 300 700L470 790L480 1000H0Z" fill="#4a1810"/><path d="M60 700l60 40l-20 50M220 720l40 60" stroke="${LAVA}" stroke-width="3" fill="none" opacity=".7"/>` +
    // The cave: a dark mouth with a faint warm glow inside.
    `<path d="M180 900C180 840 220 820 260 820S330 850 330 900Z" fill="#000000"/><path d="M200 900C204 870 230 856 260 856S316 870 320 900Z" fill="#2a0f0a"/>` +
    block(1330, 800, 200) +
    block(1150, 840, 110) +
    block(950, 820, 120) +
    block(730, 850, 140) +
    `<path d="M1500 1000L1440 760L1500 700L1600 690V1000Z" fill="${BLACK}"/>`
  )
}

function embers(m: Motion): string {
  const rand = seeded(9)

  return Array.from({ length: 40 }, (_, i) => {
    const x = rand() * 1600
    const period = 8 + rand() * 8

    return `<circle cx="${r(x)}" cy="1000" r="${r(1.5 + rand() * 2)}" fill="${i % 3 === 0 ? '#fff0b0' : GLOW}" style="${m.loop(
      'ember',
      period,
      `0%{transform:translate(0,0);opacity:0}10%{opacity:1}100%{transform:translate(${r(60 + rand() * 80)}px,-900px);opacity:0}`,
      rand() * period + i,
    )}"/>`
  }).join('')
}

function scene(seconds: number, _pulse: Pulse): string {
  const m = new Motion(seconds)
  const defs =
    `<linearGradient id="fire" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a0a14"/><stop offset=".4" stop-color="#5a1420"/><stop offset=".75" stop-color="#c8401a"/><stop offset="1" stop-color="#ff8a2a"/></linearGradient>` +
    `<linearGradient id="field" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0501e"/><stop offset=".5" stop-color="#b8361a"/><stop offset="1" stop-color="#ff7a2a"/></linearGradient>` +
    `<filter id="hot" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`

  const ash = `<path d="M0 160C200 120 400 180 700 140S1200 100 1600 160V0H0Z" fill="#2a1418" opacity=".8"/><path d="M0 260C300 220 600 280 900 240S1400 220 1600 260V160C1300 120 900 150 600 170S200 140 0 180Z" fill="#3a1c1e" opacity=".5"/>`

  const body =
    `<rect width="1600" height="1000" fill="url(#fire)"/>` +
    ash +
    mountain(m) +
    `<path d="M0 700C300 640 500 700 800 680S1300 640 1600 700V900H0Z" fill="url(#field)"/>` +
    lavaLake(m) +
    rocks() +
    couple(m) +
    embers(m)

  return svg(body, m.css(), defs)
}

export const volcano: World = {
  id: 'volcano',
  name: 'Magma',
  blurb: 'A volcano in silhouette: a couple plays by the lava, hops between blocks, and slides into a cave when it erupts.',
  alt: 'A volcano at dusk in silhouette against glowing lava: two black figures, a man and a woman with streaming hair, hug, hop from block to block hand in hand and dance, then slide down into a cave when a magma bomb erupts, and climb back out.',
  scheme: 'dark',
  focus: 1150,
  colors: theme,
  problems,
  style: STYLE,
  glass: { blur: 10, tint: '#140b0a', opacity: 0.45 },
  sound: {
    ambience: {
      reverb: 0.5,
      layers: [
        { wave: 'brown', drone: true, gain: 0.25, filter: { type: 'lowpass', hz: 120, to: 220 } },
        { wave: 'crackle', scatter: 2, gain: 0.08, filter: { type: 'highpass', hz: 1200 } },
        { wave: 'brown', scatter: 0.06, gain: 0.2, attack: 0.05, release: 1.5, filter: { type: 'lowpass', hz: 300 } },
        { wave: 'sine', notes: ['C2', 'G2'], drone: true, gain: 0.05 },
      ],
    },
    cues: {
      send: { layers: [{ wave: 'brown', gain: 0.25, attack: 0.01, release: 0.4, filter: { type: 'lowpass', hz: 400, to: 1200 } }] },
      done: { reverb: 0.6, layers: [{ wave: 'triangle', notes: ['C4', 'G4', 'C5'], step: 0.1, gain: 0.14, release: 0.8 }] },
    },
  },
  scene,
}
