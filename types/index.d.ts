/** Which figure the sun is drawn from: the plan's weekly window, or none yet. */
export type DeepSpaceSource = 'seven_day' | 'none'

/** The weekly usage the sun shows, 0 to 100, where it came from and when it resets. */
export type DeepSpaceUsage = { percent: number; source: DeepSpaceSource; resetsAt?: string }

/**
 * What a preview asked for: a percent set with /sun (null follows live usage),
 * and seconds /space moved the scene's clock on to bring a visitor into view.
 */
export type DeepSpacePreview = { percent: number | null; shift: number; simple?: boolean }

/** What the ship is doing: nothing, reeling in the sun's energy, or delivering it; since when, in seconds, and which ship. */
export type DeepSpaceActivity = {
  phase: 'idle' | 'harvest' | 'deliver'
  since: number
  ship: 'capital' | 'fighter' | 'scout' | 'dart'
  /** Claude has started answering: deliver once the ship has had its time at the sun. */
  answering?: boolean
  /** When the answer finished, in seconds: the ship goes home a little after. */
  doneAt?: number
}

declare module 'claude-code' {
  interface PluginState {
    'deep-space': {
      usage: Shaped<DeepSpaceUsage>
      preview: Shaped<DeepSpacePreview>
      activity: Shaped<DeepSpaceActivity>
    }
  }
}
