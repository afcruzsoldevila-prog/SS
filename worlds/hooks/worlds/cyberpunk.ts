// Neon City: a night city seen from a high balcony, drawn bold and flat, all
// straight lines and hard neon. Flying cars stream in lanes, signs glow in
// Japanese, a welder works on a billboard, another billboard is breaking,
// office lights go on and off, and now and then a robot is chased over the
// skybridge, a rocket lifts off, or a rubber-duck blimp drifts by.

import type { ThemeFill, ThemeStyle, ThemeStyleColor } from 'claude-code'

import { makeColors } from '../make-colors.js'
import { Motion } from '../motion.js'
import type { Pulse, World } from '../world.js'
import { r, seeded, since, svg } from '../world.js'

const PINK = '#ff2a6d'
const CYAN = '#05d9e8'
const YELLOW = '#f9f002'
const VIOLET = '#9d4edd'
const JP = `font-family="'Hiragino Sans','Yu Gothic','Noto Sans CJK JP','Noto Sans JP',sans-serif"`

const { theme, problems } = makeColors({
  label: 'Neon City',
  only: 'dark',
  roles: { accent: CYAN, danger: PINK, success: '#3cf0a0', warning: YELLOW, pro: VIOLET },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0b0620',
        'surface-1': '#120a2c',
        'surface-2': '#170e36',
        'surface-3': '#1c1240',
        'text-primary': '#f4f1ff',
        'text-secondary': '#cfc7ee',
        'text-muted': '#a59bcc',
      },
    },
  },
})

// Clipped-corner panels, like a heads-up display.
const notch = (fill: ThemeStyleColor, edge: ThemeStyleColor): ThemeFill => ({
  vector: {
    viewBox: 64,
    slice: 24,
    paths: [
      { d: 'M14 0H64V50L50 64H0V14Z', color: edge },
      { d: 'M15 2H62V49L49 62H2V15Z', color: fill },
      { d: 'M2 15L15 2H30L2 30Z', color: `${edge}55` as ThemeStyleColor },
    ],
  },
})

const STYLE: ThemeStyle = {
  Text: { fontFamily: ['sans'], fontSize: 15, lineHeight: 23, letterSpacing: 0.2 },
  Heading: { fontFamily: ['mono'], fontWeight: 'bold', letterSpacing: 3, color: CYAN },
  UserMessage: {
    backgroundColor: '#1e0b2e',
    color: '#ffe9f2',
    fontFamily: ['mono'],
    fontWeight: 'medium',
    padding: 16,
    fill: notch('#1e0b2e', PINK),
    shadow: { x: 0, y: 0, blur: 16, color: '#ff2a6d66' },
  },
  AssistantMessage: {
    backgroundColor: '#0d0b24',
    color: '#f4f1ff',
    padding: 18,
    fill: notch('#0d0b24', CYAN),
    shadow: { x: 0, y: 0, blur: 14, color: '#05d9e844' },
  },
  ToolUse: { fontFamily: ['mono'], color: '#cfc7ee', backgroundColor: '#0b0620ee', radius: 0, borderColor: '#9d4edd88', borderWidth: 1, paddingX: 8 },
}

// ---- pieces ---------------------------------------------------------------

/** A far skyline: flat blocks with window specks and slow red beacons. */
function skyline(m: Motion, seed: number, base: number, minH: number, maxH: number, color: string, windows: readonly string[]): string {
  const rand = seeded(seed)
  let blocks = ''
  const specks: string[] = []
  let beacons = ''
  let x = -20

  while (x < 1620) {
    const w = 40 + Math.floor(rand() * 70)
    const h = minH + Math.floor(rand() * (maxH - minH))
    const top = base - h
    blocks += `M${x} ${base}V${top}h${w}V${base}Z`

    if (rand() < 0.35) {
      // A stepped crown or a spire.
      const sw = Math.floor(w * 0.4)
      blocks += `M${x + (w - sw) / 2} ${top}v-${18 + Math.floor(rand() * 30)}h${sw}V${top}Z`
    }
    if (rand() < 0.25) {
      const ax = x + Math.floor(w / 2)
      const ah = 30 + Math.floor(rand() * 40)
      blocks += `M${ax - 1} ${top}v-${ah}h2v${ah}Z`
      beacons += `<rect x="${ax - 2}" y="${top - ah - 4}" width="4" height="4" fill="#ff3b3b" style="${m.loop('beacon', 2.4, '0%,60%{opacity:1}70%,100%{opacity:.15}', rand() * 2.4)}"/>`
    }
    for (let wy = top + 8; wy < base - 6; wy += 10) {
      for (let wx = x + 5; wx < x + w - 5; wx += 9) {
        if (rand() < 0.16) {
          const k = Math.floor(rand() * windows.length)
          specks[k] = `${specks[k] ?? ''}M${wx} ${wy}h4v3h-4z`
        }
      }
    }
    x += w + Math.floor(rand() * 6)
  }

  const lights = specks.map((d, k) => `<path d="${d}" fill="${windows[k]}"/>`).join('')

  return `<path d="${blocks}" fill="${color}"/><g opacity=".75">${lights}</g>${beacons}`
}

