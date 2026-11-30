// Quantum: the very small, drawn in glowing lines on black like a hologram.
// Atoms with electrons on tilted orbits, fuzzy orbitals that shimmer, quarks
// tied by wiggling gluons inside a proton, wave packets, a double slit whose
// screen fills dot by dot into fringes, virtual pairs blinking in and out of
// the foam. Now and then two nuclei fuse, or a neutron splits a big one. And
// a box that is, until you look, both. Send a message and a photon fires.

import type { ThemeStyle } from 'claude-code'

import { makeColors } from '../make-colors.js'
import { Motion } from '../motion.js'
import type { Pulse, World } from '../world.js'
import { r, seeded, since, svg } from '../world.js'

const CYAN = '#5ff0ff'
const MAGENTA = '#ff5fd2'
const LIME = '#b4ff5f'
const AMBER = '#ffc85f'

const { theme, problems } = makeColors({
  label: 'Quantum',
  only: 'dark',
  roles: { accent: CYAN, danger: '#ff6a7a', success: LIME, warning: AMBER, pro: MAGENTA },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#07070f',
        'surface-1': '#0c0c18',
        'surface-2': '#10101f',
        'surface-3': '#151527',
        'text-primary': '#eef4ff',
        'text-secondary': '#c4cce0',
        'text-muted': '#949cb4',
      },
    },
  },
})

const STYLE: ThemeStyle = {
  Text: { fontFamily: ['sans'], fontSize: 15, lineHeight: 24, letterSpacing: 0.2 },
  Heading: { fontFamily: ['code'], fontWeight: 'semibold', letterSpacing: 1, color: CYAN },
  UserMessage: {
    backgroundColor: '#120a1c',
    color: '#eef4ff',
    fontFamily: ['code'],
    radius: 22,
    padding: 16,
    borderColor: MAGENTA,
    borderWidth: 1,
    shadow: { x: 0, y: 0, blur: 22, color: '#ff5fd244' },
  },
  AssistantMessage: {
    backgroundColor: '#0a0d18',
    color: '#eef4ff',
    radius: 22,
    padding: 18,
    borderColor: '#5ff0ff88',
    borderWidth: 1,
    shadow: { x: 0, y: 0, blur: 26, color: '#5ff0ff33' },
  },
  ToolUse: { fontFamily: ['code'], color: '#c4cce0', backgroundColor: '#07070fee', radius: 12, borderColor: '#5ff0ff44', borderWidth: 1, paddingX: 10 },
}

// ---- atoms --------------------------------------------------------------------

function nucleus(protons: number, neutrons: number, size: number, seed: number): string {
  const rand = seeded(seed)
  const n = protons + neutrons
  const balls: string[] = []

  for (let i = 0; i < n; i++) {
    const a = i * 2.4
    const d = Math.sqrt(i / n) * size * 1.6
    const color = i % 2 === 0 && balls.filter(b => b.includes('#ff6a7a')).length < protons ? '#ff6a7a' : '#9aa6c8'
    balls.push(`<circle cx="${r(Math.cos(a) * d + (rand() - 0.5) * 2)}" cy="${r(Math.sin(a) * d)}" r="${size}" fill="${color}" stroke="#07070f" stroke-width="1.5"/>`)
  }

  return `<g filter="url(#glow)">${balls.join('')}</g>`
}

function atom(m: Motion, x: number, y: number, s: number, orbits: number, seed: number, period: number): string {
  let out = ''

  for (let i = 0; i < orbits; i++) {
    const tilt = (180 / orbits) * i + 20
    const radius = 90 + (i % 2) * 18
    const spin = m.loop(`orb${i % 3}`, period + i * 0.7, 'from{transform:rotate(0)}to{transform:rotate(360deg)}', seed + i)
    out +=
      `<g transform="rotate(${r(tilt)})"><ellipse rx="${radius}" ry="${r(radius * 0.32)}" fill="none" stroke="${CYAN}" stroke-width="1.2" opacity=".55"/>` +
      `<g transform="scale(1 .32)"><g style="${spin}"><circle cx="${radius}" cy="0" r="7" fill="${CYAN}" filter="url(#glow)"/></g></g></g>`
  }

  return `<g transform="translate(${x} ${y}) scale(${s})" style="transform-box:fill-box">${out}${nucleus(3, 4, 7, seed)}</g>`
}

