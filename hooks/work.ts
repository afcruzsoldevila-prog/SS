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

/** The refinery: a pixel station with solar wings, an intake and a tank that fills with light. */
function refinery(lit: boolean): string {
  const c = new Canvas()

  c.paint(-26, -3, -9, 3, (x, y) => (x % 3 === 0 ? '#2b2852' : y < 0 ? '#3d6fb8' : '#2a4f8c'))
  c.paint(9, -3, 26, 3, (x, y) => (x % 3 === 0 ? '#2b2852' : y < 0 ? '#3d6fb8' : '#2a4f8c'))
  c.paint(-9, -1, 9, 1, () => '#8a879f')
  c.paint(-6, -8, 6, 8, (x, y) => (Math.abs(x + 0.5) + Math.abs(y + 0.5) > 11 ? undefined : y < -5 ? '#d4d0df' : '#a7a4ba'))
  c.paint(-3, -5, 3, 5, (x, y) => (lit ? ((x + y) % 2 === 0 ? '#bff6ff' : '#5fd8f0') : '#1d2a44'))
  c.paint(-2, -12, 2, -8, (x, y) => (y === -12 ? '#5fd8f0' : '#6d6a85'))

  return sprite(c, 0, 0, P)
}

/**
 * The work layers for a phase begun `t` seconds ago. Positions in scene units:
 * the sun's centre and the refinery's.
 */
export function work(motion: Motion, phase: WorkPhase, t: number, ship: ShipName, sun: [number, number], plant: [number, number]): string {
  const [sx, sy] = sun
  const [px, py] = plant
  const park: [number, number] = [sx + 190, sy + 30]
  // The ship docks on the refinery's far (right) side, clear of the conversation.
  const dock: [number, number] = [px + 110, py - 30]
  const once = (name: string, body: string, seconds: number, start = 0, timing = 'ease-out'): string =>
    `animation:${motion.keyframes(name, body)} ${seconds}s ${timing} 1 both;animation-delay:${(start - t).toFixed(2)}s`
  const loop = (name: string, body: string, seconds: number, start = 0, timing = 'linear'): string =>
    `animation:${motion.keyframes(name, body)} ${seconds}s ${timing} infinite;animation-delay:${(start - t).toFixed(2)}s`

  // The halo that shows the ship is charged.
  const halo = (color: string): string =>
    `<g style="${loop('charge', '0%,100%{opacity:.35}50%{opacity:.9}', 0.8, 0, 'steps(2,end)')}"><circle r="46" fill="${color}" opacity=".18"/><circle r="28" fill="${color}" opacity=".3"/></g>`

  if (phase === 'harvest') {
    // Fly in from the left, park beside the sun, reel in sparkles, then loop around it fast.
    const arrive = once('ship-in', `from{transform:translate(${-300}px,${sy - 120}px)}to{transform:translate(${park[0]}px,${park[1]}px)}`, 1.6)
    const orbit =
      `<g style="${loop('orbx', `from{transform:translateX(${-2 * 190}px)}to{transform:translateX(0)}`, 1.2, 4, 'ease-in-out')};animation-direction:alternate">` +
      `<g style="${loop('orby', 'from{transform:translateY(-90px)}to{transform:translateY(90px)}', 1.2, 4.6, 'ease-in-out')};animation-direction:alternate">`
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

    return (
      `<g style="${stopSparkles}">${sparkles}</g>` +
      `<g style="${arrive}">${orbit}${halo('#ffd38f')}${shipSprite(motion, ship)}</g></g></g>`
    )
  }

  // Deliver: race to the refinery, pour energy in, the refinery lights up and works.
  const travel = once('ship-go', `from{transform:translate(${park[0]}px,${park[1]}px)}to{transform:translate(${dock[0]}px,${dock[1]}px)}`, 1.4, 0, 'cubic-bezier(.5,0,.3,1)')
  const pour = Array.from({ length: 10 }, (_, i) =>
    `<rect x="-3" y="-3" width="6" height="6" fill="${i % 2 === 0 ? '#bff6ff' : '#5fd8f0'}" opacity="0" style="${loop(
      'pour',
      `0%{transform:translate(${dock[0] - 30}px,${dock[1] + 10}px);opacity:0}10%{opacity:1}100%{transform:translate(${px}px,${py - 48}px);opacity:.2}`,
      0.9,
      1.4 + i * 0.09,
      'steps(6,end)',
    )}"/>`,
  ).join('')
  const station = motion.frames([refinery(false), refinery(true)], 1)

  return (
    `<g transform="translate(${px} ${py})"><circle r="70" fill="#5fd8f0" opacity=".08"/>${station}</g>` +
    pour +
    // Docked, the ship turns to face the refinery.
    `<g style="${travel}">${halo('#5fd8f0')}<g transform="scale(-1 1)">${shipSprite(motion, ship)}</g></g>`
  )
}
