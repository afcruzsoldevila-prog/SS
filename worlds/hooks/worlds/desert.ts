// Mirage: a realistic desert at midday. Dunes with lit windward faces and
// shadowed slip faces, fine sand grain, hazy mountains, heat shimmer on the
// horizon, a white-hot sun with faint separate rays of glare. A man runs to a
// mirage, it fades, another shimmers behind him, and off he goes again. Gusts
// lift the sand and send a tumbleweed through; camels plod along a dune; a
// rattlesnake, a sidewinder and a scorpion cross; a vulture circles; a lizard
// does push-ups on a rock; once in a long while a wisp of cloud drifts over.

import type { ThemeStyle } from 'claude-code'

import { makeColors } from '../make-colors.js'
import { Motion } from '../motion.js'
import type { Pulse, World } from '../world.js'
import { grain, r, ridge, seeded, svg, under } from '../world.js'

const INK = '#3b2416'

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

// Sandstone and linen.
const STYLE: ThemeStyle = {
  Text: { fontFamily: ['sans'], fontSize: 15, lineHeight: 24 },
  Heading: { fontFamily: ['serif'], fontWeight: 'bold', letterSpacing: 0.5, color: '#8f3a22' },
  UserMessage: {
    backgroundColor: '#b8673e',
    color: '#fff6ea',
    radius: 14,
    padding: 16,
    fontWeight: 'medium',
    fill: { gradient: { angle: 160, stops: ['#c4744a', '#a85a34'] } },
    shadow: { x: 0, y: 6, blur: 16, color: '#7a4a2a44' },
  },
  AssistantMessage: {
    backgroundColor: '#fbf3e4',
    color: INK,
    radius: 14,
    padding: 18,
    borderColor: '#e2c49a',
    borderWidth: 1,
    shadow: { x: 0, y: 8, blur: 20, color: '#8a5a2a2a' },
  },
  ToolUse: { fontFamily: ['mono'], color: '#55402c', backgroundColor: '#faf0dcee', radius: 10, borderColor: '#e2c49a', borderWidth: 1, paddingX: 8 },
}

// ---- dunes ------------------------------------------------------------------------

type Dune = { seed: number; base: number; lift: readonly [number, number]; peaks: number; lit: string; shade: string; crest: string }

/** A row of dunes: gentle lit windward faces, steep shadowed slip faces, a bright crest line. */
function dunes(d: Dune, id: string): { body: string; extra: string; top: string } {
  const rand = seeded(d.seed)
  const span = 1900 / d.peaks
  const pts: { v: [number, number]; p: [number, number] }[] = []

  for (let i = 0; i <= d.peaks; i++) {
    const vx = -150 + i * span + (rand() - 0.5) * span * 0.2
    const vy = d.base + (rand() - 0.5) * 16
    const px = vx + span * (0.62 + rand() * 0.15)
    const py = d.base - (d.lift[0] + rand() * (d.lift[1] - d.lift[0]))
    pts.push({ v: [vx, vy], p: [px, py] })
  }

  let top = `M${r(pts[0]?.v[0] ?? 0)} ${r(pts[0]?.v[1] ?? 0)}`
  let shadows = ''
  let crests = ''

  for (let i = 0; i < pts.length - 1; i++) {
    const { v, p } = pts[i] as { v: [number, number]; p: [number, number] }
    const n = (pts[i + 1] as { v: [number, number] }).v
    const windward = `C${r(v[0] + (p[0] - v[0]) * 0.55)} ${r(v[1])} ${r(p[0] - 40)} ${r(p[1] + 4)} ${r(p[0])} ${r(p[1])}`
    const slip = `C${r(p[0] + 8)} ${r(p[1] + 3)} ${r(n[0] - (n[0] - p[0]) * 0.45)} ${r(n[1])} ${r(n[0])} ${r(n[1])}`
    top += windward + slip
    // The slip face in shadow, from the crest down to its foot.
    shadows += `M${r(p[0])} ${r(p[1])}${slip}C${r(n[0] - (n[0] - p[0]) * 0.7)} ${r(n[1] + 26)} ${r(p[0] - 14)} ${r(p[1] + (n[1] - p[1]) * 0.95)} ${r(p[0])} ${r(p[1])}Z`
    // A bright line along the windward crest.
    crests += `M${r(p[0] - (p[0] - v[0]) * 0.25)} ${r(p[1] + 8)}C${r(p[0] - 30)} ${r(p[1] + 2)} ${r(p[0] - 10)} ${r(p[1])} ${r(p[0])} ${r(p[1])}`
  }

  const body = `${top}L1760 1000L-160 1000Z`

  return {
    body,
    top,
    extra:
      `<linearGradient id="${id}l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${d.lit}"/><stop offset="1" stop-color="${d.shade}" stop-opacity=".9"/></linearGradient>` +
      `<path d="${body}" fill="url(#${id}l)"/>` +
      `<path d="${shadows}" fill="${d.shade}" opacity=".85"/>` +
      `<path d="${crests}" stroke="${d.crest}" stroke-width="2" fill="none" opacity=".7"/>`,
  }
}

