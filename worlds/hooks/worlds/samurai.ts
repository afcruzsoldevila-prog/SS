// Oni: an anime standoff drawn in bold ink outlines and flat cel shading. On
// the right a samurai stands in profile, cloak and headband stirring, his
// katana glowing; 侍 on his cloak and 鬼斬 on his scabbard. On the left a
// giant demon leans in from the edge, horns and burning eyes, smoke curling
// from its nose. Now and then it breathes fire, and they speak.

import type { ThemeStyle } from 'claude-code'

import { makeColors } from '../make-colors.js'
import { Motion } from '../motion.js'
import type { Pulse, World } from '../world.js'
import { r, seeded, svg } from '../world.js'

const INK = '#120c18'
const CRIMSON = '#c8283c'
const BLADE = '#8ff3ff'
const JP = `font-family="'Hiragino Mincho ProN','Yu Mincho','Noto Serif CJK JP','Noto Serif JP',serif"`

const { theme, problems } = makeColors({
  label: 'Oni',
  only: 'dark',
  roles: { accent: '#6fd8ec', danger: CRIMSON, success: '#6fc98a', warning: '#e8b04a', pro: '#b78cf0' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0f0c18',
        'surface-1': '#16121f',
        'surface-2': '#1b1626',
        'surface-3': '#211b2e',
        'text-primary': '#f6f1ea',
        'text-secondary': '#d6cec4',
        'text-muted': '#aba196',
      },
    },
  },
})

// Manga panels: white with a heavy ink border for you, ink with a crimson edge for Claude.
const STYLE: ThemeStyle = {
  Text: { fontFamily: ['sans'], fontSize: 15, lineHeight: 24 },
  Heading: { fontFamily: ['serif'], fontWeight: 'bold', letterSpacing: 2, color: '#ff6a7a' },
  UserMessage: {
    backgroundColor: '#fbf7f0',
    color: INK,
    fontWeight: 'semibold',
    radius: 2,
    padding: 16,
    borderColor: INK,
    borderWidth: 3,
    shadow: { x: 6, y: 6, blur: 0, color: CRIMSON },
    rotate: -0.6,
  },
  AssistantMessage: {
    backgroundColor: '#17121f',
    color: '#f6f1ea',
    radius: 2,
    padding: 18,
    borderColor: CRIMSON,
    borderWidth: 2,
    shadow: { x: 6, y: 6, blur: 0, color: '#000000aa' },
  },
  ToolUse: { fontFamily: ['mono'], color: '#d6cec4', backgroundColor: '#0f0c18ee', radius: 2, borderColor: '#c8283c66', borderWidth: 1, paddingX: 8 },
}

