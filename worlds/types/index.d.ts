/** The world on screen now, and since when (ms on the engine clock). */
export type WorldsCurrent = { id: string; since: number }

/**
 * The last thing that happened in the conversation, for scenes that react:
 * a prompt sent, a tool call, or a finished answer. `at` is in seconds on the
 * engine clock; `n` counts pulses so a scene can vary its reaction.
 */
export type WorldsPulse = { kind: 'idle' | 'prompt' | 'tool' | 'done'; at: number; n: number }

declare module 'claude-code' {
  interface PluginState {
    worlds: {
      current: Shaped<WorldsCurrent>
      pulse: Shaped<WorldsPulse>
    }
  }
}