/** Wind ripples on a dune face: faint wavy lines that drift slowly. */
function ripples(m: Motion, y0: number, y1: number, seed: number, period: number): string {
  const rand = seeded(seed)
  let light = ''
  let dark = ''

  for (let i = 0; i < 14; i++) {
    const x = rand() * 1800 - 100
    const y = y0 + rand() * (y1 - y0)
    const w = 60 + rand() * 120
    const seg = `M${r(x)} ${r(y)}q${r(w / 4)} -3 ${r(w / 2)} 0t${r(w / 2)} 0`
    light += seg
    dark += `M${r(x + 2)} ${r(y + 2.5)}q${r(w / 4)} -3 ${r(w / 2)} 0t${r(w / 2)} 0`
  }

  return `<g style="${m.loop(`rip${seed}`, period, '0%,100%{transform:translateX(0)}50%{transform:translateX(-40px)}', 0, 'ease-in-out')}"><path d="${dark}" stroke="#9a6a40" stroke-width="1.2" fill="none" opacity=".18"/><path d="${light}" stroke="#fff0d4" stroke-width="1.1" fill="none" opacity=".22"/></g>`
}

// ---- the sun, sky and far land ---------------------------------------------------------

function sky(m: Motion): string {
  // Separate rays of glare around the sun, faint, turning very slowly.
  const rays = Array.from({ length: 18 }, (_, i) => {
    const a = (i / 18) * Math.PI * 2
    const len = i % 2 === 0 ? 300 : 190
    const w = 0.035
    const x1 = Math.cos(a - w) * 70
    const y1 = Math.sin(a - w) * 70
    const x2 = Math.cos(a) * len
    const y2 = Math.sin(a) * len
    const x3 = Math.cos(a + w) * 70
    const y3 = Math.sin(a + w) * 70

    return `M${r(x1)} ${r(y1)}L${r(x2)} ${r(y2)}L${r(x3)} ${r(y3)}Z`
  }).join('')

  const wisp = `<g filter="url(#wispblur)"><path d="M0 0c80 -18 200 -20 320 -6c-110 2 -220 10 -320 6zM60 24c90 -12 180 -10 260 0c-90 4 -170 6 -260 0z" fill="#ffffff" opacity=".7"/></g>`

  return (
    `<rect width="1600" height="1000" fill="url(#sky)"/>` +
    `<circle cx="330" cy="170" r="420" fill="url(#halo)"/>` +
    `<g transform="translate(330 170)"><g style="${m.loop('glare', 300, 'from{transform:rotate(0)}to{transform:rotate(360deg)}')}"><path d="${rays}" fill="url(#ray)"/></g>` +
    `<circle r="62" fill="#fff6d8" opacity=".55"/><circle r="44" fill="#fffdf4"/></g>` +
    m.visit('wisp', wisp, 900, 300, 300, [-360, 120], [1800, 90])
  )
}