/** Orbital clouds: an s sphere, a p dumbbell, a d cloverleaf, made of dots that shimmer. */
function orbitals(m: Motion): string {
  const rand = seeded(21)
  const cloud = (cx: number, cy: number, shape: (t: number, u: number) => [number, number], color: string, count: number) => {
    let d = ''

    for (let i = 0; i < count; i++) {
      const [px, py] = shape(rand(), rand())
      d += `M${r(cx + px)} ${r(cy + py)}h2.4v2.4h-2.4z`
    }

    return d
  }
  const s = (t: number, u: number): [number, number] => {
    const a = t * Math.PI * 2
    const d = Math.sqrt(u) * 70

    return [Math.cos(a) * d, Math.sin(a) * d]
  }
  const p = (t: number, u: number): [number, number] => {
    const lobe = t < 0.5 ? -1 : 1
    const a = u * Math.PI * 2
    const d = Math.sqrt(rand()) * 40

    return [Math.cos(a) * d * 0.8, lobe * (50 + Math.sin(a) * d)]
  }
  const dd = (t: number, u: number): [number, number] => {
    const q = Math.floor(t * 4)
    const a = u * Math.PI * 2
    const d = Math.sqrt(rand()) * 30
    const [ox = 0, oy = 0] = [
      [-44, -44],
      [44, -44],
      [-44, 44],
      [44, 44],
    ][q] ?? [0, 0]

    return [ox + Math.cos(a) * d, oy + Math.sin(a) * d]
  }

  const twinkle = (i: number) => m.loop(`cloud${i}`, 2.6 + i * 0.4, '0%,100%{opacity:.75}50%{opacity:.35}', i, 'ease-in-out')

  return (
    `<path d="${cloud(170, 830, s, CYAN, 260)}" fill="${CYAN}" style="${twinkle(0)}"/>` +
    `<path d="${cloud(170, 830, s, CYAN, 180)}" fill="#ffffff" opacity=".4" style="${twinkle(1)}"/>` +
    `<path d="${cloud(1440, 860, p, MAGENTA, 300)}" fill="${MAGENTA}" style="${twinkle(2)}"/>` +
    `<path d="${cloud(1440, 520, dd, LIME, 320)}" fill="${LIME}" style="${twinkle(3)}"/>` +
    label(170, 940, '1s') +
    label(1440, 970, '2p') +
    label(1440, 620, '3d')
  )
}

const label = (x: number, y: number, text: string) => `<text x="${x}" y="${y}" font-family="monospace" font-size="18" fill="#949cb4" text-anchor="middle">${text}</text>`

