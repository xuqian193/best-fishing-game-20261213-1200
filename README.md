[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/xuqian193/best-fishing-game-20261213-1200/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/xuqian193/best-fishing-game-20261213-1200/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

# Noonwater — 3 spots, 12 species, 1 pier-clock day

A bright midday fishing game for the make.fun bounty
[best-fishing-game-20261213-1200](https://make.fun/bounty/best-fishing-game-20261213-1200).
One day on a pier, 06:00 to 18:00: land 1400c of fish before the light goes.

## How to play

- **1 / 2 / 3** choose a spot — Sandflat, Coral Reef, Drop-Off. Where the
  bobber lands is the spot you actually fish, so cast power matters.
- **W / S** set the bait shallow or deep. Spots, depth and the clock decide
  which of the 12 species are feeding; a Gold Arowana only rises at the
  Drop-Off in the afternoon.
- **Hold SPACE or mouse, release** to cast. Watch the bobber: nibbles lie,
  the big dip is real — **strike** with SPACE or a click.
- The fight is read, not mashed. The fish telegraphs its run (arrow, red
  line, "IT RUNS — EASE OFF!"). Reel while it rests, release during the
  surge, lean with **A / D** to bleed tension. Reel into a surge and the
  line snaps; leave it slack and it slips the hook.
- Every catch is counted, weighed and priced in **Today's Log**; the day's
  worth is always on screen. Spend coins in the tackle shop (**B**) on a
  longer rod, braided line, glow bait and more — each changes the cast or
  the fight by a stated number.
- **M** mutes. All sound is synthesized (cast whoosh, bobber plip, bite
  ding, reel clicks, splash, coin chime); no audio files, no network.

## Run it

Static files, no build step, no network request:

```sh
node serve.ts        # then open http://localhost:8080
```

or open `game/index.html` in desktop Chrome. Node 22.18+ for `main.ts`,
which copies `game/` and `screenshots/` to `/output` (or
`$MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` with the vendored
make.fun library.

## Tests and screenshots

```sh
node --test tests/game.test.mjs   # pools, cast landing, fight, ledger
node shoot.mjs                    # re-shoot the 4 staged screenshots
```

## Layout

- `game/index.html` + `game/src/` — the game: `config.js` (spots, species,
  gear), `state.js` (day, feeding pools, cast landing), `fight.js`
  (tension model), `economy.js` (log, shop, day worth), `fish-art.js`
  (species silhouettes), `render.js` (scene, HUD, log panel), `audio.js`,
  `shots.js` (screenshot staging), `main.js` (loop and input).
- `main.ts`, `vendor/makefun-game.ts` — the make.fun hand-in.
- `screenshots/` — cover fight, strike, shop, and the day's-worth receipt.
