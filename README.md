# Granite & Frost — a curling match in four ends

[![make.fun · best-curling-game-20261228-2125](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125)
[![rank](https://make.fun/badge/best-curling-game-20261228-2125/hao1853124-star/curling-1229m/rank.svg)](https://make.fun/bounty/best-curling-game-20261228-2125)
[![reward](https://make.fun/badge/best-curling-game-20261228-2125/hao1853124-star/curling-1229m/reward.svg)](https://make.fun/bounty/best-curling-game-20261228-2125)

Entry for the make.fun bounty at
https://make.fun/bounty/best-curling-game-20261228-2125

## The game

You skip Crimson against the Azure AI over four ends, six stones a side
per end. The sheet is seen from above: hack on the left, house on the
right, hog lines, back line and a pebble-textured ice surface.

- **Aim** with the mouse; the dotted guide predicts the curling line.
- **Curl**: A/D (or Q/E, arrow keys) choose in-turn or out-turn.
- **Weight**: hold mouse or Space to charge the weight meter
  (guard / draw / hit / take-out), release to deliver.
- **Sweep**: hold mouse or Space while your stone slides — sweeping
  carries it farther, straightens the curl, and leaves a brush trail.
- Stones collide with believable take-outs, hogged stones come off,
  counting stones glow gold, and the hammer passes to the team that
  did not score (a blank end keeps it). The Azure skip draws around
  guards and calls take-outs on your shot stone.

## Structure

- `game/index.html` — static page, no network requests, no build step
- `game/src/rink-geometry.js` — sheet, house and team constants
- `game/src/stone-physics.js` — friction, curl, sweeping, collisions
- `game/src/match-rules.js` — scoring, hammer rotation, Azure AI
- `game/src/ice-renderer.js` — all Canvas 2D drawing
- `game/src/curling-app.js` — match flow, input, screenshot presets
- `main.ts` — copies `game/` + `screenshots/` out and writes the dossier
- `screenshots/` — cover, aim, sweep and scoring frames of the game
  itself (arranged via the game's `?shot=` presets and rendered from
  the game's own drawing code)

referral_code: 234cmxr3

## License

MIT — see LICENSE.
