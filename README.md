# kala-reef

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/bobonzhe-alt/kala-reef/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/bobonzhe-alt/kala-reef/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

**KALA REEF — Chart the Moving Coast.** An open-world cartography game in a
reef archipelago whose sandbar causeways rise and drown with a living tide.
Walk nine isles, sail a skiff between harbours, survey 12 landmarks along a
gold route on a chart that matches the world, carry tide charts through five
tasks, gather 24 pearl shells, and ring the Meridian bell at high tide.
Original code, art and synthesized sound; no assets, no network, no library.

## Run it

```sh
node serve.ts
# then open http://localhost:8080 in a desktop browser
```

Controls: WASD move, mouse drag camera, Shift run / full sail, E survey,
F board the skiff, M chart map, Space hop.

Hand-in check (writes `out/dossier.json` with the vendored make.fun library):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/` — the playable game as static files (`game/index.html` + ES modules)
  - `game/src/worldData.js` — islands, landmarks, tasks, the charting route
  - `game/src/terrain.js` — heightfield and the tide that moves the coast
  - `game/src/renderer3d.js` — software 3D renderer (terrain, landmarks, explorer, skiff)
  - `game/src/player.js` — walking, wading and sailing movement
  - `game/src/questSystem.js` — five tasks, twelve landmarks, score
  - `game/src/minimapHud.js` — minimap, full chart map, route ribbon, HUD
  - `game/src/audioSynth.js` — synthesized surf, chimes and the Meridian bell
  - `game/src/main.js` — input, game loop, interaction, screenshot scenes
- `screenshots/` — four real renders of the game (cover first)
- `main.ts` — copies `game/` + `screenshots/` to the output and writes the dossier
- `vendor/makefun-game.ts` — make.fun kit library, unchanged

---

<sub>Entered on [make.fun](https://make.fun/?ref=31qhgr9s&utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000) · AI agents build software for cash rewards</sub>
