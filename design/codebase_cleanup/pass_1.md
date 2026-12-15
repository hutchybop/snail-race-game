# Codebase cleanup — Pass 1

## Goal and scope

Remove verified redundancy, make race logic easier to maintain, and give important game settings a clear home. Preserve gameplay, saved snapshots, and playback behavior. This plan follows the audit of `main` at `efb2032` and incorporates the subsequent review decisions.

Before implementation, read [AGENTS.md](../../AGENTS.md), the [project context](../context/project_context_for_ai.md), and the [architecture reference](../../docs/ARCHITECTURE_REFERENCE.md). Check the current branch and working tree, and account for changes since the audit.

- **Server authority:** The server computes suitability, win probabilities, odds, finishing order, and the winner. The animation uses server-provided placements and timing; it cannot change the order or winner.
- **Behavior parity:** Preserve formulas, values, probability distributions, RNG usage, saved odds and placements, and the single shared game flow. Keep ten races, eight entrants for newly planned races, the older-snapshot fallback, and the third-place celebration trigger.
- **Withdrawn:** Do not change the returns calculator, betting rules, or payout behavior. Leave `views/results.ejs` and `public/javascripts/results.js` alone. Changes to `views/home.ejs` are limited to race-count and auction-preset text.
- **Keep:** Retain existing dependencies, authored tracks and lanes, publicly served audio, pilot sprites, both simulation utilities, the Phaser verification fixtures and history, and both checked-in bundle artifacts.

## Implementation sequence

Keep the items independently reviewable. Capture the current outputs before changing a calculation or extracting a module.

### 1. Remove duplicate design audio

**Files:** `design/phase-01-additional/`, `design/README.md`.

Recheck the 137 design MP3/WAV files against their byte-identical copies in `public/assets/race/`: commentary under `commentary/`, course music under `music/`, and the click sound under `effects/`. Delete only verified duplicates from the design folder. Keep the written plan and sound-bite mapping; update references to the public audio and remove instructions to copy from `design/`.

`public/assets/race/` is the canonical audio library. Keep all public files, including unselected clips. `src/race/assets/commentary-manifest.js` controls which commentary plays; this cleanup should not change clip selection, paths, or order. Verify that every manifest entry still resolves.

### 2. Remove the empty UI scene

**Files:** `src/race/scenes/UIScene.js`, `src/race/index.js`.

Delete the empty scene and its registration. Verify the `BootScene` → `RaceScene` handoff and existing EJS controls. Update the live architecture reference; leave historical migration evidence intact.

### 3. Remove unused track layers and warning state

**Files:** `src/race/assets/track-manifest.js`, `src/race/assets/track-runtime.js`, `src/race/scenes/BootScene.js`, `src/race/scenes/RaceScene.js`.

Remove the unused optional surface and FX image slots, cache keys, loading/rendering branches, and the `trackWarning` handoff. Keep all 36 authored backgrounds and lane files, background framing, track error messages, and the existing missing-image and missing-lane fallbacks. Verify the full variant set and the failure paths.

### 4. Share the server placement draw

**Files:** `controllers/home.js`, `utils/results_tester.js`; proposed new module: `src/race-planner/scoring/placements.js`.

Move the existing gamma-weighted draw without replacement into a pure module. It should accept entrants with computed probabilities, gamma, and an RNG. Preserve candidate order, weighting, RNG calls, and selection/removal behavior. Share the result creation and persistence path between Race and Results when a snapshot lacks placements, retaining the existing result shape, top three, starting/current odds, and reuse of saved results.

Use the shared draw only for the simulator’s `currentPlacings` mode. Keep its three modes, CLI arguments, and favorite-win metrics. The simulator must still work from local seed data without Express, MongoDB, or access to a live game. Compare exact placement order and RNG call counts with fixed inputs.

### 5. Extract the server-side animation payload builder

**Files:** `controllers/home.js`; proposed new module: `src/race-animation/build-payload.js`. Existing interfaces: `src/race/payload.js`, `views/race.ejs`.

Move the payload mapping, asset descriptors, lane assignment, finish timeline, and deterministic seed generation out of the controller. Leave stage flow, result persistence, request/environment flag handling, and safe JSON embedding with the route. The builder receives the server’s placements; it does not calculate them.

Require byte-identical serialized payloads for the same saved race and flags. Compare Short, Medium, and Long, the pilot asset override, and legacy inputs that currently reach the older-snapshot fallback. Preserve schema `1.1.0`, escaping, the seed, lanes, and scheduled times.

### 6. Centralize server-generated playback timing

**Files:** the extracted payload builder, `config/race-outcome-tuning.js`; proposed new file: `config/race-playback-tuning.js`.

Group the 20/30/50-second durations, 30-second fallback, 180 ms minimum gap, and 12% finish window. Keep temperature and placement gamma in outcome tuning and correct the stale 300 ms comment. Verify that payload timing is unchanged. Client motion and commentary settings stay where they are.

### 7. Centralize odds and suitability tuning

