# Aether Drift — Chart the Kepler Verge

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/xufan06/aether-drift-space-game-makefun/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/xufan06/aether-drift-space-game-makefun/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

An original space exploration game for the make.fun bounty
**“Make the best space exploration game”** — see the bounty page:
https://make.fun/bounty/best-space-exploration-game-20261204-1200

Seven worlds circle one star in the Kepler Verge. You fly the survey ship
*Aether Drift*: thrust and drift with real momentum, get close to a world and
scan it, and the discovery log records what the scan finds. Every world hides
a discovery — and some give fuel, hull plating or data cores back. Thrust
burns fuel, so scoop ion nebulae to refuel; asteroids and the star's corona
punish a careless hull. Chart all seven worlds before the drift takes your
ship.

## Play

```sh
node serve.ts        # then open http://localhost:8080
```

Or open `game/index.html` from any static server. The game is plain static
files under `game/` and makes no network requests.

- **W A S D / arrow keys** — turn and thrust (S is a retro burn that kills drift)
- **SHIFT** — boost (faster, thirstier)
- **E / Space, or click a world** — scan it when in range
- **R** — restart after a win or a loss

## Layout

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to the
  output and writes `dossier.json` with the vendored library
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `game/index.html` — the page; `game/style.css` — page chrome
- `game/src/config.js` — tuning and the catalogue of the seven worlds
- `game/src/world.js` — seeded generation of the star system
- `game/src/main.js` — flight, scanning, collisions, win/lose
- `game/src/render.js` — canvas drawing and the HUD (fuel, hull, log, star chart)
- `game/src/input.js`, `game/src/audio.js` — keyboard/mouse, generated WebAudio sounds
- `game/src/shots.js` — deterministic `?shot=start|play|end` scenes used to take the screenshots
- `screenshots/` — real renders of the game, taken from its `?shot=` scenes

## License

MIT — see `LICENSE`.
