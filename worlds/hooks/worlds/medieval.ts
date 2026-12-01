// Kingdom: a storybook kingdom at dawn, painted soft and organic in pure
// colors. A knight stands on the near hill, cape stirring, sword raised now
// and then to catch the light. Castles with waving pennants, blue mountains,
// a waterfall, a winding river. A little dragon flies off with a crown, a
// sheep jumps a fence, a jester juggles on the wall, a snail wears a crown.

import type { ThemeStyle } from 'claude-code'

import { makeColors } from '../make-colors.js'
import { Motion } from '../motion.js'
import type { Pulse, World } from '../world.js'
import { grain, line, r, ridge, seeded, svg, under } from '../world.js'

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

/** A mountain range with snow above the snowline, and a lighter haze at its foot. */
function range(seed: number, y: number, amp: number, rough: number, fill: string, snowline: number, bottom: number): string {
  const pts = ridge(seed, -60, 1660, y, y + 6, amp, rough, 7)
  const rand = seeded(seed + 100)
  // The snow: from the ridge down to a ragged lower edge, thicker the higher the peak.
  const lower = pts.map(([x, py]) => [x, py < snowline ? py + (snowline - py) * (0.45 + rand() * 0.35) : py] as [number, number])
  const snow = line(pts) + lower.reverse().map(([x, py]) => `L${r(x)} ${r(py)}`).join('') + 'Z'
  return (
    `<path d="${under(pts, bottom)}" fill="${fill}"/>` +
    `<path d="${snow}" fill="url(#snow)"/>`
  )
}

/** A forested ridge: dark conifers standing along a line of hills. */
function forest(seed: number, y: number, amp: number, size: number, dark: string, light: string, bottom: number): string {
  const pts = ridge(seed, -60, 1660, y, y + 10, amp, 0.5, 6)
  const rand = seeded(seed + 7)
  let trees = ''
  let lit = ''

  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i] as [number, number]
    const [bx, by] = pts[i + 1] as [number, number]

    for (let t = 0; t < 1; t += 0.34) {
      const x = ax + (bx - ax) * t + (rand() - 0.5) * 4
      const gy = ay + (by - ay) * t + 4
      const h = size * (0.6 + rand() * 0.6)
      const w = h * 0.32
      trees += `M${r(x - w)} ${r(gy)}L${r(x - w * 0.55)} ${r(gy - h * 0.4)}L${r(x - w * 0.8)} ${r(gy - h * 0.4)}L${r(x)} ${r(gy - h)}L${r(x + w * 0.8)} ${r(gy - h * 0.4)}L${r(x + w * 0.55)} ${r(gy - h * 0.4)}L${r(x + w)} ${r(gy)}Z`
      lit += `M${r(x)} ${r(gy - h)}L${r(x - w * 0.8)} ${r(gy - h * 0.4)}L${r(x - w * 0.3)} ${r(gy - h * 0.42)}Z`
    }
  }

  return `<path d="${under(pts, bottom)}" fill="${dark}"/><path d="${trees}" fill="${dark}"/><path d="${lit}" fill="${light}" opacity=".5"/>`
}

/** A broadleaf tree: a trunk and a crown of soft clumps, lit from the sun's side. */
function tree(x: number, y: number, s: number, seed: number): string {
  const rand = seeded(seed)
  let dark = ''
  let mid = ''
  let lit = ''

  for (let i = 0; i < 9; i++) {
    const cx = (rand() - 0.5) * 70
    const cy = -70 - rand() * 60
    const rr = 22 + rand() * 16
    dark += `M${r(cx - rr)} ${r(cy + 6)}a${r(rr)} ${r(rr)} 0 1 0 ${r(rr * 2)} 0a${r(rr)} ${r(rr)} 0 1 0 ${r(-rr * 2)} 0Z`
    mid += `M${r(cx - rr * 0.8)} ${r(cy)}a${r(rr * 0.8)} ${r(rr * 0.8)} 0 1 0 ${r(rr * 1.6)} 0a${r(rr * 0.8)} ${r(rr * 0.8)} 0 1 0 ${r(-rr * 1.6)} 0Z`
    lit += `M${r(cx + 2 - rr * 0.45)} ${r(cy - rr * 0.3)}a${r(rr * 0.45)} ${r(rr * 0.45)} 0 1 0 ${r(rr * 0.9)} 0a${r(rr * 0.45)} ${r(rr * 0.45)} 0 1 0 ${r(-rr * 0.9)} 0Z`
  }

  return (
    `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="18" cy="2" rx="60" ry="8" fill="#2a4a24" opacity=".35"/>` +
    `<path d="M-6 0C-4 -30 -6 -60 -2 -80h6C6 -60 4 -30 8 0Z" fill="#5a3e2a"/><path d="M2 -60l-18 -22M4 -50l16 -20" stroke="#5a3e2a" stroke-width="4"/>` +
    `<path d="${dark}" fill="#2f5a2c"/><path d="${mid}" fill="#467a3a"/><path d="${lit}" fill="#7aa85a" opacity=".8"/></g>`
  )
}

