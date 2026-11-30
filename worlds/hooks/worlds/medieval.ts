// Kingdom: a storybook kingdom at dawn, painted soft and organic in pure
// colors. A knight stands on the near hill, cape stirring, sword raised now
// and then to catch the light. Castles with waving pennants, blue mountains,
// a waterfall, a winding river. A little dragon flies off with a crown, a
// sheep jumps a fence, a jester juggles on the wall, a snail wears a crown.

import type { ThemeStyle } from 'claude-code'

import { makeColors } from '../make-colors.js'
import { Motion } from '../motion.js'
import type { Pulse, World } from '../world.js'
import { r, seeded, svg } from '../world.js'

const GOLD = '#d9a62e'
const INK = '#2f2440'

const { theme, problems } = makeColors({
  label: 'Kingdom',
  only: 'light',
  roles: { accent: '#3f5fa8', danger: '#a8323a', success: '#3f7f3a', warning: '#a8771a', pro: '#6f4a9a' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#ece3cf',
        'surface-1': '#f3ecdb',
        'surface-2': '#f9f4e8',
        'text-primary': '#2a2030',
        'text-secondary': '#4c4052',
        'text-muted': '#665a6a',
      },
    },
  },
})

// Parchment with a gilt edge and a ribbon tab.
const STYLE: ThemeStyle = {
  Text: { fontFamily: ['serif'], fontSize: 16, lineHeight: 26 },
  Heading: { fontFamily: ['serif'], fontWeight: 'bold', letterSpacing: 1, color: '#7a3a2a' },
  UserMessage: {
    backgroundColor: '#3f5fa8',
    color: '#fbf6ea',
    fontFamily: ['serif'],
    radius: [18, 18, 4, 18],
    padding: 16,
    borderColor: GOLD,
    borderWidth: 2,
    shadow: { x: 0, y: 4, blur: 10, color: '#2a203044' },
  },
  AssistantMessage: {
    backgroundColor: '#fbf4e2',
    color: INK,
    padding: 20,
    paddingTop: 24,
    shadow: { x: 0, y: 6, blur: 16, color: '#5a402a33' },
    fill: {
      vector: {
        viewBox: 80,
        slice: 26,
        paths: [
          { d: 'M6 4C30 0 50 6 74 3C78 20 76 60 77 76C50 80 30 74 4 77C2 56 6 24 6 4Z', color: '#fbf4e2' },
          { d: 'M6 4C30 0 50 6 74 3L74 5C50 8 30 2 8 6Z', color: GOLD },
          { d: 'M4 77C30 74 50 80 77 76L77 74C50 78 30 72 4 75Z', color: GOLD },
          { d: 'M12 0h8v16l-4 -4l-4 4Z', color: '#a8323a' },
        ],
      },
    },
  },
  ToolUse: { fontFamily: ['serif'], color: '#4c4052', backgroundColor: '#f9f4e8ee', radius: 10, borderColor: '#d9a62e88', borderWidth: 1, paddingX: 10 },
}

// ---- landscape --------------------------------------------------------------

function mountains(): string {
  return (
    `<path d="M-20 560L120 380L210 450L330 300L460 470L560 400L700 520L820 420L930 330L1060 470L1180 360L1300 440L1420 310L1540 430L1620 380V700H-20Z" fill="#8d9ccf"/>` +
    `<path d="M330 300L300 340L320 336L345 350L362 332ZM930 330L900 372L922 366L944 380L962 360ZM1420 310L1392 350L1412 344L1436 360L1452 340Z" fill="#f4f1ff"/>` +
    `<path d="M-20 620L160 470L300 560L420 470L560 580L720 480L860 560L1000 470L1160 590L1320 500L1480 580L1620 520V720H-20Z" fill="#6f7fbf"/>`
  )
}

function hills(): string {
  return (
    `<path d="M-20 700C200 600 420 640 640 660S1100 600 1300 640S1560 620 1620 640V1000H-20Z" fill="#8fbf6a"/>` +
    `<path d="M-20 780C240 720 520 790 820 760S1300 700 1620 760V1000H-20Z" fill="#79ad57"/>` +
    // The river winding down from the waterfall.
    `<path d="M380 655C420 700 300 730 380 780S640 820 560 900S700 1000 760 1010L700 1010C620 960 500 920 520 880S330 820 330 780S380 700 360 655Z" fill="#8fc8e8"/>` +
    `<path d="M-20 880C300 820 600 900 900 870S1400 840 1620 880V1000H-20Z" fill="#5f9a45"/>`
  )
}

