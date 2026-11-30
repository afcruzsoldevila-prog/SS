import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, SessionRateLimit, ThemeSetArgs, ThemeStyle } from 'claude-code'

import type { DeepSpaceActivity, DeepSpacePreview, DeepSpaceUsage } from '../types'
import { makeColors } from './make-colors.js'
import { buildScene, VISITORS } from './scene.js'
import { shipFor } from './work.js'
import type { VisitorName } from './scene.js'

const SCENE = 'deep-space'
const STORE_KEY = 'weekly'
const NO_READING: DeepSpaceUsage = { percent: 0, source: 'none' }

// The weekly usage the sun shows, and a percent /sun set to preview it.
const usage = atom({ plugin: 'deep-space', key: 'usage' } as const, NO_READING, { shape: 'usage-2' })
const preview = atom({ plugin: 'deep-space', key: 'preview' } as const, { percent: null, shift: 0 } as DeepSpacePreview, {
  shape: 'preview-2',
})

const VISITOR_WORDS: Record<VisitorName, string> = {
  planet: 'the ringed planet and its moons',
  andromeda: 'Andromeda',
  blackhole: 'the black hole',
  spiral: 'the small spiral galaxy',
  comet: 'the comet',
  capital: 'the capital ship',
  fighter: 'the red fighter',
  whale: 'the space whale',
  jellyfish: 'the space jellyfish',
  banana: 'a banana',
  teapot: 'a teapot',
  voyager: 'Voyager',
  alien: 'a funny alien',
  mercury: 'Mercury',
  venus: 'Venus',
  mars: 'Mars',
  jupiter: 'Jupiter',
  uranus: 'Uranus',
  neptune: 'Neptune',
}

function every(seconds: number): string {
  if (seconds < 60) {
    return `${seconds} s`
  }
  const minutes = Math.round(seconds / 60)
  const h = Math.floor(minutes / 60)
  const m = minutes % 60

  return h === 0 ? `${m} min` : m === 0 ? `${h} h` : `${h} h ${m} min`
}

// What the ship is up to while Claude works.
const activity = atom({ plugin: 'deep-space', key: 'activity' } as const, { phase: 'idle', since: 0, ship: 'scout' } as DeepSpaceActivity, {
  shape: 'activity-2',
})

// Deep blue-indigo surfaces, warm white words.
const { theme, problems } = makeColors({
  label: 'Retro deep space',
  only: 'dark',
  roles: { accent: '#8f96ff', danger: '#ef6461', success: '#5cc690', warning: '#f0b44c', pro: '#d58ae6' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0a0a24',
        'surface-1': '#100f2e',
        'surface-2': '#151436',
        'surface-3': '#1a193e',
        'text-primary': '#f7f0e3',
        'text-secondary': '#d9d1c3',
        'text-muted': '#aca496',
      },
    },
  },
})

/** Pixel squares (2 by 2) at the given spots, as one path. */
const dots = (spots: readonly (readonly [number, number])[]): string => spots.map(([x, y]) => `M${x} ${y}h2v2h-2z`).join('')

// A 48-point tile of craters on the red: three small craters (shadowed floor, lit rim) and specks.
const MOON_DUST = [
  { d: dots([[8, 10], [10, 10], [8, 12], [10, 12], [12, 12], [30, 30], [32, 30], [34, 30], [30, 32], [32, 32], [34, 32], [36, 32], [32, 34], [34, 34], [40, 6], [42, 6], [40, 8]]), color: '#741f1b' },
  { d: dots([[6, 8], [8, 8], [6, 10], [28, 28], [30, 28], [32, 28], [28, 30], [38, 4], [40, 4]]), color: '#a8392f' },
  { d: dots([[20, 4], [4, 26], [16, 38], [44, 20], [24, 18], [12, 44], [40, 42]]), color: '#7c2420' },
] as const