/** A stone castle: curtain wall, round towers with slate cones, a tall keep, lit windows, flags. */
function castle(m: Motion, x: number, y: number, s: number, glow: boolean): string {
  const flag = (px: number, py: number, color: string, i: number) =>
    `<g transform="translate(${px} ${py})"><path d="M0 0v-40" stroke="#2a2420" stroke-width="2.5"/><path d="M1 -40C14 -38 26 -33 40 -34C26 -30 14 -27 1 -27Z" fill="${color}" style="transform-origin:1px -33px;${m.loop(
      'flag',
      2.6,
      '0%,100%{transform:scaleX(1) skewY(0)}50%{transform:scaleX(.82) skewY(6deg)}',
      i * 0.7,
      'ease-in-out',
    )}"/></g>`
  const window_ = (wx: number, wy: number) => `<path d="M${wx - 4} ${wy}v-10a4 4 0 0 1 8 0v10z" fill="${glow ? '#ffcf6b' : '#2a2430'}"/>`
  const battlements = (x0: number, x1: number, top: number) => {
    let d = ''

    for (let bx = x0; bx < x1 - 4; bx += 14) {
      d += `M${bx} ${top}v-10h8v10z`
    }

    return d
  }
  const tower = (tx: number, w: number, h: number, roof: string) =>
    `<path d="M${tx} 0V${-h}h${w}V0Z" fill="url(#cyl)"/>` +
    `<path d="M${tx - 4} ${-h}h${w + 8}v10h${-w - 8}z" fill="url(#cyl)"/><path d="M${tx - 4} ${-h + 10}h${w + 8}" stroke="#5a5048" stroke-width="2"/>` +
    `<path d="M${tx - 8} ${-h}L${tx + w / 2} ${-h - w * 1.5}L${tx + w + 8} ${-h}Z" fill="url(#${roof})"/>` +
    `<path d="M${tx + w / 2} ${-h - w * 1.5}L${tx + w + 8} ${-h}H${tx + w / 2 + 6}Z" fill="#000" opacity=".22"/>` +
    window_(tx + w / 2, -h + 44) +
    window_(tx + w / 2, -h + 104) +
    `<path d="M${tx + w / 2 - 1} ${-h + 150}h2v14h-2z" fill="#2a2430"/>`
  // Stone courses on the walls.
  let stones = ''

  for (let sy = -12; sy > -96; sy -= 12) {
    stones += `M-130 ${sy}H130`
  }

  return (
    `<g transform="translate(${x} ${y}) scale(${s})">` +
    `<ellipse cx="0" cy="4" rx="230" ry="14" fill="#1f3a1c" opacity=".35"/>` +
    // The keep behind.
    `<path d="M-46 -100V-250h92V-100Z" fill="url(#wall)"/><path d="${battlements(-46, 46, -250)}" fill="url(#wall)"/>` +
    `<path d="M-54 -258L0 -330L54 -258Z" fill="url(#redroof)"/><path d="M0 -330L54 -258H6Z" fill="#000" opacity=".2"/>` +
    window_(-18, -200) +
    window_(18, -200) +
    window_(0, -150) +
    // The curtain wall.
    `<path d="M-130 0V-96h260V0Z" fill="url(#wall)"/><path d="${stones}" stroke="#8a7e6c" stroke-width="1" opacity=".5"/><path d="${battlements(-130, 130, -96)}" fill="url(#wall)"/>` +
    // The gate and its raised portcullis.
    `<path d="M-24 0v-50a24 24 0 0 1 48 0v50z" fill="#2a2220"/><path d="M-24 -40h48M-24 -28h48M-12 -72v28M0 -74v30M12 -72v28" stroke="#5a5048" stroke-width="2.5"/>` +
    tower(-170, 54, 190, 'slate') +
    tower(116, 54, 190, 'slate') +
    flag(0, -330, '#a8323a', 0) +
    flag(-143, -271, '#d9a62e', 1) +
    flag(143, -271, '#d9a62e', 2) +
    `</g>`
  )
}