/** A proton, zoomed in: three quarks tied by gluon springs that wiggle. */
function proton(m: Motion): string {
  const q = [
    [0, -46, '#ff5f5f', 'u'],
    [-42, 26, '#5fff8a', 'u'],
    [42, 26, '#5f8aff', 'd'],
  ] as const
  const spring = (a: readonly [number, number], b: readonly [number, number], i: number) => {
    const n = 10
    let d = `M${a[0]} ${a[1]}`

    for (let k = 1; k <= n; k++) {
      const t = k / n
      const x = a[0] + (b[0] - a[0]) * t
      const y = a[1] + (b[1] - a[1]) * t
      const nx = -(b[1] - a[1]) / 90
      const ny = (b[0] - a[0]) / 90
      const w = k === n ? 0 : (k % 2 === 0 ? 1 : -1) * 9
      d += `L${r(x + nx * w)} ${r(y + ny * w)}`
    }

    return `<path d="${d}" stroke="${AMBER}" stroke-width="2" fill="none" style="${m.loop('gluon', 0.8, '0%,100%{opacity:1}50%{opacity:.5}', i * 0.25)}"/>`
  }
  const jiggle = (i: number) => m.loop(`qj${i}`, 1.3 + i * 0.2, '0%,100%{transform:translate(0,0)}33%{transform:translate(3px,-2px)}66%{transform:translate(-2px,3px)}', i * 0.4)

  return (
    `<g transform="translate(1440 190)"><circle r="96" fill="none" stroke="#ff6a7a" stroke-width="1.5" stroke-dasharray="4 6" style="${m.loop('protspin', 60, 'from{transform:rotate(0)}to{transform:rotate(360deg)}')}"/>` +
    spring([q[0][0], q[0][1]], [q[1][0], q[1][1]], 0) +
    spring([q[1][0], q[1][1]], [q[2][0], q[2][1]], 1) +
    spring([q[2][0], q[2][1]], [q[0][0], q[0][1]], 2) +
    q.map(([x, y, c, n], i) => `<g style="${jiggle(i)}"><circle cx="${x}" cy="${y}" r="16" fill="${c}" filter="url(#glow)"/><text x="${x}" y="${y + 6}" font-family="monospace" font-size="16" font-weight="700" text-anchor="middle" fill="#07070f">${n}</text></g>`).join('') +
    `</g>` +
    label(1440, 312, 'p⁺ = uud')
  )
}

/** The double slit: particles fly at a barrier with two slits; the screen fills with fringes. */
function doubleSlit(m: Motion): string {
  const x0 = 60
  const barrier = 240
  const screen = 400
  const top = 140
  const mid = 300
  const rand = seeded(44)
  const cycle = 120
  // Dots land where the fringes are bright, one after another over the cycle, then fade to start again.
  let hits = ''

  for (let i = 0; i < 90; i++) {
    let y = 0

    do {
      y = (rand() - 0.5) * 300
    } while (rand() > Math.cos(y / 22) ** 2 * Math.exp(-((y / 140) ** 2)))

    const t = (i / 90) * (cycle - 20)
    hits += `<circle cx="${screen + rand() * 6}" cy="${r(mid + y)}" r="2.6" fill="${LIME}" opacity="0" style="${m.show(`hit${i}`, cycle, t, [
      [0, 'opacity:0'],
      [0.3, 'opacity:1'],
      [cycle - t - 10, 'opacity:1'],
      [cycle - t - 2, 'opacity:0'],
    ])}"/>`
  }

  const waves = [0, 1, 2, 3].map(i => `<path d="M${barrier} ${mid - 40}a${40 + i * 40} ${40 + i * 40} 0 0 1 0 ${0}" stroke="none"/>`).join('')
  const ripple = (cy: number) =>
    [0, 1, 2].map(i => `<circle cx="${barrier}" cy="${cy}" r="10" fill="none" stroke="${CYAN}" stroke-width="1.5" vector-effect="non-scaling-stroke" style="${m.loop('slitwave', 3, '0%{transform:scale(1);opacity:.7}100%{transform:scale(16);opacity:0}', i)};transform-origin:${barrier}px ${cy}px"/>`).join('')
  const shot = `<circle cx="${x0}" cy="${mid}" r="4" fill="${LIME}" filter="url(#glow)" style="${m.loop('shot', 1.5, `0%{transform:translateX(0);opacity:1}60%{transform:translateX(${barrier - x0}px);opacity:1}61%,100%{opacity:0;transform:translateX(${barrier - x0}px)}`)}"/>`

  return (
    `<g clip-path="url(#slitclip)">` +
    ripple(mid - 30) +
    ripple(mid + 30) +
    `</g>` +
    `<path d="M${barrier} ${top}V${mid - 36}M${barrier} ${mid - 24}V${mid + 24}M${barrier} ${mid + 36}V${top + 320}" stroke="#c4cce0" stroke-width="4"/>` +
    `<path d="M${screen + 10} ${top}V${top + 320}" stroke="#949cb4" stroke-width="2" stroke-dasharray="3 3"/>` +
    `<path d="M${x0 - 20} ${mid - 14}h24v28h-24z" fill="none" stroke="${LIME}" stroke-width="1.5"/>` +
    shot +
    hits +
    waves +
    label(240, 490, 'double slit')
  )
}