function tree(x: number, y: number, s: number, c: string): string {
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-4 0h8v-30h-8z" fill="#6b4a32"/><path d="M0 -90C30 -90 40 -60 34 -44C46 -30 30 -14 14 -20C6 -10 -12 -12 -18 -22C-38 -18 -46 -40 -32 -52C-40 -76 -20 -92 0 -90Z" fill="${c}"/></g>`
}

function castle(m: Motion, x: number, y: number, s: number, glow: boolean): string {
  const pennant = (px: number, py: number, color: string, i: number) =>
    `<g transform="translate(${px} ${py})"><path d="M0 0v-36" stroke="${INK}" stroke-width="2"/><path d="M1 -36C14 -34 24 -30 36 -30C24 -28 14 -24 1 -24Z" fill="${color}" style="transform-origin:1px -30px;${m.loop(
      'flag',
      2.6,
      '0%,100%{transform:scaleX(1) skewY(0)}50%{transform:scaleX(.8) skewY(6deg)}',
      i * 0.7,
      'ease-in-out',
    )}"/></g>`
  const tower = (tx: number, w: number, h: number, roof: string) =>
    `<path d="M${tx} 0V${-h}h${w}V0Z" fill="#e9dcc4"/><path d="M${tx - 6} ${-h}L${tx + w / 2} ${-h - w * 1.3}L${tx + w + 6} ${-h}Z" fill="${roof}"/>` +
    `<path d="M${tx + w / 2 - 5} ${-h + 30}a5 5 0 0 1 10 0v14h-10z" fill="${glow ? '#ffd36b' : '#5a4a6a'}"/>`

  return (
    `<g transform="translate(${x} ${y}) scale(${s})">` +
    `<path d="M-120 0V-90h20v-12h16v12h20v-12h16v12h20v-12h16v12h20v-12h16v12h20v-12h16v12h16V0Z" fill="#dccdb1"/>` +
    tower(-150, 46, 170, '#3f5fa8') +
    tower(104, 46, 170, '#3f5fa8') +
    tower(-40, 80, 240, '#a8323a') +
    `<path d="M-20 0v-46a20 20 0 0 1 40 0v46z" fill="#6b4a32"/><path d="M-20 -30h40M-20 -16h40M-8 -60v60M8 -60v60" stroke="#4a3222" stroke-width="2"/>` +
    pennant(-127, -230, '#d9a62e', 0) +
    pennant(127, -230, '#d9a62e', 1) +
    pennant(0, -344, '#a8323a', 2) +
    `</g>`
  )
}

function waterfall(m: Motion): string {
  // From a far cliff on the left, falling into the river.
  return (
    `<path d="M300 520C320 480 420 470 450 520L470 660H290Z" fill="#7d8aa8"/><path d="M296 530C320 470 430 466 454 530C420 512 400 520 380 510C350 520 330 506 296 530Z" fill="#79ad57"/><path d="M310 600l30 -20l10 30M420 580l24 30" stroke="#6a7694" stroke-width="4" fill="none"/>` +
    `<path d="M352 520h28v140h-28z" fill="#cfe9f7"/>` +
    `<path d="M356 520v140M366 520v140M376 520v140" stroke="#ffffff" stroke-width="3" stroke-dasharray="18 14" style="${m.loop('fall', 1.2, 'from{stroke-dashoffset:32}to{stroke-dashoffset:0}')}"/>` +
    `<ellipse cx="366" cy="662" rx="34" ry="8" fill="#ffffff" opacity=".8" style="${m.loop('mist', 2, '0%,100%{transform:scaleX(1)}50%{transform:scaleX(1.2)}', 0, 'ease-in-out')};transform-origin:366px 662px"/>`
  )
}

function cloud(m: Motion, y: number, s: number, period: number, offset: number): string {
  const c = `<path d="M0 0C-10 -30 30 -40 46 -24C60 -50 110 -44 112 -14C140 -18 150 10 128 16H6C-20 18 -24 4 0 0Z" fill="#fffaf0" opacity=".9"/>`

  return `<g style="${m.loop('drift', period, 'from{transform:translateX(-300px)}to{transform:translateX(1800px)}', offset)}"><g transform="translate(0 ${y}) scale(${s})">${c}</g></g>`
}

// ---- the knight ---------------------------------------------------------------