function waterfall(m: Motion): string {
  // Falling from a far rocky cliff on the left into the river.
  const cliff = ridge(61, 280, 480, 520, 520, 40, 0.55, 5).map(([cx, cy]) => [cx, cy - Math.sin(((cx - 280) / 200) * Math.PI) * 60] as [number, number])

  return (
    `<path d="${under(cliff, 680)}" fill="url(#cliff)"/>` +
    `<path d="M300 560l26 30l-8 40M430 540l-20 40l14 50M380 600l12 50" stroke="#4a4440" stroke-width="2" fill="none" opacity=".6"/>` +
    `<path d="${line(cliff)}" stroke="#5a7a44" stroke-width="10" fill="none" stroke-linecap="round"/>` +
    `<path d="M352 478C352 520 350 600 348 664h34C380 600 380 520 382 478Z" fill="url(#falls)"/>` +
    `<path d="M356 480v184M366 480v184M376 480v184" stroke="#ffffff" stroke-width="2.5" stroke-dasharray="22 16" opacity=".8" style="${m.loop('fall', 1.1, 'from{stroke-dashoffset:38}to{stroke-dashoffset:0}')}"/>` +
    `<ellipse cx="366" cy="664" rx="50" ry="14" fill="#ffffff" opacity=".75" filter="url(#mist)" style="${m.loop('mist', 2.4, '0%,100%{transform:scaleX(1)}50%{transform:scaleX(1.2)}', 0, 'ease-in-out')};transform-origin:366px 664px"/>`
  )
}

/** A soft dawn cloud: white tops, rose undersides, blurred edges. */
function cloud(m: Motion, y: number, s: number, period: number, offset: number, seed: number): string {
  const rand = seeded(seed)
  let under_ = ''
  let top = ''

  for (let i = 0; i < 7; i++) {
    const cx = i * 34 + rand() * 14
    const ry = 14 + rand() * 14
    const rx = 30 + rand() * 20
    under_ += `<ellipse cx="${r(cx)}" cy="0" rx="${r(rx)}" ry="${r(ry)}"/>`
    top += `<ellipse cx="${r(cx + 4)}" cy="${r(-ry * 0.5)}" rx="${r(rx * 0.8)}" ry="${r(ry * 0.8)}"/>`
  }

  return `<g style="${m.loop('drift', period, 'from{transform:translateX(-400px)}to{transform:translateX(1800px)}', offset)}"><g transform="translate(0 ${y}) scale(${s})" filter="url(#cloudblur)"><g fill="#f0c4be">${under_}</g><g fill="#fffaf4">${top}</g></g></g>`
}

// ---- the knight ---------------------------------------------------------------