/** A flying car, drawn facing right, at the origin. */
function car(body: string, trim: string, flip: boolean): string {
  const shape =
    `<path d="M-46 4L-38 -8L-14 -16L18 -16L34 -6L48 -2L50 6L44 12L-40 12Z" fill="${body}"/>` +
    `<path d="M-12 -14L16 -14L28 -6L-20 -6Z" fill="#7ff8ff" opacity=".55"/>` +
    `<rect x="-40" y="2" width="84" height="2" fill="${trim}"/>` +
    // Hover pads glowing underneath.
    `<rect x="-34" y="12" width="18" height="3" fill="${CYAN}"/><rect x="18" y="12" width="18" height="3" fill="${CYAN}"/>` +
    `<path d="M-34 15h18l6 14h-30z" fill="${CYAN}" opacity=".18"/><path d="M18 15h18l6 14h-30z" fill="${CYAN}" opacity=".18"/>` +
    // Headlight beam ahead, taillight behind.
    `<path d="M48 0L210 -26L210 34L48 8Z" fill="url(#beam)"/>` +
    `<rect x="-48" y="0" width="5" height="5" fill="${PINK}"/><path d="M-48 1L-120 -2L-120 8L-48 6Z" fill="${PINK}" opacity=".25"/>`

  return flip ? `<g transform="scale(-1,1)">${shape}</g>` : shape
}

type Lane = { y: number; scale: number; speed: number; dir: 1 | -1; count: number; opacity: number }

const LANES: readonly Lane[] = [
  { y: 352, scale: 0.28, speed: 46, dir: 1, count: 5, opacity: 0.7 },
  { y: 392, scale: 0.34, speed: 40, dir: -1, count: 4, opacity: 0.8 },
  { y: 470, scale: 0.5, speed: 30, dir: 1, count: 4, opacity: 0.9 },
  { y: 560, scale: 0.72, speed: 22, dir: -1, count: 3, opacity: 1 },
  { y: 690, scale: 1.05, speed: 15, dir: 1, count: 2, opacity: 1 },
]

const CAR_COLORS = [
  ['#2b1055', YELLOW],
  ['#3a0f3f', PINK],
  ['#10284a', CYAN],
  ['#2d2d44', '#ff8a00'],
  ['#401020', '#ffffff'],
] as const

function traffic(m: Motion, near: boolean): string {
  let out = ''

  LANES.forEach((lane, li) => {
    if ((li >= 3) !== near) {
      return
    }
    const span = 1600 + 600 * lane.scale
    const from = lane.dir === 1 ? -260 * lane.scale - 40 : 1600 + 260 * lane.scale + 40
    const to = lane.dir === 1 ? from + span + 300 : from - span - 300
    const name = m.keyframes(`lane${li}`, `from{transform:translateX(${r(from)}px)}to{transform:translateX(${r(to)}px)}`)

    for (let i = 0; i < lane.count; i++) {
      const [body, trim] = CAR_COLORS[(li * 2 + i) % CAR_COLORS.length] as readonly [string, string]
      const bob = m.loop('bob', 3.2, '0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}', i * 0.9 + li)
      const offset = (lane.speed / lane.count) * i + li * 3.1
      out +=
        `<g style="animation:${name} ${lane.speed}s linear infinite;animation-delay:${m.at(lane.speed, offset)}">` +
        `<g transform="translate(0 ${lane.y}) scale(${lane.scale})" opacity="${lane.opacity}"><g style="${bob}">${car(body, trim, lane.dir === -1)}</g></g></g>`
    }
  })

  return out
}

