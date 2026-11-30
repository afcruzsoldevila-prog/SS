// The shuffle deck: every world comes up once before any repeats, and never the
// same one twice in a row, even across a reshuffle. Kept in $.store between sessions.

export type Deck = { queue: string[]; last?: string }

export function shuffle<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const out = [...items]

  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    const a = out[i] as T
    out[i] = out[j] as T
    out[j] = a
  }

  return out
}

/** Reads a stored deck, or nothing if it is not one. */
export function asDeck(value: unknown): Deck | undefined {
  if (typeof value !== 'object' || value === null) {
    return undefined
  }
  const { queue, last } = value as { queue?: unknown; last?: unknown }

  if (!Array.isArray(queue) || !queue.every(item => typeof item === 'string')) {
    return undefined
  }

  return typeof last === 'string' ? { queue: [...queue], last } : { queue: [...queue] }
}

/** The next world off the deck, and the deck after it. */
export function draw(ids: readonly string[], deck: Deck | undefined, random: () => number = Math.random): { id: string; deck: Deck } {
  const known = new Set(ids)
  const last = deck?.last
  let queue = (deck?.queue ?? []).filter(id => known.has(id) && id !== last)

  if (queue.length === 0) {
    queue = shuffle(ids, random)

    // A fresh deck never opens with the world just seen.
    if (queue.length > 1 && queue[0] === last) {
      const j = 1 + Math.floor(random() * (queue.length - 1))
      const first = queue[0] as string
      queue[0] = queue[j] as string
      queue[j] = first
    }
  }

  const id = queue.shift() ?? ids[0] ?? ''

  return { id, deck: { queue, last: id } }
}

/** A world picked by hand: it leaves the deck, and counts as the last one seen. */
export function pick(id: string, deck: Deck | undefined): Deck {
  return { queue: (deck?.queue ?? []).filter(other => other !== id), last: id }
}