function farLand(m: Motion): string {
  const range = ridge(11, -60, 1660, 548, 556, 150, 0.56, 7)
  const range2 = ridge(12, -60, 1660, 566, 562, 70, 0.5, 6)

  return (
    `<path d="${under(range, 640)}" fill="#c3b1b6"/>` +
    `<path d="${under(range2, 640)}" fill="#d3bdb0"/>` +
    // Heat shimmer on the horizon: a pale wavering band.
    `<rect x="-50" y="556" width="1700" height="22" fill="url(#haze)" style="transform-origin:800px 567px;${m.loop('heat', 3.4, '0%,100%{transform:scaleY(1);opacity:.8}50%{transform:scaleY(1.6);opacity:.5}', 0, 'ease-in-out')}"/>`
  )
}

// ---- the runner and his mirages ---------------------------------------------

const LOOP = 64
const GROUND = 872

/** A small man in light clothes and a wide hat; running or standing, legs and arms jointed. */
function runner(m: Motion): string {
  const skin = '#a8714a'
  const cloth = '#ece4d2'
  const clothShade = '#c9bea6'
  const trouser = '#6e5a44'
  const limb = (name: string, x: number, y: number, a: number, b: number, len1: number, len2: number, color: string, w: number, delay: number, foot = '') =>
    `<g transform="translate(${x} ${y})"><g style="${m.loop(`${name}1`, 0.46, `0%,100%{transform:rotate(${a}deg)}50%{transform:rotate(${-a}deg)}`, delay, 'ease-in-out')}">` +
    `<path d="M0 0V${len1}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/><g transform="translate(0 ${len1})"><g style="${m.loop(`${name}2`, 0.46, `0%,100%{transform:rotate(${b}deg)}50%{transform:rotate(${b / 4}deg)}`, delay, 'ease-in-out')}">` +
    `<path d="M0 0V${len2}" stroke="${color}" stroke-width="${w - 1.5}" stroke-linecap="round"/>${foot}</g></g></g></g>`
  const shoe = `<path d="M-2 ${20}h9l1 3h-11z" fill="#4a3424"/>`
  const head =
    `<circle cx="1" cy="-66" r="7" fill="${skin}"/>` +
    `<path d="M-13 -70h28l-4 -3h-20z" fill="#c9a062"/><path d="M-6 -73c0 -9 14 -9 14 0z" fill="#d8b070"/><path d="M-6 -73h14v2h-14z" fill="#8a5a2a"/>`
  const torso = `<path d="M-7 -58h15l2 30h-18z" fill="${cloth}"/><path d="M3 -58h5l2 30h-6z" fill="${clothShade}"/>`
  const running =
    limb('bl', -1, -28, 38, 50, 18, 20, '#5a4836', 6, 0.23, shoe) +
    limb('ba', 0, -54, 40, -50, 13, 12, '#cfc5ae', 4.5, 0) +
    torso +
    limb('fl', 1, -28, 38, 50, 18, 20, trouser, 6, 0, shoe) +
    head +
    limb('fa', 2, -54, 40, -50, 13, 12, cloth, 4.5, 0.23)
  const standing =
    `<path d="M-4 -28l-2 40M4 -28l2 40" stroke="${trouser}" stroke-width="6" stroke-linecap="round"/>${torso}` +
    // Hand shading his eyes as he looks around.
    `<path d="M-3 -54l-6 20M5 -54c8 6 6 12 -2 14" stroke="${cloth}" stroke-width="4.5" stroke-linecap="round" fill="none"/>${head}`

  const runs = m.show('runs', LOOP, 0, [
    [0, 'opacity:1'],
    [20.9, 'opacity:1'],
    [21, 'opacity:0'],
    [26.9, 'opacity:0'],
    [27, 'opacity:1'],
    [48.9, 'opacity:1'],
    [49, 'opacity:0'],
    [54.9, 'opacity:0'],
    [55, 'opacity:1'],
  ])
  const stands = m.show('stands', LOOP, 0, [
    [0, 'opacity:0'],
    [20.9, 'opacity:0'],
    [21, 'opacity:1'],
    [26.9, 'opacity:1'],
    [27, 'opacity:0'],
    [48.9, 'opacity:0'],
    [49, 'opacity:1'],
    [54.9, 'opacity:1'],
    [55, 'opacity:0'],
  ])

  const path: readonly (readonly [number, number, number])[] = [
    [0, 380, 1],
    [21, 1140, 1],
    [27, 1140, -1],
    [49, 420, -1],
    [55, 420, 1],
    [64, 380, 1],
  ]
  m.keyframes('runpath', path.map(([t, x, face]) => `${r((t / LOOP) * 100, 3)}%{transform:translate(${x}px,${GROUND}px) scaleX(${face})}`).join(''))

  const shadow = `<ellipse cx="14" cy="2" rx="22" ry="4" fill="#7a4a24" opacity=".35"/>`

  return `<g style="animation:runpath ${LOOP}s linear infinite;animation-delay:${m.at(LOOP)}"><g transform="scale(1.25)">${shadow}<g style="${runs}">${running}</g><g opacity="0" style="${stands}">${standing}</g></g></g>`
}