/** Office windows in a tower face, some switching on and off now and then. */
function officeWindows(m: Motion, seed: number, x: number, y: number, cols: number, rows: number, lit: string): string {
  const rand = seeded(seed)
  let out = ''
  let on_ = ''
  let off = ''

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const wx = x + col * 22
      const wy = y + row * 26
      const roll = rand()

      if (roll < 0.33) {
        on_ += `M${wx} ${wy}h14v16h-14z`
      } else if (roll < 0.43) {
        // Someone working late: on for a while, then off, on its own clock.
        const period = 40 + Math.floor(rand() * 80)
        const on = 30 + Math.floor(rand() * 50)
        out += `<rect x="${wx}" y="${wy}" width="14" height="16" fill="${lit}" style="${m.loop(`win${on}`, period, `0%{opacity:.85}${on}%{opacity:.85}${on + 0.5}%{opacity:.06}100%{opacity:.06}`, rand() * period, 'steps(1,end)')}"/>`
      } else {
        off += `M${wx} ${wy}h14v16h-14z`
      }
    }
  }

  return `<path d="${off}" fill="#1a1238"/><path d="${on_}" fill="${lit}" opacity=".85"/>${out}`
}

/** Vertical neon text, one glyph under the other. */
function vertical(text: string, x: number, y: number, size: number, color: string, style = ''): string {
  const glyphs = [...text]
    .map((ch, i) => `<text x="${x}" y="${y + i * size * 1.08}" ${JP} font-size="${size}" font-weight="700" text-anchor="middle" fill="${color}">${ch}</text>`)
    .join('')

  return `<g filter="url(#glow)" style="${style}">${glyphs}</g>`
}

