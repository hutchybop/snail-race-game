# Snail Race

A locally hosted web app for running a 10-race snail-racing game day. The app
sets up races, shows the runners and odds, animates the race, and records the
results. Players take part together in person using printed game money.

## How play works

- The host runs the game on the app; each race has 3–8 snails.
- Each player starts with £200 in paper game money: £10 per race, plus money
  for stable auctions.
- Players review the race information and make bets with paper money, outside
  the app. Bets, player balances, and payouts are not recorded by the app.
- A stable auction may appear for a race. Bidding is also handled outside the
  app; the host uses the app to choose the winning snail and apply the awarded
  stat enhancement.
- The race animation visualizes the result already selected and saved by the
  server. The results page shows the finishing order and includes a returns
  calculator, but it does not save players' bets or balances.
- The game runs for 10 races.

The app keeps one shared game in MongoDB. Starting a new game deletes existing
`Game` documents in the configured database, so do not point multiple sessions
at the same database.

### Printable game money

The `design/money/` folder contains printable money and a betting slip:

- [£1 note](<design/money/one pound.docx>)
- [£5 note](<design/money/5 pound.docx>)
- [£10 note](<design/money/10 pound.docx>)
- [£20 note](<design/money/20 pound.docx>)
- [£50 note](<design/money/50 pound.docx>)
- [£100 note](<design/money/100 pound.docx>)
- [Betting slip](<design/money/Betting slip.docx>)

## Run locally

### Requirements

- Node.js version compatible with `package.json` `engines` (currently `24.22.1`)
- Access to a MongoDB database

### Setup

1. Copy the environment example and configure the database URI:

   ```sh
   cp .env.example .env
   ```

   Set `MONGODB_URI` in `.env` to the full connection URI for your MongoDB
   database. The example uses this project's current Atlas cluster; replace it
   if you use another cluster. URL-encode special characters in the username or
   password. Keep `.env` private.

2. Install dependencies:

   ```sh
   npm install
   ```

3. If the database does not already contain the game catalogs, seed it:

   ```sh
   npm run seed:snails
   npm run seed:snail-race-numbers
   npm run seed:courses
   npm run seed:conditions
   ```

   These commands write to the configured database. Check `MONGODB_URI` before
   running them, especially if it points to a shared database.

4. Start the app:

   ```sh
   npm run dev
   ```

    Open <http://127.0.0.1:3010>. For a normal start without watch mode, use
    `npm start`. If you use nodemon locally, `npx nodemon app.js` also works.

The app listens on `127.0.0.1:3010` and has no user accounts or authentication.
It is currently designed for a host operating it locally. When
`NODE_ENV=production`, dotenv does not load `.env`; provide `MONGODB_URI` through
the process environment instead.

## Race client development

The Phaser source is in `src/race/`; the app serves the bundled client from
`public/build/race.bundle.js`.

```sh
npm run build:race-client  # Build once
npm run dev:race-client    # Watch and rebuild
```

Rebuild the bundle after changing files under `src/race/`. The generated bundle
is checked into the repository so the app has a client bundle at startup.

## Race tuning and simulation helpers

- Server-side outcome tuning: `config/race-outcome-tuning.js`
- Client-side motion tuning: `src/race/config/motion-tuning.js`
- Bulk outcome simulation via live app routes:
  - `node utils/snail-odds-place.js <number_of_races>`
  - Appends logs to `utils/snail-odds-place.log`
  - Starts new games on the target app, replacing its shared game.

## Project documentation

- [Architecture and runtime flow](docs/ARCHITECTURE_REFERENCE.md)
- [Design notes and folder map](design/README.md)
- [Project context](design/context/project_context_for_ai.md)
- [Database seeding guide](utils/db_seeding/readme.md)

`package.json` includes lint scripts (`npm run lint`, `npm run lint:fix`).
There are currently no automated test or type-check scripts.
`utils/results_tester.js` and `utils/snail-odds-place.js` are standalone
simulation/tuning utilities, not automated test suites.

## Credits and licensing

The [MIT License](LICENSE) applies to the project's source code and AI-generated
visual artwork.

- Application code was written by Christopher Hutchinson with AI assistance.
- Race commentary was generated from text using [ElevenLabs](https://elevenlabs.io/).
- Background music was sourced from [Pixabay](https://pixabay.com/).

The MIT license does not replace the terms that apply to generated speech or
third-party music. The repository does not yet record asset-specific source
pages or license details; check the applicable terms and add any required
attribution before redistributing those files.
