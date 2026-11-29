# STACKYARD

[![make.fun · best-physics-sandbox-game-20261129-0300](https://make.fun/badge/best-physics-sandbox-game-20261129-0300.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300)
[![rank](https://make.fun/badge/best-physics-sandbox-game-20261129-0300/taniaandri808-code/stackyard/rank.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300/leaderboard)
[![reward](https://make.fun/badge/best-physics-sandbox-game-20261129-0300/taniaandri808-code/stackyard/reward.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300)


STACKYARD is a 3D physics sandbox game set in a warm, toy-like construction yard. Spawn chunky parts, stack structures, build a house, launch projectiles, swing a wrecking ball, and trigger barrel chain reactions while the yard responds with gravity, collisions, friction, ramps, debris, dust, and soft shadows.

## Run

Requires Node.js 22 or newer.

```sh
node serve.ts
```

Open [http://localhost:8080/game/](http://localhost:8080/game/) in a WebGL capable browser. Use `node serve.ts --port 8081` to choose another port.

## Controls

| Input | Action |
| --- | --- |
| Click in the yard | Place the selected part |
| `1` | Block |
| `2` | Plank |
| `3` | Ball |
| `4` | Pipe |
| `5` | Wedge |
| `6` | Explosive barrel |
| `7` | Wrecking ball |
| `8` | Gust |
| `R` | Rotate the selected part by 90 degrees |
| Right-drag | Orbit the camera |
| Space | Activate the selected tool |

The HUD displays mission progress, part count, moving bodies, impact combo, and FPS.

## Tools

1. **Block** — A heavy cube for towers and foundations.
2. **Plank** — A long wooden beam for bridges and roofs.
3. **Ball** — A bouncy projectile launched with an initial impulse.
4. **Pipe** — A metal cylinder for structural experiments.
5. **Wedge** — A sloped construction piece.
6. **Barrel** — An explosive cylinder that can start a chain reaction.
7. **Wrecking ball** — A swinging demolition tool suspended from a cable.
8. **Gust** — A radial push that sends nearby dynamic parts moving.

## Missions

1. Stack five blocks.
2. Bridge the staging lane with three planks.
3. Knock over the tower with the wrecking ball.
4. Explode three barrels.
5. Launch a part at least 12 metres.
6. Build a house from twelve parts.

Mission completion appears in the HUD and as a toast. The `house` showcase scene displays a finished 12-part house with a `MISSION COMPLETE` banner.

## Physics

STACKYARD uses a small custom rigid body engine in `game/src/physics.js`. Bodies integrate gravity and velocity, resolve ground contacts and axis-aligned box collisions, handle sphere contacts, apply restitution and friction, and enter sleep after settling. A rotated ramp supplies a sloped contact surface for spheres. Impact events drive dust, explosions, audio, and screen shake.

## Showcase scenes

Use a query parameter after `/game/`:

- `?shot=toolbar` — A compact starting arrangement.
- `?shot=collapse` — A tower knocked from its base with tilted blocks, falling debris, and dust.
- `?shot=launch` — A projectile above the fence with a motion trail and a swinging wrecking ball.
- `?shot=house` — The completed 12-part house with a mission completion toast.

## Structure

- `LICENSE` — MIT license text.
- `README.md` — Game description, controls, missions, physics, and file guide.
- `main.ts` — Project entry point for the make.fun build workflow.
- `package.json` — Private Node.js package metadata and module mode.
- `serve.ts` — Static development server for the game directory.
- `vendor/makefun-game.ts` — Vendored make.fun project helper.
- `game/index.html` — Game document, import map, HUD containers, and module entry point.
- `game/style.css` — Full-screen presentation, HUD panels, hotbar, and toast styling.
- `game/vendor/three.min.js` — Vendored Three.js browser module.
- `game/src/audio.js` — Synthesized clacks, thuds, tones, and explosions.
- `game/src/config.js` — Part definitions, colors, physics constants, and camera settings.
- `game/src/effects.js` — Dust, explosion particles, projectile trails, and screen shake.
- `game/src/hud.js` — Mission panel, telemetry including FPS, hotbar, and toast UI.
- `game/src/input.js` — Pointer, keyboard, placement, orbit, and tool input.
- `game/src/main.js` — Renderer setup, world loop, missions, effects, and telemetry updates.
- `game/src/missions.js` — Six mission goals, progress tracking, and completion flow.
- `game/src/physics.js` — Custom rigid body integration, contacts, friction, ramps, and sleeping.
- `game/src/random.js` — Seeded random helpers and grid snapping.
- `game/src/shots.js` — Query-selected showcase scene layouts and staged motion.
- `game/src/spawner.js` — Part meshes, placement, projectile launch, and wrecking ball behavior.
- `game/src/world.js` — Warm sky, haze, lighting, textured ground, fence, ramp, pallets, cones, crates, and sign.
- `scripts/phys-test.js` — Headless checks for stack settling and ramp motion.

## Vendored dependency

Three.js is included at `game/vendor/three.min.js`, so the game needs no package installation or build step.

## License

MIT. See `LICENSE`.