function leftTower(m: Motion): string {
  // A near tower on the left, with the welder's billboard, a vertical sign and posters.
  const sparks = Array.from({ length: 9 }, (_, i) => {
    const angle = -150 + i * 22
    const len = 26 + (i % 3) * 12
    const dx = Math.cos((angle * Math.PI) / 180) * len
    const dy = Math.sin((angle * Math.PI) / 180) * len

    return `<rect x="-1" y="-1" width="3" height="3" fill="${i % 2 === 0 ? YELLOW : '#fff6c8'}" style="${m.loop(
      `spark${i}`,
      1.1 + (i % 4) * 0.17,
      `0%{transform:translate(0,0);opacity:1}70%{opacity:1}100%{transform:translate(${r(dx)}px,${r(dy + 40)}px);opacity:0}`,
      i * 0.13,
    )}"/>`
  }).join('')

  return (
    `<path d="M0 0H300V1000H0Z" fill="#0e0828"/><path d="M300 0V1000H318V0Z" fill="#1a0f3d"/>` +
    officeWindows(m, 11, 24, 610, 11, 14, '#ffcf7a') +
    // The kaiju billboard, framed, with a scaffold and the welder.
    `<rect x="36" y="110" width="250" height="160" fill="#140a30" stroke="${PINK}" stroke-width="4"/>` +
    `<path d="M60 250L74 196L90 206L98 170L120 160L136 176L150 150L168 162L160 196L176 210L168 250Z" fill="#3cf0a0"/>` +
    `<path d="M116 172l5 5l5 -5z" fill="${PINK}"/>` +
    `<text x="214" y="214" ${JP} font-size="58" font-weight="900" text-anchor="middle" fill="${YELLOW}" filter="url(#glow)">怪獣</text>` +
    `<text x="214" y="246" font-family="monospace" font-size="15" letter-spacing="4" text-anchor="middle" fill="${CYAN}">KAIJU</text>` +
    `<path d="M40 288H300M40 288V330M300 288V330M40 330H300" stroke="#5b4b8a" stroke-width="5" fill="none"/>` +
    `<g transform="translate(236 284)">` +
    // The welder: crouched, mask down, torch at the frame.
    `<rect x="-8" y="-34" width="16" height="22" fill="#ff8a00"/><rect x="-7" y="-46" width="14" height="12" fill="#2a2a3a"/>` +
    `<rect x="-5" y="-42" width="10" height="4" fill="#7ff8ff"/><path d="M-8 -12h16l4 12h-24z" fill="#3a3a5a"/>` +
    `<path d="M8 -28L26 -38" stroke="#ff8a00" stroke-width="5"/><path d="M26 -38L34 -46" stroke="#888" stroke-width="3"/>` +
    `<g transform="translate(35 -47)"><circle r="7" fill="#fffbe0" style="${m.loop('weld', 0.9, '0%,100%{opacity:.95}50%{opacity:.55}')}"/>` +
    `<circle r="22" fill="#fff6a8" opacity=".25" style="${m.loop('weldglow', 1.3, '0%,100%{opacity:.3}50%{opacity:.12}')}"/>${sparks}</g></g>` +
    // A vertical sign: ニカ.
    `<rect x="250" y="360" width="64" height="170" fill="#12082a" stroke="${PINK}" stroke-width="3"/>` +
    vertical('ニカ', 282, 420, 52, PINK) +
    // Posters on the wall.
    poster(30, 360, '#ff2a6d', '未来', 'MIRAI 2099') +
    poster(130, 372, '#05d9e8', 'ロボ', 'ROBO EXPO') +
    // A cat sitting on the sign, tail swishing.
    `<g transform="translate(282 360)"><path d="M-12 0V-18L-8 -26L-4 -20H4L8 -26L12 -18V0Z" fill="#05040e"/>` +
    `<path d="M12 -2Q26 -2 24 -18" stroke="#05040e" stroke-width="4" fill="none" style="transform-origin:12px -2px;${m.loop('tail', 4, '0%,100%{transform:rotate(0)}50%{transform:rotate(-24deg)}')}"/>` +
    `<rect x="-7" y="-17" width="3" height="2" fill="${YELLOW}" style="${m.loop('blink', 6, '0%,94%{opacity:1}95%,98%{opacity:0}100%{opacity:1}', 1)}"/><rect x="3" y="-17" width="3" height="2" fill="${YELLOW}" style="${m.loop('blink', 6, '0%,94%{opacity:1}95%,98%{opacity:0}100%{opacity:1}', 1)}"/></g>`
  )
}

function poster(x: number, y: number, color: string, big: string, small: string): string {
  return (
    `<g transform="translate(${x} ${y}) rotate(-2)"><rect width="90" height="130" fill="#f4f1ff"/><rect x="6" y="6" width="78" height="86" fill="${color}"/>` +
    `<circle cx="45" cy="44" r="22" fill="#0b0620" opacity=".85"/><text x="45" y="120" ${JP} font-size="26" font-weight="900" text-anchor="middle" fill="#0b0620">${big}</text>` +
    `<text x="45" y="100" font-family="monospace" font-size="9" letter-spacing="2" text-anchor="middle" fill="#0b0620">${small}</text></g>`
  )
}

