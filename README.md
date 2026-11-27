# Gobble Dash — The Turkey's Great Escape

[![make.fun](https://make.fun/c/turkey-run-game-01)](https://make.fun/c/turkey-run-game-01)
[![turkey-run-game-01](https://make.fun/c/turkey-run-game-01)](https://make.fun)
[![Built for make.fun](https://make.fun/c/turkey-run-game-01)](https://make.fun/c/turkey-run-game-01)

A complete, original turkey escape game for the [make.fun turkey-run-game-01 competition](https://make.fun/c/turkey-run-game-01). Thanksgiving is tonight, and you are the turkey. Outrun the farmer through the farmyard and the kitchen, dodge the oven and the carving knife, hide in the haystacks, grab the corn, and reach Freedom Forest at 1000 m.

## How to play

- **↑ / W / Space** — jump
- **↓ / S** — crouch, and hide in a haystack (hold it while standing in hay)
- **← / →** — nudge forward or back
- **P** — pause, **M** — mute, **Enter** — start / run again
- Mouse clicks the menu buttons.

## The game

- **Title screen** with the rules, then a run with a live HUD (score, distance, lives, stage, best distance).
- **The farmer** chases, searches the hay when he loses you, and lunges when he corners you. He is fast, but honest — a good jump beats him.
- **Three stages**: the farmyard (fences, hay bales, pumpkins), the kitchen (a roaring oven, a swinging carving knife, pots), and Freedom Forest.
- **Hazards and pickups**: corn (+10), golden corn (+50), fences and pumpkins to jump, haystacks to hide in. 3 lives; lose them all and you are caught.
- **End screens for both fates**: ESCAPED! at 1000 m, or CAUGHT! with your score, distance, corn and best — plus restart.
- **Sound** is synthesised live with WebAudio (gobbles, alarms, sizzles) — no audio files, no network.

## Play it offline

```sh
node serve.ts
# open http://localhost:8080
```

Everything under `game/` is static files; the game makes no network request. Screenshots in `screenshots/` are real renders of the game's own code (`game/src/shots.js` arranges each scene with `?shot=title|play|kitchen|end`).

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored `buildDossier` library.

## Structure

| File | Job |
|---|---|
| `game/index.html` | Page shell, canvas, status line |
| `game/src/config.js` | Canvas, palette, stages, tuning |
| `game/src/audio.js` | Synthesised WebAudio sounds |
| `game/src/input.js` | Keyboard and mouse |
| `game/src/turkey.js` | The turkey: physics and art |
| `game/src/farmer.js` | The farmer: chase / search / corner AI and art |
| `game/src/world.js` | Spawning, scrolling, collisions, seeded RNG |
| `game/src/render.js` | Backgrounds, HUD, title and end screens |
| `game/src/shots.js` | Fixed screenshot scenes |
| `game/src/main.js` | Game loop and state machine |
| `main.ts` | Entry program: copies the game, writes the dossier |
| `vendor/makefun-game.ts` | The kit's dossier library, unchanged |

## License

MIT — see `LICENSE`.
