/** Which figure the sun is drawn from: the plan's weekly window, or none yet. */
export type DeepSpaceSource = 'seven_day' | 'none'

/** The weekly usage the sun shows, 0 to 100, where it came from and when it resets. */
export type DeepSpaceUsage = { percent: number; source: DeepSpaceSource; resetsAt?: string }

/**
 * What a preview asked for: a percent set with /sun (null follows live usage),
 * and seconds /space moved the scene's clock on to bring a visitor into view.
 */
export type DeepSpacePreview = { percent: number | null; shift: number; simple?: boolean }

declare module 'claude-code' {
  interface PluginState {
    'deep-space': {
      usage: Shaped<DeepSpaceUsage>
      preview: Shaped<DeepSpacePreview>
    }
  }
}