function rightTower(m: Motion): string {
  // The broken billboard: mostly on, with irregular stutters, a glitch slice, and a dead corner.
  const flicker = m.loop(
    'flicker',
    9,
    '0%{opacity:1}30%{opacity:1}31%{opacity:.15}33%{opacity:1}52%{opacity:1}53%{opacity:.25}56%{opacity:.25}57%{opacity:1}80%{opacity:1}81%{opacity:.1}86%{opacity:.1}87%{opacity:.9}100%{opacity:1}',
    0,
    'steps(1,end)',
  )
  const glitch = m.loop('glitch', 9, '0%,52%{transform:translateX(0)}53%{transform:translateX(14px)}56%{transform:translateX(-8px)}57%,100%{transform:translateX(0)}', 0, 'steps(1,end)')

  return (
    `<path d="M1290 0H1600V1000H1290Z" fill="#0e0828"/><path d="M1290 0V1000H1272V0Z" fill="#1a0f3d"/>` +
    officeWindows(m, 23, 1306, 640, 13, 13, '#9ff3ff') +
    // Name sign, tall and vertical: 俺はサイモン・ソレビラ.
    `<rect x="1520" y="40" width="66" height="520" fill="#0a0620" stroke="${CYAN}" stroke-width="3"/>` +
    vertical('俺はサイモン・ソレビラ', 1553, 86, 44, CYAN, m.loop('hum', 5, '0%,100%{opacity:1}50%{opacity:.82}')) +
    // The breaking billboard: ラーメン.
    `<rect x="1300" y="120" width="200" height="150" fill="#1a0a14" stroke="#ff8a00" stroke-width="4"/>` +
    `<g style="${flicker}"><g style="${glitch}">` +
    `<rect x="1310" y="130" width="180" height="130" fill="#3a0f1a"/>` +
    `<text x="1400" y="208" ${JP} font-size="50" font-weight="900" text-anchor="middle" fill="#ff8a00" filter="url(#glow)">ラーメン</text>` +
    `<text x="1400" y="240" font-family="monospace" font-size="13" letter-spacing="3" text-anchor="middle" fill="#ffd9a8">24H · 夜食</text></g></g>` +
    `<path d="M1460 230L1490 260H1450Z" fill="#05040e"/><path d="M1452 238l10 6M1458 248l6 -8" stroke="#ff8a00" stroke-width="2" opacity=".6"/>` +
    // Steam from the noodle bowl icon.
    `<g transform="translate(1330 140)">${[0, 1, 2]
      .map(i => `<rect x="${i * 8}" y="0" width="3" height="10" fill="#fff" opacity=".0" style="${m.loop(`steam${i}`, 3, '0%{transform:translateY(0);opacity:0}30%{opacity:.6}100%{transform:translateY(-26px);opacity:0}', i)}"/>`)
      .join('')}</g>` +
    // A neon arrow sign: 夜 (night).
    `<rect x="1310" y="320" width="150" height="70" fill="#0a0620" stroke="${VIOLET}" stroke-width="3"/>` +
    `<text x="1385" y="370" ${JP} font-size="40" font-weight="900" text-anchor="middle" fill="${VIOLET}" filter="url(#glow)">ネオン</text>` +
    `<path d="M1310 410h150l20 20l-20 20h-150z" fill="${YELLOW}" style="${m.loop('arrow', 4, '0%,50%{opacity:1}51%,100%{opacity:.35}', 0, 'steps(1,end)')}"/>` +
    `<text x="1385" y="438" font-family="monospace" font-size="18" font-weight="700" text-anchor="middle" fill="#0b0620">OPEN →</text>`
  )
}

// ---- events that come and go -------------------------------------------

/** The skybridge chase: a little robot running, a police drone after it. */
function chase(m: Motion): string {
  const cycle = 150
  const robot =
    `<g><rect x="-10" y="-40" width="20" height="22" fill="#c9d1e8"/><rect x="-8" y="-54" width="16" height="13" fill="#c9d1e8"/>` +
    `<rect x="-4" y="-50" width="10" height="4" fill="${PINK}"/><path d="M-1 -54v-8" stroke="#c9d1e8" stroke-width="2"/><circle cx="-1" cy="-63" r="2.5" fill="${PINK}"/>` +
    // Legs and arms pump in turn.
    `<g style="${m.loop('legA', 0.36, '0%,100%{transform:rotate(30deg)}50%{transform:rotate(-30deg)}')};transform-origin:-5px -18px"><rect x="-8" y="-18" width="6" height="18" fill="#9aa3c0"/></g>` +
    `<g style="${m.loop('legB', 0.36, '0%,100%{transform:rotate(-30deg)}50%{transform:rotate(30deg)}')};transform-origin:5px -18px"><rect x="2" y="-18" width="6" height="18" fill="#9aa3c0"/></g>` +
    `<g style="${m.loop('legA', 0.36, '0%,100%{transform:rotate(30deg)}50%{transform:rotate(-30deg)}')};transform-origin:-10px -38px"><rect x="-15" y="-38" width="5" height="16" fill="#9aa3c0"/></g>` +
    `<text x="0" y="-74" font-family="monospace" font-size="14" font-weight="700" text-anchor="middle" fill="${YELLOW}">!!</text></g>`
  const drone =
    `<g style="${m.loop('hover', 0.8, '0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}')}">` +
    `<path d="M-30 -70h60l-10 14h-40z" fill="#22243a"/><rect x="-44" y="-76" width="24" height="4" fill="#555a7a"/><rect x="20" y="-76" width="24" height="4" fill="#555a7a"/>` +
    `<rect x="-8" y="-62" width="7" height="5" fill="#ff3b3b" style="${m.loop('siren', 1, '0%,49%{opacity:1}50%,100%{opacity:.2}', 0, 'steps(1,end)')}"/>` +
    `<rect x="1" y="-62" width="7" height="5" fill="#3b7bff" style="${m.loop('siren', 1, '0%,49%{opacity:1}50%,100%{opacity:.2}', 0.5, 'steps(1,end)')}"/>` +
    `<path d="M-10 -56L-60 0H40Z" fill="#fff8c0" opacity=".18"/></g>`
  const run = (who: string, lag: number): string =>
    `<g style="${m.show(`run${lag}`, cycle, 10 + lag, [
      [0, 'transform:translateX(-120px);opacity:1'],
      [13, 'transform:translateX(1720px);opacity:1'],
      [13.01, 'opacity:0;transform:translateX(1720px)'],
    ])}"><g transform="translate(0 296)">${who}</g></g>`

  return `<g opacity="0" style="${m.show('bridge-show', cycle, 10, [[0, 'opacity:1'], [15, 'opacity:1'], [15.01, 'opacity:0']])}">${run(robot, 0)}${run(drone, 1.4)}</g>`
}

