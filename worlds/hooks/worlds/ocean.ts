// Deep Blue: a calm, still ocean painted soft, all blur and slow light. Streams
// of water drift and change, light rays sway, little fish pass, and now and
// then a shadow crosses far off: a shark, a whale, a turtle, a submarine with
// its lamp. Sometimes an octopus peeks in, or a bottle sinks past. Send a
// message and a burst of bubbles rises; when Claude is done the plankton glow.

import type { ThemeStyle } from 'claude-code'

import { makeColors } from '../make-colors.js'
import { Motion } from '../motion.js'
import type { Pulse, World } from '../world.js'
import { r, seeded, since, svg } from '../world.js'

const { theme, problems } = makeColors({
  label: 'Deep Blue',
  only: 'dark',
  roles: { accent: '#4fd1e6', danger: '#ff7a7a', success: '#5fe0a8', warning: '#f2c66b', pro: '#9fa8ff' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#041a2a',
        'surface-1': '#072235',
        'surface-2': '#0a2a40',
        'surface-3': '#0d3049',
        'text-primary': '#eaf6fb',
        'text-secondary': '#bcd8e4',
        'text-muted': '#8fb3c4',
      },
    },
  },
})

const STYLE: ThemeStyle = {
  Text: { fontFamily: ['serif'], fontSize: 16, lineHeight: 26 },
  Heading: { fontFamily: ['serif'], fontWeight: 'semibold', italic: true, color: '#7fe3f2' },
  UserMessage: {
    backgroundColor: '#0f3a55',
    color: '#eaf6fb',
    radius: [24, 24, 6, 24],
    padding: 16,
    borderColor: '#4fd1e666',
    borderWidth: 1,
    shadow: { x: 0, y: 6, blur: 20, color: '#00000055' },
  },
  AssistantMessage: {
    backgroundColor: '#072235',
    color: '#eaf6fb',
    radius: 20,
    padding: 18,
    fill: { gradient: { angle: 180, stops: ['#0a2c44', '#061c2d'] } },
    shadow: { x: 0, y: 8, blur: 24, color: '#00000066' },
  },
  ToolUse: { fontFamily: ['mono'], color: '#bcd8e4', backgroundColor: '#041a2aee', radius: 12, paddingX: 10 },
}

// ---- shapes -----------------------------------------------------------------

const FISH = 'M0 0C6 -6 16 -6 22 0C16 6 6 6 0 0ZM22 0L30 -6L28 0L30 6Z'

function school(m: Motion, id: number, cycle: number, start: number, duration: number, y: number, dir: 1 | -1, color: string, count: number, size: number): string {
  const rand = seeded(id * 17)
  let fish = ''

  for (let i = 0; i < count; i++) {
    const fx = Math.floor(rand() * 160) * -dir
    const fy = Math.floor(rand() * 70) - 35
    const wiggle = m.loop('wig', 1.2, '0%,100%{transform:translateY(0)}50%{transform:translateY(5px)}', rand() * 1.2)
    fish += `<g transform="translate(${fx} ${fy}) scale(${dir === 1 ? -size : size} ${size})"><path d="${FISH}" fill="${color}" style="${wiggle}"/></g>`
  }

  const from: [number, number] = [dir === 1 ? -220 : 1820, y]
  const to: [number, number] = [dir === 1 ? 1820 : -220, y + 40]

  return softVisit(m, `school${id}`, `<g opacity=".8">${fish}</g>`, cycle, start, duration, from, to)
}

/** A smooth crossing (no pixel steps): hidden, then from `from` to `to` over `duration` seconds of a `cycle`. */
function softVisit(m: Motion, name: string, inner: string, cycle: number, start: number, duration: number, from: [number, number], to: [number, number], ease = 'linear'): string {
  const end = r((duration / cycle) * 100, 3)
  m.keyframes(
    name,
    `0%{transform:translate(${from[0]}px,${from[1]}px);opacity:0;animation-timing-function:${ease}}1%{opacity:1}${r(end - 0.5, 3)}%{opacity:1}${end}%{transform:translate(${to[0]}px,${to[1]}px);opacity:0}100%{transform:translate(${to[0]}px,${to[1]}px);opacity:0}`,
  )

  return `<g opacity="0" style="animation:${name} ${cycle}s linear infinite;animation-delay:${m.at(cycle, -start)}">${inner}</g>`
}