/** Tunnelling: a ball rolls at a wall, and now and then it simply comes out the other side. */
function tunnel(m: Motion): string {
  const cycle = 18
  const ball = `<circle r="10" fill="${MAGENTA}" filter="url(#glow)"/>`
  const roll = m.show('tunnel', cycle, 0, [
    [0, 'transform:translateX(0);opacity:1'],
    [3, 'transform:translateX(130px);opacity:1'],
    [3.6, 'transform:translateX(130px);opacity:.25'],
    [4.4, 'transform:translateX(190px);opacity:.25'],
    [5, 'transform:translateX(190px);opacity:1'],
    [8, 'transform:translateX(320px);opacity:1'],
    [8.6, 'transform:translateX(320px);opacity:0'],
  ])

  return `<g transform="translate(560 940)"><rect x="140" y="-40" width="40" height="60" fill="none" stroke="#c4cce0" stroke-width="2"/><path d="M0 12h340" stroke="#949cb4" stroke-width="1"/><g style="${roll}">${ball}</g></g>` + label(730, 990, 'tunnelling')
}

/** A box that holds a cat both ways until someone looks: its lid lifts and a cat peeks out, puzzled. */
function box(m: Motion): string {
  const cycle = 70
  const peek = m.show('catpeek', cycle, 30, [
    [0, 'transform:translateY(30px)'],
    [1.5, 'transform:translateY(0)'],
    [6, 'transform:translateY(0)'],
    [7.5, 'transform:translateY(30px)'],
  ])
  const lid = m.show('lid', cycle, 30, [
    [0, 'transform:rotate(0)'],
    [1, 'transform:rotate(-40deg)'],
    [7, 'transform:rotate(-40deg)'],
    [8, 'transform:rotate(0)'],
  ])
  const cat =
    `<g style="${peek}"><path d="M-22 0v-22l-6 -14l14 8h28l14 -8l-6 14v22z" fill="none" stroke="${AMBER}" stroke-width="2"/>` +
    `<circle cx="-8" cy="-14" r="3" fill="${AMBER}"/><circle cx="8" cy="-14" r="3" fill="${AMBER}" style="${m.loop('alive', 2, '0%,100%{opacity:1}50%{opacity:.2}')}"/>` +
    `<text x="30" y="-36" font-family="monospace" font-size="22" fill="${AMBER}">?</text></g>`

  return (
    `<g transform="translate(980 900)"><g clip-path="url(#boxclip)">${cat}</g>` +
    `<path d="M-50 0h100v70h-100z" fill="#07070f" stroke="#c4cce0" stroke-width="2"/><text x="0" y="44" font-family="monospace" font-size="20" text-anchor="middle" fill="#c4cce0">|ψ⟩</text>` +
    `<g style="transform-origin:-50px 0;${lid}"><path d="M-54 -2h108v-8h-108z" fill="#07070f" stroke="#c4cce0" stroke-width="2"/></g></g>`
  )
}

