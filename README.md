# Ember Canyon: Dawn Courier

[![make.fun bounty](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/bounty/best-flight-game-20261220-1200)

An original offline flight game built for the
[make.fun](https://make.fun/bounty/best-flight-game-20261220-1200)
"Make the best flight game" bounty. You are the dawn mail courier of a desert
canyon: thread the amber rings down the river, mind fuel and hull, and land
gently on the lantern-lit mesa strip. Three deliveries — sunrise, crosswind
morning and dusk — with lit brass instruments, a canyon chart and synthesised
engine sound.

![Ember Canyon in flight](screenshots/1-cover.jpg)

## Play

Serve `game/` with any static server — it plays offline with no network
request beyond its own files:

```sh
node serve.ts
# then open http://localhost:8080
```

## Controls

- Mouse position steers; hold the mouse button to boost
- `←` `→` (or `A` / `D`) bank, `↑` `↓` pitch
- `W` / `S` throttle up / down
- `C` cockpit / chase view, `P` pause, `R` restart, `M` mute
- `Enter` to take off

Land slow, wings level and sinking gently on the strip to earn the delivery
bonus. Your best score is kept in local storage.

## Layout

- `game/index.html` — the page shell
- `game/src/main.js` — game state, flight model, input, scoring
- `game/src/render.js` — canyon, river, mesas, rings, runway, chart
- `game/src/aircraft.js` — the courier plane and cockpit frame
- `game/src/hud.js` — instruments, compass, title and end cards
- `game/src/world.js` — canyon geometry and ring courses
- `game/src/audio.js` — synthesised engine, wind and chimes
- `game/src/config.js` — missions, palettes, flight constants
- `main.ts` — entry program (Node 22): copies `game/` and `screenshots/`
  to the output directory and writes `dossier.json` via
  `vendor/makefun-game.ts`
- `screenshots/` — real renders of the game running in Chrome
- `about.md` — the game's story and how it plays

## License

MIT — see [LICENSE](LICENSE).