function knight(m: Motion): string {
  // Standing on the near hill in full plate, a red cape stirring in the breeze.
  const cape =
    `<g style="transform-origin:0 -150px;${m.loop('cape', 4.5, '0%,100%{transform:skewX(0) scaleX(1)}50%{transform:skewX(-7deg) scaleX(1.1)}', 0, 'ease-in-out')}">` +
    `<path d="M-26 -152C-44 -110 -62 -50 -70 0C-40 10 0 8 26 2C20 -50 20 -110 24 -152Z" fill="url(#capegrad)"/>` +
    `<path d="M-30 -120C-40 -80 -48 -40 -52 0M-12 -130C-16 -90 -18 -40 -16 4M8 -120C8 -80 10 -40 12 2" stroke="#5a1018" stroke-width="3" fill="none" opacity=".6"/></g>`
  const sword =
    `<g style="transform-origin:28px -110px;${m.show('raise', 40, 12, [
      [0, 'transform:rotate(0)'],
      [1.5, 'transform:rotate(-150deg);animation-timing-function:ease-out'],
      [5, 'transform:rotate(-150deg)'],
      [6.5, 'transform:rotate(0)'],
    ])}">` +
    `<path d="M25 -116h6v28h-6z" fill="#4a3424"/><circle cx="28" cy="-118" r="4" fill="${GOLD}"/><path d="M12 -90h32v6h-32z" fill="url(#gold)"/>` +
    `<path d="M24 -84h8v104l-4 12l-4 -12z" fill="url(#blade)"/><path d="M28 -84v112" stroke="#8a92a4" stroke-width="1"/>` +
    `<g transform="translate(28 24)"><path d="M0 -16L3 -3L16 0L3 3L0 16L-3 3L-16 0L-3 -3Z" fill="#fffbe0" style="${m.show('gleam', 40, 12, [
      [0, 'opacity:0;transform:scale(.2)'],
      [2, 'opacity:0;transform:scale(.2)'],
      [2.6, 'opacity:1;transform:scale(1.4)'],
      [3.6, 'opacity:0;transform:scale(.4)'],
    ])}"/></g></g>`
  const armor =
    // Legs: greaves and knee cops, sabatons.
    `<path d="M-20 -72h14l-2 70h-12zM6 -72h14l-2 70h-12z" fill="url(#steel)"/>` +
    `<ellipse cx="-13" cy="-40" rx="9" ry="7" fill="url(#steel)"/><ellipse cx="13" cy="-40" rx="9" ry="7" fill="url(#steel)"/>` +
    `<path d="M-24 -4h20l2 6h-24zM4 -4h20l4 6h-24z" fill="#5a6070"/>` +
    // Faulds, belt, breastplate with a center ridge.
    `<path d="M-26 -90h52l4 22h-60z" fill="url(#steel)"/><path d="M-27 -82h54M-28 -74h56" stroke="#6a7080" stroke-width="1.5"/>` +
    `<path d="M-26 -94h52v6h-52z" fill="#5a3e2a"/><rect x="-5" y="-95" width="10" height="8" fill="${GOLD}"/>` +
    `<path d="M-24 -152C-30 -126 -28 -106 -24 -94H24C28 -106 30 -126 24 -152Z" fill="url(#chest)"/><path d="M0 -150V-96" stroke="#ffffff" stroke-width="1.5" opacity=".6"/>` +
    // Pauldrons and the sword arm.
    `<ellipse cx="-24" cy="-146" rx="13" ry="10" fill="url(#steel)"/><ellipse cx="24" cy="-146" rx="13" ry="10" fill="url(#steel)"/>` +
    `<path d="M22 -142h10l-1 32h-8z" fill="url(#steel)"/><circle cx="28" cy="-110" r="6" fill="#6a7080"/>` +
    // Gorget and a great helm with a visor slit, breaths, and a blue plume.
    `<path d="M-12 -156h24v6h-24z" fill="url(#steel)"/>` +
    `<path d="M-15 -154V-184Q-15 -196 0 -198Q15 -196 15 -184V-154Z" fill="url(#steel)"/><path d="M-13 -176h26v3h-26z" fill="#1a1a22"/>` +
    `<path d="M4 -166h1M8 -166h1M4 -162h1M8 -162h1" stroke="#1a1a22" stroke-width="1.6"/><path d="M0 -198V-154" stroke="#ffffff" stroke-width="1" opacity=".5"/>` +
    `<path d="M0 -196C8 -222 34 -222 42 -206C28 -212 14 -206 6 -192Z" fill="#2f4f98" style="transform-origin:4px -194px;${m.loop('plume', 3, '0%,100%{transform:rotate(0)}50%{transform:rotate(-10deg)}', 0.5, 'ease-in-out')}"/>` +
    // A heater shield with a gold crown on blue.
    `<path d="M-52 -136h36v42c0 18 -18 30 -18 30s-18 -12 -18 -30z" fill="url(#shield)" stroke="url(#gold)" stroke-width="3"/>` +
    `<path d="M-46 -110l5 -11l6 8l5 -10l5 10l6 -8l5 11z" fill="url(#gold)"/>`

  return `<g transform="translate(220 906) scale(1.2)"><ellipse cx="10" cy="2" rx="60" ry="8" fill="#1f3a1c" opacity=".4"/>${cape}${armor}${sword}</g>`
}