const SHARK =
  'M-140 0C-100 -26 -20 -34 60 -22C90 -18 120 -8 140 2C120 10 80 16 40 18L10 40L0 18C-40 16 -90 12 -140 0ZM-130 0L-190 -40L-170 0L-195 36ZM-10 -26L20 -70L40 -24Z'
const WHALE =
  'M-320 10C-280 -60 -120 -90 40 -80C180 -70 290 -30 330 20C300 60 200 80 60 82C-80 84 -200 70 -320 10ZM-310 10L-420 -60C-400 -10 -400 20 -420 70ZM60 60L120 130L150 70Z'
const TURTLE =
  'M-50 0C-48 -30 48 -30 50 0C48 24 -48 24 -50 0ZM50 -4C62 -10 76 -6 78 2C76 10 62 12 50 6Z'

function shadows(m: Motion): string {
  const blur = (shape: string, scale: number, flip: boolean, extra = ''): string =>
    `<g filter="url(#murk)" transform="scale(${flip ? -scale : scale} ${scale})"><path d="${shape}" fill="#021019" opacity=".55"/>${extra}</g>`

  const turtle =
    `<g filter="url(#murk)" transform="scale(-1.2 1.2)"><path d="${TURTLE}" fill="#03141f" opacity=".6"/>` +
    `<path d="M-20 -14L-60 -44L-30 -12Z" fill="#03141f" opacity=".6" style="transform-origin:-20px -14px;${m.loop('flip', 3, '0%,100%{transform:rotate(0)}50%{transform:rotate(28deg)}')}"/>` +
    `<path d="M-20 14L-60 44L-30 12Z" fill="#03141f" opacity=".6" style="transform-origin:-20px 14px;${m.loop('flip2', 3, '0%,100%{transform:rotate(0)}50%{transform:rotate(-28deg)}')}"/></g>`

  return (
    softVisit(m, 'shark', `<g style="${m.loop('glide', 6, '0%,100%{transform:translateY(0)}50%{transform:translateY(16px)}')}">${blur(SHARK, 0.9, true)}</g>`, 240, 30, 34, [1850, 420], [-250, 470]) +
    softVisit(m, 'whale', `<g style="${m.loop('swell', 14, '0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(24px) rotate(1.5deg)}')}">${blur(WHALE, 0.95, false)}</g>`, 600, 200, 110, [-500, 300], [2100, 250]) +
    softVisit(m, 'turtle', turtle, 300, 130, 60, [-120, 640], [1720, 560])
  )
}

function submarine(m: Motion): string {
  const sub =
    `<g transform="scale(.8)"><path d="M-110 0C-110 -34 110 -34 120 0C110 34 -110 34 -110 0Z" fill="#2e4a5a"/>` +
    `<path d="M-20 -30h50l8 -24h-46z" fill="#2e4a5a"/><path d="M14 -54v-20h4v20" fill="#2e4a5a"/>` +
    `<circle cx="-40" cy="0" r="9" fill="#f2c66b"/><circle cx="0" cy="0" r="9" fill="#f2c66b"/><circle cx="40" cy="0" r="9" fill="#f2c66b"/>` +
    `<path d="M-110 0L-130 -22L-130 22Z" fill="#203845"/>` +
    `<rect x="-142" y="-4" width="12" height="8" fill="#203845" style="${m.loop('prop', 0.4, '0%,100%{transform:scaleY(1)}50%{transform:scaleY(.2)}')};transform-box:fill-box;transform-origin:center"/>` +
    // Its lamp, a soft cone ahead.
    `<path d="M120 0L520 -110L520 110Z" fill="url(#lamp)"/></g>`

  return softVisit(m, 'sub', `<g style="${m.loop('subbob', 7, '0%,100%{transform:translateY(0)}50%{transform:translateY(10px)}')}">${sub}</g>`, 480, 330, 80, [-260, 230], [1900, 260])
}