/** A mirage: a shimmering band of sky laid on the sand, with the upside-down reflection of a palm grove. */
function mirage(m: Motion, name: string, x: number, on: number, off: number): string {
  const palm = (px: number, h: number) =>
    `<path d="M${px} 0q-4 ${-h / 2} 4 ${-h}" stroke="#4a5a4a" stroke-width="4" fill="none"/>` +
    `<path d="M${px + 4} ${-h}q-26 -6 -40 10M${px + 4} ${-h}q26 -8 38 8M${px + 4} ${-h}q-10 -20 -30 -22M${px + 4} ${-h}q14 -20 34 -18" stroke="#4a5a4a" stroke-width="5" fill="none" stroke-linecap="round"/>`
  const grove = palm(-30, 70) + palm(10, 90) + palm(50, 60)
  const pool =
    `<g transform="translate(${x} ${GROUND - 6})"><g style="${m.loop('shimmer', 1.6, '0%,100%{transform:scaleY(1)}50%{transform:scaleY(.75)}', 0, 'ease-in-out')}">` +
    `<ellipse rx="170" ry="13" fill="url(#mirage)"/>` +
    `<g opacity=".55" filter="url(#soft)">${grove}</g><g transform="scale(1 -.45)" opacity=".3" filter="url(#soft)">${grove}</g>` +
    `<path d="M-120 2h60M-20 6h80M60 -2h50" stroke="#ffffff" stroke-width="1.5" opacity=".7"/></g></g>`

  return `<g opacity="0" style="${m.show(name, LOOP, 0, [
    [0, 'opacity:0'],
    [on, 'opacity:0'],
    [on + 2.5, 'opacity:.95'],
    [off - 3, 'opacity:.95'],
    [off, 'opacity:0'],
  ])}">${pool}</g>`
}

// ---- wildlife and wind -----------------------------------------------------------

const CAMEL =
  'M-50 -55C-48 -80 -22 -92 -2 -88C12 -102 30 -96 38 -78C44 -70 50 -66 56 -70C62 -92 66 -108 76 -112C84 -116 94 -114 96 -106L98 -100C92 -98 86 -100 82 -100C78 -88 72 -68 62 -56C56 -48 40 -44 30 -44L-30 -44C-44 -44 -52 -48 -50 -55Z'