// ---- small stories -----------------------------------------------------------------

function crown(x: number, y: number, s: number): string {
  return (
    `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-30 0L-34 -30L-17 -14L0 -36L17 -14L34 -30L30 0Z" fill="${GOLD}"/>` +
    `<path d="M-30 0h60v8h-60z" fill="#b8861e"/><circle cx="0" cy="-36" r="4" fill="#a8323a"/><circle cx="-34" cy="-30" r="3" fill="#3f5fa8"/><circle cx="34" cy="-30" r="3" fill="#3f5fa8"/><circle cx="0" cy="4" r="3" fill="#3f7f3a"/></g>`
  )
}

function dragon(m: Motion): string {
  // A small green dragon, far off, bat-winged, carrying a crown in its claws.
  const wing =
    `<g style="transform-origin:0 -4px;${m.loop('dwing', 0.9, '0%,100%{transform:scaleY(1)}50%{transform:scaleY(-.35)}', 0, 'ease-in-out')}">` +
    `<path d="M-10 -4L-30 -60L-6 -52L8 -74L18 -48L36 -56L24 -4Z" fill="#3e6a4a"/><path d="M-30 -60L-14 -6M8 -74L4 -6M36 -56L16 -6" stroke="#2a4a34" stroke-width="2"/></g>`
  const d =
    `<path d="M-60 0C-40 -12 0 -14 30 -6C40 -16 52 -18 60 -12C66 -8 68 -2 64 2C56 4 48 2 40 2C14 12 -30 10 -60 0Z" fill="url(#dragon)"/>` +
    `<path d="M-60 0C-80 -2 -96 8 -114 4" stroke="#4a7a52" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-114 4l-10 -8l3 12z" fill="#4a7a52"/>` +
    `<path d="M-40 -8l4 -8l4 6l4 -8l4 7l4 -8l4 8" stroke="#2a4a34" stroke-width="2" fill="none"/>` +
    `<circle cx="56" cy="-8" r="2" fill="#ffd34a"/><path d="M50 -14l6 -10l2 8" fill="#c8b890"/>` +
    wing +
    `<path d="M-6 8v14M6 8v14" stroke="#3e6a4a" stroke-width="4"/>${crown(0, 36, 0.45)}`

  return m.visit('dragon', `<g transform="scale(.8)">${d}</g>`, 260, 40, 50, [-200, 200], [1800, 140])
}

