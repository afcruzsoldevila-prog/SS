// The bodies that come and go, in pixels, each drawn around 0,0 in scene units
// (so a visitor's crossing can move it): a ringed planet with moons, a black
// hole, Andromeda, a small spiral, asteroids and a comet. Lit from the upper left.

import type { Motion } from './motion.js'
import { Canvas, inDisc, ramp, seeded, sprite } from './pixel.js'

const P = 4
const LIGHT = [-0.6, -0.55, 0.58] as const

function shadeOf(x: number, y: number, r: number): number {
  const nx = (x + 0.5) / r
  const ny = (y + 0.5) / r

  return nx * LIGHT[0] + ny * LIGHT[1] + Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)) * LIGHT[2]
}

/** Cells along an ellipse (rx, ry) tilted by `tilt`, split into the far (top) and near (bottom) halves. */
function ellipseCells(rx: number, ry: number, tilt: number, thickness: number, each: (x: number, y: number, near: boolean, t: number) => void): void {
  const samples = Math.ceil(rx * 14)

  for (let i = 0; i < samples; i++) {
    const t = (i / samples) * 2 * Math.PI

    for (let k = 0; k < thickness; k++) {
      const ex = (rx - k * 0.9) * Math.cos(t)
      const ey = (ry - k * 0.25) * Math.sin(t)
      const x = ex * Math.cos(tilt) - ey * Math.sin(tilt)
      const y = ex * Math.sin(tilt) + ey * Math.cos(tilt)
      each(Math.floor(x), Math.floor(y), Math.sin(t) > 0, t)
    }
  }
}

// ---- The ringed planet ------------------------------------------------------

export function ringedPlanet(motion: Motion): string {
  const r = 15
  const tilt = (-14 * Math.PI) / 180
  const bands = ['#f1dfbd', '#e2bf8c', '#ead2a8', '#d4a272', '#e8cfa2', '#c98f63']
  const body = new Canvas().paint(-r, -r, r, r, (x, y) => {
    if (!inDisc(x, y, r)) {
      return undefined
    }
    const band = bands[Math.floor(((y + r) / (2 * r)) * bands.length + Math.sin(x * 0.3) * 0.2)] ?? '#e2bf8c'
    const l = shadeOf(x, y, r)

    return ramp(['#2a2140', '#6e5a5a', band], (l + 0.3) / 1.0, x, y, 0.4)
  })
  const back = new Canvas()
  const front = new Canvas()
  const rings = [
    { rx: 36, color: '#efe2c4', thick: 2 },
    { rx: 32.5, color: '#0b0a28', thick: 1 },
    { rx: 30.5, color: '#d9bd8e', thick: 3 },
    { rx: 26, color: '#b08a62', thick: 2 },
  ]

  for (const ring of rings) {
    ellipseCells(ring.rx, ring.rx * 0.24, tilt, ring.thick, (x, y, near) => {
      if (near) {
        front.set(x, y, ring.color)
      } else if (!inDisc(x, y, r)) {
        back.set(x, y, ring.color)
      }
    })
  }

  // The rings tip slowly back and forth.
  const wobble = motion.keyframes('wobble', '0%,100%{transform:rotate(-1.2deg) scaleY(.92)}50%{transform:rotate(1.2deg) scaleY(1.08)}')
  const wob = (inner: string): string =>
    `<g style="transform-box:view-box;transform-origin:0 0;animation:${wobble} 46s steps(12,end) infinite;animation-delay:${motion.at(46)}">${inner}</g>`

  // Two moons, out on their own orbits.
  const moonlet = (name: string, rad: number, color: string, ax: number, ay: number, period: number): string => {
    const c = new Canvas().paint(-rad, -rad, rad, rad, (x, y) =>
      inDisc(x, y, rad) ? ramp(['#1d1c30', '#5a5568', color], (shadeOf(x, y, rad) + 0.3) / 1.2, x, y, 0.5) : undefined,
    )
    const mx = motion.keyframes(`${name}x`, `from{transform:translateX(${-2 * ax}px)}to{transform:translateX(0)}`)
    const my = motion.keyframes(`${name}y`, `from{transform:translateY(${-ay}px)}to{transform:translateY(${ay}px)}`)

    return (
      `<g style="animation:${mx} ${period / 2}s ease-in-out infinite alternate;animation-delay:${motion.at(period, -period / 4)}">` +
      `<g style="animation:${my} ${period / 2}s ease-in-out infinite alternate;animation-delay:${motion.at(period)}">${sprite(c, ax, 0, P)}</g></g>`
    )
  }

  return (
    wob(sprite(back, 0, 0, P)) +
    sprite(body, 0, 0, P) +
    wob(sprite(front, 0, 0, P)) +
    moonlet('m1', 3, '#f3dcb5', 200, 50, 96) +
    moonlet('m2', 2, '#cfc8ff', 236, 64, 150)
  )
}

// ---- The black hole ---------------------------------------------------------