function knight(m: Motion): string {
  // Standing on the near hill, three-quarter view, a red cape stirring in the breeze.
  const cape = `<path d="M-22 -150C-40 -110 -56 -60 -60 0C-30 8 -10 6 0 0L-4 -150Z" fill="#a8323a" style="transform-origin:-14px -150px;${m.loop('cape', 4.5, '0%,100%{transform:skewX(0) scaleX(1)}50%{transform:skewX(-8deg) scaleX(1.12)}', 0, 'ease-in-out')}"/>`
  const sword =
    `<g style="transform-origin:26px -110px;${m.show('raise', 40, 12, [
      [0, 'transform:rotate(0)'],
      [1.5, 'transform:rotate(-150deg);animation-timing-function:ease-out'],
      [5, 'transform:rotate(-150deg)'],
      [6.5, 'transform:rotate(0)'],
    ])}">` +
    `<path d="M24 -112h6v26h-6z" fill="#6b4a32"/><path d="M14 -88h26v6h-26z" fill="${GOLD}"/><path d="M23 -82h8v100l-4 10l-4 -10z" fill="#e8ecf4"/><path d="M27 -82v104" stroke="#b8c0d0" stroke-width="1.5"/>` +
    `<g transform="translate(27 20)"><path d="M0 -14L3 -3L14 0L3 3L0 14L-3 3L-14 0L-3 -3Z" fill="#fffbe0" style="${m.show('gleam', 40, 12, [
      [0, 'opacity:0;transform:scale(.2)'],
      [2, 'opacity:0;transform:scale(.2)'],
      [2.6, 'opacity:1;transform:scale(1.4)'],
      [3.6, 'opacity:0;transform:scale(.4)'],
    ])}"/></g></g>`
  const armor =
    `<path d="M-18 -152h36l6 70h-48z" fill="#c9d0dc"/><path d="M-18 -152h36l2 20h-40z" fill="#e3e8f0"/>` +
    `<path d="M-24 -82h48l-4 18h-40z" fill="#8a93a6"/>` +
    `<path d="M-20 -64h14v64h-16zM6 -64h14l2 64h-16z" fill="#b0b8c8"/><path d="M-24 -6h20v8h-22zM4 -6h20l2 8h-22z" fill="#5a6070"/>` +
    // Helmet with a plume.
    `<path d="M-16 -150C-18 -190 18 -190 16 -150Z" fill="#c9d0dc"/><path d="M-12 -170h24v4h-24z" fill="#2f2440"/>` +
    `<path d="M0 -186C10 -210 34 -210 40 -196C26 -200 14 -194 6 -182Z" fill="#3f5fa8" style="transform-origin:4px -184px;${m.loop('plume', 3, '0%,100%{transform:rotate(0)}50%{transform:rotate(-10deg)}', 0.5, 'ease-in-out')}"/>` +
    // A shield with a crown on it.
    `<path d="M-46 -130h32v40c0 16 -16 26 -16 26s-16 -10 -16 -26z" fill="#3f5fa8" stroke="${GOLD}" stroke-width="3"/>` +
    `<path d="M-40 -108l5 -10l5 7l5 -9l5 9l5 -7l5 10z" fill="${GOLD}"/>`

  return `<g transform="translate(220 902) scale(1.15)">${cape}${armor}${sword}</g>`
}

// ---- small stories -----------------------------------------------------------------

function crown(x: number, y: number, s: number): string {
  return (
    `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-30 0L-34 -30L-17 -14L0 -36L17 -14L34 -30L30 0Z" fill="${GOLD}"/>` +
    `<path d="M-30 0h60v8h-60z" fill="#b8861e"/><circle cx="0" cy="-36" r="4" fill="#a8323a"/><circle cx="-34" cy="-30" r="3" fill="#3f5fa8"/><circle cx="34" cy="-30" r="3" fill="#3f5fa8"/><circle cx="0" cy="4" r="3" fill="#3f7f3a"/></g>`
  )
}

function dragon(m: Motion): string {
  const wing = (flip: number) =>
    `<path d="M0 0C-10 -40 -50 -50 -70 -40C-50 -30 -40 -16 -30 -4Z" fill="#5fa86a" transform="scale(1 ${flip})" style="transform-origin:0 0;${m.loop('dwing', 0.8, '0%,100%{transform:scaleY(1)}50%{transform:scaleY(-.3)}')}"/>`
  const d =
    `<path d="M-60 0C-40 -14 0 -16 30 -6C44 -14 58 -10 62 0C56 8 44 8 34 4C10 14 -30 12 -60 0Z" fill="#6fbf7a"/>` +
    `<path d="M-60 0C-80 -2 -96 8 -110 4" stroke="#6fbf7a" stroke-width="6" fill="none"/><path d="M-110 4l-8 -6l2 10z" fill="#d9a62e"/>` +
    `<circle cx="52" cy="-4" r="2.5" fill="${INK}"/><path d="M40 -10l4 -10l4 8" fill="#d9a62e"/>` +
    wing(1) +
    // Holding a crown in its feet.
    `<path d="M-6 8v14M6 8v14" stroke="#6fbf7a" stroke-width="4"/>${crown(0, 36, 0.45)}`

  return m.visit('dragon', `<g transform="scale(.9)">${d}</g>`, 260, 40, 50, [-200, 180], [1800, 120])
}

