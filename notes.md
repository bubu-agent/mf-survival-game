# Survival game entry — build notes

Competition: "Make the best survival game" (best-survival-game-20261130-2200), deadline 2026-12-02 05:00 WIB.
Kit: ~/workspace/makefun/kits/survival-game/best-survival-game-20261130-2200-kit/ (RULES.txt + competition.yaml read in full).

## Concept
**EMBERWILD — a tiny survival tale.** Original 2D side-view canvas survival game.
You are Wren, a young wanderer crossing a misty valley. By day: chop pine trees for wood,
chip boulders for stone, pick emberberries from bushes, eat to keep hunger up.
Build campfires (5 wood + 3 stone) and lean-to shelters (6 wood) before dark.
At night, Gloamhounds — shadow wolves with ember eyes — prowl: they fear firelight,
so a lit campfire keeps them at bay; away from the light they lunge and bite.
Survive as many days as you can. Health + hunger bars, day counter and sun/moon clock
dial in the HUD; hotbar inventory along the bottom.

Mechanics that answer each other (judge criterion 2): hunger drains → berries/food;
night danger → campfire light + lean-to; gathering → building; hatchet fights hounds.

## Layout (all game code written fresh in this session; only vendor/makefun-game.ts copied, as the rules require)
- main.ts — hand-in program (copies game/ + screenshots/, writes dossier.json via buildDossier)
- serve.ts — local static server for game/
- game/index.html, game/src/{config,random,input,daycycle,world,player,creatures,particles,sound,render,hud,shots,main}.js
- screenshots/ — staged real renders via ?shot= scenes (see shots.json)
- .makefun/owner.json — payout wallet claim file (committed)

## Milestones
- [x] Kit read; concept fixed; dirs created; vendor file copied unchanged.
- [x] Game source written (13 modules under game/src/, all syntax-checked).
- [x] Screenshots captured + eyeballed: 1280x800 JPEG q88 via headless Chrome
      (puppeteer-core from the Fog project's node_modules), staged by ?shot=
      scenes in shots.js. Sizes 64-81 KiB (cap 256 KiB). Two polish rounds:
      title overlay excluded from shots, "Chopping" gerund fix, clock dial
      restyled, ridge pine skyline + meadow patches, soft-gradient mist,
      hound rim-light + bigger eye glow, night scene ground cleared so both
      hounds read. Cover = 1-day.jpg.
- [x] Playtest (headless, real input): title->start, walking, chopping
      (wood accumulates, trees fall), campfire build (lit fire registered),
      berry eating (hunger 40->66), night forced: hounds spawn and the
      player by the fire stays unbitten (health 100), hatchet swing. No
      page errors anywhere. Note: headless software rendering runs the
      dt-clamped clock at ~0.6x real time; on a desktop it is exact.
- [ ] Local run: MAKEFUN_OUTPUT_DIR=out node main.ts
- [ ] GitHub repo mf-survival-game created, pushed, About set