/** Virtual pairs: a particle and its antiparticle pop out of nothing and vanish again. */
function foam(m: Motion): string {
  const rand = seeded(13)

  return Array.from({ length: 16 }, (_, i) => {
    const x = 100 + rand() * 1400
    const y = 60 + rand() * 880
    const period = 5 + rand() * 6

    return `<g transform="translate(${r(x)} ${r(y)})" style="${m.loop('pair', period, '0%,60%{opacity:0}70%{opacity:1}90%{opacity:0}100%{opacity:0}', rand() * period)}">` +
      `<circle cx="-8" r="3" fill="${CYAN}" style="${m.loop('pairL', period, '0%,60%{transform:translateX(8px)}75%{transform:translateX(0)}90%,100%{transform:translateX(8px)}', 0)}"/>` +
      `<circle cx="8" r="3" fill="${MAGENTA}" style="${m.loop('pairR', period, '0%,60%{transform:translateX(-8px)}75%{transform:translateX(0)}90%,100%{transform:translateX(-8px)}', 0)}"/></g>`
  }).join('')
}

/** A wave packet travelling along the top. */
function packet(m: Motion): string {
  let d = 'M0 0'

  for (let x = 0; x <= 400; x += 4) {
    const env = Math.exp(-(((x - 200) / 70) ** 2))
    d += `L${x} ${r(Math.sin(x / 9) * 30 * env)}`
  }

  return `<g transform="translate(0 70)"><path d="M0 0h1600" stroke="#949cb4" stroke-width=".6" opacity=".5"/><g style="${m.loop('packet', 26, 'from{transform:translateX(-420px)}to{transform:translateX(1620px)}')}"><path d="${d}" stroke="${CYAN}" stroke-width="2" fill="none" filter="url(#glow)"/></g></g>`
}