// Retro print: monospace type, square boxes, hard offset shadows.
const STYLE: ThemeStyle = {
  Text: { fontFamily: ['mono'], fontSize: 14, lineHeight: 22 },
  Heading: { fontFamily: ['mono'], fontWeight: 'bold', letterSpacing: 2 },
  // Your messages: retro red with small pixel craters, a typewriter-style font, with the same purple shadow as Claude's boxes.
  UserMessage: {
    backgroundColor: '#8e2b25',
    color: '#fbeee0',
    fontFamily: ['code'],
    fontWeight: 'medium',
    letterSpacing: 0.5,
    radius: 0,
    padding: 14,
    shadow: { x: 5, y: 5, blur: 0, color: '#2f2a7a' },
    fill: { vector: { viewBox: 48, size: [48, 48], repeat: true, paths: MOON_DUST } },
  },
  AssistantMessage: {
    backgroundColor: '#100f2e',
    color: '#f7f0e3',
    radius: 0,
    padding: 16,
    borderColor: '#f7f0e366',
    borderWidth: 1,
    shadow: { x: 5, y: 5, blur: 0, color: '#2f2a7a' },
  },
  ToolUse: {
    fontFamily: ['mono'],
    color: '#d9d1c3',
    backgroundColor: '#0a0a24',
    radius: 0,
    borderColor: '#f7f0e333',
    borderWidth: 1,
    paddingX: 8,
  },
}

// While the refinery works and a little after: Claude's answer boxes glow with the energy.
const GLOW_STYLE: ThemeStyle = {
  ...STYLE,
  AssistantMessage: {
    backgroundColor: '#0f1a33',
    color: '#f7f0e3',
    radius: 0,
    padding: 16,
    borderColor: '#5fd8f0',
    borderWidth: 2,
    shadow: { x: 0, y: 0, blur: 18, color: '#5fd8f0aa' },
  },
}

// The glow's dim beat, for a slow blink while the forge feeds the answer.
const GLOW_SOFT: ThemeStyle = {
  ...GLOW_STYLE,
  AssistantMessage: { ...(GLOW_STYLE.AssistantMessage as object), borderColor: '#2f7fa8', shadow: { x: 0, y: 0, blur: 8, color: '#5fd8f044' } },
}

const LOOK: ThemeSetArgs = {
  backdrop: { scene: SCENE, glass: { blur: 14, tint: '#0a0a24', opacity: 0.5 } },
  overrideColorScheme: 'dark',
  colors: theme,
}

/** The plan's weekly window, if the last response reported one. */
function weekly(rateLimits: readonly SessionRateLimit[]): DeepSpaceUsage | undefined {
  const window = rateLimits.find(limit => limit.kind === 'seven_day')

  if (window === undefined) {
    return undefined
  }

  return {
    percent: Math.min(100, Math.max(0, window.percentUsed)),
    source: 'seven_day',
    ...(window.resetsAt === undefined ? {} : { resetsAt: window.resetsAt }),
  }
}

/** The weekly reading an earlier session saw, while its week hasn't reset. */
async function remembered($: EngineInterface): Promise<DeepSpaceUsage | undefined> {
  const saved = await $.store.get(STORE_KEY)

  if (typeof saved !== 'object' || saved === null) {
    return undefined
  }

  const { percent, resetsAt } = saved as { percent?: unknown; resetsAt?: unknown }

  if (typeof percent !== 'number' || typeof resetsAt !== 'string') {
    return undefined
  }
  if (Date.parse(resetsAt) <= (await $.clock.now())) {
    return undefined
  }

  return { percent, source: 'seven_day', resetsAt }
}

async function remember($: EngineInterface, reading: DeepSpaceUsage): Promise<void> {
  if (reading.source === 'seven_day' && reading.resetsAt !== undefined) {
    await $.store.set(STORE_KEY, { percent: reading.percent, resetsAt: reading.resetsAt })
  }
}

function describeWindows(rateLimits: readonly SessionRateLimit[]): string {
  if (rateLimits.length === 0) {
    return 'none yet (they arrive with a reply from Claude)'
  }

  return rateLimits.map(limit => `${limit.kind} ${limit.percentUsed}%`).join(', ')
}

