import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, ThemeSetArgs } from 'claude-code'

import type { WorldsCurrent, WorldsPulse } from '../types'
import { asDeck, draw, pick } from './deck.js'
import { forPhone } from './world.js'
import type { World } from './world.js'
import { WORLDS } from './worlds/index.js'

const DECK_KEY = 'deck'
const EVERY_KEY = 'every'
const PREFIX = 'worlds:'

const current = atom({ plugin: 'worlds', key: 'current' } as const, { id: '', since: 0 } as WorldsCurrent, { shape: 'current-1' })
const pulse = atom({ plugin: 'worlds', key: 'pulse' } as const, { kind: 'idle', at: 0, n: 0 } as WorldsPulse, { shape: 'pulse-1' })

const byId = new Map<string, World>(WORLDS.map(world => [world.id, world]))
const ids = WORLDS.map(world => world.id)

/** Finds a world by id or by the start of its id or name. */
function find(word: string): World | undefined {
  const w = word.trim().toLowerCase()

  if (w === '') {
    return undefined
  }

  return byId.get(w) ?? WORLDS.find(world => world.id.startsWith(w) || world.name.toLowerCase().startsWith(w))
}

function look(world: World): ThemeSetArgs {
  return {
    colors: world.colors,
    overrideColorScheme: world.scheme,
    backdrop: { scene: `${PREFIX}${world.id}`, glass: world.glass ?? { blur: 12, opacity: 0.45 } },
  }
}

/** Sets a world's whole look, dropping the parts an older app refuses. */
async function show($: EngineInterface, world: World): Promise<void> {
  const base = look(world)
  const tries: ThemeSetArgs[] = [
    { ...base, style: world.style, ...(world.sound === undefined ? {} : { sound: world.sound }) },
    { ...base, style: world.style },
    base,
  ]

  for (const args of tries) {
    try {
      await $.theme.set(args)

      return
    } catch (error) {
      $.ui.log(`worlds: ${world.name} look refused, trying less: ${String(error)}`)
    }
  }
}

/** Moves to a world: on screen now and remembered as the last one seen. */
async function go($: EngineInterface, world: World): Promise<void> {
  const since = await $.clock.now()
  await update($, current, () => ({ id: world.id, since }))
  await show($, world)
}

/** The next world off the shuffle deck. */
async function next($: EngineInterface): Promise<World> {
  const drawn = draw(ids, asDeck(await $.store.get(DECK_KEY)))
  await $.store.set(DECK_KEY, drawn.deck)

  return byId.get(drawn.id) ?? (WORLDS[0] as World)
}

let ticker: { cancel: () => void } | undefined

async function everyMinutes($: EngineInterface): Promise<number> {
  const value = await $.store.get(EVERY_KEY)

  return typeof value === 'number' && value > 0 ? value : 0
}

async function pulseNow($: EngineInterface, kind: WorldsPulse['kind'], minGap = 0): Promise<void> {
  const at = (await $.clock.now()) / 1000
  await update($, pulse, p => (p.kind === kind && at - p.at < minGap ? p : { kind, at, n: p.n + 1 }))
}

export const register: Register = on => {
  on('session.start', async ($, e, next_) => {
    for (const world of WORLDS) {
      const unpainted = world.problems.find(line => line.startsWith("Desktop won't paint"))

      if (unpainted !== undefined) {
        $.ui.log(`worlds: ${world.name}: ${unpainted}`)
      }
    }

    await $.command.register({
      name: 'world',
      description: 'Show the worlds (/world), skip to the next (/world next), jump to one (/world ocean), or change on a timer (/world every 30)',
      argumentHint: `[next | every <minutes> | every off | ${ids.join(' | ')}]`,
    })

    // A reload keeps the session's world; a new session draws the next one.
    const kept = byId.get((await read($, current)).id)
    await go($, kept ?? (await next($)))

    ticker?.cancel()
    ticker = $.clock.every(60_000, async () => {
      const minutes = await everyMinutes($)

      if (minutes === 0) {
        return
      }
      const now = await $.clock.now()
      const { since } = await read($, current)

      if (now - since >= minutes * 60_000) {
        await go($, await next($))
      }
    })

    return next_(e)
  })

  // An app window connected: send it the look while it listens.
  on('session.attach', async ($, e, next_) => {
    const done = await next_(e)
    const world = byId.get((await read($, current)).id)

    if (world !== undefined && (e.surface === 'desktop' || e.surface === 'mobile')) {
      await show($, world)
    }

    return done
  })

  on('prompt.submit', async ($, e, next_) => {
    if (e.command === undefined && !e.text.trim().startsWith('/')) {
      await pulseNow($, 'prompt')
    }

    return next_(e)
  })

  on('tool.call', async ($, e, next_) => {
    await pulseNow($, 'tool', 6)

    return next_(e)
  })

  on('turn.complete', async ($, e, next_) => {
    const done = await next_(e)

    if (e.agentId === undefined) {
      await pulseNow($, 'done')
    }

    return done
  })

  on('command.run', { command: 'world' }, async ($, e) => {
    const [word = '', value = ''] = e.args.trim().toLowerCase().split(/\s+/)

    if (word === '' || word === 'list') {
      const now = (await read($, current)).id
      const minutes = await everyMinutes($)
      const lines = WORLDS.map(world => `${world.id === now ? '▶' : '·'} ${world.id}: ${world.name}. ${world.blurb}`)
      const timer = minutes === 0 ? 'A new world comes with each new session.' : `A new world comes every ${minutes} minutes, and with each new session.`

      return { text: `${lines.join('\n')}\n\n${timer}\n/world next skips ahead, /world <name> jumps to one.` }
    }
    if (word === 'next') {
      const world = await next($)
      await go($, world)

      return { text: `Now: ${world.name}.` }
    }
    if (word === 'every') {
      if (value === 'off' || value === '0') {
        await $.store.set(EVERY_KEY, 0)

        return { text: 'The world changes with each new session only.' }
      }
      const minutes = Number(value)

      if (!Number.isFinite(minutes) || minutes < 1 || minutes > 1440) {
        return { text: 'Give minutes from 1 to 1440, or "off". For example: /world every 30' }
      }
      await $.store.set(EVERY_KEY, Math.round(minutes))

      return { text: `A new world every ${Math.round(minutes)} minutes, never the same twice in a row.` }
    }

    const world = find(word)

    if (world === undefined) {
      return { text: `No world called "${word}". The worlds: ${ids.join(', ')}.` }
    }
    await $.store.set(DECK_KEY, pick(world.id, asDeck(await $.store.get(DECK_KEY))))
    await go($, world)

    return { text: `Now: ${world.name}.` }
  })

  on('ui.render', { component: 'Backdrop' }, async ($, e, next_) => {
    if (!e.props.scene.startsWith(PREFIX) || !e.props.plugin.startsWith('worlds')) {
      return next_(e)
    }
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next_(e)
    }

    const world = byId.get(e.props.scene.slice(PREFIX.length))

    if (world === undefined) {
      return next_(e)
    }

    const { Svg } = $.ui.resolve(e)
    const seconds = (await $.clock.now()) / 1000
    const p: WorldsPulse = world.reacts === true ? await read($, pulse) : { kind: 'idle', at: 0, n: 0 }

    const scene = world.scene(seconds, p)

    return <Svg source={e.surface === 'mobile' ? forPhone(scene, world.focus) : scene} alt={world.alt} isInteractive />
  })
}
