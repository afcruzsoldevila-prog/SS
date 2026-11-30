// A small pixel-art kit: a canvas of cells painted with colors, written out as
// compact SVG paths (each row's runs of one color drawn as 1-unit strokes), so a
// sprite stays crisp blocks however it is scaled.

export type Color = string

const OFF = 2048
const STRIDE = 4096

export class Canvas {
  private readonly cells = new Map<number, Color>()

  set(x: number, y: number, color: Color | undefined): void {
    const key = (y + OFF) * STRIDE + (x + OFF)

    if (color === undefined) {
      this.cells.delete(key)
    } else {
      this.cells.set(key, color)
    }
  }

  get(x: number, y: number): Color | undefined {
    return this.cells.get((y + OFF) * STRIDE + (x + OFF))
  }

  /** Paints each cell of the box [x0, x1) by [y0, y1) that `fn` gives a color. */
  paint(x0: number, y0: number, x1: number, y1: number, fn: (x: number, y: number) => Color | undefined): this {
    for (let y = y0; y < y1; y++) {
      for (let x = x0; x < x1; x++) {
        const color = fn(x, y)

        if (color !== undefined) {
          this.set(x, y, color)
        }
      }
    }

    return this
  }

  /** The cells as SVG paths, one per color. Draw them in a group with `fill="none" stroke-width="1"`. */
  paths(): string {
    const byColor = new Map<Color, number[]>()

    for (const [key, color] of this.cells) {
      const list = byColor.get(color)

      if (list === undefined) {
        byColor.set(color, [key])
      } else {
        list.push(key)
      }
    }

    let out = ''

    for (const [color, keys] of byColor) {
      keys.sort((a, b) => a - b)
      let d = ''
      let penX = 0
      let penY = 0

      for (let i = 0; i < keys.length; ) {
        const key = keys[i] ?? 0
        const y = Math.floor(key / STRIDE) - OFF
        const x = (key % STRIDE) - OFF
        let n = 1

        while (keys[i + n] === key + n) {
          n++
        }
        d += d === '' ? `M${x} ${y + 0.5}h${n}` : `m${x - penX} ${y - penY}h${n}`
        penX = x + n
        penY = y
        i += n
      }
      out += `<path d="${d}" stroke="${color}"/>`
    }

    return out
  }
}

/** A canvas drawn at a place, each cell `size` units square. */
export function sprite(canvas: Canvas, x: number, y: number, size: number, attrs = ''): string {
  return `<g transform="translate(${x} ${y}) scale(${size})" fill="none" stroke-width="1"${attrs}>${canvas.paths()}</g>`
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16)

/** The ordered-dither threshold of a cell, 0 to 1. */
export const bayer = (x: number, y: number): number => BAYER[((y & 3) << 2) | (x & 3)] ?? 0.5

/**
 * Picks from a ramp of colors by a value from 0 to 1, dithering between
 * neighbours. `spread` is how much of each step is dithered: 1 dithers it all,
 * 0.3 keeps flat bands with a narrow dithered seam (and a much smaller drawing).
 */
export function ramp(colors: readonly Color[], value: number, x: number, y: number, spread = 1): Color {
  const last = colors.length - 1
  const f = Math.min(last, Math.max(0, value * last))
  const i = Math.floor(f)
  const t = Math.min(1, Math.max(0, (f - i - 0.5) / spread + 0.5))

  return colors[Math.min(last, i + (t > bayer(x, y) ? 1 : 0))] ?? colors[0] ?? '#000000'
}

/** Half the width, in cells, of row `y` of a disc of radius `r` centred on 0,0. */
export const discHalf = (r: number, y: number): number => Math.round(Math.sqrt(Math.max(0, r * r - (y + 0.5) ** 2)))

/** Whether cell x,y is inside the disc of radius r centred on 0,0. */
export function inDisc(x: number, y: number, r: number): boolean {
  if (y < -r || y >= r) {
    return false
  }
  const w = discHalf(r, y)

  return x >= -w && x < w
}

/** A filled outline from one span per row, [x0, x1) on row y, in cells: for clip paths and flat shapes. */
export function spansPath(spans: readonly { y: number; x0: number; x1: number }[]): string {
  if (spans.length === 0) {
    return ''
  }
  const first = spans[0]
  let d = `M${first?.x0 ?? 0} ${first?.y ?? 0}`

  for (const s of spans) {
    d += `H${s.x1}V${s.y + 1}`
  }
  for (let i = spans.length - 1; i >= 0; i--) {
    const s = spans[i]

    if (s !== undefined) {
      d += `H${s.x0}V${s.y}`
    }
  }

  return `${d}Z`
}

/** A stepped disc as one filled path, in cells. */
export function discPath(r: number): string {
  const spans = []

  for (let y = -r; y < r; y++) {
    const w = discHalf(r, y)
    spans.push({ y, x0: -w, x1: w })
  }

  return spansPath(spans)
}

/** A small seeded random source, so a drawing is the same every time. */
export function seeded(seed: number): () => number {
  let a = seed >>> 0

  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)

    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Smooth value noise that wraps every `period` cells across, for textures that scroll round. */
export function wrappingNoise(seed: number, period: number, scale: number): (x: number, y: number) => number {
  const random = seeded(seed)
  const across = Math.max(1, Math.round(period / scale))
  const table = new Map<number, number>()
  const lattice = (i: number, j: number): number => {
    const key = (((i % across) + across) % across) * 10007 + j

    let v = table.get(key)

    if (v === undefined) {
      v = random()
      table.set(key, v)
    }

    return v
  }
  const fade = (t: number): number => t * t * (3 - 2 * t)

  return (x, y) => {
    const fx = x / scale
    const fy = y / scale
    const i = Math.floor(fx)
    const j = Math.floor(fy)
    const tx = fade(fx - i)
    const ty = fade(fy - j)
    const a = lattice(i, j) + (lattice(i + 1, j) - lattice(i, j)) * tx
    const b = lattice(i, j + 1) + (lattice(i + 1, j + 1) - lattice(i, j + 1)) * tx

    return a + (b - a) * ty
  }
}

export function mix(a: Color, b: Color, t: number): Color {
  const parse = (hex: Color): number[] => {
    const v = Number.parseInt(hex.slice(1, 7), 16)

    return [(v >> 16) & 255, (v >> 8) & 255, v & 255]
  }
  const x = parse(a)
  const y = parse(b)
  const k = Math.min(1, Math.max(0, t))

  return `#${x.map((c, i) => Math.round(c + ((y[i] ?? 0) - c) * k).toString(16).padStart(2, '0')).join('')}`
}

/**
 * A sprite from rows of characters: each character a cell, looked up in the
 * palette; a character with no color (such as '.') is left empty.
 */
export function art(rows: readonly string[], palette: Readonly<Record<string, Color>>, dx = 0, dy = 0): Canvas {
  const canvas = new Canvas()

  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const color = palette[row[x] ?? '.']

      if (color !== undefined) {
        canvas.set(x + dx, y + dy, color)
      }
    }
  })

  return canvas
}