function sheep(m: Motion): string {
  // A woolly sheep: a cloud of curls, shaded underneath, with a dark face and legs.
  const wool = [
    [-18, -14, 11],
    [-6, -20, 12],
    [8, -18, 11],
    [18, -12, 9],
    [-12, -6, 10],
    [4, -6, 11],
  ]
    .map(([x, y, rr]) => `<circle cx="${x}" cy="${y}" r="${rr}"/>`)
    .join('')
  const body =
    `<path d="M-14 0v12M-4 0v12M8 0v12M16 0v12" stroke="#2a2420" stroke-width="3"/>` +
    `<g fill="#d8d0c0">${wool}</g><g fill="#fbf7ee" transform="translate(-2 -3)">${wool}</g>` +
    `<path d="M22 -20c8 -2 14 4 12 12c-2 6 -10 6 -12 2z" fill="#2a2420"/><ellipse cx="22" cy="-20" rx="4" ry="2" fill="#2a2420" transform="rotate(-30 22 -20)"/>`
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

  return `<g transform="translate(1172 585)"><path d="M-6 0h12v-22h-12z" fill="#a8323a"/><path d="M0 -22v-10" stroke="#d9a62e" stroke-width="2"/><circle cx="0" cy="-30" r="6" fill="#f2d6b8"/><path d="M-8 -34l-6 -8l8 2zM8 -34l6 -8l-8 2z" fill="#3f5fa8"/><g transform="translate(0 -42)">${balls}</g></g>`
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
    `<linearGradient id="dawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5874b0"/><stop offset=".3" stop-color="#93a6d0"/><stop offset=".5" stop-color="#dcbfc4"/><stop offset=".6" stop-color="#f6d2a8"/><stop offset=".7" stop-color="#fde6c0"/></linearGradient>` +
    `<radialGradient id="sunhalo"><stop offset="0" stop-color="#fffaf0"/><stop offset=".15" stop-color="#ffefc8" stop-opacity=".85"/><stop offset="1" stop-color="#ffd8a0" stop-opacity="0"/></radialGradient>` +
    `<linearGradient id="beam" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff2d0" stop-opacity=".16"/><stop offset="1" stop-color="#fff2d0" stop-opacity="0"/></linearGradient>` +
    `<linearGradient id="snow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dcdcf0"/></linearGradient>` +
    `<linearGradient id="far" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8f9cc8"/><stop offset="1" stop-color="#c8c0d8"/></linearGradient>` +
    `<linearGradient id="mid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5e6c9c"/><stop offset="1" stop-color="#8e92b4"/></linearGradient>` +
    `<linearGradient id="hazeband" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6dcc0" stop-opacity="0"/><stop offset=".6" stop-color="#f6dcc0" stop-opacity=".55"/><stop offset="1" stop-color="#f6dcc0" stop-opacity="0"/></linearGradient>` +
    `<linearGradient id="meadow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8db868"/><stop offset="1" stop-color="#4f7a3a"/></linearGradient>` +
    `<linearGradient id="meadow2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#78a654"/><stop offset="1" stop-color="#3f6a30"/></linearGradient>` +
    `<linearGradient id="river" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d8e0f0"/><stop offset="1" stop-color="#7fa0c8"/></linearGradient>` +
    `<linearGradient id="cliff" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a8078"/><stop offset=".6" stop-color="#6a625c"/><stop offset="1" stop-color="#4a4440"/></linearGradient>` +
    `<linearGradient id="falls" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c8dcec"/><stop offset=".5" stop-color="#ffffff"/><stop offset="1" stop-color="#a8c4dc"/></linearGradient>` +
    `<linearGradient id="wall" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e6d8bc"/><stop offset=".6" stop-color="#cdbd9e"/><stop offset="1" stop-color="#9a8c74"/></linearGradient>` +
    `<linearGradient id="cyl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b0a288"/><stop offset=".3" stop-color="#efe2c6"/><stop offset=".7" stop-color="#c4b496"/><stop offset="1" stop-color="#857862"/></linearGradient>` +
    `<linearGradient id="slate" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5a6a8e"/><stop offset=".5" stop-color="#3a4868"/><stop offset="1" stop-color="#26304a"/></linearGradient>` +
    `<linearGradient id="redroof" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c04a3a"/><stop offset="1" stop-color="#7a2420"/></linearGradient>` +
    `<linearGradient id="steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6a7080"/><stop offset=".35" stop-color="#eef2f8"/><stop offset=".55" stop-color="#a8b0c0"/><stop offset=".8" stop-color="#e0e6ee"/><stop offset="1" stop-color="#707888"/></linearGradient>` +
    `<radialGradient id="chest" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".4" stop-color="#c8d0dc"/><stop offset="1" stop-color="#6a7282"/></radialGradient>` +
    `<linearGradient id="blade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9aa2b4"/><stop offset=".5" stop-color="#ffffff"/><stop offset="1" stop-color="#8a92a4"/></linearGradient>` +
    `<linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6d878"/><stop offset=".5" stop-color="#c8962a"/><stop offset="1" stop-color="#f0cc68"/></linearGradient>` +
    `<linearGradient id="shield" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3f63b0"/><stop offset="1" stop-color="#1f3470"/></linearGradient>` +
    `<linearGradient id="capegrad" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6a141c"/><stop offset=".5" stop-color="#b02e38"/><stop offset="1" stop-color="#7a1a22"/></linearGradient>` +
    `<linearGradient id="dragon" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a8a62"/><stop offset="1" stop-color="#2f523a"/></linearGradient>` +
    `<clipPath id="ground"><rect y="640" width="1600" height="360"/></clipPath>` +
    grain('grass', 0.7, 0.35, 5) +
    `<filter id="cloudblur" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="5"/></filter>` +
    `<filter id="mist" x="-40%" y="-100%" width="180%" height="300%"><feGaussianBlur stdDeviation="6"/></filter>`

  // Long soft beams of morning light fanning up from the sun behind the mountains.
  const beams = [-40, -22, -8, 8, 24, 42]
    .map((a, i) => `<path d="M-8 0L8 0L46 -900L-46 -900Z" fill="url(#beam)" transform="rotate(${a})" style="${m.loop(`beam${i % 3}`, 9 + i * 2, '0%,100%{opacity:.9}50%{opacity:.35}', i * 3, 'ease-in-out')}"/>`)
    .join('')

  const meadowNear = ridge(71, -60, 1660, 790, 770, 50, 0.45, 5)
  const foreground = ridge(72, -60, 1660, 880, 890, 30, 0.45, 5)
  const river =
    `<path d="M370 664C410 700 300 728 380 776S640 816 560 896S700 1000 760 1010L690 1010C610 960 496 918 516 878S324 818 326 776S376 700 356 664Z" fill="url(#river)"/>` +
    `<path d="M380 720l30 6M420 790l40 6M530 860l30 10M600 940l40 12" stroke="#ffffff" stroke-width="2" opacity=".7" style="${m.loop('glint', 3, '0%,100%{opacity:.7}50%{opacity:.2}', 0, 'ease-in-out')}"/>`
  // Grass blades along the very front.
  const rand = seeded(9)
  let blades = ''

  for (let i = 0; i < 160; i++) {
    const x = rand() * 1600
    const h = 10 + rand() * 22
    blades += `M${r(x)} 1000q${r(2 + rand() * 4)} ${r(-h / 2)} ${r(-2 + rand() * 8)} ${r(-h - 40 * rand())}`
  }

  const body =
    `<rect width="1600" height="1000" fill="url(#dawn)"/>` +
    `<g transform="translate(820 540)">${beams}</g>` +
    `<circle cx="820" cy="540" r="360" fill="url(#sunhalo)"/><circle cx="820" cy="540" r="40" fill="#fffcf2"/>` +
    cloud(m, 150, 1.3, 260, 0, 1) +
    cloud(m, 250, 0.9, 340, 120, 2) +
    cloud(m, 90, 0.7, 300, 200, 3) +
    birds(m) +
    dragon(m) +
    range(41, 360, 520, 0.6, 'url(#far)', 430, 720) +
    `<rect y="470" width="1600" height="120" fill="url(#hazeband)"/>` +
    range(42, 470, 420, 0.6, 'url(#mid)', 500, 720) +
    `<rect y="560" width="1600" height="110" fill="url(#hazeband)"/>` +
    waterfall(m) +
    castle(m, 230, 664, 0.42, false) +
    forest(43, 654, 70, 26, '#3c5a44', '#6a8a5a', 1000) +
    castle(m, 1240, 652, 0.7, true) +
    jester(m) +
    `<path d="${under(meadowNear, 1000)}" fill="url(#meadow)"/>` +
    river +
    tree(650, 700, 0.75, 11) +
    tree(1010, 706, 0.7, 12) +
    `<path d="${under(foreground, 1000)}" fill="url(#meadow2)"/>` +
    `<rect y="640" width="1600" height="360" filter="url(#grass)" clip-path="url(#ground)" opacity=".5"/>` +
    tree(1500, 820, 1.25, 13) +
    tree(1580, 846, 0.95, 14) +
    sheep(m) +
    flowers() +
    butterflies(m) +
    snail(m) +
    knight(m) +
    crown(140, 966, 0.8) +
    `<path d="${blades}" stroke="#3a6a2c" stroke-width="2" fill="none"/>`

  return svg(body, m.css(), defs)
}

export const medieval: World = {
  id: 'medieval',
  name: 'Kingdom',
  blurb: 'A realistic kingdom at dawn: a knight in plate with his sword, stone castles, snowy mountains, forests, a dragon flying off with a crown.',
  alt: 'A realistic medieval landscape at dawn: blue mountains, a waterfall, castles with waving pennants, green hills, and a knight in a red cape raising his sword, while a little dragon flies by carrying a crown.',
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
