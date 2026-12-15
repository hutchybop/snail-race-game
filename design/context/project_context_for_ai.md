# Snail Race — Project Context for AI Agents

Use this file as the primary briefing context before making changes.

## 1) What this project is

Snail Race is a local, server-rendered web game where a host runs a 10-race game day.  
Players view race info, place bets externally (not persisted in app), watch race outcomes, and continue through game stages.

The app currently uses:

- **Node.js + Express 5**
- **EJS + shared layout includes**
- **MongoDB (Mongoose)**
- Static CSS/JS under `public/`

## 2) Core architecture

- Entry point: `app.js`
- Stage flow and routes: `controllers/home.js`
- Slate generation and server scoring: `src/race-planner/`
- Server-to-client playback payload: `src/race-animation/build-payload.js`
- Phaser playback: `src/race/`
- Models: `models/`
  - `Game` (single shared active game document)
  - `Snail`
  - `Course`
  - `RaceCondition`
- Views: `views/`
- Static assets: `public/`

Reference doc: `docs/ARCHITECTURE_REFERENCE.md`

## 3) Game/state model (important)

This app intentionally uses **one shared `Game` document** (not one per user).

`Game` tracks:

- `status`: active/finished
- `currentRaceNumber` (1–10)
- `totalRaces` (default 10)
- `currentStage`: `betting | auction | auctionResult | race | results | finished`
- `races`: persisted race snapshots

### Stage flow

`home -> betting -> (auction?) -> auctionResult? -> race -> results -> next race ... -> finished`

Controller enforces stage redirects so pages can’t be visited out of order.

## 4) Race snapshot behavior

The planner generates the full slate when the host starts a game. The server
reserves its unique signature and replaces the shared game in a transaction.
Each snapshot in `Game.races` includes:

- selected course + display labels + raw numeric values
- selected conditions + display labels + raw numeric values
- selected snails (exactly eight for newly planned races), suitability, probabilities, odds
- optional stable auction metadata
- race result (`placements`, `top3`) once generated

This prevents re-randomization after refresh/navigation.

## 5) Current race logic (already implemented)

- `src/race-planner/scoring/` calculates suitability from snail stats vs
  course/condition profile, transforms it into win probabilities and odds,
  and draws placings without replacement.
- Race and Results share result creation in `controllers/home.js` and reuse
  persisted results.

Important: race results are simulation outputs already fixed server-side.

## 6) Domain entities

### Snails (`models/Snail.js`)

- identity: `name`, `race_number`
- core stats: `speed`, `stamina`, `accel`, `agility`, `temp`
- ground suitability: `firm`, `good`, `soft`, `heavy`, `muddy`
- `ground_suit` enum for display profile

### Courses (`models/Course.js`)

- `name`
- numeric traits (1–10): `ground_type`, `distance`, `bends`

### Race conditions (`models/RaceCondition.js`)

- numeric traits (1–10): `obstacle`, `weather`

## 7) Label buckets used in UI

- Ground: Firm / Good / Soft / Heavy / Muddy
- Distance: Short / Medium / Long
- Bends: Gentle / Straight / Multiple / Sharp
- Obstacles: Puddles / Uneven / Loose / Flat
- Weather: Dry / Rain / Windy

## 8) Stable auction rules (implemented)

- Low (2), Medium (4, default), or High (6) selects how many randomly chosen
  races are scheduled for an auction at game start.
- User can apply enhancement +1 to +5 to one visible snail stat.
- Applying an enhancement recalculates suitability, probabilities, and current
  odds while preserving starting odds. The auction outcome is persisted.

## 9) Frontend status

- Most pages are traditional EJS + Bootstrap cards.
- `views/race.ejs` now runs Phaser race playback using server-provided animation payload.
- Schema `1.1.0` requires exactly eight entrants before Phaser mounts. Older
  snapshots with other counts keep their persisted data and show the existing
  Try Again / Skip to Results fallback without a race canvas.
- Track runtime resolves deterministic authored course variants via:
  - `src/race/assets/track-keys.js`
  - `src/race/assets/track-manifest.js`
- All Phase 4 handcrafted track assets are now wired (`36/36` variants), each with image + `lanes.json`.

## 10) Phaser plan summary (approved direction)

- Use **Phaser 4.3.0** (pinned dev dependency) with **esbuild/npm** bundling.
  The production image installs dependencies with `npm ci --omit=dev` and
  serves the checked-in race bundle and source map from `public/build/`.
- Cartoon style, angled top-down, point-to-point curved tracks.
- Eight entrants in fixed lanes.
- Controls: play/pause/skip/restart.
- Payload durations: Short 20s, Medium 30s, Long 50s. Normal playback stops
  when the third-place scheduled finish triggers the winner sequence.
- Strict separation:
  - server decides outcomes
  - client animation visualizes persisted placements only
- Stat-driven motion feel is allowed, but final order must match saved placements.
- `src/race/scenes/RaceScene.js` owns the third-place trigger and picks the
  server-provided winner. `src/race/systems/winner-celebration.js` owns the
  hero tween, overlay, pill, and confetti.

## 11) Environment and run commands

- Use the Node.js and npm versions from `package.json` `engines`.
- Setup: copy `.env.example` to `.env`, set `MONGODB_URI` to a MongoDB
  replica-set URI. Production uses the process environment.
- Run app: `npm run dev` or `npm start` (optional: `npx nodemon app.js`)
- `PORT` defaults to `3010`; `HOST` defaults to `127.0.0.1` locally and
  `0.0.0.0` in production.
- Phaser client bundle:
  - build once: `npm run build:race-client`
  - watch mode: `npm run dev:race-client`
- Tuning helpers:
  - outcome tuning: `config/race-outcome-tuning.js`
  - server payload timing: `config/race-playback-tuning.js`
  - motion tuning: `src/race/config/motion-tuning.js`
  - offline simulation: `node utils/results_tester.js <trials> [placing-gamma]`
  - live simulation: `node utils/snail-odds-place.js <number_of_races>` (replaces the shared game)
- Seed data commands:
  - `npm run seed:snails`
  - `npm run seed:snail-race-numbers`
  - `npm run seed:courses`
  - `npm run seed:conditions`

## 12) Project constraints and guardrails

- Run `npm test` and `npm run lint`. Rebuild both checked-in race artifacts
  with `npm run build:race-client` after changing the client.
- Keep changes consistent with existing Express/EJS architecture.
- Do not mix simulation decision-making into animation/client code.
- Preserve race snapshot persistence behavior.

## 13) Recommended files to read before coding

1. `docs/ARCHITECTURE_REFERENCE.md`
2. `controllers/home.js`
3. `design/core-design/snail_race_design.md`
4. `design/core-design/phaser_design.md`
5. `views/race.ejs` (if working on race visuals)

---

If unsure, prioritize: **data integrity, stage flow correctness, and simulation/animation separation**.
