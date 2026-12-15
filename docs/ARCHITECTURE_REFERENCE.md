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
results for that race.

## 2. Runtime flow

### Core server files

- `app.js`
  - Express setup, static assets, EJS view configuration, route registration
  - MongoDB connection and server start on `127.0.0.1:3010`
- `controllers/home.js`
  - Full game flow + race generation logic
  - Stage guards and redirects
  - Auction application/recalculation
  - Race result generation and animation payload generation
- `models/`
  - `Game.js`, `Snail.js`, `Course.js`, `RaceCondition.js`
- `utils/errorHandler.js`, `utils/ExpressError.js`

### Route/stage lifecycle

`currentStage` transitions:

`betting -> (auction | race) -> auctionResult -> race -> results -> (betting | finished)`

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
- `totalRaces`
- `currentStage`
- `races`: array of persisted race snapshots (mixed schema)

### Catalog models

- `Snail`: identity, race number, core stats, ground suitability stats
- `Course`: name + numeric `ground_type`, `distance`, `bends`
- `RaceCondition`: numeric `obstacle`, `weather`

## 4. Race generation and outcomes

Primary logic sits in `controllers/home.js`.

- Suitability combines ground/distance/bends/obstacle/weather weighted scores.
- Suitability -> win probability uses exponential strength with temperature.
- Display odds use an 8% bookmaker margin, two-decimal rounding, and a 1.50 minimum.
- Odds badges mark favorite / second favorite / outlier.
- Placings are generated without replacement using weighted draws
  (`winProbability ^ gamma`), then persisted in the race snapshot.
- Auction can modify one selected stat by `+1..+5`, then recalculates
  suitability/probability/current odds while preserving starting odds.
- New games schedule a fixed number of auctions in randomly selected races.
  Preset counts and the default are in `config/stable-auction.js`; the schedule
  is stored in each game's race snapshots.

## 5. Phaser race client

### Build and entry points

- Source: `src/race/`
- Bundle output: `public/build/race.bundle.js`
- Build script: `npm run build:race-client`
- Watch script: `npm run dev:race-client`

### Runtime path

- `controllers/home.js` builds/serializes animation payload and renders `views/race.ejs`
- `views/race.ejs` embeds payload JSON and loads `/build/race.bundle.js`
- `src/race/index.js` reads + validates payload and mounts Phaser
- Scenes:
  - `BootScene`: preload track/audio/snail assets
  - `RaceScene`: draw/render race, playback controls, winner sequence, commentary/music
  - `UIScene`: reserved UI scene scaffold

### Race client support modules

- `src/race/payload.js`: strict payload parser/validator
- `src/race/systems/motion-model.js`: deterministic motion keyframes
- `src/race/systems/commentary-director.js`: seeded commentary playback scheduler
- `src/race/systems/camera-fit.js`: authored-lane to viewport fit
- `src/race/assets/*`: commentary/music manifests and track asset lookup/runtime preload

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
- `.env` requires `MONGODB_URI` (a full MongoDB connection URI)
- Start options:
  - `npm run dev` (Node watch mode)
  - `npx nodemon app.js` (optional nodemon flow)
  - `npm start` (normal start)

If editing Phaser client code, run both server and race-client watcher.

## 10. Current boundaries

- Shared host game only (no player auth/session ownership model)
- Form/page-driven app (minimal JSON API surface, mainly `/health`)
- Core game/domain logic centralized in `controllers/home.js`
- Lint scripts are present (`npm run lint`, `npm run lint:fix`)
- No automated test or type-check scripts in `package.json`