/** Fusion and fission, each now and then in the middle of the scene. */
function reactions(m: Motion): string {
  const cx = 760
  const cy = 450
  const fusionCycle = 90
  const fissionCycle = 90
  const ball = (color: string, n: number) => nucleus(n, n, 6, n).replace('<g filter="url(#glow)">', `<g filter="url(#glow)" fill="${color}">`)

  const fusion =
    `<g style="${m.show('fuseA', fusionCycle, 10, [
      [0, `transform:translate(${cx - 400}px,${cy}px);opacity:0`],
      [0.5, 'opacity:1'],
      [4, `transform:translate(${cx - 6}px,${cy}px);opacity:1`],
      [4.2, `transform:translate(${cx - 6}px,${cy}px);opacity:0`],
    ])}">${ball('#ff6a7a', 1)}</g>` +
    `<g style="${m.show('fuseB', fusionCycle, 10, [
      [0, `transform:translate(${cx + 400}px,${cy}px);opacity:0`],
      [0.5, 'opacity:1'],
      [4, `transform:translate(${cx + 6}px,${cy}px);opacity:1`],
      [4.2, `transform:translate(${cx + 6}px,${cy}px);opacity:0`],
    ])}">${ball('#ff6a7a', 2)}</g>` +
    // The light: one soft ring outward, a glow that fades slowly.
    `<circle cx="${cx}" cy="${cy}" r="40" fill="${AMBER}" opacity="0" filter="url(#soft)" style="transform-origin:${cx}px ${cy}px;${m.show('fuseglow', fusionCycle, 14, [
      [0, 'opacity:0;transform:scale(.3)'],
      [0.6, 'opacity:.7;transform:scale(1.4)'],
      [3, 'opacity:0;transform:scale(2.2)'],
    ])}"/>` +
    `<circle cx="${cx}" cy="${cy}" r="30" fill="none" stroke="${AMBER}" stroke-width="3" vector-effect="non-scaling-stroke" opacity="0" style="transform-origin:${cx}px ${cy}px;${m.show('fusering', fusionCycle, 14, [
      [0, 'opacity:0;transform:scale(1)'],
      [0.2, 'opacity:.9;transform:scale(1)'],
      [2.4, 'opacity:0;transform:scale(9)'],
    ])}"/>` +
    // Helium stays and drifts off; a neutron shoots away.
    `<g style="${m.show('helium', fusionCycle, 14, [
      [0, `transform:translate(${cx}px,${cy}px);opacity:0`],
      [0.4, 'opacity:1'],
      [8, `transform:translate(${cx + 60}px,${cy - 200}px);opacity:0`],
    ])}">${nucleus(2, 2, 7, 4)}</g>` +
    `<circle r="6" fill="#9aa6c8" filter="url(#glow)" style="${m.show('neutron', fusionCycle, 14, [
      [0, `transform:translate(${cx}px,${cy}px);opacity:0`],
      [0.2, 'opacity:1'],
      [2, `transform:translate(${cx - 500}px,${cy + 300}px);opacity:0`],
    ])}"/>` +
    `<text x="${cx}" y="${cy + 120}" font-family="monospace" font-size="20" text-anchor="middle" fill="${AMBER}" opacity="0" style="${m.show('fuselabel', fusionCycle, 14, [
      [0, 'opacity:0'],
      [0.5, 'opacity:1'],
      [5, 'opacity:1'],
      [6, 'opacity:0'],
    ])}">²H + ³H → ⁴He + n</text>`

  const big = nucleus(16, 20, 6, 9)
  const half = nucleus(8, 10, 6, 10)
  const fission =
    `<g style="${m.show('bigU', fissionCycle, 55, [
      [0, `transform:translate(${cx}px,${cy}px);opacity:0`],
      [1, 'opacity:1'],
      [4, `transform:translate(${cx}px,${cy}px) scale(1);opacity:1`],
      [4.4, `transform:translate(${cx}px,${cy}px) scale(1.15,.85);opacity:1`],
      [4.6, `transform:translate(${cx}px,${cy}px);opacity:0`],
    ])}">${big}</g>` +
    `<circle r="6" fill="#9aa6c8" filter="url(#glow)" style="${m.show('hitn', fissionCycle, 55, [
      [0, `transform:translate(${cx - 600}px,${cy - 80}px);opacity:0`],
      [1, 'opacity:1'],
      [4, `transform:translate(${cx - 10}px,${cy}px);opacity:1`],
      [4.1, 'opacity:0'],
    ])}"/>` +
    [-1, 1]
      .map(side => `<g style="${m.show(`half${side}`, fissionCycle, 59.5, [
        [0, `transform:translate(${cx}px,${cy}px);opacity:0`],
        [0.2, 'opacity:1'],
        [6, `transform:translate(${cx + side * 380}px,${cy + side * 120}px);opacity:0`],
      ])}">${half}</g>`)
      .join('') +
    [0, 1, 2]
      .map(i => `<circle r="5" fill="#9aa6c8" style="${m.show(`fn${i}`, fissionCycle, 59.5, [
        [0, `transform:translate(${cx}px,${cy}px);opacity:0`],
        [0.2, 'opacity:1'],
        [2.5, `transform:translate(${cx + (i - 1) * 300}px,${cy - 320}px);opacity:0`],
      ])}"/>`)
      .join('') +
    `<circle cx="${cx}" cy="${cy}" r="30" fill="none" stroke="${MAGENTA}" stroke-width="3" vector-effect="non-scaling-stroke" opacity="0" style="transform-origin:${cx}px ${cy}px;${m.show('fisring', fissionCycle, 59.5, [
      [0, 'opacity:0;transform:scale(1)'],
      [0.2, 'opacity:.9;transform:scale(1)'],
      [2.4, 'opacity:0;transform:scale(9)'],
    ])}"/>` +
    `<text x="${cx}" y="${cy + 120}" font-family="monospace" font-size="20" text-anchor="middle" fill="${MAGENTA}" opacity="0" style="${m.show('fislabel', fissionCycle, 59.5, [
      [0, 'opacity:0'],
      [0.5, 'opacity:1'],
      [5, 'opacity:1'],
      [6, 'opacity:0'],
    ])}">n + ²³⁵U → Ba + Kr + 3n</text>`

  return fusion + fission
}