export function blackHole(motion: Motion): string {
  const rh = 7
  const tilt = (-8 * Math.PI) / 180
  const disk = [
    { rx: 12, color: '#ec6a45', thick: 2 },
    { rx: 15.5, color: '#f5a55a', thick: 2 },
    { rx: 19.5, color: '#f3dcb5', thick: 2 },
    { rx: 24, color: '#fff3df99', thick: 1 },
  ]
  const back = new Canvas()
  const front = new Canvas()

  for (const ring of disk) {
    ellipseCells(ring.rx, ring.rx * 0.26, tilt, ring.thick, (x, y, near) => {
      ;(near ? front : back).set(x, y, ring.color)
    })
  }

  // The far side of the disk, bent up over the top by the hole's pull.
  const lensed = new Canvas()
  disk.slice(0, 3).forEach((ring, k) => {
    const rad = rh + 2.5 + k * 1.6

    for (let i = 0; i <= 80; i++) {
      const a = Math.PI + (i / 80) * Math.PI
      lensed.set(Math.floor(rad * Math.cos(a)), Math.floor(rad * 0.95 * Math.sin(a)), ring.color)
    }
  })

  const hole = new Canvas().paint(-rh - 1, -rh - 1, rh + 1, rh + 1, (x, y) =>
    inDisc(x, y, rh) ? '#010108' : inDisc(x, y, rh + 1) ? '#fff3df' : undefined,
  )

  // Hot spots streaming round the disk.
  const spots = Array.from({ length: 4 }, (_, f) => {
    const c = new Canvas()

    for (let k = 0; k < 6; k++) {
      const t = (k / 6) * 2 * Math.PI + (f / 4) * (Math.PI / 3)
      const rx = 13.5 + (k % 3) * 3.5
      const ex = rx * Math.cos(t)
      const ey = rx * 0.26 * Math.sin(t)
      c.set(Math.floor(ex * Math.cos(tilt) - ey * Math.sin(tilt)), Math.floor(ex * Math.sin(tilt) + ey * Math.cos(tilt)), '#ffffff')
    }

    return sprite(c, 0, 0, P)
  })

  const glow = `<circle r="150" fill="#cfc8ff" opacity=".03"/><circle r="105" fill="#cfc8ff" opacity=".04"/>`

  return glow + sprite(back, 0, 0, P) + sprite(lensed, 0, 0, P) + sprite(hole, 0, 0, P) + sprite(front, 0, 0, P) + motion.frames(spots, 2.4)
}

// ---- Andromeda --------------------------------------------------------------

export function andromeda(): string {
  const angle = (-28 * Math.PI) / 180
  const colors = ['#1d1a5a', '#2c2876', '#4a4492', '#8c84bd', '#e9d8b8', '#fff3df']
  const canvas = new Canvas().paint(-60, -34, 60, 34, (x, y) => {
    const px = x + 0.5
    const py = y + 0.5
    const u = px * Math.cos(angle) + py * Math.sin(angle)
    const v = -px * Math.sin(angle) + py * Math.cos(angle)
    const d = Math.hypot(u / 58, v / 15)

    if (d > 1) {
      return undefined
    }

    return ramp(colors, 1 - d, x, y, 0.35)
  })
  // Two companions.
  canvas.set(10, 12, '#f3dcb5')
  canvas.set(11, 12, '#f3dcb5')
  canvas.set(10, 13, '#e9d8b8')
  canvas.set(-18, -24, '#cfc8ff')
  canvas.set(-17, -24, '#8c84bd')

  return sprite(canvas, 0, 0, P, ' opacity=".9"')
}

// ---- A small spiral, face on ------------------------------------------------

export function pinwheel(motion: Motion): string {
  const frames = Array.from({ length: 4 }, (_, f) => {
    const c = new Canvas()

    for (let arm = 0; arm < 3; arm++) {
      for (let i = 2; i <= 26; i++) {
        const theta = i * 0.2 + (arm * 2 * Math.PI) / 3 + (f / 4) * ((2 * Math.PI) / 3)
        const r = 1.4 * Math.exp(0.33 * i * 0.2)
        c.set(Math.floor(r * Math.cos(theta)), Math.floor(r * Math.sin(theta)), i < 12 ? '#fff3df' : i < 20 ? '#cfc8ffcc' : '#8c84bd99')
      }
    }
    c.set(0, 0, '#ffffff')
    c.set(-1, 0, '#fff3df')
    c.set(0, -1, '#fff3df')
    c.set(-1, -1, '#fff3df')

    return sprite(c, 0, 0, P)
  })

  return `<circle r="70" fill="#cfc8ff" opacity=".05"/><circle r="40" fill="#cfc8ff" opacity=".06"/>` + motion.frames(frames, 36)
}

// ---- Asteroids --------------------------------------------------------------