// What happened this run, for /space debug: each theme request and its answer,
// each app that connected, and each time an app asked us to draw the scene.
const log: string[] = []
const note = (line: string): void => {
  log.push(`${new Date().toISOString().slice(11, 19)} ${line}`)
  if (log.length > 40) {
    log.shift()
  }
}
let drawAsks = 0
let glowTimer: { cancel: () => void } | undefined
let keeper: { cancel: () => void } | undefined
let glowOn = false
let blinkBright = true

// Night mode: from 1:00 to 7:00 local time, a plain still background and nothing moving.
const NIGHT_FROM = 1
const NIGHT_TO = 7
const isNight = (ms: number): boolean => {
  const hour = new Date(ms).getHours()

  return hour >= NIGHT_FROM && hour < NIGHT_TO
}
let night = false
let nightOverride: boolean | undefined

/** Sets the plain night look: still indigo, the same colors and message boxes, no scene, no glow. */
async function setNight($: EngineInterface, why: string): Promise<void> {
  try {
    await $.theme.set({ colors: LOOK.colors, overrideColorScheme: 'dark', backdrop: { color: '#0a0a24' }, style: STYLE })
  } catch {
    await $.theme.set({ colors: LOOK.colors, overrideColorScheme: 'dark', backdrop: { color: '#0a0a24' } })
  }
  note(`night look set (${why})`)
}