function camels(m: Motion): string {
  const camel = (x: number, d: number, rider: boolean) =>
    `<g transform="translate(${x} 0)">` +
    [
      [-38, 0],
      [-26, 0.4],
      [26, 0.2],
      [38, 0.6],
    ]
      .map(([lx, dl], i) => `<g transform="translate(${lx} -46)"><g style="${m.loop(`camleg${i % 2}`, 1.8, '0%,100%{transform:rotate(14deg)}50%{transform:rotate(-14deg)}', d + (dl ?? 0), 'ease-in-out')}"><path d="M0 0v24l2 22" stroke="${i % 2 === 0 ? '#7a5434' : '#8f6640'}" stroke-width="6" fill="none" stroke-linecap="round"/></g></g>`)
      .join('') +
    `<path d="${CAMEL}" fill="url(#camel)"/><path d="M-50 -54c-8 8 -8 18 -6 26" stroke="#7a5434" stroke-width="3" fill="none"/>` +
    (rider ? `<path d="M-10 -92c0 -14 4 -28 10 -32c8 2 10 16 8 32z" fill="#2f4a6a"/><circle cx="2" cy="-130" r="7" fill="#f2ead8"/>` : '') +
    `</g>`

  return m.visit('caravan', `<g transform="scale(.55)">${camel(0, 0, true)}${camel(150, 0.7, false)}${camel(300, 1.3, false)}<path d="M96 -100L120 -80M246 -100L270 -80" stroke="#5a3a22" stroke-width="1.5"/></g>`, 360, 20, 260, [-220, 726], [1780, 716])
}

function scorpion(m: Motion): string {
  const s =
    `<ellipse cx="0" cy="0" rx="16" ry="7" fill="#4a3018"/><ellipse cx="-2" cy="-2" rx="10" ry="3" fill="#6a4a28"/>` +
    `<path d="M14 -2c10 -2 16 -8 18 -16c2 -8 -2 -14 -8 -14c-4 0 -6 4 -4 8" stroke="#4a3018" stroke-width="4.5" fill="none" stroke-linecap="round" style="transform-origin:14px -2px;${m.loop('sting', 1.6, '0%,100%{transform:rotate(0)}50%{transform:rotate(-10deg)}')}"/>` +
    `<path d="M-16 -2l-10 -7l-7 3M-16 2l-10 7l-7 -3" stroke="#4a3018" stroke-width="3" fill="none"/>` +
    `<path d="M-8 6l-4 8M0 6v9M8 6l4 8M-8 -6l-4 -8M0 -6v-9M8 -6l4 -8" stroke="#4a3018" stroke-width="1.6" style="${m.loop('slegs', 0.3, '0%,100%{transform:translateX(0)}50%{transform:translateX(2px)}')}"/>`

  return m.visit('scorp', `<g transform="scale(1.3)">${s}</g>`, 150, 40, 50, [1700, 965], [-80, 975])
}

function snake(m: Motion, name: string, cycle: number, start: number, from: [number, number], to: [number, number], color: string, belly: string, rattle: boolean): string {
  const wave = (up: number) => {
    const d = `M0 0${'q12 -10 24 0t24 0'.replace('-10', String(-up)).repeat(5)}`

    return `<path d="${d}" stroke="${color}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${belly}" stroke-width="3" stroke-dasharray="6 8" fill="none"/>`
  }
  const body =
    m.frames([wave(10), wave(4), wave(-10), wave(-4)], 1) +
    `<path d="M-14 0c0 -6 6 -8 12 -6l6 6l-6 6c-6 2 -12 0 -12 -6z" fill="${color}"/><circle cx="-6" cy="-3" r="1.4" fill="#111"/>` +
    `<path d="M-14 0h-8l-4 -3M-22 0l-4 3" stroke="#b0302a" stroke-width="1.2" fill="none" style="${m.loop('tongue', 1.2, '0%,70%{opacity:0}75%,95%{opacity:1}100%{opacity:0}')}"/>` +
    (rattle ? `<path d="M240 0h14" stroke="#d8c49a" stroke-width="6" stroke-dasharray="3 1" style="${m.loop('rattle', 0.15, '0%,100%{transform:translateY(-1px)}50%{transform:translateY(1px)}')}"/>` : '')

  return m.visit(name, `<g transform="scale(${to[0] > from[0] ? -0.8 : 0.8} .8)">${body}</g>`, cycle, start, 70, from, to)
}

