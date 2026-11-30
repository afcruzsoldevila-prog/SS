import type { World } from '../world.js'
import { strongman } from './strongman.js'
import { lightning } from './lightning.js'
import { hands } from './hands.js'
import { quantum } from './quantum.js'
import { volcano } from './volcano.js'
import { ride } from './ride.js'
import { samurai } from './samurai.js'
import { medieval } from './medieval.js'
import { cyberpunk } from './cyberpunk.js'
import { desert } from './desert.js'
import { newyork } from './newyork.js'
import { ocean } from './ocean.js'

/** Every world in the shuffle. */
export const WORLDS: readonly World[] = [cyberpunk, ocean, desert, newyork, medieval, samurai, ride, volcano, quantum, hands, lightning, strongman]