/** A small octopus peeks up from the bottom-left rocks and waves. */
function octopus(m: Motion): string {
  const body =
    `<path d="M-30 0C-34 -50 34 -50 30 0Z" fill="#c2577a"/><circle cx="-10" cy="-22" r="6" fill="#fff"/><circle cx="10" cy="-22" r="6" fill="#fff"/>` +
    `<circle cx="-9" cy="-21" r="3" fill="#20202a"/><circle cx="11" cy="-21" r="3" fill="#20202a"/>` +
    `<path d="M28 -6C46 -20 50 -40 40 -52" stroke="#c2577a" stroke-width="9" fill="none" stroke-linecap="round" style="transform-origin:28px -6px;${m.loop('wave', 1.4, '0%,100%{transform:rotate(0)}50%{transform:rotate(-30deg)}')}"/>`

  return `<g transform="translate(150 960)"><g style="${m.show('octo', 200, 60, [
    [0, 'transform:translateY(80px)'],
    [3, 'transform:translateY(0)'],
    [12, 'transform:translateY(0)'],
    [15, 'transform:translateY(80px)'],
  ])}">${body}</g></g>`
}

/** A bottle with a note, sinking slowly, now and then. */
function bottle(m: Motion): string {
  const b =
    `<g style="${m.loop('rock', 5, '0%,100%{transform:rotate(-18deg)}50%{transform:rotate(18deg)}')}"><path d="M-10 -30h20v14c8 4 10 10 10 16v34h-40v-34c0 -6 2 -12 10 -16z" fill="#7fd6b8" opacity=".7"/>` +
    `<rect x="-6" y="-38" width="12" height="9" fill="#a0764a"/><rect x="-12" y="4" width="24" height="18" fill="#f3e9cf"/><path d="M-8 10h16M-8 15h12" stroke="#a0764a" stroke-width="1.5"/></g>`

  return softVisit(m, 'bottle', b, 700, 420, 90, [1250, -60], [1290, 1060])
}

function jelly(m: Motion): string {
  const j =
    `<g filter="url(#glowsoft)"><path d="M-30 0C-30 -40 30 -40 30 0C20 6 -20 6 -30 0Z" fill="#c7b3ff" opacity=".55" style="transform-origin:0 0;${m.loop('pulse', 3, '0%,100%{transform:scale(1,1)}50%{transform:scale(1.15,.85)}')}"/>` +
    [-20, -8, 4, 16].map((x, i) => `<path d="M${x} 2q6 20 0 40t0 40" stroke="#c7b3ff" stroke-width="2" fill="none" opacity=".4" style="${m.loop(`ten${i}`, 3, '0%,100%{transform:translateX(0)}50%{transform:translateX(4px)}', i * 0.4)}"/>`).join('') +
    `</g>`

  return softVisit(m, 'jelly', j, 360, 260, 120, [1440, 1060], [1380, -120])
}

function bubbles(m: Motion, x: number, count: number, seed: number): string {
  const rand = seeded(seed)

  return Array.from({ length: count }, (_, i) => {
    const size = 2 + rand() * 5
    const period = 9 + rand() * 8

    return `<circle cx="${r(x + rand() * 30)}" cy="1000" r="${r(size)}" fill="none" stroke="#bfefff" stroke-width="1.2" opacity=".5" style="${m.loop(
      'rise',
      period,
      'from{transform:translateY(0)}to{transform:translateY(-1060px)}',
      rand() * period + i,
    )}"/>`
  }).join('')
}

/** When you send: a burst of bubbles rises from the bottom and a ring spreads at the surface. */
function sendBurst(m: Motion, pulse: Pulse, seconds: number): string {
  const age = since(pulse, seconds)

  if (pulse.kind === 'prompt' && age < 9) {
    const rand = seeded(pulse.n)
    const burst = Array.from({ length: 26 }, (_, i) => {
      const x = 560 + rand() * 480
      const size = 3 + rand() * 9
      const delay = rand() * 1.5

      return `<circle cx="${r(x)}" cy="1010" r="${r(size)}" fill="#dff8ff" fill-opacity=".12" stroke="#dff8ff" stroke-width="1.5" style="${m.once(
        `burst${i}`,
        7,
        age - delay,
        `0%{transform:translate(0,0);opacity:.9}100%{transform:translate(${r((rand() - 0.5) * 120)}px,-1060px);opacity:.2}`,
      )}"/>`
    }).join('')

    return burst + `<ellipse cx="800" cy="30" rx="40" ry="8" fill="none" stroke="#dff8ff" stroke-width="2" style="transform-origin:800px 30px;${m.once('ring', 4, age - 3.5, '0%{transform:scale(.2);opacity:0}10%{opacity:.7}100%{transform:scale(8);opacity:0}')}"/>`
  }
  if (pulse.kind === 'done' && age < 10) {
    // The plankton glow: a slow wave of soft sparkles across the deep.
    const rand = seeded(pulse.n + 99)

    return Array.from({ length: 70 }, () => {
      const x = rand() * 1600
      const y = 300 + rand() * 600

      return `<circle cx="${r(x)}" cy="${r(y)}" r="${r(1.5 + rand() * 2)}" fill="#8ff7ff" style="${m.once('plank', 8, age - (x / 1600) * 2, '0%{opacity:0}25%{opacity:.9}100%{opacity:0}')}"/>`
    }).join('')
  }

  return ''
}