function vulture(m: Motion): string {
  const bird =
    `<path d="M0 -2C-20 -8 -46 -10 -70 -6l-8 3l7 -1l-6 5l8 -2l-5 5l9 -3C-44 2 -20 4 0 6C20 4 44 2 65 6l9 3l-5 -5l8 2l-6 -5l7 1l-8 -3C46 -10 20 -8 0 -2Z" fill="#2a1e16"/>` +
    `<path d="M-6 0c2 -6 10 -6 12 0c-2 8 -10 8 -12 0z" fill="#2a1e16"/><path d="M-3 -6c0 -4 6 -4 6 0" fill="#c8a08a"/>`

  return `<g transform="translate(1250 230)"><g style="${m.loop('circle', 44, 'from{transform:rotate(0) translateX(120px) rotate(0) scale(.7)}to{transform:rotate(360deg) translateX(120px) rotate(-360deg) scale(.7)}')}"><g style="${m.loop('tilt', 44, '0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg)}', 0, 'ease-in-out')}">${bird}</g></g></g>`
}

function saguaro(x: number, y: number, s: number): string {
  const arm = (d: string) => `<path d="${d}" stroke="url(#cactus)" stroke-width="16" fill="none" stroke-linecap="round"/>`

  return (
    `<ellipse cx="${x + 70 * s}" cy="${y + 2}" rx="${90 * s}" ry="${8 * s}" fill="#8a5a30" opacity=".3"/>` +
    `<g transform="translate(${x} ${y}) scale(${s})">` +
    arm('M0 -60h-26q-8 0 -8 -10v-40') +
    arm('M0 -90h24q8 0 8 -10v-30') +
    `<path d="M-11 0v-150a11 11 0 0 1 22 0v150z" fill="url(#cactus)"/>` +
    `<path d="M-5 -150v148M0 -152v150M5 -150v148" stroke="#2c4a2a" stroke-width="1" opacity=".5"/>` +
    `<circle cx="-2" cy="-160" r="3" fill="#f2e0a0"/><circle cx="4" cy="-158" r="3" fill="#f2e0a0"/></g>`
  )
}

/** A lizard on a rock, doing push-ups now and then. */
function lizard(m: Motion): string {
  const body =
    `<path d="M-30 0c10 -7 40 -7 50 0c-10 5 -40 5 -50 0zM20 -2c8 -4 16 -2 18 2c-2 4 -10 6 -18 2z" fill="#8a7a4a"/><path d="M-30 0c-20 2 -30 -6 -44 -2" stroke="#8a7a4a" stroke-width="4" fill="none" stroke-linecap="round"/>` +
    `<path d="M-20 -2h34" stroke="#6a5a34" stroke-width="2" stroke-dasharray="3 3"/><circle cx="30" cy="-1" r="1.5" fill="#111"/>`
  const pushups = m.show('pushups', 30, 6, [
    [0, 'transform:translateY(0)'],
    [0.5, 'transform:translateY(-7px)'],
    [1, 'transform:translateY(0)'],
    [1.5, 'transform:translateY(-7px)'],
    [2, 'transform:translateY(0)'],
    [2.5, 'transform:translateY(-7px)'],
    [3, 'transform:translateY(0)'],
  ])
  const rock = ridge(31, 1370, 1540, 952, 952, 50, 0.5, 4).map(([x, y]) => [x, y - Math.sin(((x - 1370) / 170) * Math.PI) * 46] as [number, number])

  return (
    `<path d="${under(rock, 956)}" fill="url(#rock)"/><path d="${under(rock.map(([x, y]) => [x, y + 14] as [number, number]), 956)}" fill="#7a4a2a" opacity=".45"/>` +
    `<ellipse cx="1470" cy="958" rx="100" ry="8" fill="#7a4a24" opacity=".3"/>` +
    `<g transform="translate(1450 906)"><g style="${pushups}"><path d="M-14 3l-4 9M10 3l4 9" stroke="#8a7a4a" stroke-width="2.5"/>${body}</g></g>`
  )
}

