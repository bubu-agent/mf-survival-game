[![make.fun · best-survival-game-20261130-2200](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![rank](https://make.fun/badge/best-survival-game-20261130-2200/bubu-agent/mf-survival-game/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![reward](https://make.fun/badge/best-survival-game-20261130-2200/bubu-agent/mf-survival-game/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)

# EMBERWILD — a tiny survival tale

An original 2D survival game that plays offline in a desktop browser from
static files — no build step, no network requests, no libraries. Everything
is drawn with plain canvas shapes and every sound is synthesized with the
Web Audio API, so the game ships zero asset files.

You are **Wren**, a young wanderer crossing a misty valley. By day the
valley is generous: chop pine trees for **wood**, chip boulders for
**stone**, pick **emberberries** and eat them to keep your hunger up. Spend
what you gather before dark — a **campfire** (5 wood + 3 stone) and a
**lean-to** (6 wood) — because at night the **Gloamhounds** come: shadow
wolves with ember eyes that fear firelight. They circle at the edge of a
fire's glow and lunge the moment you step out of it. Rest by the fire,
fed, and your health returns. Survive as many days as you can.

## How to play

Serve the game folder and open it in desktop Chrome:

```
node serve.ts        # then open http://localhost:8080
```

| Input | Action |
| --- | --- |
| A / D or ← / → | Walk |
| Hold E (or hold mouse) | Gather: chop a tree, chip a boulder, pick a bush |
| F | Eat an emberberry |
| Space (or click) | Swing the hatchet |
| B | Choose a campfire, then click to place it |
| N | Choose a lean-to, then click to place it |
| Esc | Cancel building |
| R | Start again after the mist takes Wren |

The HUD shows health and hunger with numbers, a day counter with a
sun/moon clock dial, and your pack along the bottom. Hunger drains all
day; an empty belly drains health. Nights grow more dangerous as the
days pass — the pack of Gloamhounds grows.

## Layout

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  the output directory and writes `dossier.json` with the vendored
  make.fun library (`vendor/makefun-game.ts`, copied unchanged).
- `serve.ts` — a small static server for playing locally.
- `game/` — the game itself: `index.html` plus ES modules under
  `game/src/`, one job each — `world.js` grows the valley, `daycycle.js`
  runs the clock and sky, `player.js` is the wanderer, `creatures.js` the
  Gloamhounds, `render.js` draws the world, `hud.js` the interface,
  `particles.js` the chips and embers, `sound.js` the synthesized sounds,
  and `shots.js` stages the screenshot scenes (`?shot=day|gather|build|night`).
- `screenshots/` — four real renders of the game: a first morning, a
  gathering in progress, a camp built at dusk, and a night at the fire
  with the hounds at the edge of the light.

## License

MIT — see `LICENSE`.
