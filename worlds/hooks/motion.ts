// Motion for one drawing of the scene: every animation's phase comes from the
// clock, so a redraw picks up where the last one was. Keyframes are collected as
// the pieces ask for them and written out once.

const round = (value: number, places: number): string => String(Math.round(value * 10 ** places) / 10 ** places)

export class Motion {
  private readonly rules = new Map<string, string>()

  constructor(private readonly seconds: number) {}

  /** A negative delay that puts a motion of `period` seconds where the clock says, `offset` seconds on. */
  at(period: number, offset = 0): string {
    const local = (((this.seconds + offset) % period) + period) % period

    return `${round(-local, 2)}s`
  }

  /** Keeps a keyframes rule, once, and gives back its name. */
  keyframes(name: string, body: string): string {
    this.rules.set(name, `@keyframes ${name}{${body}}`)

    return name
  }

  /** Every keyframes rule asked for. */
  css(): string {
    return [...this.rules.values()].join('')
  }

  /**
   * Shows the frames one at a time, each for `period / frames.length` seconds,
   * like an old game's sprite animation. The first frame shows when motion is off.
   */
  frames(frames: readonly string[], period: number, offset = 0): string {
    const count = frames.length
    const name = this.keyframes(`fr${count}`, `0%{opacity:1}${round(100 / count, 3)}%{opacity:0}100%{opacity:0}`)

    return frames
      .map(
        (frame, i) =>
          `<g opacity="${i === 0 ? 1 : 0}" style="animation:${name} ${period}s steps(1,end) infinite;animation-delay:${this.at(period, offset - (i * period) / count)}">${frame}</g>`,
      )
      .join('')
  }

  /**
   * A short performance on a timeline: `frames` are [seconds into the show, css]
   * pairs, the show playing once every `cycle` seconds from `start`. The last
   * frame holds until the cycle comes round. Gives back the style to put on the
   * element. A frame's css may set `animation-timing-function` for the stretch
   * after it, for cartoon overshoots and snaps.
   */
  show(name: string, cycle: number, start: number, frames: readonly (readonly [number, string])[]): string {
    const last = frames[frames.length - 1]?.[1] ?? ''
    const body = frames.map(([s, css]) => `${round((s / cycle) * 100, 5)}%{${css}}`).join('') + `100%{${last.replace(/animation-timing-function:[^;]*;?/, '')}}`
    this.keyframes(name, body)

    return `animation:${name} ${cycle}s linear infinite;animation-delay:${this.at(cycle, -start)}`
  }

  /**
   * A one-off reaction: plays `body` once over `duration` seconds, as if it
   * started `elapsed` seconds ago, then holds its last frame. Gives back the style.
   */
  once(name: string, duration: number, elapsed: number, body: string): string {
    this.keyframes(name, body)

    return `animation:${name} ${duration}s linear 1 both;animation-delay:${round(-Math.min(elapsed, duration), 2)}s`
  }

  /**
   * A looping motion phased from the clock: `animation` css of `period` seconds,
   * `offset` seconds on. Gives back the style.
   */
  loop(name: string, period: number, body: string, offset = 0, timing = 'linear'): string {
    this.keyframes(name, body)

    return `animation:${name} ${period}s ${timing} infinite;animation-delay:${this.at(period, offset)}`
  }

  /**
   * A visitor: hidden, then crossing from `from` to `to` (in scene units) during
   * [start, start + duration) of a `cycle`-second loop, in `steps` jumps of a few
   * pixels each, then hidden again. Hidden when motion is off.
   */
  visit(name: string, inner: string, cycle: number, start: number, duration: number, from: [number, number], to: [number, number]): string {
    const end = (duration / cycle) * 100
    const steps = Math.max(1, Math.round(Math.max(Math.abs(to[0] - from[0]), Math.abs(to[1] - from[1])) / 4))
    const a = `translate(${from[0]}px,${from[1]}px)`
    const b = `translate(${to[0]}px,${to[1]}px)`
    this.keyframes(
      name,
      `0%{transform:${a};opacity:1}${round(end, 3)}%{transform:${b};opacity:1}${round(end + 0.01, 3)}%{transform:${b};opacity:0}100%{transform:${b};opacity:0}`,
    )

    return `<g opacity="0" style="animation:${name} ${cycle}s steps(${steps},end) infinite;animation-delay:${this.at(cycle, -start)}">${inner}</g>`
  }
}