/** One rock, tumbling a quarter turn at a time about its middle. */
export function asteroid(motion: Motion, seed: number, size: number): string {
  const random = seeded(seed)
  const sides = 7
  const verts = Array.from({ length: sides }, (_, k) => {
    const a = (k / sides) * 2 * Math.PI + random() * 0.5

    return { a, r: size * (0.7 + random() * 0.3) }
  })
  const reach = (a: number): number => {
    for (let k = 0; k < sides; k++) {
      const v0 = verts[k]
      const v1 = verts[(k + 1) % sides]

      if (v0 === undefined || v1 === undefined) {
        continue
      }
      const a1 = k === sides - 1 ? v1.a + 2 * Math.PI : v1.a
      const aa = a < v0.a ? a + 2 * Math.PI : a

      if (aa >= v0.a && aa < a1) {
        return v0.r + ((v1.r - v0.r) * (aa - v0.a)) / (a1 - v0.a)
      }
    }

    return size * 0.8
  }
  const rock = new Canvas().paint(-size, -size, size, size, (x, y) => {
    const px = x + 0.5
    const py = y + 0.5
    const d = Math.hypot(px, py)
    const edge = reach(((Math.atan2(py, px) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI))

    if (d > edge) {
      return undefined
    }
    const light = (-px - py) / (size * 1.6) + 0.45

    return d > edge - 1 ? '#1a1838' : ramp(['#24213f', '#3e3a66', '#5f5a8a', '#8d86ad'], light, x, y, 0.5)
  })
  const period = 24 + Math.round(random() * 40)
  const isClockwise = random() < 0.5
  const spin = motion.keyframes(isClockwise ? 'tumble' : 'tumbleR', `to{transform:rotate(${isClockwise ? '' : '-'}360deg)}`)

  return `<g style="transform-box:view-box;transform-origin:0 0;animation:${spin} ${period}s steps(4,end) infinite;animation-delay:${motion.at(period, seed)}">${sprite(rock, 0, 0, P)}</g>`
}

// ---- The comet --------------------------------------------------------------

/** A comet heading along dx,dy, its tail trailing straight back in pixels. */
export function comet(dx: number, dy: number): string {
  const len = Math.hypot(dx, dy) || 1
  const ux = dx / len
  const uy = dy / len
  const c = new Canvas()

  for (let i = 40; i >= 0; i--) {
    const spread = Math.floor(i / 12)

    for (let k = -spread; k <= spread; k++) {
      if ((i + k) % 2 !== 0 && i > 10) {
        continue
      }
      const x = Math.round(-i * ux - k * uy)
      const y = Math.round(-i * uy + k * ux)
      c.set(x, y, i < 5 ? '#fff3df' : i < 15 ? '#f3dcb5cc' : i < 27 ? '#f5a55a88' : '#ec6a4555')
    }
  }
  c.set(0, 0, '#ffffff')
  c.set(1, 0, '#ffffff')
  c.set(0, 1, '#ffffff')
  c.set(1, 1, '#ffffff')

  return sprite(c, 0, 0, P)
}

// ---- The other planets, small and far ---------------------------------------

type PlanetKind = 'mercury' | 'venus' | 'mars' | 'jupiter' | 'uranus' | 'neptune'

/** A small far planet, lit from the upper left, with the touch that tells it apart. */
export function smallPlanet(kind: PlanetKind): string {
  const looks: Record<PlanetKind, { r: number; colors: string[] }> = {
    mercury: { r: 4, colors: ['#1e1a24', '#5e5862', '#a9a19c', '#d6cfc8'] },
    venus: { r: 6, colors: ['#2e2218', '#8a6e48', '#d6bd8a', '#f3e3b8'] },
    mars: { r: 5, colors: ['#22100c', '#7a3020', '#c25a34', '#e8864e'] },
    jupiter: { r: 10, colors: ['#241a16', '#7a5a42', '#c9a37a', '#ecd8b8'] },
    uranus: { r: 7, colors: ['#102830', '#3d8e9c', '#86d0d8', '#c4eef0'] },
    neptune: { r: 7, colors: ['#0a1640', '#244aa8', '#4f7fe0', '#8fb4f6'] },
  }
  const { r, colors } = looks[kind]
  const c = new Canvas().paint(-r, -r, r, r, (x, y) => {
    if (!inDisc(x, y, r)) {
      return undefined
    }
    const l = shadeOf(x, y, r)
    let v = (l + 0.3) / 1.25

    if (kind === 'jupiter') {
      v += Math.sin((y + 0.5) * 1.3) * 0.12
      if (Math.hypot(x + 0.5 - 3, y + 0.5 - 3) < 1.6) {
        return '#c4563a'
      }
    }
    if (kind === 'mars' && y < -r + 2) {
      return '#f2eee8'
    }
    if (kind === 'neptune' && Math.hypot(x + 0.5 + 2, y + 0.5 - 1) < 1.3) {
      return '#0a1640'
    }

    return ramp(colors, v, x, y, 0.4)
  })

  // Uranus wears its faint ring on end.
  if (kind === 'uranus') {
    ellipseCells(4, 10, 0.2, 1, (x, y, near) => {
      if (near || !inDisc(x, y, r)) {
        c.set(x, y, '#c4eef088')
      }
    })
  }

  return sprite(c, 0, 0, P)
}