/** Sets the look (with message styling where the app takes it) and notes the answer. */
async function setLook($: EngineInterface, why: string, style: ThemeStyle = STYLE): Promise<void> {
  if (night) {
    await setNight($, why)

    return
  }
  try {
    const set = await $.theme.set({ ...LOOK, style })
    note(`set (${why}): ${set.isDrawn ? `drawn, request ${set.requestId}` : `not drawn: ${set.reason}`}`)
  } catch (error) {
    note(`set with style refused (${why}): ${String(error)}`)
    const set = await $.theme.set(LOOK)
    note(`set (${why}, no style): ${set.isDrawn ? `drawn, request ${set.requestId}` : `not drawn: ${set.reason}`}`)
  }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }

    const { rateLimits } = await $.session.usage()
    const reading = weekly(rateLimits) ?? (await remembered($)) ?? NO_READING
    await update($, usage, () => reading)

    await $.command.register({
      name: 'space',
      description: 'Bring a visitor into view now (/space fighter), list them (/space), or /space live',
      argumentHint: '[planet | andromeda | blackhole | spiral | comet | capital | fighter | whale | jellyfish | banana | teapot | voyager | alien | ship | mercury | venus | mars | jupiter | uranus | neptune | night | day | auto | debug | live]',
    })
    await $.command.register({
      name: 'sun',
      description: 'Show the weekly usage the sun tracks; /sun 90 previews it at 90%, /sun live goes back',
      argumentHint: '[0-100 | live]',
    })

    night = nightOverride ?? isNight(await $.clock.now())
    await setLook($, 'session start')

    // The timekeeper: once a second, move the ship along its job.
    glowTimer?.cancel()
    keeper?.cancel()
    keeper = $.clock.every(1000, async () => {
      const nowMs = await $.clock.now()
      const shouldBeNight = nightOverride ?? isNight(nowMs)

      if (shouldBeNight !== night) {
        night = shouldBeNight
        await update($, activity, x => ({ ...x, phase: 'idle' as const }))
        await setLook($, night ? 'night begins' : 'morning')
      }
      if (night) {
        return
      }
      const a = await read($, activity)
      const now = (await $.clock.now()) / 1000

      if (a.phase === 'harvest' && a.answering === true && now >= a.since + 8) {
        await update($, activity, () => ({ ...a, phase: 'deliver', since: now }))
        await setLook($, 'glow', GLOW_STYLE)
        glowOn = true
      } else if (a.phase !== 'idle' && a.doneAt !== undefined && now >= Math.max(a.doneAt, a.since) + 10) {
        await update($, activity, () => ({ phase: 'idle', since: now, ship: a.ship }))
      } else if (a.phase === 'deliver' && Math.floor(now) % 4 === 0) {
        // A slow blink: bright for two seconds, dim for two.
        blinkBright = !blinkBright
        await setLook($, 'glow blink', blinkBright ? GLOW_STYLE : GLOW_SOFT)
      } else if (a.phase === 'idle' && glowOn && now >= a.since + 10) {
        glowOn = false
        await setLook($, 'glow faded')
      }
    })

    return next(e)
  })

  // When an app window connects, ask for the scene again while it is listening.
  on('session.attach', async ($, e, next) => {
    const done = await next(e)
    note(`app connected: ${e.surface} (${e.clientId})`)

    if (e.surface === 'desktop' || e.surface === 'mobile') {
      await setLook($, `${e.surface} connected`)
    }

    return done
  })

  // A prompt goes in: the model's ship flies to the sun and reels in its energy.
  on('prompt.submit', async ($, e, next) => {
    if (!night && e.command === undefined && !e.text.trim().startsWith('/')) {
      const ship = shipFor(await $.session.model())
      const since = (await $.clock.now()) / 1000
      await update($, activity, () => ({ phase: 'harvest', since, ship }))
    }

    return next(e)
  })

  // Claude starts thinking and writing: note it; the timekeeper sends the ship to the forge.
  on('turn.step', async function* ($, e, next) {
    if (!night && e.agentId === undefined && e.index === 0) {
      const ship = shipFor(e.model)
      const now = (await $.clock.now()) / 1000
      await update($, activity, a =>
        a.phase === 'idle' ? { phase: 'harvest' as const, since: now, ship, answering: true } : { ...a, ship, answering: true, doneAt: undefined },
      )
    }

    return yield* next(e)
  })

  // The answer is done: note when; the timekeeper sends the ship home a little after.
  on('turn.complete', async ($, e, next) => {
    const done = await next(e)

    if (e.agentId === undefined) {
      const now = (await $.clock.now()) / 1000
      await update($, activity, a => (a.phase === 'idle' ? a : { ...a, doneAt: now }))
    }

    return done
  })

  // Pushed after each turn, and when a rate-limit window moves a whole point.
  on('session.measure', async ($, e, next) => {
    const reading = weekly(e.rateLimits)

    if (reading !== undefined) {
      const last = await read($, usage)

      if (last.source !== reading.source || Math.round(last.percent) !== Math.round(reading.percent)) {
        await update($, usage, () => reading)
      }
      await remember($, reading)
    }

    return next(e)
  })

  on('command.run', { command: 'sun' }, async ($, e) => {
    const arg = e.args.trim().toLowerCase()

    if (arg === '') {
      const { rateLimits } = await $.session.usage()
      const live = await read($, usage)
      const shown = await read($, preview)
      const resets = live.resetsAt === undefined ? '' : `, resets ${new Date(live.resetsAt).toUTCString()}`
      const sunLine =
        live.source === 'seven_day'
          ? `The sun shows ${Math.round(live.percent)}% of your weekly limit${resets}.`
          : 'The sun has no weekly reading yet; it arrives with a reply from Claude.'
      const previewLine = shown.percent === null ? '' : `\nPreviewing ${shown.percent}% right now; /sun live goes back.`

      return { text: `${sunLine}${previewLine}\nUsage windows this session reports: ${describeWindows(rateLimits)}.` }
    }
    if (arg === 'live') {
      await update($, preview, p => ({ ...p, percent: null }))

      return { text: 'The sun follows your weekly usage again.' }
    }

    const percent = Number(arg.replace('%', ''))

    if (!Number.isFinite(percent) || percent < 0 || percent > 100) {
      return { text: 'Give a percent from 0 to 100, or "live", or nothing to see the readings.' }
    }

    await update($, preview, p => ({ ...p, percent }))

    return { text: `The sun previews ${percent}%. /sun live goes back.` }
  })

  on('command.run', { command: 'space' }, async ($, e) => {
    const arg = e.args.trim().toLowerCase()

    if (arg === '') {
      const lines = (Object.keys(VISITORS) as VisitorName[]).map(name => {
        const v = VISITORS[name]

        return `${name}: ${VISITOR_WORDS[name]}, about ${every(v.duration)} on screen, every ${every(v.cycle)}`
      })

      return { text: `Visitors, one at a time:\n${lines.join('\n')}\n/space <name> brings one into view now; /space live goes back to the real schedule.` }
    }
    if (arg === 'ship') {
      // Play the whole job now: harvest at the sun, then the forge, then home.
      const ship = shipFor(await $.session.model())
      const since = (await $.clock.now()) / 1000
      await update($, activity, () => ({ phase: 'harvest' as const, since, ship, answering: true, doneAt: since + 12 }))

      return { text: 'The ship is on its way: about 8 s at the sun, then through the portal to the forge for about 12 s, then home.' }
    }
    if (arg === 'night' || arg === 'day' || arg === 'auto') {
      nightOverride = arg === 'auto' ? undefined : arg === 'night'
      night = nightOverride ?? isNight(await $.clock.now())
      await update($, activity, x => ({ ...x, phase: 'idle' as const }))
      await setLook($, `/space ${arg}`)

      return { text: arg === 'auto' ? `Night mode follows the clock again (plain from ${NIGHT_FROM}:00 to ${NIGHT_TO}:00); it is ${night ? 'on' : 'off'} now.` : `Night mode ${night ? 'on: plain and still' : 'off: the full scene'} for this session. /space auto goes back to the clock.` }
    }
    if (arg === 'debug') {
      const surfaces = await $.session.surfaces()
      await setLook($, '/space debug')

      return {
        text: [
          `Apps connected now: ${surfaces.length === 0 ? 'none' : surfaces.join(', ')}`,
          `Times an app asked the mod to draw the scene: ${drawAsks}`,
          'What happened:',
          ...log,
        ].join('\n'),
      }
    }
    if (arg === 'full') {
      await setLook($, '/space full')

      return { text: `Back to the full scene. ${log[log.length - 1] ?? ''}` }
    }
    if (arg === 'live') {
      await update($, preview, p => ({ ...p, shift: 0 }))

      return { text: 'The scene is back on its own schedule.' }
    }
    if (!(arg in VISITORS)) {
      return { text: `No visitor called "${arg}". Try: ${Object.keys(VISITORS).join(', ')}.` }
    }

    const name = arg as VisitorName
    const v = VISITORS[name]
    const seconds = (await $.clock.now()) / 1000
    const into = name === 'alien' ? v.start - 1 : v.start + v.duration * (name === 'comet' || name === 'fighter' || name === 'banana' ? 0.25 : 0.2)
    const shift = into - (((seconds % v.cycle) + v.cycle) % v.cycle)
    await update($, preview, p => ({ ...p, shift }))

    return { text: `${VISITOR_WORDS[name]} is on its way into view. /space live goes back to the real schedule.` }
  })

  on('ui.render', { component: 'Backdrop' }, async ($, e, next) => {
    drawAsks++
    note(`draw asked: surface ${e.surface}, scene ${e.props.scene}, from ${e.props.plugin}`)

    // Only this mod names its scene 'deep-space'; the plugin's label can carry its
    // marketplace (deep-space@deep-space), so match on the start of it.
    if (e.props.scene !== SCENE || !e.props.plugin.startsWith('deep-space')) {
      return next(e)
    }
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }

    if (night) {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    const live = await read($, usage)
    const shown = await read($, preview)
    const percent = shown.percent ?? live.percent
    const now = await $.clock.now()
    const seconds = now / 1000 + shown.shift
    const act = await read($, activity)
    const job = act.phase === 'idle' ? undefined : { phase: act.phase, since: act.since + shown.shift, ship: act.ship }
    const label =
      shown.percent !== null
        ? `PREVIEW · ${Math.round(percent)}%`
        : live.source === 'seven_day'
          ? `WEEKLY · ${Math.round(percent)}%`
          : 'WEEKLY · --'
    const words = shown.percent !== null ? 'previewing' : live.source === 'seven_day' ? 'at' : 'waiting for'

    return (
      <Svg
        source={buildScene(percent / 100, seconds, label, job)}
        alt={`Pixel-art deep space: a faceted sun in a Dyson sphere ${words} ${Math.round(percent)}% of the weekly usage, Earth and the Moon, stars, nebulae and asteroids, with planets, galaxies, a black hole, a comet and ships passing now and then`}
        isInteractive
      />
    )
  })
}