/** When you send: a photon shoots across and an electron jumps up a shell. */
function photon(m: Motion, pulse: Pulse, seconds: number): string {
  const age = since(pulse, seconds)

  if (pulse.kind !== 'prompt' || age > 4) {
    return ''
  }
  let wave = 'M0 0'

  for (let x = 0; x <= 120; x += 4) {
    wave += `L${x} ${r(Math.sin(x / 6) * 10)}`
  }

  return `<g style="${m.once(`photon${pulse.n % 2}`, 3, age, '0%{transform:translate(-140px,600px);opacity:1}90%{opacity:1}100%{transform:translate(1700px,380px);opacity:0}')}"><path d="${wave}" stroke="${AMBER}" stroke-width="3" fill="none" filter="url(#glow)"/></g>` +
    label(800, 1000 - 14, '')
}

function scene(seconds: number, pulse: Pulse): string {
  const m = new Motion(seconds)
  const defs =
    `<radialGradient id="void" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="#14122a"/><stop offset="1" stop-color="#05050b"/></radialGradient>` +
    `<filter id="glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>` +
    `<filter id="soft" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="18"/></filter>` +
    `<clipPath id="slitclip"><rect x="240" y="140" width="170" height="320"/></clipPath>` +
    `<clipPath id="boxclip"><rect x="-60" y="-80" width="120" height="80"/></clipPath>`

  // A faint grid, like graph paper for the very small.
  let grid = ''

  for (let x = 0; x <= 1600; x += 80) {
    grid += `M${x} 0V1000`
  }
  for (let y = 0; y <= 1000; y += 80) {
    grid += `M0 ${y}H1600`
  }

  const body =
    `<rect width="1600" height="1000" fill="url(#void)"/><path d="${grid}" stroke="#1c1c38" stroke-width="1"/>` +
    foam(m) +
    packet(m) +
    doubleSlit(m) +
    proton(m) +
    orbitals(m) +
    atom(m, 400, 680, 1, 3, 1, 4) +
    atom(m, 1180, 330, 0.7, 2, 2, 3) +
    reactions(m) +
    tunnel(m) +
    box(m) +
    photon(m, pulse, seconds)

  return svg(body, m.css(), defs)
}

export const quantum: World = {
  id: 'quantum',
  name: 'Quantum',
  blurb: 'The very small in glowing lines: atoms, orbitals, quarks and gluons, a double slit filling with fringes, fusion and fission.',
  alt: 'Glowing line drawings on black: atoms with electrons on tilted orbits, shimmering orbital clouds, a proton with three quarks tied by gluons, a double slit whose screen fills into fringes, virtual particle pairs blinking, and now and then nuclei fusing or splitting.',
  scheme: 'dark',
  colors: theme,
  problems,
  style: STYLE,
  glass: { blur: 12, tint: '#07070f', opacity: 0.45 },
  reacts: true,
  sound: {
    ambience: {
      reverb: 0.9,
      layers: [
        { wave: 'sine', notes: ['C3', 'G3', 'D4'], drone: true, gain: 0.05, tremolo: { hz: 0.2, depth: 0.4 } },
        { wave: 'sine', notes: ['C6', 'D6', 'E6', 'G6', 'A6', 'C7'], scatter: 0.8, gain: 0.03, attack: 0.002, release: 0.08 },
        { wave: 'bell', notes: ['C5', 'E5', 'G5', 'B5'], scatter: 0.08, gain: 0.05, release: 3 },
        { wave: 'white', drone: true, gain: 0.015, filter: { type: 'highpass', hz: 6000 } },
      ],
    },
    cues: {
      send: { reverb: 0.6, layers: [{ wave: 'sine', notes: ['C5', 'G5', 'C6', 'G6'], step: 0.04, gain: 0.12, release: 0.2, glide: 5 }] },
      done: { reverb: 0.8, layers: [{ wave: 'bell', notes: ['G5', 'C6'], step: 0.12, gain: 0.15, release: 2 }] },
      tool: { layers: [{ wave: 'sine', notes: ['C7'], gain: 0.04, release: 0.05 }] },
    },
  },
  scene,
}