/** A gust: sand streaming low, a cloud of dust, and a tumbleweed rolling through. */
function gust(m: Motion): string {
  const cycle = 75
  const start = 30
  const rand = seeded(77)
  let streaks = ''

  for (let i = 0; i < 18; i++) {
    const y = 760 + rand() * 230
    const len = 120 + rand() * 220
    streaks += `<path d="M0 ${r(y)}h${r(len)}" stroke="#f6e2c0" stroke-width="${r(1.5 + rand() * 2)}" stroke-linecap="round" opacity="0" style="${m.show(`streak${i}`, cycle, start + rand() * 3, [
      [0, `transform:translateX(${r(-300 - rand() * 400)}px);opacity:0`],
      [0.6, 'opacity:.6'],
      [5, 'transform:translateX(1900px);opacity:0'],
    ])}"/>`
  }

  const cloud = `<ellipse cx="0" cy="930" rx="260" ry="60" fill="#e0b888" filter="url(#dust)" opacity="0" style="${m.show('dustcloud', cycle, start, [
    [0, 'transform:translateX(-300px);opacity:0'],
    [1.5, 'opacity:.55'],
    [6.5, 'transform:translateX(1900px);opacity:0'],
  ])}"/>`

  const twigs = (() => {
    const rr = seeded(91)
    let d = ''

    for (let i = 0; i < 26; i++) {
      const a = rr() * Math.PI * 2
      const b = a + 1 + rr() * 2
      const r1 = 8 + rr() * 22
      d += `M${r(Math.cos(a) * r1)} ${r(Math.sin(a) * r1)}Q${r((rr() - 0.5) * 30)} ${r((rr() - 0.5) * 30)} ${r(Math.cos(b) * 28)} ${r(Math.sin(b) * 28)}`
    }

    return d
  })()
  const weed = `<g style="${m.loop('roll', 1.2, 'from{transform:rotate(0)}to{transform:rotate(360deg)}')}"><path d="${twigs}" stroke="#8a6a44" stroke-width="1.6" fill="none"/></g>`
  const tumble = `<g style="${m.show('tumble', cycle, start + 0.5, [
    [0, 'transform:translate(-80px,940px)'],
    [1.5, 'transform:translate(400px,900px)'],
    [3, 'transform:translate(900px,948px)'],
    [4.5, 'transform:translate(1400px,910px)'],
    [6.5, 'transform:translate(1900px,944px)'],
  ])}">${weed}</g>`

  return cloud + streaks + tumble
}