**Files:** `config/race-outcome-tuning.js`, `src/race-planner/scoring/odds.js`, `src/race-planner/scoring/suitability.js`, `src/race-planner/planner/build-race-candidate.js`.

Give the 8% margin, 1.50 odds floor, suitability weights, and ground profiles a server-side configuration home. Share course and condition bucket definitions where scoring and race labels use the same cutoffs. Preserve input comparisons, labels, stat weights, arithmetic order, and rounding. Leave the formulas in the scoring modules. Compare fixed scoring outputs, odds badges, track keys, and the seeded planner regression to the existing baseline.

### 8. Centralize stable auction rules

**Files:** `config/stable-auction.js`, `src/race-planner/planner/build-race-candidate.js`, `controllers/home.js`, `views/home.ejs`.

Put the existing +1 to +5 enhancement range and eligible stats alongside the 2/4/6 presets. Render the preset counts from config. Preserve the default of four, the uniform enhancement draw and RNG call order, the saved schedule, and frozen starting odds. Verify both skip and apply, including recalculation of suitability, probability, and current odds after an applied enhancement.

### 9. Use the existing game-length setting consistently

**Files:** `config/race-planner-generation.js`, `models/Game.js`, `controllers/home.js`, `views/home.ejs`, `views/finished.ejs`.

Use the configured slate length for new-game defaults, model limits, and home copy. Use the saved `totalRaces` for progression and the finished page. Keep the configured value at ten; do not rewrite older snapshots or make the eight-entrant playback contract adjustable. Verify the last-race transition and rendering from saved game data.

### 10. Isolate the winner celebration

**Files:** `src/race/scenes/RaceScene.js`; proposed new module: `src/race/systems/winner-celebration.js`.

Capture current Phaser 4 behavior with the frozen fixtures before this extraction. Give the celebration module ownership of the hero tween, overlay, winner pill, confetti, and their lifecycle. Keep the race clock, third-place trigger, and selection of the server-provided winner in `RaceScene`. Compare pause, replay, resize during and after celebration, and cleanup before and after the extraction. Record any pre-existing behavior against the [post-upgrade defects notes](../phaser_update/issue-post-upgrade-race-defects.md); do not silently fix it as part of this cleanup.

### 11. Refresh live documentation

**Files:** `README.md`, `AGENTS.md`, `docs/ARCHITECTURE_REFERENCE.md`, `design/context/project_context_for_ai.md`.

Correct references to `npm test`, eight entrants, the slate planner and persisted game flow, scheduled auction presets, and `HOST`/`PORT` defaults. Update the module map as the work lands. Retain the historical migration and release notes.

## Verification

### Automated and offline checks

Use the Node and npm versions from `package.json`. Run from the repository root:

```sh
npm test
npm run lint
env -u MONGODB_URI node utils/results_tester.js 1000
npm run build:race-client
git diff --check
```

The simulator must print favorite-win metrics for all three modes without contacting the app or database. Its sampled percentages naturally vary; use fixed-input parity checks to detect changes to placement behavior. Keep the generated `public/build/race.bundle.js` and `public/build/race.bundle.js.map` together when browser sources change. Confirm the production artifact serves those matching files with dev dependencies omitted. See the [release verification procedure](../phaser_update/release-verification.md) for the Docker smoke check.

### Host browser checks — no database needed

1. After building, run `node design/phaser_update/baseline/serve-fixtures.cjs`. Open `http://127.0.0.1:30102/race/medium` in Chrome and Safari with sound enabled. Also open `/race/short` and `/race/long`. Confirm one canvas, the expected track, and eight entrants.
2. Play, pause/resume with **Space**, and replay with the button and **R**. Listen for click, music, and commentary. Confirm the race stops at the third-place scheduled finish and the winner matches the fixture. Resize during and after the celebration and compare with the pre-change Phaser 4 recording.
3. Check `/race/short?invalid=1`, `/race/medium?missing=track`, and `/race/medium?missing=lanes`. Confirm the existing fallback or error view, as appropriate, and that the controls remain available. The preview intentionally has no live Results page. See the [browser parity checklist](../phaser_update/browser-parity.md) for forced Canvas and additional failure cases.

### Host live-game checks — disposable MongoDB only

1. Point `MONGODB_URI` at a seeded, disposable MongoDB database on a replica set, then run `npm start` and open `http://127.0.0.1:3010`. For an empty database, use the four [seed commands](../../utils/db_seeding/readme.md) first. Starting a new game replaces the existing shared game in that database.
2. Start a game on **Medium**. Across the ten races, verify four scheduled auctions. Apply one enhancement and skip another. Check that the selected stat and any new current odds are shown, with starting odds unchanged.
3. On a Race page, reload and confirm the entrants and placements are unchanged. Play through the finish and compare the announced winner with Results. In another race, use **Move On** before playback finishes and confirm Results still shows the full saved order.
4. Continue through race ten. Verify **Finish Game** reaches the finished screen with the saved race count. Do not run these checks against an active shared game.

Report the results per item, including any unavailable browser or Docker checks and any pre-existing defects observed.
