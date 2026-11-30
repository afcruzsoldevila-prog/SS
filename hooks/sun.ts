// The sun inside its Dyson sphere, in pixels. The star grows with the weekly
// usage `u` (0 to 1); the sphere's rings stay the same size, so near the end the
// star fills its cage and breaks out of it.

import type { Motion } from './motion.js'
import { Canvas, discPath, mix, sprite } from './pixel.js'

const P = 4

const CREAM = '#fff3df'
const EMBER = '#f5a55a'
const FLARE = '#ec6a45'

// ---- The star ---------------------------------------------------------------

/** Distance from the centre to the edge of a regular polygon at angle `a`. */
function polygonReach(sides: number, r: number, a: number, turn: number): number {
  const sector = (2 * Math.PI) / sides
  const local = ((((a - turn) % sector) + sector) % sector) - sector / 2

  return (r * Math.cos(Math.PI / sides)) / Math.cos(local)
}

/** The star's faceted body: a twelve-sided gem lit from the upper left. */
function starBody(u: number, r: number): Canvas {
  const shades = ['#fffaf0', '#fff0d2', '#ffe0a8', '#ffcb7e', '#f4ad62'].map((c, i) =>
    mix(c, i < 2 ? EMBER : FLARE, Math.max(0, u - 0.55) * 0.9 * (i / 4)),
  )
  const light = Math.atan2(-1, -1)
  const canvas = new Canvas()
  const hexR = r * 0.56

  canvas.paint(-r - 1, -r - 1, r + 1, r + 1, (x, y) => {
    const px = x + 0.5
    const py = y + 0.5
    const d = Math.hypot(px, py)
    const a = Math.atan2(py, px)

    if (d > polygonReach(12, r, a, 0)) {
      return undefined
    }

    const isInner = d <= polygonReach(6, hexR, a, Math.PI / 6)
    const sectors = isInner ? 6 : 12
    const sector = Math.floor((((a + Math.PI / sectors) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI) / ((2 * Math.PI) / sectors))
    const mid = (sector * 2 * Math.PI) / sectors
    const facing = (Math.cos(mid - light) + 1) / 2
    const jitter = ((sector * 7 + (isInner ? 3 : 0)) % 3) * 0.15
    const index = Math.round((1 - facing) * (isInner ? 2 : 3) + jitter + (isInner ? 0 : 1))

    return shades[Math.min(shades.length - 1, Math.max(0, index))]
  })

  return canvas
}

/** Separate triangular rays, each in two tones, `turn` radians round. */
function starRays(u: number, r: number, turn: number): Canvas {
  const count = 8 + 4 * Math.floor(u * 4.99)
  const inner = r + 2
  const length = 4 + Math.round(10 * u)
  const half = 1.6 + 1.6 * u
  const light = mix('#fff3d6', EMBER, u * 0.5)
  const dark = mix('#ffd38f', FLARE, u * 0.6)
  const reach = inner + length + 1
  const canvas = new Canvas()

  canvas.paint(-reach, -reach, reach, reach, (x, y) => {
    const px = x + 0.5
    const py = y + 0.5
    const d = Math.hypot(px, py)

    if (d < inner || d > inner + length) {
      return undefined
    }
    const a = Math.atan2(py, px)

    for (let k = 0; k < count; k++) {
      const theta = turn + (k * 2 * Math.PI) / count
      const along = d * Math.cos(a - theta)
      const across = d * Math.sin(a - theta)
      const width = half * (1 - (along - inner) / length)

      if (along >= inner && Math.abs(across) <= width) {
        return across < 0 ? light : dark
      }
    }

    return undefined
  })

  return canvas
}

// ---- The Dyson sphere -------------------------------------------------------

const RING_R = 31
const VIEW_TILT = (18 * Math.PI) / 180
const INCLINE = (62 * Math.PI) / 180
const DYSON_FRAMES = 6

type Point = { x: number; y: number; z: number }

/** A point of ring `ring` (0 to 2 inclined, 3 the girdle) at angle `t`, the sphere turned `spin` about its axis. */
function ringPoint(ring: number, t: number, spin: number): Point {
  let x = Math.cos(t)
  let y = 0
  let z = Math.sin(t)
  let radius = RING_R

  if (ring < 3) {
    // Incline the ring about the depth axis.
    const ix = x * Math.cos(INCLINE) - y * Math.sin(INCLINE)
    const iy = x * Math.sin(INCLINE) + y * Math.cos(INCLINE)
    x = ix
    y = iy
    // Three rings a third of a turn apart, all turning together.
    const phi = spin + (ring * 2 * Math.PI) / 3
    const sx = x * Math.cos(phi) + z * Math.sin(phi)
    const sz = -x * Math.sin(phi) + z * Math.cos(phi)
    x = sx
    z = sz
  } else {
    radius = RING_R * 1.14
  }

  // Tip the whole sphere toward us.
  const ty = y * Math.cos(VIEW_TILT) - z * Math.sin(VIEW_TILT)
  const tz = y * Math.sin(VIEW_TILT) + z * Math.cos(VIEW_TILT)

  return { x: x * radius, y: ty * radius, z: tz }
}

/** The sphere's back and front halves, one frame of its turn. */
/** Whether a cell lies on the star's body, where a ring in front shows as a dark silhouette. */
const onStar = (x: number, y: number, r: number): boolean =>
  Math.hypot(x + 0.5, y + 0.5) <= polygonReach(12, r, Math.atan2(y + 0.5, x + 0.5), 0)

function dysonFrame(spin: number, u: number, r: number): { back: Canvas; front: Canvas } {
  const back = new Canvas()
  const front = new Canvas()
  const heat = Math.max(0, u - 0.6) / 0.4
  const lit = mix('#ead7ae', EMBER, heat * 0.6)
  const shade = mix('#b39d79', FLARE, heat * 0.45)
  const panel = mix('#fff1cf', '#ffd7a0', heat)
  const far = mix('#4a4467', '#6b3b4a', heat * 0.7)
  const silhouette = mix('#4a3a52', '#3a2030', heat)
  const silhouetteEdge = mix('#6e5a6a', '#5a2e32', heat)

  for (let ring = 0; ring < 3; ring++) {
    const samples = 720

    for (let i = 0; i < samples; i++) {
      const t = (i / samples) * 2 * Math.PI
      const p = ringPoint(ring, t, spin)
      const cx = Math.floor(p.x)
      const cy = Math.floor(p.y)
      const isPanel = Math.floor((i / samples) * 36) % 3 === 0

      if (p.z >= 0) {
        front.set(cx, cy, onStar(cx, cy, r) ? silhouette : p.x < 0 ? lit : shade)

        if (isPanel) {
          const len = Math.hypot(p.x, p.y) || 1
          const px = cx + Math.round(p.x / len)
          const py = cy + Math.round(p.y / len)
          front.set(px, py, onStar(px, py, r) ? silhouetteEdge : panel)
        }
      } else if (back.get(cx, cy) === undefined && front.get(cx, cy) === undefined) {
        back.set(cx, cy, far)
      }
    }
  }

  return { back, front }
}

// ---- Words in pixels --------------------------------------------------------

const GLYPHS: Record<string, string[]> = {
  '0': ['111', '101', '101', '101', '111'],
  '1': ['010', '110', '010', '010', '111'],
  '2': ['111', '001', '111', '100', '111'],
  '3': ['111', '001', '111', '001', '111'],
  '4': ['101', '101', '111', '001', '001'],
  '5': ['111', '100', '111', '001', '111'],
  '6': ['111', '100', '111', '101', '111'],
  '7': ['111', '001', '001', '001', '001'],
  '8': ['111', '101', '111', '101', '111'],
  '9': ['111', '101', '111', '001', '111'],
  '%': ['101', '001', '010', '100', '101'],
  '-': ['000', '000', '111', '000', '000'],
  '·': ['0', '0', '1', '0', '0'],
  ' ': ['0', '0', '0', '0', '0'],
  E: ['111', '100', '110', '100', '111'],
  K: ['101', '110', '100', '110', '101'],
  L: ['100', '100', '100', '100', '111'],
  Y: ['101', '101', '010', '010', '010'],
  P: ['110', '101', '110', '100', '100'],
  R: ['110', '101', '110', '101', '101'],
  V: ['101', '101', '101', '101', '010'],
  I: ['111', '010', '010', '010', '111'],
  W: ['10001', '10001', '10101', '10101', '01010'],
  H: ['101', '101', '111', '101', '101'],
  A: ['010', '101', '111', '101', '101'],
  S: ['111', '100', '111', '001', '111'],
  T: ['111', '010', '010', '010', '010'],
  C: ['111', '100', '100', '100', '111'],
  G: ['111', '100', '101', '101', '111'],
  N: ['1001', '1101', '1011', '1001', '1001'],
  '+': ['000', '010', '111', '010', '000'],
  '!': ['1', '1', '1', '0', '1'],
}

/** A line of words in a 3-by-5 pixel font, centred on x = 0. */
export function pixelText(text: string, color: string): Canvas {
  const chars = [...text.toUpperCase()].map(c => GLYPHS[c] ?? GLYPHS[' '] ?? [])
  const width = chars.reduce((sum, g) => sum + (g[0]?.length ?? 0) + 1, -1)
  const canvas = new Canvas()
  let x = -Math.floor(width / 2)

  for (const glyph of chars) {
    glyph.forEach((row, y) => {
      ;[...row].forEach((bit, dx) => {
        if (bit === '1') {
          canvas.set(x + dx, y, color)
        }
      })
    })
    x += (glyph[0]?.length ?? 0) + 1
  }

  return canvas
}

// ---- The whole sun ----------------------------------------------------------

/** The stepped glow on the sky behind the sun, in big pixels. */
export function sunGlow(motion: Motion, u: number, cx: number, cy: number): string {
  const r = (5 + 21 * u) * P
  const bands = [4.6, 3.4, 2.5, 1.8]
    .map((k, i) => {
      const cells = Math.round((r * k + 40) / 8)

      return `<path d="${discPath(cells)}" fill="${mix('#0d0b2e', '#3a2668', 0.2 + i * 0.22 + u * 0.2)}" opacity="${0.45 + i * 0.12}"/>`
    })
    .join('')
  const period = 8 - 4.5 * u
  const name = motion.keyframes('glow', '0%,100%{opacity:1}50%{opacity:.82}')

  return `<g transform="translate(${cx} ${cy}) scale(8)"><g style="animation:${name} ${period.toFixed(1)}s steps(3,end) infinite;animation-delay:${motion.at(period)}">${bands}</g></g>`
}

/** The star, its Dyson sphere and the words under it. */
export function sun(motion: Motion, u: number, label: string, cx: number, cy: number): string {
  const r = Math.round(5 + 21 * u)
  const count = 8 + 4 * Math.floor(u * 4.99)
  const body = sprite(starBody(u, r), cx, cy, P)
  const rays = motion.frames(
    [sprite(starRays(u, r, 0), cx, cy, P), sprite(starRays(u, r, Math.PI / count), cx, cy, P)],
    5,
  )

  // The sphere turns a third of the way round in its frames, which repeats it exactly.
  const frames = Array.from({ length: DYSON_FRAMES }, (_, i) => dysonFrame((i / DYSON_FRAMES) * ((2 * Math.PI) / 3), u, r))
  // The girdle round its middle doesn't change as the sphere turns, so it's drawn once.
  const girdle = (() => {
    const back = new Canvas()
    const front = new Canvas()
    const heat = Math.max(0, u - 0.6) / 0.4

    for (let i = 0; i < 900; i++) {
      const t = (i / 900) * 2 * Math.PI
      const p = ringPoint(3, t, 0)
      const gx = Math.floor(p.x)
      const gy = Math.floor(p.y)

      for (const y of [gy, gy + 1]) {
        const lit = onStar(gx, y, r) ? mix('#4a3a52', '#3a2030', heat) : mix(p.x < 0 ? '#d9c49c' : '#a8916e', EMBER, heat * 0.5)
        ;(p.z >= 0 ? front : back).set(gx, y, p.z >= 0 ? lit : mix('#433d60', '#6b3b4a', heat * 0.7))
      }
    }

    return { back, front }
  })()

  const backs = motion.frames(frames.map(f => sprite(f.back, cx, cy, P)), 30)
  const fronts = motion.frames(frames.map(f => sprite(f.front, cx, cy, P)), 30)

  // Past 85%, pixel shards burst off it: the edge of a supernova.
  const shards = (count: number, color: string, delay: number, reach: number): string => {
    const name = motion.keyframes('shard', '0%{transform:translate(0,0);opacity:1}100%{transform:translate(var(--dx),var(--dy));opacity:0}')
    let out = ''

    for (let i = 0; i < count; i++) {
      const a = (i / count) * 2 * Math.PI + delay
      const sx = Math.round((Math.cos(a) * (r + 3)) * P / 4) * 4
      const sy = Math.round((Math.sin(a) * (r + 3)) * P / 4) * 4
      const dx = Math.round(Math.cos(a) * reach / 4) * 4
      const dy = Math.round(Math.sin(a) * reach / 4) * 4
      out += `<rect x="${cx + sx - 4}" y="${cy + sy - 4}" width="8" height="8" fill="${color}" opacity="0" style="--dx:${dx}px;--dy:${dy}px;animation:${name} 4.5s steps(9,end) infinite;animation-delay:${motion.at(4.5, delay * 2)}"/>`
    }

    return out
  }
  const burst = (u > 0.85 ? shards(16, CREAM, 0, 150) : '') + (u > 0.95 ? shards(20, FLARE, 1.1, 200) : '')

  const labelY = Math.max(RING_R + 4, r + 8 + Math.round(10 * u)) + 2
  const words = sprite(pixelText(label, '#f7f0e3'), cx, cy + labelY * P, P, ' opacity=".8"')

  return sprite(girdle.back, cx, cy, P) + backs + rays + body + burst + fronts + sprite(girdle.front, cx, cy, P) + words
}