function kelp(m: Motion, x: number, height: number, seed: number, color: string): string {
  const rand = seeded(seed)
  const sway = 6 + rand() * 6
  let d = `M${x} 1000`

  for (let y = 1000; y > 1000 - height; y -= 40) {
    d += `q${r(14 + rand() * 6)} -20 0 -40`
  }

  return `<path d="${d}" stroke="${color}" stroke-width="${r(8 + rand() * 6)}" fill="none" stroke-linecap="round" style="transform-origin:${x}px 1000px;${m.loop(
    'kelp',
    sway,
    '0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}',
    rand() * sway,
    'ease-in-out',
  )}"/>`
}

function scene(seconds: number, pulse: Pulse): string {
  const m = new Motion(seconds)

  const defs =
    `<linearGradient id="deep" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d4a6e"/><stop offset=".35" stop-color="#083553"/><stop offset=".75" stop-color="#052238"/><stop offset="1" stop-color="#03141f"/></linearGradient>` +
    `<radialGradient id="sunlit" cx=".5" cy="0" r=".8"><stop offset="0" stop-color="#9fe8ff" stop-opacity=".35"/><stop offset="1" stop-color="#9fe8ff" stop-opacity="0"/></radialGradient>` +
    `<linearGradient id="ray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d8f6ff" stop-opacity=".22"/><stop offset="1" stop-color="#d8f6ff" stop-opacity="0"/></linearGradient>` +
    `<linearGradient id="lamp" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff2b0" stop-opacity=".35"/><stop offset="1" stop-color="#fff2b0" stop-opacity="0"/></linearGradient>` +
    `<filter id="murk" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="9"/></filter>` +
    `<filter id="soft" filterUnits="userSpaceOnUse" x="-1800" y="-200" width="5400" height="1400"><feGaussianBlur stdDeviation="14"/></filter>` +
    `<filter id="glowsoft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`

  // Light rays fanning from the surface, each swaying on its own slow clock.
  const rays = [180, 420, 640, 900, 1150, 1380]
    .map((x, i) => {
      const w = 60 + (i % 3) * 40

      return `<path d="M${x} -20h${w}l${180 + i * 20} 1040h-${w * 2.2}z" fill="url(#ray)" style="transform-origin:${x}px 0;${m.loop(
        `ray${i % 3}`,
        14 + i * 3,
        '0%,100%{transform:skewX(0);opacity:.9}50%{transform:skewX(-6deg);opacity:.4}',
        i * 5,
        'ease-in-out',
      )}"/>`
    })
    .join('')

  // Streams: long soft wavy bands drifting sideways at different speeds.
  const stream = (y: number, amp: number, period: number, dir: number, opacity: number, width: number): string => {
    let d = `M-1600 ${y}`

    for (let x = -1600; x < 3200; x += 200) {
      d += `q50 ${-amp} 100 0t100 0`
    }

    return `<path d="${d}" stroke="#a8ecff" stroke-width="${width}" fill="none" opacity="${opacity}" filter="url(#soft)" style="${m.loop(
      `stream${dir > 0 ? 'r' : 'l'}`,
      period,
      dir > 0 ? 'from{transform:translateX(0)}to{transform:translateX(1600px)}' : 'from{transform:translateX(1600px)}to{transform:translateX(0)}',
    )}"/>`
  }

  // The surface: a bright shimmering band at the top.
  let surface = 'M-40 0H1640V40'

  for (let x = 1640; x > -40; x -= 80) {
    surface += `q-20 10 -40 0t-40 0`
  }
  surface += 'Z'

  const snow = (() => {
    const rand = seeded(42)
    let d = ''

    for (let i = 0; i < 160; i++) {
      d += `M${Math.floor(rand() * 1600)} ${Math.floor(rand() * 1000)}h2v2h-2z`
    }

    return `<g opacity=".35" style="${m.loop('snow', 90, 'from{transform:translateY(0)}to{transform:translateY(1000px)}')}"><path d="${d}" fill="#cfefff"/><path d="${d}" fill="#cfefff" transform="translate(0 -1000)"/></g>`
  })()

  const seabed =
    `<path d="M0 930C200 900 360 950 560 925S960 890 1160 930S1460 900 1600 920V1000H0Z" fill="#0b2433"/>` +
    `<path d="M0 960C240 940 480 975 760 955S1260 935 1600 955V1000H0Z" fill="#0e2c3c"/>` +
    `<path d="M60 1000C70 930 170 910 230 960L260 1000Z" fill="#082030"/><path d="M1380 1000C1400 940 1480 920 1540 960L1560 1000Z" fill="#082030"/>`

  const body =
    `<rect width="1600" height="1000" fill="url(#deep)"/><rect width="1600" height="700" fill="url(#sunlit)"/>` +
    `<path d="${surface}" fill="#7fd8f0" opacity=".25" style="${m.loop('surf', 8, '0%,100%{transform:translateX(0)}50%{transform:translateX(-40px)}', 0, 'ease-in-out')}"/>` +
    rays +
    stream(220, 30, 70, 1, 0.12, 30) +
    stream(480, 40, 95, -1, 0.08, 46) +
    stream(720, 26, 120, 1, 0.07, 36) +
    shadows(m) +
    submarine(m) +
    school(m, 1, 90, 10, 45, 380, 1, '#bcd6e0', 14, 0.9) +
    school(m, 2, 130, 70, 55, 620, -1, '#f2a65a', 9, 1.1) +
    school(m, 3, 170, 120, 70, 260, -1, '#9fe0d0', 18, 0.7) +
    jelly(m) +
    bottle(m) +
    snow +
    seabed +
    kelp(m, 40, 420, 1, '#1d5a48') +
    kelp(m, 90, 300, 2, '#246b52') +
    kelp(m, 1520, 380, 3, '#1d5a48') +
    kelp(m, 1570, 260, 4, '#246b52') +
    kelp(m, 1460, 200, 5, '#2b7a5c') +
    octopus(m) +
    bubbles(m, 110, 6, 7) +
    bubbles(m, 1500, 6, 8) +
    sendBurst(m, pulse, seconds)

  return svg(body, m.css(), defs)
}