function sheep(m: Motion): string {
  const body =
    `<path d="M-24 0C-34 -6 -30 -24 -16 -24C-12 -34 6 -34 10 -24C24 -26 30 -10 22 0Z" fill="#fffaf0"/><ellipse cx="26" cy="-16" rx="9" ry="7" fill="#2f2440"/>` +
    `<path d="M-14 0v12M-4 0v12M8 0v12M16 0v12" stroke="#2f2440" stroke-width="3"/>`
  const jump = m.show('sheepjump', 50, 5, [
    [0, 'transform:translate(1180px,850px)'],
    [3, 'transform:translate(1250px,850px);animation-timing-function:ease-out'],
    [3.6, 'transform:translate(1290px,800px);animation-timing-function:ease-in'],
    [4.2, 'transform:translate(1330px,850px)'],
    [7, 'transform:translate(1400px,850px)'],
    [7.01, 'transform:translate(1180px,850px)'],
  ])
  const fence = `<path d="M1280 870v-36M1300 870v-36M1272 842h36M1272 856h36" stroke="#8a6a4a" stroke-width="5"/>`

  return fence + `<g style="${jump}">${body}</g>`
}

function jester(m: Motion): string {
  // On the castle wall, juggling three balls.
  const balls = [0, 1, 2]
    .map(i => `<circle r="4" fill="${['#a8323a', '#d9a62e', '#3f5fa8'][i]}" style="${m.loop('juggle', 1.5, '0%{transform:translate(-10px,0)}25%{transform:translate(0,-34px)}50%{transform:translate(10px,0)}75%{transform:translate(0,-12px)}100%{transform:translate(-10px,0)}', i * 0.5)}"/>`)
    .join('')

  return `<g transform="translate(1172 563)"><path d="M-6 0h12v-22h-12z" fill="#a8323a"/><path d="M0 -22v-10" stroke="#d9a62e" stroke-width="2"/><circle cx="0" cy="-30" r="6" fill="#f2d6b8"/><path d="M-8 -34l-6 -8l8 2zM8 -34l6 -8l-8 2z" fill="#3f5fa8"/><g transform="translate(0 -42)">${balls}</g></g>`
}

function snail(m: Motion): string {
  const s = `<path d="M-20 0h40c6 0 8 -6 4 -8h-6" fill="#c9b08a"/><circle cx="-4" cy="-12" r="12" fill="#b0703a"/><path d="M-4 -12m-6 0a6 6 0 1 0 6 -6" stroke="#7a4a2a" stroke-width="2" fill="none"/><path d="M18 -6l2 -10M22 -6l6 -8" stroke="#c9b08a" stroke-width="2"/>${crown(-4, -24, 0.3)}`

  return `<g style="${m.loop('snail', 600, 'from{transform:translate(560px,968px)}to{transform:translate(1500px,968px)}')}">${s}</g>`
}

function birds(m: Motion): string {
  const bird = (x: number, y: number) =>
    `<path d="M${x - 8} ${y}q4 -6 8 0q4 -6 8 0" stroke="${INK}" stroke-width="2" fill="none" style="transform-origin:${x}px ${y}px;${m.loop('bflap', 0.7, '0%,100%{transform:scaleY(1)}50%{transform:scaleY(-.6)}', x / 50)}"/>`

  return m.visit('vee', bird(0, 0) + bird(-20, 12) + bird(-40, 24) + bird(-20, -12) + bird(-40, -24), 140, 70, 60, [1700, 260], [-100, 200])
}

function flowers(): string {
  const rand = seeded(8)
  let out = ''

  for (let i = 0; i < 60; i++) {
    const x = rand() * 1600
    const y = 880 + rand() * 110
    const c = ['#f2a8c0', '#fff3b0', '#c9b8ff', '#ffffff'][Math.floor(rand() * 4)]
    out += `<circle cx="${r(x)}" cy="${r(y)}" r="${r(3 + rand() * 3)}" fill="${c}"/>`
  }

  return out
}