/** Ink: every shape in this world gets the same bold outline. */
const ink = (w = 4) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`

// ---- the samurai ----------------------------------------------------------------

function warrior(m: Motion): string {
  const wind = (name: string, amount: number, period: number, origin: string, offset = 0) =>
    `transform-origin:${origin};${m.loop(name, period, `0%,100%{transform:skewX(0) rotate(0)}50%{transform:skewX(${-amount}deg) rotate(${amount / 3}deg)}`, offset, 'ease-in-out')}`

  // The cloak (haori) flaring behind him, with 侍 on it.
  const cloak =
    `<g style="${wind('cloak', 7, 5, '10px -420px')}">` +
    `<path d="M-20 -420C40 -410 110 -300 150 -150C160 -100 170 -60 190 -30C140 -20 90 -30 60 -46C40 -120 10 -260 -20 -420Z" fill="#2b2140" ${ink()}/>` +
    `<path d="M30 -380C70 -300 110 -200 130 -90C120 -80 100 -70 90 -60C70 -160 50 -280 30 -380Z" fill="#3a2d55"/>` +
    `<path d="M60 -46C90 -30 140 -20 190 -30L196 -18C150 -8 90 -16 56 -34Z" fill="${CRIMSON}" ${ink(3)}/>` +
    `<text x="96" y="-230" ${JP} font-size="64" font-weight="900" fill="#e8e0f0" transform="rotate(14 96 -230)">侍</text></g>`

  const hakama =
    `<path d="M-46 -250L44 -250L86 0L28 0L0 -110L-28 0L-96 0Z" fill="#3b3b4f" ${ink()}/>` +
    `<path d="M-20 -240L-50 -4M10 -240L30 -120M30 -240L62 -6" stroke="${INK}" stroke-width="2.5" fill="none"/>` +
    `<path d="M-100 0h50l4 10h-58zM24 0h54l4 10h-60z" fill="#1d1a24" ${ink(3)}/>`

  const torso =
    `<path d="M-38 -252C-46 -320 -44 -390 -26 -424L28 -424C40 -380 44 -310 46 -252Z" fill="#e9e2d4" ${ink()}/>` +
    `<path d="M-26 -424L4 -330L28 -424" fill="none" ${ink(3)}/><path d="M-40 -262h88v22h-88z" fill="${CRIMSON}" ${ink(3)}/>` +
    // Scabbard at the hip, with 鬼斬 down it.
    `<path d="M20 -246L230 -330L238 -316L30 -232Z" fill="#1d1a24" ${ink(3)}/>` +
    `<text x="0" y="0" ${JP} font-size="20" font-weight="700" fill="#d9b25a" transform="translate(120 -278) rotate(-22)">鬼 斬</text>`

  // Arms forward, both hands on the hilt; the blade angled down toward the demon, glowing.
  const katana =
    `<path d="M-98 -292C-200 -250 -300 -210 -420 -150L-424 -160C-300 -224 -200 -262 -96 -302Z" fill="${BLADE}" filter="url(#bladeglow)" style="${m.loop('blade', 3.2, '0%,100%{opacity:1}50%{opacity:.7}', 0, 'ease-in-out')}"/>` +
    `<path d="M-98 -292C-200 -250 -300 -210 -420 -150L-424 -160C-300 -224 -200 -262 -96 -302Z" fill="#e8ffff" ${ink(2.5)}/>` +
    `<path d="M-120 -290C-220 -248 -300 -214 -400 -162" stroke="${BLADE}" stroke-width="2"/>` +
    `<path d="M-90 -316l14 26l-8 4l-14 -26z" fill="#d9b25a" ${ink(2.5)}/>` +
    `<path d="M-84 -300L-30 -322L-24 -308L-78 -288Z" fill="#2b2140" ${ink(2.5)}/><path d="M-70 -306l8 -4M-56 -312l8 -4M-42 -318l8 -3" stroke="#e9e2d4" stroke-width="3"/>`
  const arms =
    `<path d="M-16 -410C-40 -380 -60 -340 -64 -310L-40 -300C-30 -330 -10 -360 6 -380Z" fill="#e9e2d4" ${ink()}/>` +
    `<path d="M10 -404C0 -360 -20 -330 -36 -312L-20 -296C0 -320 26 -350 34 -390Z" fill="#d8d0c0" ${ink()}/>` +
    `<circle cx="-62" cy="-306" r="11" fill="#f0c9a4" ${ink(3)}/><circle cx="-32" cy="-306" r="11" fill="#f0c9a4" ${ink(3)}/>`

  // The head in profile, facing left: topknot, sharp eye, red headband with tails in the wind.
  const head =
    `<path d="M-4 -500C-30 -500 -44 -480 -44 -462L-52 -450L-44 -446L-46 -432C-40 -424 -26 -420 -14 -424L-6 -414H22C30 -440 34 -470 24 -490C18 -498 8 -502 -4 -500Z" fill="#f0c9a4" ${ink()}/>` +
    `<path d="M-40 -472C-36 -500 0 -514 24 -496C34 -486 34 -460 26 -440C18 -446 14 -462 10 -470C-6 -470 -24 -470 -40 -472Z" fill="${INK}"/>` +
    `<path d="M14 -508c6 -14 22 -14 26 -2c-8 0 -12 4 -16 10z" fill="${INK}"/>` +
    `<path d="M-36 -466h12l-2 3h-12z" fill="${INK}"/><path d="M-30 -466l4 -6" stroke="${INK}" stroke-width="2"/>` +
    `<path d="M-42 -480C-20 -486 10 -486 30 -480L30 -472C10 -478 -20 -478 -42 -472Z" fill="${CRIMSON}" ${ink(2)}/>` +
    `<g style="${wind('band', 14, 2.2, '30px -476px')}"><path d="M30 -478C60 -480 90 -470 110 -456C90 -462 64 -464 30 -470Z" fill="${CRIMSON}" ${ink(2)}/><path d="M30 -474C56 -468 80 -452 96 -436C76 -446 56 -452 30 -464Z" fill="#a01f30" ${ink(2)}/></g>`

  return (
    `<g transform="translate(1310 936) scale(1.12)"><ellipse cx="0" cy="8" rx="150" ry="16" fill="#00000066"/>` +
    `<g style="${m.loop('breath', 5, '0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}', 0, 'ease-in-out')}">` +
    cloak +
    hakama +
    torso +
    katana +
    arms +
    head +
    `</g></g>`
  )
}

// ---- the demon -----------------------------------------------------------------

function demon(m: Motion): string {
  const cycle = 48
  const fireStart = 20

  // A huge head and shoulders leaning in from the left edge, three-quarter view facing right.
  const shoulders = `<path d="M-200 1000C-160 800 -60 700 120 690C260 700 360 780 420 1000Z" fill="#5a1a2a" ${ink(5)}/><path d="M60 760C140 780 220 840 260 1000" stroke="#3a0f1c" stroke-width="18" fill="none"/>`
  const mane = `<path d="M-120 520C-140 380 -60 260 60 230C10 300 20 330 40 340C40 280 100 230 170 230C120 290 140 320 160 330C190 280 260 270 300 300C250 330 260 360 290 380C320 420 330 500 300 560L-80 720Z" fill="#e9e2f0" ${ink(5)}/>`
  const face =
    `<path d="M20 330C140 300 300 340 360 440C400 500 400 560 380 600C360 650 320 690 260 700C180 710 80 690 30 640C-10 590 -20 420 20 330Z" fill="#a8243a" ${ink(5)}/>` +
    // Cel shadow on the far side of the face.
    `<path d="M30 640C80 690 180 710 260 700C200 680 120 640 90 560C70 500 60 420 70 340C40 360 -10 450 30 640Z" fill="#7a1a2c"/>` +
    // Brow ridge and eyes that burn and blink now and then.
    `<path d="M150 410C200 380 270 380 330 420L320 440C270 410 210 410 160 434Z" fill="#6a1426" ${ink(4)}/>` +
    `<g style="${m.loop('blinkD', 9, '0%,92%{transform:scaleY(1)}94%{transform:scaleY(.1)}96%,100%{transform:scaleY(1)}')};transform-origin:250px 450px">` +
    `<path d="M180 444C210 430 240 432 262 446C240 460 206 462 180 444Z" fill="#ffd34a" filter="url(#eyeglow)" ${ink(3)}/><circle cx="232" cy="446" r="7" fill="${INK}"/>` +
    `<path d="M290 448C306 440 326 444 336 456C322 464 304 462 290 448Z" fill="#ffd34a" filter="url(#eyeglow)" ${ink(3)}/></g>` +
    // Nose, nostrils, the grin with fangs.
    `<path d="M330 470C356 500 366 520 350 534C336 540 320 532 316 520" fill="#a8243a" ${ink(4)}/><circle cx="334" cy="524" r="4" fill="${INK}"/>` +
    `<path d="M200 590C250 610 310 600 350 570C340 620 290 650 230 640C214 630 206 610 200 590Z" fill="#2a0810" ${ink(4)}/>` +
    `<path d="M226 600l8 26l8 -24zM300 596l6 22l8 -24zM260 604l5 14l5 -14z" fill="#fbf7f0" ${ink(2)}/>`
  const horns =
    `<path d="M80 330C40 250 40 150 120 70C110 160 140 230 170 300Z" fill="#e8dcc0" ${ink(5)}/><path d="M60 250C80 240 110 244 130 254M70 200C90 190 110 192 126 200" stroke="#b8a888" stroke-width="5" fill="none"/>` +
    `<path d="M280 330C330 260 400 220 460 220C420 260 400 300 330 360Z" fill="#e8dcc0" ${ink(5)}/><path d="M340 290C350 300 360 312 364 326M380 260C392 270 398 282 400 294" stroke="#b8a888" stroke-width="5" fill="none"/>`

  // Smoke curling from the nostrils, always.
  const smoke = [0, 1, 2]
    .map(i => `<circle cx="340" cy="520" r="${10 + i * 4}" fill="#b8b0c8" opacity="0" style="${m.loop('puff', 6, '0%{transform:translate(0,0) scale(.4);opacity:0}20%{opacity:.5}100%{transform:translate(60px,-160px) scale(2.2);opacity:0}', i * 2)}"/>`)
    .join('')

  // Fire: now and then it breathes out a long cone of flame toward the samurai, then smoke rolls after.
  const flame = (color: string, scale: number, delay: number) =>
    `<path d="M0 0C80 -50 200 -60 360 -40C300 -20 320 0 420 10C320 30 300 40 360 70C200 70 80 50 0 0Z" fill="${color}" style="transform-origin:0 0;${m.loop(
      `flick${delay}`,
      0.7,
      `0%,100%{transform:scale(${scale},${scale})}50%{transform:scale(${scale * 1.06},${scale * 0.9})}`,
      delay,
      'ease-in-out',
    )}"/>`
  const fire =
    `<g transform="translate(340 600)"><g opacity="0" style="${m.show('fire', cycle, fireStart, [
      [0, 'opacity:0;transform:scaleX(.1)'],
      [0.8, 'opacity:1;transform:scaleX(1)'],
      [3.2, 'opacity:1;transform:scaleX(1.05)'],
      [4.2, 'opacity:0;transform:scaleX(1.1)'],
    ])}">` +
    flame('#c8283c', 1.4, 0) +
    flame('#ff7a2a', 1.15, 0.2) +
    flame('#ffd34a', 0.85, 0.35) +
    flame('#fff3c0', 0.5, 0.5) +
    `</g>` +
    [0, 1, 2, 3, 4]
      .map(i => `<circle cx="${200 + i * 90}" cy="${-10 + (i % 2) * 30}" r="${50 + i * 10}" fill="#4a4258" opacity="0" style="${m.show(`smoke${i}`, cycle, fireStart + 3 + i * 0.3, [
        [0, 'opacity:0;transform:translate(0,0)'],
        [1, 'opacity:.55'],
        [8, 'opacity:0;transform:translate(40px,-120px)'],
      ])}"/>`)
      .join('') +
    `</g>`

  return `<g style="${m.loop('loom', 9, '0%,100%{transform:translate(0,0)}50%{transform:translate(10px,-8px)}', 0, 'ease-in-out')}">${shoulders}${mane}${horns}${face}${smoke}</g>${fire}`
}