/** The near streets below: low blocks, rooftop neon strips, and a glowing avenue. */
function lowerCity(m: Motion): string {
  const rand = seeded(9)
  let blocks = ''
  let strips = ''
  let x = 300

  while (x < 1290) {
    const w = 60 + Math.floor(rand() * 90)
    const top = 800 + Math.floor(rand() * 90)
    blocks += `M${x} 1000V${top}h${w}V1000Z`
    const color = [PINK, CYAN, YELLOW, VIOLET][Math.floor(rand() * 4)]
    strips += `<rect x="${x + 6}" y="${top + 8}" width="${w - 12}" height="3" fill="${color}" opacity=".8"/>`

    if (rand() < 0.5) {
      strips += `<rect x="${x + 10}" y="${top + 20}" width="${Math.floor(w / 3)}" height="10" fill="${color}" opacity=".35"/>`
    }
    x += w + 4 + Math.floor(rand() * 10)
  }

  // Street-level cars: dots of headlights and taillights crawling in two directions.
  const crawl = (y: number, color: string, dir: number, n: number, period: number): string =>
    Array.from({ length: n }, (_, i) => `<rect x="0" y="${y}" width="6" height="3" fill="${color}" style="${m.loop(`crawl${dir}`, period, dir > 0 ? 'from{transform:translateX(280px)}to{transform:translateX(1320px)}' : 'from{transform:translateX(1320px)}to{transform:translateX(280px)}', (period / n) * i)}"/>`).join('')

  return (
    `<path d="M300 764H1290V1000H300Z" fill="#12052a"/>` +
    `<path d="M300 766H1290" stroke="${PINK}" stroke-width="2" opacity=".5"/>` +
    crawl(782, '#fffbd0', 1, 7, 40) +
    crawl(788, PINK, -1, 6, 34) +
    `<path d="${blocks}" fill="#0c0420"/>${strips}`
  )
}

/** A rocket lifting off from the far pad, every few minutes. */
function rocket(m: Motion): string {
  const cycle = 290
  const body =
    `<path d="M0 -30L6 -18V8H-6V-18Z" fill="#e8e6ff"/><path d="M-6 8L-11 16H-6ZM6 8L11 16H6Z" fill="${PINK}"/>` +
    `<path d="M-4 16h8l-4 ${22}z" fill="${YELLOW}" style="${m.loop('flame', 0.5, '0%,100%{transform:scaleY(1)}50%{transform:scaleY(1.4)}')};transform-origin:0 16px;transform-box:view-box"/>`
  const trail = `<path d="M-3 18V420H3V18Z" fill="url(#trail)"/>`

  return (
    `<g transform="translate(1110 620)"><rect x="-3" y="-30" width="6" height="30" fill="#2a1d55"/><rect x="-14" y="0" width="28" height="4" fill="#2a1d55"/></g>` +
    `<g opacity="0" style="${m.show('rocket', cycle, 40, [
      [0, 'opacity:1;transform:translate(1110px,620px) scale(.7);animation-timing-function:ease-in'],
      [22, 'opacity:1;transform:translate(1180px,-80px) scale(.7)'],
      [22.01, 'opacity:0;transform:translate(1180px,-80px) scale(.7)'],
    ])}">${body}${trail}</g>`
  )
}

