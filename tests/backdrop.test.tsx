import { expect, test } from 'claude-code/testing'

const BACKDROP = {
  plugin: 'deep-space',
  component: 'Backdrop',
  requestId: 'backdrop',
  props: { scene: 'deep-space', plugin: 'deep-space', glass: { blur: 14, opacity: 0.5 } },
} as const

test('the desktop and mobile apps get the pixel space scene', async ($, on) => {
  // The engine's clock, which the scene phases every motion from.
  on('clock.now', () => ({ value: 1_764_000_000_000 }))

  for (const surface of ['desktop', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...BACKDROP, surface })
    const svg = await ui.find({ type: 'Svg' })

    expect(svg).toBeDefined()
    await ui.unmount()
  }
})
