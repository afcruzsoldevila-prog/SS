# Deep Space

A pixel-art deep-space backdrop for Claude Code, drawn behind the conversation in the Claude desktop and mobile apps.

- **A sun in a Dyson sphere** that grows with your weekly usage: a faceted star inside turning metal rings. It swells, warms from cream to amber to flare, and near 100% fills its cage and starts throwing off shards. The words under it read `WEEKLY · 42%`.
- **Earth and the Moon**: continents and clouds turning past, hurricanes with the odd lightning on the night side, city lights in the dark, a glint on the water, a rare soft rainbow, meteors at the edge of the air.
- **Visitors that come and go**, never more than two at once: a ringed planet with moons, Andromeda, a black hole, a small spiral galaxy, a comet, a capital ship, a red fighter, a space whale, a jellyfish, a banana, a teapot, Voyager, and, very rarely, a funny alien.
- Stars, nebulae and tumbling asteroids drifting behind it all, everything moving slowly, a pixel at a time.
- A matching deep-indigo and warm-white palette, and retro monospace message styling.

## Install

At the prompt of a terminal session:

```
/plugin install deep-space --marketplace afcruzsoldevila-prog/SS
```

From a shell:

```
claude plugin install deep-space --marketplace afcruzsoldevila-prog/SS
```

In the desktop app, where `/plugin` does not run: click + next to the prompt box, then Plugins, Add marketplace with `afcruzsoldevila-prog/SS`, then Add plugin.

Answer `y` to add the marketplace, then pick the user scope so it turns on in every session.

## Commands

- `/sun` shows the weekly usage the sun tracks and the usage windows your account reports.
- `/sun 90` previews the sun at 90%; `/sun live` goes back to your real usage.
- `/space` lists the visitors and how often they come.
- `/space alien` (or `whale`, `fighter`, `capital`, `banana`, ...) brings one into view now; `/space live` goes back to the real schedule.

## Notes

- The backdrop shows in the desktop and mobile apps; a plain terminal draws no backdrop.
- With reduced motion turned on, the scene holds still and only the sun, Earth and the stars show.
- Your weekly reading is remembered between sessions until the week resets.