/** Their words: a few lines back and forth, now and then. */
function words(m: Motion): string {
  const lines: readonly (readonly [string, number, number, 'L' | 'R'])[] = [
    ['人の子よ…', 470, 250, 'L'],
    ['覚悟しろ', 1150, 290, 'R'],
    ['ハハハ！', 470, 250, 'L'],
    ['斬る。', 1150, 290, 'R'],
  ]
  const cycle = 96

  return lines
    .map(([text, x, y, side], i) => {
      const w = text.length * 34 + 40
      const tail = side === 'L' ? `M${-w / 2 + 30} 30l-30 30l50 -30z` : `M${w / 2 - 30} 30l30 30l-50 -30z`

      return `<g transform="translate(${x} ${y})" opacity="0" style="${m.show(`say${i}`, cycle, 4 + i * 6, [
        [0, 'opacity:0'],
        [0.4, 'opacity:1'],
        [4.6, 'opacity:1'],
        [5, 'opacity:0'],
      ])}"><rect x="${-w / 2}" y="-34" width="${w}" height="64" rx="30" fill="#fbf7f0" ${ink(3)}/><path d="${tail}" fill="#fbf7f0" ${ink(3)}/><rect x="${-w / 2 + 24}" y="26" width="${w - 48}" height="6" fill="#fbf7f0"/>` +
        `<text x="0" y="12" ${JP} font-size="32" font-weight="900" text-anchor="middle" fill="${INK}">${text}</text></g>`
    })
    .join('')
}

