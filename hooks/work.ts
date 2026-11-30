// The ship at work: while a prompt runs, the ship of the model answering flies
// to the sun, reels in sparkles of its energy, glows and loops around it at
// speed; once Claude starts thinking and writing it races to the refinery near
// Earth and pours glowing energy into it, which lights up and works.

import type { Motion } from './motion.js'
import { Canvas, sprite } from './pixel.js'
import { capitalShip, dart, fighter, scout } from './ships.js'
import { pixelText } from './sun.js'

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

/** A neon green portal: an upright pixel oval with a bright rim, a swirl of darker bands, small dark spots and pale bubbles. */
function portalArt(motion: Motion): string {
  const spots = [[-3, -8], [2, -4], [-4, 2], [3, 6], [0, 10], [-1, -1], [4, -10], [-5, 9]] as const
  const bubbles = [[-5, -11], [5, -7], [-6, 5], [5, 10], [2, -12]] as const
  const frame = (shift: number): string => {
    const c = new Canvas()

    c.paint(-8, -15, 8, 15, (x, y) => {
      const px = (x + 0.5) / 7.5
      const py = (y + 0.5) / 14.5
      const d = Math.hypot(px, py)

      if (d > 1) {
        return undefined
      }
      if (d > 0.86) {
        return '#39ff88'
      }
      if (bubbles.some(([bx, by]) => bx === x && by === y + shift)) {
        return '#f4ffd8'
      }
      if (spots.some(([sx, sy]) => (sx === x || sx + 1 === x) && sy === y - shift)) {
        return '#06301c'
      }
      // The swirl: bands that wind in toward the middle.
      const band = Math.sin(Math.atan2(py, px) * 2 + d * 9 + shift * 1.6)

      return d < 0.18 ? '#a8ffcf' : band > 0.35 ? '#5fe08f' : band > -0.3 ? '#1f8a5a' : '#0d5a3a'
    })

    return sprite(c, 0, 0, P)
  }

  return `<ellipse rx="52" ry="84" fill="#39ff88" opacity=".12"/>` + motion.frames([frame(0), frame(1), frame(2)], 0.9)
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
): { back: string; front: string; defs: string } {
  const [sx, sy] = sun
  const [px, py] = plant
  // The ship parks below the sun, in the open space left of the conversation.
  const park: [number, number] = [sx + 30, sy + 260]
  // The ship docks on the refinery's far (right) side, clear of the conversation.
  // Long ships dock closer, so their tails stay on screen.
  const reach = ship === 'capital' ? 130 : ship === 'fighter' ? 100 : ship === 'scout' ? 70 : 45
  const dock: [number, number] = [Math.min(px + 230, 1600 - reach - 10), py]
  const once = (name: string, body: string, seconds: number, start = 0, timing = 'ease-out'): string =>
    `animation:${motion.keyframes(name, body)} ${seconds}s ${timing} 1 both;animation-delay:${(start - t).toFixed(2)}s`
  const loop = (name: string, body: string, seconds: number, start = 0, timing = 'linear'): string =>
    `animation:${motion.keyframes(name, body)} ${seconds}s ${timing} infinite;animation-delay:${(start - t).toFixed(2)}s`

  // The ship and the portal are drawn once, as shared pieces, and reused wherever they show.
  const defs = `<g id="jobShip">${shipSprite(motion, ship)}</g><g id="jobPortal">${portalArt(motion)}</g>`
  const SHIP = '<use href="#jobShip"/>'
  const PORTAL = '<use href="#jobPortal"/>'

  // A portal at a spot, opening at `open` and closing at `close` seconds into the phase.
  const portal = (name: string, at: [number, number], open: number, close: number): string => {
    const total = close - open
    const grow = (0.35 / total) * 100
    const style = once(name, `0%{transform:scale(0)}${grow.toFixed(1)}%{transform:scale(1)}${(100 - grow).toFixed(1)}%{transform:scale(1)}100%{transform:scale(0)}`, total, open, 'linear')

    return `<g transform="translate(${at[0]} ${at[1]})"><g style="transform-box:view-box;transform-origin:0 0;${style}">${PORTAL}</g></g>`
  }
  // A ship shrinking into (or growing out of) a portal.
  const through = (name: string, from: number, to: number, start: number, seconds: number): string =>
    `transform-box:view-box;transform-origin:0 0;${once(name, `from{transform:scale(${from})}to{transform:scale(${to})}`, seconds, start, 'ease-in')}`

  // A thick energy beam from one point to another, its dashes flowing toward the far end.
  const beamLine = (from: [number, number], to: [number, number], color: string, core: string): string =>
    `<line x1="${from[0]}" y1="${from[1]}" x2="${to[0]}" y2="${to[1]}" stroke="${color}" stroke-width="16" opacity=".35"/>` +
    `<line x1="${from[0]}" y1="${from[1]}" x2="${to[0]}" y2="${to[1]}" stroke="${core}" stroke-width="6" stroke-dasharray="14 10" style="${loop('flow', 'from{stroke-dashoffset:0}to{stroke-dashoffset:-48}', 0.5, 0, 'steps(4,end)')}"/>`
  // A pixel charge bar with a label above a spot, filling over `seconds` from `start`.
  const chargeBar = (at: [number, number], label: string, color: string, start: number, seconds: number, repeat?: number): string => {
    const fill = repeat === undefined
      ? once('fill', 'from{transform:scaleX(0)}to{transform:scaleX(1)}', seconds, start, 'steps(8,end)')
      : loop('fill-loop', `0%{transform:scaleX(0)}${((start / repeat) * 100).toFixed(2)}%{transform:scaleX(0)}${(((start + seconds) / repeat) * 100).toFixed(2)}%{transform:scaleX(1)}100%{transform:scaleX(1)}`, repeat, 0, 'steps(40,end)')

    return (
      `<g transform="translate(${at[0]} ${at[1]})">` +
      `<rect x="-42" y="-6" width="84" height="12" fill="#06061c" stroke="${color}" stroke-width="2"/>` +
      `<rect x="-38" y="-2" width="76" height="4" fill="${color}" style="transform-box:fill-box;transform-origin:0 0;${fill}"/>` +
      `<g style="${loop('label-blink', '0%,100%{opacity:1}50%{opacity:.4}', 1.2, 0, 'steps(2,end)')}">${sprite(pixelText(label, color), 0, -36, P)}</g>` +
      `</g>`
    )
  }

  // The halo that shows the ship is charged.
  const halo = (color: string): string =>
    `<g style="${loop('charge', '0%,100%{opacity:.35}50%{opacity:.9}', 0.8, 0, 'steps(2,end)')}"><circle r="46" fill="${color}" opacity=".18"/><circle r="28" fill="${color}" opacity=".3"/></g>`

  if (phase === 'harvest') {
    // Fly in from the left and park beside the sun while the sparkles stream in.
    // It comes out of a portal by the sun.
    const entry = portal('portal-in', park, 0, 1.6)
    const sparkles = beamLine([sx, sy], [park[0], park[1] - 20], '#ffd38f', '#fff3df') + chargeBar([park[0], park[1] - 70], 'HARVEST', '#ffd38f', 0.4, 3.6)
    const stopSparkles = once('spark-stop', '0%,99%{opacity:1}100%{opacity:0}', 4, 0, 'linear')
    const parked = once('parked', '0%,99%{opacity:1}100%{opacity:0}', 4, 0, 'linear')

    // Then, charged, a figure of eight in depth: in front right to left, behind left to right,
    // behind again right to left higher up, and in front left to right. The ship faces its way
    // and shrinks with distance; behind the sun, the copy drawn under the sun shows instead.
    const stops: [number, number, number, number, number][] = [
      [0, sx + 170, sy + 120, 1, -1],
      [22, sx - 100, sy + 150, 1, -1],
      [30, sx - 120, sy + 60, 0.75, 1],
      [45, sx + 160, sy - 40, 0.5, 1],
      [52, sx + 180, sy - 80, 0.45, -1],
      [67, sx - 100, sy - 100, 0.45, -1],
      [75, sx - 120, sy + 20, 0.75, 1],
      [95, sx + 150, sy + 150, 1, 1],
      [100, sx + 170, sy + 120, 1, -1],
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
      `<g opacity="0" style="${notYet}"><g style="${show}"><g style="${flight}">${halo('#ffd38f')}${SHIP}</g></g></g>`

    return {
      defs,
      back: flyer(showBack),
      front:
        `<g style="${stopSparkles}">${sparkles}</g>` +
        entry +
        `<g style="${parked}"><g transform="translate(${park[0]} ${park[1]})"><g style="${through('ship-out-sun', 0, 1, 0.3, 0.7)}">${halo('#ffd38f')}${SHIP}</g></g></g>` +
        flyer(showFront),
    }
  }

  // Deliver, as a 20-second routine that repeats while Claude answers: portal in at
  // the forge and feed it (the forge beams light to the conversation), portal out to
  // hunt asteroids below the sun, portal back to the sun for more sparkles, repeat.
  const L = 20
  const pc = (sec: number): string => `${((sec / L) * 100).toFixed(2)}%`
  const cycle = (name: string, body: string, timing = 'linear'): string =>
    `animation:${motion.keyframes(name, body)} ${L}s ${timing} infinite;animation-delay:${(-t).toFixed(2)}s`
  const window = (name: string, on: number, off: number): string =>
    cycle(name, `0%{opacity:0}${pc(on)}{opacity:1}${pc(off)}{opacity:0}100%{opacity:0}`, 'steps(1,end)')
  const grow = (name: string, inAt: number, outAt: number): string =>
    `transform-box:view-box;transform-origin:0 0;` +
    cycle(name, `0%{transform:scale(0)}${pc(inAt)}{transform:scale(0)}${pc(inAt + 0.6)}{transform:scale(1)}${pc(outAt)}{transform:scale(1)}${pc(outAt + 0.6)}{transform:scale(0)}100%{transform:scale(0)}`)
  const gate = (name: string, at: [number, number], open: number, close: number): string =>
    `<g transform="translate(${at[0]} ${at[1]})"><g style="transform-box:view-box;transform-origin:0 0;${cycle(
      name,
      `0%{transform:scale(0)}${pc(open)}{transform:scale(0)}${pc(open + 0.35)}{transform:scale(1)}${pc(close - 0.35)}{transform:scale(1)}${pc(close)}{transform:scale(0)}100%{transform:scale(0)}`,
    )}">${PORTAL}</g></g>`

  const shipArt = SHIP
  const station = forge(motion)
  const huntStart: [number, number] = [140, 500]
  const huntEnd: [number, number] = [120, 700]
  const rockA: [number, number] = [430, 770]
  const rockB: [number, number] = [80, 880]

  // At the forge, 0 to 5.6 s: feeding, with energy dripping in and a beam to the conversation.
  const atForge =
    `<g transform="translate(${dock[0]} ${dock[1]})"><g style="${grow('d-forge', 0.3, 5)}">${halo('#5fd8f0')}<g transform="scale(-1 1)">${shipArt}</g></g></g>`
  // The energy flowing from the ship into the forge, and the forge's gauge filling.
  const gaugeR = 104
  const gaugeLen = Math.round(2 * Math.PI * gaugeR)
  const pour =
    beamLine([dock[0] - 30, dock[1]], [px + 124, py], '#5fd8f0', '#e6fdff') +
    `<circle cx="${px}" cy="${py}" r="${gaugeR}" fill="none" stroke="#5fd8f0" stroke-width="8" stroke-dasharray="${gaugeLen}" transform="rotate(-90 ${px} ${py})" style="${cycle('gauge', `0%{stroke-dashoffset:${gaugeLen}}${pc(1)}{stroke-dashoffset:${gaugeLen}}${pc(5)}{stroke-dashoffset:0}100%{stroke-dashoffset:0}`, 'steps(24,end)')}"/>` +
    `<circle cx="${px}" cy="${py}" r="30" fill="#bff6ff" style="${loop('core-flare', '0%,100%{opacity:.15}50%{opacity:.55}', 0.6, 0, 'steps(2,end)')}"/>` +
    `<g style="${loop('label-blink', '0%,100%{opacity:1}50%{opacity:.4}', 1.2, 0, 'steps(2,end)')}">${sprite(pixelText('CHARGING', '#5fd8f0'), px, py - 150, P)}</g>`
  // The forge's beam toward the conversation: thick and bright, ending in an impact glow at the panel's edge.
  const beamCells = new Canvas()
  for (let x = 0; x < 50; x++) {
    const y = Math.round(x * 0.1)
    beamCells.set(-x - 30, y - 1, '#5fd8f088')
    beamCells.set(-x - 30, y, x % 4 === 0 ? '#ffffff' : '#bff6ff')
    beamCells.set(-x - 30, y + 1, '#5fd8f0')
    beamCells.set(-x - 30, y + 2, '#5fd8f088')
  }
  const impact: [number, number] = [px - 80 * P, py + 20]
  const beam =
    `<g opacity="0" style="${window('d-beam', 1.2, 5)}">` +
    `<g transform="translate(${px} ${py})"><g style="${loop('beam-pulse', '0%,100%{opacity:.6}50%{opacity:1}', 0.8, 0, 'steps(2,end)')}">${sprite(beamCells, 0, 0, P)}</g></g>` +
    `<g style="${loop('impact', '0%,100%{opacity:.5}50%{opacity:1}', 0.8, 0, 'steps(2,end)')}">` +
    `<circle cx="${impact[0]}" cy="${impact[1]}" r="90" fill="#5fd8f0" opacity=".14"/><circle cx="${impact[0]}" cy="${impact[1]}" r="52" fill="#5fd8f0" opacity=".25"/><circle cx="${impact[0]}" cy="${impact[1]}" r="22" fill="#e6fdff" opacity=".7"/>` +
    `</g></g>`

  // Hunting, 6.2 to 13.2 s: across the open space below the sun, two shots, two bursts.
  const hunt = cycle(
    'd-hunt',
    `0%{transform:translate(${huntStart[0]}px,${huntStart[1]}px)}${pc(6.8)}{transform:translate(${huntStart[0]}px,${huntStart[1]}px)}` +
      `${pc(9)}{transform:translate(380px,640px)}${pc(9.1)}{transform:translate(380px,640px) scale(-1,1)}` +
      `${pc(11)}{transform:translate(180px,820px) scale(-1,1)}${pc(12.6)}{transform:translate(${huntEnd[0]}px,${huntEnd[1]}px) scale(-1,1)}100%{transform:translate(${huntEnd[0]}px,${huntEnd[1]}px) scale(-1,1)}`,
    'ease-in-out',
  )
  const hunter = `<g style="${hunt}"><g style="${grow('d-hunter', 6.2, 12.6)}">${shipArt}</g></g>`
  const laser = (name: string, from: [number, number], to: [number, number], at: number): string =>
    `<line x1="${from[0]}" y1="${from[1]}" x2="${to[0]}" y2="${to[1]}" stroke="#ff5a7a" stroke-width="4" opacity="0" style="${window(name, at, at + 0.3)}"/>`
  const rock = (at: [number, number], seed: number): string => {
    const c = new Canvas().paint(-4, -4, 4, 4, (x, y) => (Math.hypot(x + 0.5, y + 0.5) + ((x * 7 + y * 3 + seed) % 3) * 0.3 < 4 ? ((x + y) % 3 === 0 ? '#5f5a8a' : '#3e3a66') : undefined))

    return sprite(c, at[0], at[1], P)
  }
  const burst = (name: string, at: [number, number], hitAt: number): string =>
    [0, 1, 2, 3].map(k => {
      const a = (k / 4) * 2 * Math.PI + 0.4
      const dx = Math.round(Math.cos(a) * 40)
      const dy = Math.round(Math.sin(a) * 40)

      return `<rect x="${at[0] - 4}" y="${at[1] - 4}" width="8" height="8" fill="${k % 2 === 0 ? '#ffd38f' : '#ec6a45'}" opacity="0" style="${cycle(
        `${name}${k}`,
        `0%{opacity:0;transform:translate(0,0)}${pc(hitAt)}{opacity:1;transform:translate(0,0)}${pc(hitAt + 1)}{opacity:0;transform:translate(${dx}px,${dy}px)}100%{opacity:0}`,
        'steps(5,end)',
      )}"/>`
    }).join('')
  const targets =
    `<g style="${window('d-rockA', 0, 9)}">${rock(rockA, 1)}</g>` +
    `<g style="${window('d-rockB', 0, 11.2)}">${rock(rockB, 2)}</g>` +
    laser('d-laserA', [400, 650], rockA, 8.7) +
    laser('d-laserB', [170, 830], rockB, 10.9) +
    burst('d-burstA', rockA, 9) +
    burst('d-burstB', rockB, 11.2)

  // Back at the sun, 14 to 18.4 s, reeling in more sparkles.
  const atSun = `<g transform="translate(${park[0]} ${park[1]})"><g style="${grow('d-sun', 13.8, 18.4)}">${halo('#ffd38f')}${shipArt}</g></g>`
  const moreSparkles =
    `<g opacity="0" style="${window('d-sparks', 14.6, 18.2)}">` +
    beamLine([sx, sy], [park[0], park[1] - 20], '#ffd38f', '#fff3df') +
    chargeBar([park[0], park[1] - 70], 'HARVEST', '#ffd38f', 14.6, 3.6, L) +
    `</g>`

  const gates =
    gate('g-dock-in', dock, 0, 1.2) +
    gate('g-dock-out', dock, 4.8, 6) +
    gate('g-hunt-in', huntStart, 5.8, 7) +
    gate('g-hunt-out', huntEnd, 12.2, 13.6) +
    gate('g-sun-in', park, 13.4, 14.6) +
    gate('g-sun-out', park, 18, 19.4)

  return {
    defs,
    back: '',
    front:
      `<g transform="translate(${px} ${py})">${station}</g>` +
      beam +
      `<g opacity="0" style="${window('d-pour', 1, 5)}">${pour}</g>` +
      targets +
      gates +
      atForge +
      hunter +
      atSun +
      moreSparkles,
  }
}
