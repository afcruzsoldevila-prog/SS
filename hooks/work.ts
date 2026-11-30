// The ship at work: while a prompt runs, the ship of the model answering flies
// to the sun, reels in sparkles of its energy, glows and loops around it at
// speed; once Claude starts thinking and writing it races to the refinery near
// Earth and pours glowing energy into it, which lights up and works.

import type { Motion } from './motion.js'
import { Canvas, sprite } from './pixel.js'
import { capitalShip, dart, fighter, scout } from './ships.js'

const P = 4

export type ShipName = 'capital' | 'fighter' | 'scout' | 'dart'
export type WorkPhase = 'harvest' | 'deliver'

/** Which ship flies for a model. */
export function shipFor(model: string): ShipName {
  const m = model.toLowerCase()

  return m.includes('fable') ? 'capital' : m.includes('opus') ? 'fighter' : m.includes('haiku') ? 'dart' : 'scout'
}

/** The ship, turned to face right and sized to fit beside the sun. */
function shipSprite(motion: Motion, ship: ShipName): string {
  switch (ship) {
    case 'capital':
      return `<g transform="scale(.6)">${capitalShip(motion)}</g>`
    case 'fighter':
      return `<g transform="rotate(90)">${fighter(motion)}</g>`
    case 'scout':
      return scout(motion)
    case 'dart':
      return `<g transform="scale(1.3)">${dart(motion)}</g>`
  }
}

/**
 * The orbital forge: a wheel station whose six spokes turn a frame at a time,
 * a rim of window lights and beacons, a reactor core at the hub, an intake arm
 * and antennas. Fed, its conduits light up along the spokes and the core blazes.
 */
function forge(motion: Motion): string {
  const R = 22
  const rim = new Canvas()

  // The wheel's rim, three cells thick, with lit windows.
  rim.paint(-R - 2, -R - 2, R + 2, R + 2, (x, y) => {
    const d = Math.hypot(x + 0.5, y + 0.5)

    if (d > R + 1 || d < R - 2) {
      return undefined
    }
    const a = Math.atan2(y + 0.5, x + 0.5)
    const window = d > R - 1 && d < R && Math.floor(((a + Math.PI) / (2 * Math.PI)) * 48) % 3 === 0

    return window ? '#ffe9b0' : d > R ? '#6d6a85' : d < R - 1 ? '#47445e' : '#a7a4ba'
  })
  // The intake arm reaching right toward the ship, and two antennas.
  rim.paint(R, -2, R + 9, 2, (x, y) => (x === R + 8 ? '#5fd8f0' : y === -2 ? '#c9c5d6' : '#8a879f'))
  for (let y = -R - 9; y < -R; y++) {
    rim.set(-3, y, '#b7aec9')
    rim.set(4, y + 3, '#b7aec9')
  }
  rim.set(-4, -R - 9, '#d8d4e4')
  rim.set(-2, -R - 9, '#d8d4e4')

  // The hub.
  const hub = new Canvas().paint(-6, -6, 6, 6, (x, y) => {
    const d = Math.hypot(x + 0.5, y + 0.5)

    return d > 6 ? undefined : d > 5 ? '#6d6a85' : d > 4 ? '#c9c5d6' : undefined
  })

  // Six spokes, turned 15 degrees each frame: the wheel repeats every 60.
  const spokes = (turn: number, fed: boolean): string => {
    const c = new Canvas()

    for (let k = 0; k < 6; k++) {
      const a = turn + (k * Math.PI) / 3

      for (let r = 5; r < R - 1; r++) {
        const x = Math.floor(r * Math.cos(a))
        const y = Math.floor(r * Math.sin(a))
        c.set(x, y, fed && r % 3 === 0 ? '#bff6ff' : '#8a879f')
        c.set(x + (Math.abs(Math.sin(a)) > 0.7 ? 1 : 0), y + (Math.abs(Math.sin(a)) > 0.7 ? 0 : 1), fed ? '#5fd8f0' : '#5d5a78')
      }
    }

    return sprite(c, 0, 0, P)
  }
  const turning = (fed: boolean): string =>
    motion.frames([0, 1, 2, 3].map(f => spokes((f * Math.PI) / 12, fed)), 6)

  // The reactor core, pulsing.
  const core = (level: number): string => {
    const c = new Canvas().paint(-4, -4, 4, 4, (x, y) => {
      const d = Math.hypot(x + 0.5, y + 0.5)

      return d > 4 ? undefined : d < 1.5 + level ? '#ffffff' : d < 2.5 + level ? '#bff6ff' : '#2f7fa8'
    })

    return sprite(c, 0, 0, P)
  }

  // Beacons on the rim, blinking in turn.
  const beacon = (k: number): string => {
    const c = new Canvas()
    const a = (k * Math.PI) / 2 + Math.PI / 4
    c.set(Math.floor((R + 1) * Math.cos(a)), Math.floor((R + 1) * Math.sin(a)), k % 2 === 0 ? '#ff5a4a' : '#5cc690')

    return sprite(c, 0, 0, P)
  }
  const beacons = [0, 1, 2, 3].map(k => motion.frames([beacon(k), '', '', ''], 2.4, k * 0.6)).join('')

  return (
    `<circle r="${(R + 10) * P}" fill="#5fd8f0" opacity=".05"/>` +
    // Idle: grey spokes and a dim core. Fed: lit conduits and a blazing core, swapping in and out.
    motion.frames([turning(false) + motion.frames([core(0), core(0.5)], 2), turning(true) + motion.frames([core(1), core(2)], 0.6)], 2) +
    sprite(rim, 0, 0, P) +
    sprite(hub, 0, 0, P) +
    beacons
  )
}