function petals(m: Motion): string {
  const rand = seeded(3)

  return Array.from({ length: 22 }, (_, i) => {
    const x = 600 + rand() * 1100
    const period = 12 + rand() * 10

    return `<path d="M0 0c4 -6 10 -6 12 0c-2 6 -8 6 -12 0z" fill="#f7b8c8" stroke="${INK}" stroke-width="1" style="${m.loop(
      'petal',
      period,
      `from{transform:translate(${r(x)}px,-20px) rotate(0)}to{transform:translate(${r(x - 700)}px,1020px) rotate(720deg)}`,
      rand() * period + i,
    )}"/>`
  }).join('')
}

function scene(seconds: number, _pulse: Pulse): string {
  const m = new Motion(seconds)
  const defs =
    `<linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#140e28"/><stop offset=".6" stop-color="#3a1c48"/><stop offset="1" stop-color="#6a2a44"/></linearGradient>` +
    `<filter id="bladeglow" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="8"/></filter>` +
    `<filter id="eyeglow" x="-50%" y="-80%" width="200%" height="260%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`

  // Speed-line clouds across a huge moon, anime style.
  const moon =
    `<circle cx="820" cy="360" r="250" fill="#f6e6d0"/><circle cx="820" cy="360" r="250" fill="none" stroke="#f6e6d0" stroke-width="30" opacity=".2"/>` +
    `<path d="M700 300c30 -10 60 0 70 20M880 420c20 10 30 30 20 50" stroke="#e0ccb0" stroke-width="10" fill="none" stroke-linecap="round"/>`
  const bands = [
    [260, 900, 0.5, 70],
    [420, 1200, 0.35, 90],
    [520, 700, 0.45, 110],
  ]
    .map(([y, w, o, p], i) => `<path d="M0 ${y}h${w}" stroke="#2a1a3a" stroke-width="${18 - i * 4}" stroke-linecap="round" opacity="${o}" style="${m.loop(`band${i}`, p ?? 80, 'from{transform:translateX(-1000px)}to{transform:translateX(1700px)}', i * 30)}"/>`)
    .join('')
  const land =
    `<path d="M0 760C200 700 400 720 600 690S1000 650 1200 700S1500 680 1600 700V1000H0Z" fill="#241634" ${ink(3)}/>` +
    // A torii gate on the far ridge.
    `<g transform="translate(760 690)" fill="${CRIMSON}" ${ink(3)}><path d="M-60 -96h120l10 -10h-140z"/><path d="M-52 -80h104v10h-104z"/><path d="M-40 -96h12v96h-12zM28 -96h12v96h-12z"/></g>` +
    `<path d="M900 1000C960 940 1080 900 1240 910C1400 920 1520 950 1600 960V1000Z" fill="#1a1024" ${ink(4)}/>`
  // A sakura branch from the top right.
  const branch =
    `<path d="M1600 40C1500 60 1420 110 1360 180M1460 90C1430 70 1400 70 1370 80" stroke="${INK}" stroke-width="10" fill="none" stroke-linecap="round"/>` +
    [
      [1370, 180],
      [1400, 140],
      [1440, 110],
      [1370, 80],
      [1500, 70],
      [1550, 50],
      [1420, 160],
    ]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="16" fill="#f7b8c8" ${ink(2)}/><circle cx="${x}" cy="${y}" r="4" fill="${CRIMSON}"/>`)
      .join('')

  const body = `<rect width="1600" height="1000" fill="url(#night)"/>` + moon + bands + land + branch + demon(m) + warrior(m) + petals(m) + words(m)

  return svg(body, m.css(), defs)
}

export const samurai: World = {
  id: 'samurai',
  name: 'Oni',
  blurb: 'An anime standoff: a samurai with a glowing katana faces a giant fire-breathing demon under a huge moon.',
  alt: 'An anime-style night scene: on the right a samurai in profile with a glowing katana and a cloak marked 侍; on the left a giant red demon with horns and burning eyes, smoke curling from its nose, now and then breathing fire; a huge moon, a torii gate and falling cherry petals.',
  scheme: 'dark',
  focus: 1260,
  colors: theme,
  problems,
  style: STYLE,
  glass: { blur: 10, tint: '#0f0c18', opacity: 0.45 },
  sound: {
    ambience: {
      reverb: 0.7,
      layers: [
        { wave: 'sine', notes: ['D2', 'A2'], drone: true, gain: 0.08, tremolo: { hz: 0.12, depth: 0.5 } },
        { wave: 'pink', drone: true, gain: 0.06, filter: { type: 'bandpass', hz: 700, to: 1400 } },
        { wave: 'bell', notes: ['D4', 'E4', 'G4', 'A4', 'C5'], scatter: 0.08, gain: 0.07, release: 3 },
        { wave: 'brown', scatter: 0.02, gain: 0.12, attack: 0.6, release: 2.5, filter: { type: 'lowpass', hz: 200 } },
      ],
    },
    cues: {
      send: { layers: [{ wave: 'white', gain: 0.12, attack: 0.01, release: 0.18, filter: { type: 'bandpass', hz: 3000, to: 8000 } }] },
      done: { reverb: 0.8, layers: [{ wave: 'bell', notes: ['A4', 'D5'], step: 0.2, gain: 0.16, release: 2.2 }] },
    },
  },
  scene,
}
