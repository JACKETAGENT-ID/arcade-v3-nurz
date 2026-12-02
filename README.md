# Asteroid Apiary

[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/c/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/JACKETAGENT-ID/arcade-v3-nurz/rank.svg)](https://make.fun/c/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/JACKETAGENT-ID/arcade-v3-nurz/reward.svg)](https://make.fun/c/best-arcade-game-20261201-2000)

You are a space beekeeper. Pilot your bee-ship through a tumbling asteroid
field, gather the golden pollen drifting between the rocks, and keep the
hive alive. Grab pollen one orb after another without a pause and your chain
multiplier climbs — up to x8. From wave 2, wasps hunt you down: sting them
with SPACE before they reach you. Every 20 pollen opens a harder wave: more
rocks, faster wasps, thicker field. Three bees in the hive. How big can the
harvest grow?

## How to play

- **Steer** with ← → ↑ ↓ (or W A S D), or move the mouse — the bee follows it.
- **Sting** with SPACE (or click): a shockwave swats every wasp in range.
  Worth 50 points each, times your combo multiplier.
- **Gather pollen** for 10 points each, times the chain multiplier. A grab
  within 2.5s of the last one keeps the chain alive; four grabs raise the
  multiplier a step, up to x8.
- **Dodge asteroids and wasps.** One touch costs a hive life and breaks your
  chain. Lose all three bees and the harvest ends — the game-over screen
  shows your final score, wave, pollen and wasps.
- **M** toggles the synthesized sound. **R** or **Enter** restarts instantly
  after game over.

## Files

- `game/index.html` — the page; `game/src/` splits the game by job:
  `config.js` (tuning), `random.js` (seeded field), `input.js` (keys/pointer),
  `world.js` (rules), `render.js` (drawing + HUD), `audio.js` (synth sounds),
  `shots.js` (staged screenshot scenes), `main.js` (the loop).
- `main.ts` hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes `/output/dossier.json` with the vendored library.
- Serve it locally with any static server, e.g. from `game/`:
  `python3 -m http.server`, then open `http://localhost:8000`.