function butterflies(m: Motion): string {
  return [0, 1]
    .map(i => {
      const b = `<g style="${m.loop('bfly', 0.5, '0%,100%{transform:scaleX(1)}50%{transform:scaleX(.2)}', i * 0.2)}"><path d="M0 0C-10 -12 -14 4 0 2C14 4 10 -12 0 0Z" fill="${i === 0 ? '#f2a8c0' : '#fff3b0'}"/></g>`

      return `<g style="${m.loop(`flutter${i}`, 18 + i * 5, '0%{transform:translate(500px,860px)}25%{transform:translate(620px,800px)}50%{transform:translate(760px,880px)}75%{transform:translate(640px,920px)}100%{transform:translate(500px,860px)}', i * 6, 'ease-in-out')}">${b}</g>`
    })
    .join('')
}

function scene(seconds: number, _pulse: Pulse): string {
  const m = new Motion(seconds)
  const defs =
    `<linearGradient id="dawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9c8f0"/><stop offset=".45" stop-color="#e9d6e8"/><stop offset=".7" stop-color="#fbe3c0"/><stop offset="1" stop-color="#ffe9b0"/></linearGradient>` +
    `<radialGradient id="sunhalo"><stop offset="0" stop-color="#fff6d8"/><stop offset=".4" stop-color="#ffe7a8" stop-opacity=".7"/><stop offset="1" stop-color="#ffe7a8" stop-opacity="0"/></radialGradient>`

  const body =
    `<rect width="1600" height="1000" fill="url(#dawn)"/>` +
    `<circle cx="800" cy="470" r="260" fill="url(#sunhalo)"/><circle cx="800" cy="470" r="60" fill="#fff6d8"/>` +
    cloud(m, 120, 1.2, 220, 0) +
    cloud(m, 220, 0.8, 300, 120) +
    cloud(m, 80, 0.6, 260, 200) +
    birds(m) +
    dragon(m) +
    mountains() +
    waterfall(m) +
    castle(m, 230, 560, 0.45, false) +
    hills() +
    castle(m, 1240, 640, 0.75, true) +
    jester(m) +
    tree(640, 690, 0.9, '#4f8f45') +
    tree(700, 700, 0.7, '#5fa052') +
    tree(1000, 700, 0.8, '#4f8f45') +
    tree(1500, 800, 1.3, '#3f7f3a') +
    tree(1560, 820, 1, '#4f8f45') +
    sheep(m) +
    flowers() +
    butterflies(m) +
    snail(m) +
    knight(m) +
    crown(140, 960, 0.8)

  return svg(body, m.css(), defs)
}

export const medieval: World = {
  id: 'medieval',
  name: 'Kingdom',
  blurb: 'A storybook kingdom at dawn: a knight with his sword, castles and pennants, blue mountains, a dragon flying off with a crown.',
  alt: 'A storybook kingdom at dawn in soft pure colors: blue mountains, a waterfall, castles with waving pennants, green hills, and a knight in a red cape raising his sword, while a little dragon flies by carrying a crown.',
  scheme: 'light',
  focus: 330,
  colors: theme,
  problems,
  style: STYLE,
  glass: { blur: 10, tint: '#f3ecdb', opacity: 0.4 },
  sound: {
    ambience: {
      reverb: 0.6,
      layers: [
        { wave: 'triangle', notes: ['D3', 'A3', 'D4'], drone: true, gain: 0.05, tremolo: { hz: 0.08, depth: 0.5 } },
        { wave: 'pink', drone: true, gain: 0.04, filter: { type: 'bandpass', hz: 900 } },
        { wave: 'sine', notes: ['D6', 'E6', 'F#6', 'A6'], scatter: 0.4, gain: 0.04, step: 0.08, release: 0.15, glide: 3 },
        { wave: 'bell', notes: ['D4', 'E4', 'F#4', 'A4', 'B4', 'D5'], scatter: 0.12, gain: 0.07, release: 2.5 },
      ],
    },
    cues: {
      send: { reverb: 0.5, layers: [{ wave: 'triangle', notes: ['D5', 'F#5', 'A5'], step: 0.08, gain: 0.14, release: 0.4 }] },
      done: { reverb: 0.7, layers: [{ wave: 'bell', notes: ['A4', 'D5', 'F#5', 'A5'], step: 0.12, gain: 0.16, release: 1.8 }] },
    },
  },
  scene,
}