/** A rubber-duck blimp, slow and silly, with a scrolling ad. */
function duck(m: Motion): string {
  const cycle = 420
  const blimp =
    `<ellipse cx="0" cy="0" rx="120" ry="52" fill="${YELLOW}"/><circle cx="96" cy="-40" r="34" fill="${YELLOW}"/>` +
    `<path d="M126 -40h30l-8 12h-24z" fill="#ff8a00"/><rect x="100" y="-52" width="8" height="8" fill="#0b0620"/>` +
    `<rect x="-70" y="28" width="140" height="26" fill="#0b0620"/><text x="0" y="47" ${JP} font-size="18" font-weight="700" text-anchor="middle" fill="${YELLOW}">アヒル航空 · QUACK AIR</text>`

  return m.visit('duck', `<g transform="scale(.6)">${blimp}</g>`, cycle, 200, 120, [-200, 96], [1800, 70])
}

/** A delivery drone with a pizza, now and then. */
function pizza(m: Motion): string {
  const d =
    `<rect x="-22" y="-4" width="44" height="6" fill="#3a3a5a"/><rect x="-30" y="-8" width="16" height="3" fill="#888"/><rect x="14" y="-8" width="16" height="3" fill="#888"/>` +
    `<path d="M-2 2v10M2 2v10" stroke="#888" stroke-width="1.5"/><rect x="-16" y="12" width="32" height="10" fill="#e0b070"/><text x="0" y="20" font-family="monospace" font-size="7" text-anchor="middle" fill="#7a2a10">PIZZA</text>`

  return m.visit('pizza', d, 180, 70, 40, [1700, 520], [-80, 430])
}

/** What the city says back: a holo panel lights up when you send, and when Claude is done. */
function holo(m: Motion, pulse: Pulse, seconds: number): string {
  const age = since(pulse, seconds)

  if (age > 6 || pulse.kind === 'idle' || pulse.kind === 'tool') {
    return ''
  }
  const [jp, en, color] = pulse.kind === 'prompt' ? ['送信', 'SENT', PINK] : ['完了', 'DONE', '#3cf0a0']

  return (
    `<g style="${m.once(`holo${pulse.n % 2}`, 6, age, '0%{opacity:0}8%{opacity:1}85%{opacity:1}100%{opacity:0}')}">` +
    `<rect x="1300" y="470" width="200" height="90" fill="#05040e" stroke="${color}" stroke-width="3"/>` +
    `<text x="1400" y="525" ${JP} font-size="42" font-weight="900" text-anchor="middle" fill="${color}" filter="url(#glow)">${jp}</text>` +
    `<text x="1400" y="550" font-family="monospace" font-size="12" letter-spacing="4" text-anchor="middle" fill="#f4f1ff">${en}</text></g>`
  )
}

function rain(m: Motion): string {
  const rand = seeded(5)
  let d = ''

  for (let i = 0; i < 140; i++) {
    const x = Math.floor(rand() * 1700)
    const y = Math.floor(rand() * 1000)
    d += `M${x} ${y}l-6 22`
  }

  return `<g opacity=".22" style="${m.loop('rain', 1.6, 'from{transform:translate(0,-1000px)}to{transform:translate(-270px,0)}')}"><path d="${d}" stroke="#9fb4ff" stroke-width="1.2"/><path d="${d}" stroke="#9fb4ff" stroke-width="1.2" transform="translate(0 1000)"/></g>`
}