/** A neon green portal: an upright pixel oval with a bright rim and a swirling inside. */
function portalArt(motion: Motion): string {
  const frame = (shift: number): string => {
    const c = new Canvas()

    c.paint(-8, -15, 8, 15, (x, y) => {
      const d = Math.hypot((x + 0.5) / 7.5, (y + 0.5) / 14.5)

      if (d > 1) {
        return undefined
      }
      if (d > 0.84) {
        return '#39ff88'
      }
      if (d > 0.72) {
        return '#a8ffcf'
      }

      return (Math.floor(d * 6) + shift) % 2 === 0 ? '#0d5a3a' : '#1f8a5a'
    })

    return sprite(c, 0, 0, P)
  }

  return `<ellipse rx="52" ry="84" fill="#39ff88" opacity=".12"/>` + motion.frames([frame(0), frame(1)], 0.5)
}

/**
 * The work layers for a phase begun `t` seconds ago. Positions in scene units:
 * the sun's centre and the refinery's.
 */
export function work(
  motion: Motion,
  phase: WorkPhase,
  t: number,
  ship: ShipName,
  sun: [number, number],
  plant: [number, number],
): { back: string; front: string } {
  const [sx, sy] = sun
  const [px, py] = plant
  const park: [number, number] = [sx + 190, sy + 30]
  // The ship docks on the refinery's far (right) side, clear of the conversation.
  const dock: [number, number] = [px + 170, py]
  const once = (name: string, body: string, seconds: number, start = 0, timing = 'ease-out'): string =>
    `animation:${motion.keyframes(name, body)} ${seconds}s ${timing} 1 both;animation-delay:${(start - t).toFixed(2)}s`
  const loop = (name: string, body: string, seconds: number, start = 0, timing = 'linear'): string =>
    `animation:${motion.keyframes(name, body)} ${seconds}s ${timing} infinite;animation-delay:${(start - t).toFixed(2)}s`

  // A portal at a spot, opening at `open` and closing at `close` seconds into the phase.
  const portal = (name: string, at: [number, number], open: number, close: number): string => {
    const total = close - open
    const grow = (0.35 / total) * 100
    const style = once(name, `0%{transform:scale(0)}${grow.toFixed(1)}%{transform:scale(1)}${(100 - grow).toFixed(1)}%{transform:scale(1)}100%{transform:scale(0)}`, total, open, 'linear')

    return `<g transform="translate(${at[0]} ${at[1]})"><g style="transform-box:view-box;transform-origin:0 0;${style}">${portalArt(motion)}</g></g>`
  }
  // A ship shrinking into (or growing out of) a portal.
  const through = (name: string, from: number, to: number, start: number, seconds: number): string =>
    `transform-box:view-box;transform-origin:0 0;${once(name, `from{transform:scale(${from})}to{transform:scale(${to})}`, seconds, start, 'ease-in')}`

  // The halo that shows the ship is charged.
  const halo = (color: string): string =>
    `<g style="${loop('charge', '0%,100%{opacity:.35}50%{opacity:.9}', 0.8, 0, 'steps(2,end)')}"><circle r="46" fill="${color}" opacity=".18"/><circle r="28" fill="${color}" opacity=".3"/></g>`

  if (phase === 'harvest') {
    // Fly in from the left and park beside the sun while the sparkles stream in.
    // It comes out of a portal by the sun.
    const entry = portal('portal-in', park, 0, 1.6)
    const sparkles = Array.from({ length: 12 }, (_, i) => {
      const fly = loop(
        'sparkle',
        `0%{transform:translate(${sx}px,${sy}px);opacity:0}15%{opacity:1}100%{transform:translate(${park[0] - 40}px,${park[1]}px);opacity:.9}`,
        1.1,
        1.6 + i * 0.09,
        'steps(8,end)',
      )

      return `<rect x="-4" y="${-4 + ((i * 7) % 5) * 4 - 8}" width="8" height="8" fill="${i % 3 === 0 ? '#ffffff' : '#ffd38f'}" opacity="0" style="${fly}"/>`
    }).join('')
    const stopSparkles = once('spark-stop', '0%,99%{opacity:1}100%{opacity:0}', 4, 0, 'linear')
    const parked = once('parked', '0%,99%{opacity:1}100%{opacity:0}', 4, 0, 'linear')

    // Then, charged, a figure of eight in depth: in front right to left, behind left to right,
    // behind again right to left higher up, and in front left to right. The ship faces its way
    // and shrinks with distance; behind the sun, the copy drawn under the sun shows instead.
    const stops: [number, number, number, number, number][] = [
      [0, sx + 210, sy + 40, 1, -1],
      [22, sx - 210, sy + 70, 1, -1],
      [30, sx - 250, sy + 10, 0.75, 1],
      [45, sx + 230, sy - 50, 0.5, 1],
      [52, sx + 260, sy - 90, 0.45, -1],
      [67, sx - 220, sy - 100, 0.45, -1],
      [75, sx - 260, sy - 20, 0.75, 1],
      [95, sx + 200, sy + 80, 1, 1],
      [100, sx + 210, sy + 40, 1, -1],
    ]
    const path = motion.keyframes(
      'eight',
      stops.map(([p, x, y, k, f]) => `${p}%{transform:translate(${x}px,${y}px) scale(${(k * f).toFixed(2)},${k.toFixed(2)})}`).join(''),
    )
    const flight = `animation:${path} 7s ease-in-out infinite;animation-delay:${(4 - t).toFixed(2)}s`
    const showFront = `animation:${motion.keyframes('eight-front', '0%{opacity:1}30%{opacity:0}75%{opacity:1}100%{opacity:1}')} 7s steps(1,end) infinite;animation-delay:${(4 - t).toFixed(2)}s`
    const showBack = `animation:${motion.keyframes('eight-back', '0%{opacity:0}30%{opacity:1}75%{opacity:0}100%{opacity:0}')} 7s steps(1,end) infinite;animation-delay:${(4 - t).toFixed(2)}s`
    const notYet = once('flying', '0%,99%{opacity:0}100%{opacity:1}', 4, 0, 'linear')
    const flyer = (show: string): string =>
      `<g opacity="0" style="${notYet}"><g style="${show}"><g style="${flight}">${halo('#ffd38f')}${shipSprite(motion, ship)}</g></g></g>`

    return {
      back: flyer(showBack),
      front:
        `<g style="${stopSparkles}">${sparkles}</g>` +
        entry +
        `<g style="${parked}"><g transform="translate(${park[0]} ${park[1]})"><g style="${through('ship-out-sun', 0, 1, 0.3, 0.7)}">${halo('#ffd38f')}${shipSprite(motion, ship)}</g></g></g>` +
        flyer(showFront),
    }
  }

  // Deliver: race to the refinery, pour energy in, the refinery lights up and works.
  // Into a portal by the sun, out of another at the forge.
  const away = portal('portal-away', park, 0, 1.2) + portal('portal-here', dock, 0.7, 2.1)
  const pour = Array.from({ length: 10 }, (_, i) =>
    `<rect x="-3" y="-3" width="6" height="6" fill="${i % 2 === 0 ? '#bff6ff' : '#5fd8f0'}" opacity="0" style="${loop(
      'pour',
      `0%{transform:translate(${dock[0] - 40}px,${dock[1]}px);opacity:0}10%{opacity:1}100%{transform:translate(${px + 124}px,${py}px);opacity:.2}`,
      0.9,
      2 + i * 0.09,
      'steps(6,end)',
    )}"/>`,
  ).join('')
  const station = forge(motion)

  return {
    back: '',
    front:
    `<g transform="translate(${px} ${py})">${station}</g>` +
    pour +
    // Docked, the ship turns to face the refinery.
    away +
    `<g transform="translate(${park[0]} ${park[1]})"><g style="${through('ship-into', 1, 0, 0.2, 0.6)}">${shipSprite(motion, ship)}</g></g>` +
    `<g transform="translate(${dock[0]} ${dock[1]})"><g style="${through('ship-from', 0, 1, 1.1, 0.7)}">${halo('#5fd8f0')}<g transform="scale(-1 1)">${shipSprite(motion, ship)}</g></g></g>`
  }
}
