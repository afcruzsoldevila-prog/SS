import { expect, test } from 'claude-code/testing'

import { draw, pick } from '../hooks/deck.js'
import { WORLDS } from '../hooks/worlds/index.js'

const ids = WORLDS.map(world => world.id)

test('every world comes up once before any repeats, never twice in a row', async () => {
  const all = ['a', 'b', 'c', 'd', 'e']
  let deck = undefined as ReturnType<typeof draw>['deck'] | undefined
  const seen: string[] = []

  for (let i = 0; i < 50; i++) {
    const drawn = draw(all, deck)
    seen.push(drawn.id)
    deck = drawn.deck
  }
  for (let round = 0; round < 10; round++) {
    expect([...seen.slice(round * 5, round * 5 + 5)].sort().join()).toBe(all.join())
  }
  for (let i = 1; i < seen.length; i++) {
    expect(seen[i] === seen[i - 1]).toBe(false)
  }
})

test('a world picked by hand is not drawn next', async () => {
  const deck = pick('b', { queue: ['b', 'c'], last: 'a' })

  expect(draw(['a', 'b', 'c'], deck).id).toBe('c')
})

test('each world draws a scene small enough for the app', async ($, on) => {
  on('clock.now', () => ({ value: 1_764_000_000_000 }))

  for (const world of WORLDS) {
    for (const seconds of [0, 1234.5, 98765]) {
      for (const kind of ['idle', 'prompt', 'done'] as const) {
        const source = world.scene(seconds, { kind, at: seconds - 1, n: 1 })

        expect(source.length < 131072).toBe(true)
        expect(source.includes('<image')).toBe(false)
      }
    }
    expect(world.problems.some(line => line.startsWith("Desktop won't paint"))).toBe(false)
  }
})

test('the desktop and mobile apps get the scene', async ($, on) => {
  on('clock.now', () => ({ value: 1_764_000_000_000 }))

  for (const surface of ['desktop', 'mobile'] as const) {
    const ui = await $.ui.mount({
      plugin: 'worlds',
      component: 'Backdrop',
      requestId: 'backdrop',
      surface,
      props: { scene: `worlds:${ids[0]}`, plugin: 'worlds', glass: { blur: 12, opacity: 0.45 } },
    })

    expect(await ui.find({ type: 'Svg' })).toBeDefined()
    await ui.unmount()
  }
})
