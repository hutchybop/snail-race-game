# Repository guide

- Use the Node.js version required by `package.json` `engines` (currently `24.22.1`); install dependencies with `npm install`. Run locally with `npm run dev` (Node watch mode), `npm start`, or optional `npx nodemon app.js`.
- The app requires `MONGODB_URI` in `.env` (copy `.env.example`); it connects to MongoDB before listening on `127.0.0.1:3010`. Dotenv is skipped when `NODE_ENV=production`.
- `app.js` wires Express routes to `controllers/home.js`; that controller owns the game flow and renders EJS templates in `views/`. Mongoose schemas are in `models/`; static assets are in `public/`.
- For detailed route/state diagrams and data flow, read `docs/ARCHITECTURE_REFERENCE.md` when tracing or changing game flow.
- The game is a single shared `Game` document. Each race is saved as a snapshot in `Game.races` so reloads preserve its entrants and results. Starting a new game deletes existing `Game` documents.
- Seed commands are `npm run seed:snails`, `npm run seed:snail-race-numbers`, `npm run seed:courses`, and `npm run seed:conditions`. They connect to the configured database and write records; run them only when intentionally changing/backfilling seed data.
- `package.json` includes lint scripts (`npm run lint`, `npm run lint:fix`) but no automated test/typecheck scripts. `utils/results_tester.js` and `utils/snail-odds-place.js` are standalone simulation utilities, not automated test suites.