function scene(seconds: number, _pulse: Pulse): string {
  const m = new Motion(seconds)

  const d1 = dunes({ seed: 21, base: 612, lift: [24, 50], peaks: 7, lit: '#e7c8a0', shade: '#c9a488', crest: '#fff4e0' }, 'd1')
  const d2 = dunes({ seed: 22, base: 716, lift: [60, 110], peaks: 4, lit: '#ecbd84', shade: '#b4825a', crest: '#fff0d4' }, 'd2')
  const d3 = dunes({ seed: 23, base: 840, lift: [80, 150], peaks: 3, lit: '#f1bd7a', shade: '#a96d42', crest: '#ffeccc' }, 'd3')
  const d4 = dunes({ seed: 24, base: 990, lift: [40, 70], peaks: 3, lit: '#f4c688', shade: '#b0703e', crest: '#fff0d0' }, 'd4')

  const defs =
    `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a74b6"/><stop offset=".35" stop-color="#78aedb"/><stop offset=".56" stop-color="#d9dfe0"/><stop offset=".62" stop-color="#f3dcbc"/></linearGradient>` +
    `<radialGradient id="halo"><stop offset="0" stop-color="#fffbe8" stop-opacity=".95"/><stop offset=".2" stop-color="#fff2c8" stop-opacity=".45"/><stop offset="1" stop-color="#fff2c8" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="ray" r=".5"><stop offset=".2" stop-color="#ffffff" stop-opacity=".35"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>` +
    `<linearGradient id="haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6ecdc" stop-opacity="0"/><stop offset=".5" stop-color="#eef2f2" stop-opacity=".9"/><stop offset="1" stop-color="#f6ecdc" stop-opacity="0"/></linearGradient>` +
    `<radialGradient id="mirage"><stop offset="0" stop-color="#b8d8ee"/><stop offset=".7" stop-color="#cfe2ee" stop-opacity=".8"/><stop offset="1" stop-color="#e8e8e0" stop-opacity="0"/></radialGradient>` +
    `<linearGradient id="camel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b08050"/><stop offset="1" stop-color="#7a5434"/></linearGradient>` +
    `<linearGradient id="cactus" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2f5030"/><stop offset=".35" stop-color="#5a8a4e"/><stop offset=".6" stop-color="#4a7842"/><stop offset="1" stop-color="#26422a"/></linearGradient>` +
    `<linearGradient id="rock" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c88a5a"/><stop offset="1" stop-color="#8a5230"/></linearGradient>` +
    `<clipPath id="land"><path d="${d1.body}"/></clipPath>` +
    grain('grain', 0.85, 0.22) +
    `<filter id="soft" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="2"/></filter>` +
    `<filter id="dust" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="22"/></filter>` +
    `<filter id="wispblur" x="-10%" y="-100%" width="120%" height="300%"><feGaussianBlur stdDeviation="6"/></filter>`

  const body =
    sky(m) +
    vulture(m) +
    farLand(m) +
    d1.extra +
    d2.extra +
    camels(m) +
    d3.extra +
    ripples(m, 760, 860, 1, 30) +
    saguaro(150, 868, 1.1) +
    saguaro(1250, 770, 0.55) +
    mirage(m, 'mirA', 1290, 0, 22) +
    mirage(m, 'mirB', 270, 26, 50) +
    runner(m) +
    d4.extra +
    ripples(m, 930, 990, 2, 38) +
    `<rect y="520" width="1600" height="480" filter="url(#grain)" clip-path="url(#land)" opacity=".8"/>` +
    snake(m, 'rattler', 200, 90, [-200, 972], [1800, 962], '#8a6a40', '#3a2a18', true) +
    snake(m, 'sidewinder', 260, 200, [1800, 950], [-200, 960], '#c4a070', '#8a6a44', false) +
    scorpion(m) +
    lizard(m) +
    gust(m)

  return svg(body, m.css(), defs)
}

export const desert: World = {
  id: 'desert',
  name: 'Mirage',
  blurb: 'A realistic midday desert: dunes in light and shadow, a white-hot sun, a man forever chasing mirages, wind, camels, snakes and a scorpion.',
  alt: 'A realistic desert at midday: sunlit dunes with shadowed slip faces, hazy mountains, a blazing sun with faint rays; a man runs toward a shimmering mirage that fades and reappears behind him, while camels, snakes and a scorpion cross and gusts blow sand and a tumbleweed.',
  scheme: 'light',
  colors: theme,
  problems,
  style: STYLE,
  glass: { blur: 10, tint: '#f5e6c8', opacity: 0.4 },
  sound: {
    ambience: {
      reverb: 0.3,
      layers: [
        { wave: 'pink', drone: true, gain: 0.12, filter: { type: 'bandpass', hz: 600, to: 1400 }, tremolo: { hz: 0.07, depth: 0.7 } },
        { wave: 'triangle', notes: ['D3', 'A3'], drone: true, gain: 0.03 },
        { wave: 'crackle', scatter: 0.6, gain: 0.05, filter: { type: 'highpass', hz: 3000 } },
        { wave: 'bell', notes: ['D5', 'F5', 'A5', 'C6'], scatter: 0.04, gain: 0.04, release: 2 },
      ],
    },
    cues: {
      send: { layers: [{ wave: 'triangle', notes: ['D4', 'A4'], step: 0.08, gain: 0.16, release: 0.25 }] },
      done: { reverb: 0.4, layers: [{ wave: 'bell', notes: ['A4', 'D5'], step: 0.14, gain: 0.16, release: 1.2 }] },
    },
  },
  scene,
}