export const ocean: World = {
  id: 'ocean',
  name: 'Deep Blue',
  blurb: 'A calm, still ocean: drifting streams and light, little fish, and far-off shadows of a shark, a whale, a turtle and a submarine.',
  alt: 'A calm deep-blue ocean with soft light rays and drifting streams, small fish passing, kelp swaying, and now and then the shadow of a shark, a whale, a turtle or a submarine.',
  scheme: 'dark',
  colors: theme,
  problems,
  style: STYLE,
  glass: { blur: 14, tint: '#041a2a', opacity: 0.4 },
  reacts: true,
  sound: {
    ambience: {
      reverb: 0.8,
      layers: [
        { wave: 'brown', drone: true, gain: 0.22, filter: { type: 'lowpass', hz: 300, to: 500 } },
        { wave: 'sine', notes: ['D2', 'A2'], drone: true, gain: 0.06, tremolo: { hz: 0.1, depth: 0.6 } },
        { wave: 'sine', notes: ['C6', 'E6', 'G6'], scatter: 0.3, gain: 0.05, attack: 0.002, release: 0.12, glide: 12 },
        { wave: 'bell', notes: ['D4', 'A4', 'F5'], scatter: 0.04, gain: 0.05, release: 3 },
      ],
    },
    cues: {
      send: { reverb: 0.5, layers: [{ wave: 'sine', notes: ['C5', 'E5', 'G5', 'C6'], step: 0.05, gain: 0.15, release: 0.15, glide: 10 }] },
      done: { reverb: 0.7, layers: [{ wave: 'bell', notes: ['D5', 'A5'], step: 0.18, gain: 0.16, release: 1.6 }] },
    },
  },
  scene,
}
