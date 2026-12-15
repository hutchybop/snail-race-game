# Repository guide

- Use the Node.js and npm versions from `package.json` `engines`; install with `npm install`. Run `npm run dev` (watch) or `npm start`.
- Set `MONGODB_URI` to a MongoDB replica set. Copy `.env.example` for local use; production reads from the process environment. `HOST` defaults to `127.0.0.1` locally and `0.0.0.0` in production; `PORT` defaults to `3010`.
- Read `docs/ARCHITECTURE_REFERENCE.md` before tracing or changing game flow. `controllers/home.js` owns Express stage flow, `src/race-planner/` plans and scores races, `src/race-animation/` builds the playback payload, and `src/race/` visualizes the server result.
- Preserve these design boundaries when changing the app:
  - Keep modules focused and responsibilities clearly separated.
  - Keep important gameplay and race-tuning values in the existing `config/` files rather than scattering constants through implementation code.
  - Keep race logic—suitability, odds, placements, and winner selection—separate from Phaser. The server determines the outcome; Phaser presents it with race dynamics such as motion curves and stumbles, which must not alter that outcome.
- Starting a game replaces the single shared `Game` with a planned slate of ten eight-entrant races. It persists the 2/4/6 auction schedule (default four), entrants, and each race's eventual results in `Game.races`.
- Seed commands are `npm run seed:snails`, `npm run seed:snail-race-numbers`, `npm run seed:courses`, and `npm run seed:conditions`. They connect to the configured database and write records; run them only when intentionally changing/backfilling seed data.
- Run `npm test` and `npm run lint`. After race-client edits, run `npm run build:race-client` and keep the bundle and source map together. `utils/results_tester.js` runs from local seed data; `utils/snail-odds-place.js` starts games on the live app.