function scene(seconds: number, pulse: Pulse): string {
  const m = new Motion(seconds)

  const defs =
    `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#07021a"/><stop offset=".45" stop-color="#1d0840"/><stop offset=".72" stop-color="#4a0d55"/><stop offset=".82" stop-color="#b3205f"/><stop offset="1" stop-color="#1a0630"/></linearGradient>` +
    `<linearGradient id="beam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fffbd0" stop-opacity=".55"/><stop offset="1" stop-color="#fffbd0" stop-opacity="0"/></linearGradient>` +
    `<linearGradient id="trail" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>` +
    `<linearGradient id="street" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff2a6d" stop-opacity="0"/><stop offset="1" stop-color="#ff2a6d" stop-opacity=".35"/></linearGradient>` +
    `<filter id="glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`

  // A huge striped retro sun sinking behind the far city.
  const sun =
    `<g transform="translate(800 560)"><circle r="230" fill="#ff5c8a" opacity=".9"/>` +
    [0, 1, 2, 3, 4, 5].map(i => `<rect x="-240" y="${40 + i * 30}" width="480" height="${6 + i * 3}" fill="#4a0d55"/>`).join('') +
    `</g>`

  const body =
    `<rect width="1600" height="1000" fill="url(#sky)"/>` +
    // A few stars.
    Array.from({ length: 40 }, (_, i) => {
      const rand = seeded(100 + i)

      return `<rect x="${Math.floor(rand() * 1600)}" y="${Math.floor(rand() * 340)}" width="2" height="2" fill="#fff" opacity="${r(0.3 + rand() * 0.5, 2)}"/>`
    }).join('') +
    sun +
    duck(m) +
    rocket(m) +
    skyline(m, 1, 640, 60, 220, '#2a0f52', ['#ff6fa0', '#7ff8ff']) +
    traffic(m, false) +
    skyline(m, 2, 760, 120, 380, '#170a36', ['#ffcf7a', '#7ff8ff', '#ff6fa0']) +
    traffic(m, true) +
    lowerCity(m) +
    // The skybridge, between the two near towers.
    `<path d="M300 300H1290V318H300Z" fill="#241650"/><path d="M300 300H1290" stroke="${CYAN}" stroke-width="2" opacity=".8"/>` +
    `<path d="M300 318H1290" stroke="${PINK}" stroke-width="1" opacity=".5"/>` +
    chase(m) +
    pizza(m) +
    `<rect y="860" width="1600" height="140" fill="url(#street)"/>` +
    leftTower(m) +
    rightTower(m) +
    holo(m, pulse, seconds) +
    rain(m)

  return svg(body, m.css(), defs)
}

export const cyberpunk: World = {
  id: 'cyberpunk',
  name: 'Neon City',
  blurb: 'A night city from a high balcony: flying cars, neon in Japanese, a welder, a breaking billboard, a robot chase, rockets.',
  alt: 'A neon night city seen from above: flying cars streaming in lanes, Japanese neon signs, a welder on a billboard, a flickering ramen sign, and now and then a robot chased across a skybridge or a rocket lifting off.',
  scheme: 'dark',
  focus: 1390,
  colors: theme,
  problems,
  style: STYLE,
  glass: { blur: 10, tint: '#0b0620', opacity: 0.45 },
  reacts: true,
  sound: {
    ambience: {
      reverb: 0.5,
      layers: [
        { wave: 'saw', notes: ['A1', 'E2'], drone: true, gain: 0.12, filter: { type: 'lowpass', hz: 260, to: 520 } },
        { wave: 'pink', drone: true, gain: 0.08, filter: { type: 'bandpass', hz: 1800 } },
        { wave: 'bell', notes: ['E5', 'A5', 'B5', 'D6'], scatter: 0.12, gain: 0.08, release: 1.6 },
        { wave: 'sine', notes: ['A3'], scatter: 0.05, gain: 0.07, attack: 0.2, release: 2, glide: 7, pan: -0.6 },
      ],
    },
    cues: {
      send: { layers: [{ wave: 'square', notes: ['A4', 'E5'], step: 0.06, gain: 0.18, release: 0.15, filter: { type: 'lowpass', hz: 2400 } }] },
      done: { layers: [{ wave: 'bell', notes: ['E5', 'A5'], step: 0.1, gain: 0.2, release: 0.8 }] },
      tool: { layers: [{ wave: 'square', notes: ['A5'], gain: 0.06, release: 0.05, filter: { type: 'lowpass', hz: 3000 } }] },
    },
  },
  scene,
}
