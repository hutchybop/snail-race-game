# Architecture Reference

This document describes the current implementation of the Snail Race app.
It focuses on runtime behavior and source-of-truth files in this repository.

## 1. System overview

Snail Race is a single-host web app built with:

- **Express 5 + EJS** for server-rendered pages and form-based flow
- **MongoDB + Mongoose** for catalog data and persisted game snapshots
- **Phaser (bundled with esbuild)** for the race animation client on the race page

The app stores one shared `Game` document at a time. Each race is snapshotted into
`Game.races`, so reloads and stage transitions keep the same entrants, odds, and
results for that race. Starting a new game plans the ten-race slate up front,
with eight entrants per race, then reserves a unique slate signature and
replaces the shared game in a MongoDB transaction.

## 2. Runtime flow

### Core server files

- `app.js`
  - Express setup, static assets, EJS view configuration, route registration
  - MongoDB connection and listener (`PORT` defaults to `3010`; `HOST` defaults
    to `127.0.0.1` locally and `0.0.0.0` in production)
- `controllers/home.js`
  - Stage guards, redirects, auction application, and result persistence
  - Race page flags, safe payload serialization, and EJS rendering
- `src/race-planner/`
  - Slate planning, scoring, and transactional slate reservation
- `src/race-animation/build-payload.js`
  - Animation payload, asset descriptors, deterministic seed, lanes, and finish timeline
- `models/`
  - `Game.js`, `Snail.js`, `Course.js`, `RaceCondition.js`, `UsedSlate.js`
- `utils/errorHandler.js`, `utils/ExpressError.js`

### Route/stage lifecycle

`currentStage` transitions:

`betting -> [auction -> (auctionResult if applied)] -> race -> results -> (betting | finished)`

Registered endpoints:

- `GET /`
- `POST /game/start`
- `GET /betting`, `POST /betting/next`
- `GET /auction`, `POST /auction/next`
- `GET /auction/result`, `POST /auction/result/next`
- `GET /race`, `POST /race/next`
- `GET /results`, `POST /results/next`
- `GET /finished`
- `GET /health` (JSON liveness)

Unknown routes are converted to 404 via `ExpressError` and rendered by
`views/error.ejs`.

## 3. Data model

### Game

`Game` is the shared host session document:

- `status`: `active | finished`
- `currentRaceNumber`
- `totalRaces`: saved length used for progression and the finished page;
  new games use `config/race-planner-generation.js`
- `currentStage`
- `races`: array of persisted race snapshots (mixed schema)

### Catalog models

- `Snail`: identity, race number, core stats, ground suitability stats
- `Course`: name + numeric `ground_type`, `distance`, `bends`
- `RaceCondition`: numeric `obstacle`, `weather`

## 4. Race generation and outcomes

`src/race-planner/planner/` builds and schedules the slate.
`src/race-planner/scoring/` owns server-side race calculations, with tuning in
`config/race-outcome-tuning.js`.

- Suitability combines ground/distance/bends/obstacle/weather weighted scores.
- Suitability -> win probability uses exponential strength with temperature.
- Display odds use an 8% bookmaker margin, two-decimal rounding, and a 1.50 minimum.
- Odds badges mark favorite / second favorite / outlier.
- `scoring/placements.js` draws without replacement (`winProbability ^ gamma`).
  Race and Results reuse saved placings; if missing, the controller draws and
  persists them with starting/current odds and the top three.
- Auction can modify one selected stat by `+1..+5`, then recalculates
  suitability/probability/current odds while preserving starting odds.
- New games schedule 2, 4 (default), or 6 auctions in randomly selected races.
  `config/stable-auction.js` also defines the enhancement range and eligible
  stats. The schedule and enhancement are stored in the race snapshots.

## 5. Phaser race client

### Build and entry points

- Source: `src/race/`
- Checked-in outputs: `public/build/race.bundle.js` and `public/build/race.bundle.js.map`
- Build script: `npm run build:race-client`
- Watch script: `npm run dev:race-client`

### Runtime path

- `build-payload.js` maps server placements to schema `1.1.0`, using
  `config/race-playback-tuning.js` for race durations and finish timing.
- `controllers/home.js` safely serializes the payload and renders `views/race.ejs`
- `views/race.ejs` embeds payload JSON and loads `/build/race.bundle.js`
- `src/race/index.js` validates the payload and mounts Phaser. Older snapshots
  with other entrant counts show the existing Try Again / Skip to Results fallback.
- Scenes:
  - `BootScene`: preload track/audio/snail assets
  - `RaceScene`: track, race clock, playback, commentary/music, and the third-place
    trigger for the server-provided winner. Controls are rendered in EJS.

### Race client support modules

- `src/race/payload.js`: strict payload parser/validator
- `src/race/systems/motion-model.js`: deterministic motion keyframes
- `src/race/systems/commentary-director.js`: seeded commentary playback scheduler
- `src/race/systems/camera-fit.js`: authored-lane to viewport fit
- `src/race/systems/winner-celebration.js`: winner tween, overlay, pill, confetti, and their lifecycle
- `src/race/assets/*`: commentary/music manifests and lookup for the 36 track backgrounds and lane files

## 6. Views and static assets

### EJS templates

- `views/layouts/page-start.ejs` and `views/layouts/page-end.ejs` shared layout includes
- Pages: `home`, `betting`, `auction`, `auction_result`, `race`, `results`, `finished`, `error`
- Shared include: `views/includes/relationship_modal.ejs`

### Browser scripts

- `public/javascripts/relationship-modal.js` (print helper)
- `public/javascripts/results.js` (returns calculator)

### Styles

- `public/stylesheets/boilerplate.css`
- `public/stylesheets/home.css`
- `public/stylesheets/gameplay.css` (imports gameplay modules)

## 7. Seed and maintenance utilities

`utils/db_seeding/` contains seed sources and scripts:

- `seedSnails.js`
- `addSnailRaceNumbers.js`
- `seedCourses.js`
- `seedRaceConditions.js`

Run via:

- `npm run seed:snails`
- `npm run seed:snail-race-numbers`
- `npm run seed:courses`
- `npm run seed:conditions`

Simulation/tuning helpers:

- `utils/results_tester.js` (standalone Monte Carlo utility)
- `utils/snail-odds-place.js` (drives live app routes for race outcome runs)

These are utilities, not automated test suites.

## 8. Design and documentation structure

- `design/` contains design/context/phase/reference assets and notes.
- `docs/` contains implementation-facing project documentation.

Important: design docs are not runtime dependencies unless explicitly imported by
code (current runtime imports none of them).

## 9. Local development

- Node.js version compatible with `package.json` `engines` (currently `24.22.1`)
- `.env` requires `MONGODB_URI` (a full MongoDB replica-set connection URI);
  production reads it from the process environment
- Start options:
  - `npm run dev` (Node watch mode)
  - `npx nodemon app.js` (optional nodemon flow)
  - `npm start` (normal start)

If editing Phaser client code, run both server and race-client watcher.

## 10. Current boundaries

- Shared host game only (no player auth/session ownership model)
- Form/page-driven app (minimal JSON API surface, mainly `/health`)
- The server determines suitability, probabilities, odds, finishing order, and winner;
  the animation plays the server's timeline.
- Run the Node suite with `npm test` and lint with `npm run lint`.
