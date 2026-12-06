# Architecture Reference

This document describes the repository's current implementation. It distinguishes
the running web application from the standalone design and simulation utilities.
`node_modules/` and generated dependency internals are excluded from the inventory.

## 1. System overview

Snail Race is a small, single-host race-day game. It uses Express 5 and EJS to
render HTML pages, Mongoose to read race data and persist game progress in MongoDB
Atlas, and browser JavaScript for a couple of lightweight UI enhancements.

The main runtime components are:

- **Bootstrap and routing (`app.js`)** — loads local environment variables in
  non-production mode, configures Express/EJS/static assets, registers routes,
  connects to MongoDB, and starts the server on `127.0.0.1:3010`.
- **Game controller (`controllers/home.js`)** — handles every page and form
  submission. It creates race snapshots, calculates suitability/odds, applies
  auction enhancements, generates finishing order, enforces stage redirects, and
  renders templates.
- **MongoDB models (`models/`)** — define the shared game document and the
  reusable snail, course, and race-condition catalogues.
- **EJS views (`views/`)** — render home, betting, auction, race, results, and
  finished screens using a common layout.
- **Static assets (`public/`)** — stylesheets, a snail image, and browser scripts
  for printing the relationship card and calculating example returns.
- **Data utilities (`utils/db_seeding/`)** — seed or maintain the catalogues used
  by runtime race generation. `utils/results_tester.js` simulates race outcomes
  locally.

The application intentionally uses a **single shared `Game` document**, rather
than player accounts or one game per browser. Its `races` array stores snapshots
of each race so reloading or continuing a game does not re-randomize that race.
Starting a new game deletes existing `Game` documents and creates a fresh one.
Race bets and player balances are not persisted by the current application; the
betting-related pages provide information for the host/game participants.

### Runtime and local setup

- Node.js `>=20`; `npm start` starts the app and `npm run dev` uses Node watch
  mode.
- Copy `.env.example` to `.env` and set `MONGODB`. Dotenv is skipped when
  `NODE_ENV=production`.
- The app connects to the `snailRace` Atlas database before it begins listening.
- `package.json` does not define test, lint, or type-check scripts.

## 2. Architecture and request flow

```mermaid
flowchart TD
    Browser[Browser: HTML forms and page links]
    Express[Express app: app.js]
    Controller[Game flow and race logic: controllers/home.js]
    Models[Mongoose models: models/]
    Mongo[(MongoDB Atlas: snailRace)]
    EJS[EJS templates: views/]
    Assets[Static assets: public/]

    Browser -->|GET / or page route; POST form| Express
    Express -->|route handler| Controller
    Controller -->|find/read catalogue| Models
    Models --> Mongo
    Mongo --> Models
    Models --> Controller
    Controller -->|render(view, data)| EJS
    EJS -->|HTML response| Browser
    Express -->|static file request| Assets
    Assets --> Browser
    Browser -->|next page / form action| Express
```

### Game state progression

```mermaid
stateDiagram-v2
    [*] --> betting: Start new game
    betting --> auction: Continue; auction appears
    betting --> race: Continue; no auction
    auction --> auctionResult: Apply enhancement
    auction --> race: Skip auction
    auctionResult --> race: Continue to race
    race --> results: Continue to results
    results --> betting: Next race (races 1-9)
    results --> finished: Finish after final race
    finished --> betting: Start new game
```

Each stage is represented by `Game.currentStage`; the controller redirects a
request to the route for the current stage when a page is visited out of order.
The game's race counter and `totalRaces` determine whether results advance to a
new betting stage or finish the game.

### HTTP routes

| Method and path | Controller handler | Purpose |
| --- | --- | --- |
| `GET /` | `home.index` | Home screen and continue-game link |
| `POST /game/start` | `home.startGame` | Replace prior game document with a new game |
| `GET /betting` | `home.betting` | Create/retrieve race snapshot and show its runners and odds |
| `POST /betting/next` | `home.bettingNext` | Move to auction if present, otherwise race |
| `GET /auction` | `home.auction` | Show available stat enhancement |
| `POST /auction/next` | `home.auctionNext` | Apply an enhancement or skip |
| `GET /auction/result` | `home.auctionResult` | Show applied enhancement |
| `POST /auction/result/next` | `home.auctionResultNext` | Move to race |
| `GET /race` | `home.race` | Generate once and show finishing order |
| `POST /race/next` | `home.raceNext` | Move to results |
| `GET /results` | `home.results` | Show podium, full order, and returns calculator |
| `POST /results/next` | `home.resultsNext` | Advance race number or finish the game |
| `GET /finished` | `home.finished` | Show completed-game screen |
| `GET /health` | `home.health` | Return JSON `{ "status": "ok" }` |

Other unknown URLs are converted to a 404 `ExpressError` and rendered through the
shared error page. The health endpoint is the only explicit JSON response; game
pages use server-rendered HTML and standard form redirects.

## 3. Data and persistence model

| Model | Collection purpose | Important fields |
| --- | --- | --- |
| `Game` | The single shared game and its progression | `status`, `currentRaceNumber`, `totalRaces`, `currentStage`, `races` |
| `Snail` | Catalogue of eligible racers | Unique `name` and `race_number`; core and ground stats |
| `Course` | Catalogue of course profiles | Unique `name`; numeric `ground_type`, `distance`, `bends` |
| `RaceCondition` | Catalogue of obstacle/weather combinations | Numeric `obstacle`, `weather` |

`Game.races` is an array of `Schema.Types.Mixed` objects. A race snapshot contains:

- Race number, a display-friendly course and condition plus their raw numeric
  values.
- A selected set of snail records with stats, suitability, probability, odds,
  odds badges, and both starting and current odds.
- Stable auction state (whether it appears, bonus amount, applied/skipped
  status, and selection details).
- A result object with all placements and the top three, once generated.

The snapshot is saved into `Game.races` when first needed, then marked modified
when nested race data changes. It avoids catalog changes or random selection
changing the current race after a reload.

## 4. File and module inventory

### Application entry and configuration

| File | Purpose and key responsibilities | Main exports/functions |
| --- | --- | --- |
| `app.js` | Runtime entry point. Configures dotenv, Express parsers/static files, EJS Mate, routes, 404/error handling, Mongo connection, and server startup. | Creates `app`; `startServer()` (internal) |
| `package.json` | Runtime metadata, Node requirement, dependency list, and npm scripts. | `start`, `dev`, `seed:*` scripts |
| `package-lock.json` | Locks exact npm dependency tree. | — |
| `.env.example` | Documents the `MONGODB` environment variable needed to connect. | — |
| `.gitignore` | Excludes local environment, installed dependencies, and common generated files. | — |
| `AGENTS.md` | Repository-specific development and operational notes for coding agents. | — |

### Controller and persistence

| File | Purpose and key responsibilities | Main exports/functions |
| --- | --- | --- |
| `controllers/home.js` | All live application routes and game logic. Reads models; creates persisted race snapshots; computes suitability, odds, and badges; handles auctions and placings; enforces stage flow; renders views. | Exports `index`, `startGame`, `betting`, `bettingNext`, `auction`, `auctionNext`, `auctionResult`, `auctionResultNext`, `race`, `raceNext`, `results`, `resultsNext`, `finished`, `health`. Internal helpers include `calculateSuitability`, `assignOdds`, `createRaceSnapshot`, `ensureCurrentRace`, `createPlacings`, and `getStagePath`. |
| `models/Game.js` | Mongoose schema/model for game state and the embedded race snapshots. | `{ Game }` |
| `models/Snail.js` | Mongoose schema/model for unique snail names/numbers and racing attributes. | `{ Snail }` |
| `models/Course.js` | Mongoose schema/model for named courses and numeric course traits. | `{ Course }` |
| `models/RaceCondition.js` | Mongoose schema/model for numeric obstacle/weather records. | `{ RaceCondition }` |
| `utils/ExpressError.js` | Error class carrying an HTTP status code for application errors such as 404. | Default CommonJS export: `ExpressError` |
| `utils/errorHandler.js` | Express error middleware; renders `views/error.ejs` and hides raw 500 details in production. | `{ errorHandler }` |

### Templates and browser assets

| File/directory | Purpose and key responsibilities |
| --- | --- |
| `views/layouts/boilerplate.ejs` | Shared HTML shell; includes Bootstrap CDN assets, selected page CSS, and selected page JavaScript. |
| `views/home.ejs` | New/continue game actions, rules, and tips. |
| `views/betting.ejs` | Race/course information and runner stats/starting odds; includes relationship card. |
| `views/auction.ejs` | Runner cards and form to select a snail/stat enhancement or skip. |
| `views/auction_result.ejs` | Displays post-enhancement stats and auction summary. |
| `views/race.ejs` | Displays the persisted finishing order (currently a simple HTML presentation). |
| `views/results.ejs` | Displays podium and full order, auction recap, and returns calculator data. |
| `views/finished.ejs` | End-of-game screen and new-game action. |
| `views/error.ejs` | Shared error response page. |
| `views/includes/relationship_modal.ejs` | Reusable course/snail-attribute relationship guide and print button; included by betting, auction, and auction-result pages. |
| `public/javascripts/results.js` | Reads odds and stake from `results.ejs`, calculates example returns, and updates the UI without a request. |
| `public/javascripts/relationship-modal.js` | Hooks the relationship card's print button to `window.print()`. |
| `public/stylesheets/boilerplate.css` | Global page styling. |
| `public/stylesheets/home.css` | Home page-specific styles. |
| `public/stylesheets/gameplay.css` | Gameplay stylesheet entry point; imports the four stylesheets below. |
| `public/stylesheets/gameplay/race-header.css` | Race header/factor display styles. |
| `public/stylesheets/gameplay/snail-cards.css` | Runner stats, names, and race number styling. |
| `public/stylesheets/gameplay/odds-badges.css` | Favorite/second-favorite/outlier badges. |
| `public/stylesheets/gameplay/relationship-modal.css` | Relationship modal and print media rules. |
| `public/images/Snail.png` | Tracked snail image asset. |

The layout resolves `css_page` to `/stylesheets/<name>.css` and `js_page` to
`/javascripts/<name>.js`. The controller sets those locals on pages that need
page-specific assets. Bootstrap and the Ubuntu font are loaded from external
CDNs.

### Seed data, maintenance, and simulations

| File | Purpose and key responsibilities | Main exports/functions |
| --- | --- | --- |
| `utils/db_seeding/snailSeedData.js` | Source array for catalogue snails; assigns sequential `race_number` values based on array order. | `{ snailSeedData }` |
| `utils/db_seeding/courseSeedData.js` | Source array of numeric course profiles. | `{ courseSeedData }` |
| `utils/db_seeding/raceConditionSeedData.js` | Source array of obstacle/weather profiles. | `{ raceConditionSeedData }` |
| `utils/db_seeding/seedSnails.js` | CLI upserts snail seed data by name. | `seedSnails()` internal; executable script |
| `utils/db_seeding/addSnailRaceNumbers.js` | Maintenance CLI backfills race numbers, preserves valid existing values where possible, and ensures a unique index. | `backfillRaceNumbers()` and `ensureUniqueRaceNumberIndex()` internal |
| `utils/db_seeding/seedCourses.js` | CLI upserts courses by name. | `seedCourses()` internal; executable script |
| `utils/db_seeding/seedRaceConditions.js` | CLI upserts condition pairs by obstacle/weather. | `seedRaceConditions()` internal; executable script |
| `utils/db_seeding/readme.md` | Manual seed-data format and command guide. | — |
| `utils/results_tester.js` | Standalone Monte Carlo comparison of outcome-selection strategies, using seed data rather than the database. | Executable script; reads optional iteration/gamma CLI args |

These database scripts write data and are intentionally separate from application
startup. Npm commands are declared in `package.json`; running them connects to the
configured database and modifies catalogue data.

### Design and historical implementation references

These files are not imported by the live Express app:

| File | Purpose |
| --- | --- |
| `design/race_design.js` | Interactive terminal prototype for race probabilities and stable auction behavior; contains prototype data and calculations. |
| `design/suit_testing.js` | Scratchpad for calculating and displaying suitability against a fixed sample race. |
| `design/test.js` | Console comparison utility for profile outputs and baseline values; not an automated test suite. |
| `design/core-design/betting_page_design.md` | Notes on the planned betting page data and calculation flow. |
| `design/core-design/snail_race_design.md` | Game/product design notes covering rules, stats, race flow, and future presentation ideas. |
| `design/Racing Dynamics (A5 on A4).pdf` | Printable design/reference asset. |

The active runtime logic is in `controllers/home.js`; prototype logic or ideas in
`design/` should not be assumed to match runtime behavior.

## 5. Dependency map

### Runtime module graph

```mermaid
flowchart LR
    App[app.js]
    Home[controllers/home.js]
    Err[utils/ExpressError.js]
    Handler[utils/errorHandler.js]
    Game[models/Game.js]
    Snail[models/Snail.js]
    Course[models/Course.js]
    Condition[models/RaceCondition.js]

    App --> Home
    App --> Err
    App --> Handler
    Home --> Game
    Home --> Snail
    Home --> Course
    Home --> Condition
    Game --> Mongoose[Mongoose]
    Snail --> Mongoose
    Course --> Mongoose
    Condition --> Mongoose
    App --> Express[Express / EJS Mate]
```

### Seeding and local utility dependencies

```text
utils/db_seeding/seedSnails.js
  ├─ models/Snail.js
  └─ utils/db_seeding/snailSeedData.js

utils/db_seeding/addSnailRaceNumbers.js
  ├─ models/Snail.js
  └─ utils/db_seeding/snailSeedData.js

utils/db_seeding/seedCourses.js
  ├─ models/Course.js
  └─ utils/db_seeding/courseSeedData.js

utils/db_seeding/seedRaceConditions.js
  ├─ models/RaceCondition.js
  └─ utils/db_seeding/raceConditionSeedData.js

utils/results_tester.js
  ├─ utils/db_seeding/snailSeedData.js
  ├─ utils/db_seeding/courseSeedData.js
  └─ utils/db_seeding/raceConditionSeedData.js
```

**Entry points:** `app.js` is the web application entry point. The npm seed
commands execute their corresponding scripts directly. `utils/results_tester.js`
and the scripts under `design/` are standalone command-line utilities.

**Circular dependencies:** no circular dependencies were found among the
repository's local CommonJS runtime modules. The main dependency direction is
entry point → controller → models → Mongoose. Views and public assets are
referenced by paths from the controller/layout rather than imported as JavaScript
modules.

## 6. Data flow

### Request to rendered response

1. A browser requests a route or submits an HTML form.
2. `app.js` parses JSON/form bodies, serves static files, and dispatches the
   matching route to `controllers/home.js`.
3. The handler loads the shared `Game` document and, when needed, reads the
   `Snail`, `Course`, and `RaceCondition` catalogues through Mongoose.
4. The controller applies game rules and updates the snapshot or game stage.
   Writes use `save()`, `create()`, or (for a new game) `deleteMany({})`.
5. A GET handler calls `res.render()` with a page-specific data object. EJS Mate
   composes the selected view with the shared layout.
6. The browser receives HTML. Form submissions generally receive a redirect to
   the next stage; browser scripts handle only local display behavior.

### Race creation and result lifecycle

1. A game starts with `currentRaceNumber: 1`, stage `betting`, and an empty
   `races` array.
2. The first betting-page request calls `ensureCurrentRace()`. If no snapshot
   exists for the current race number, `createRaceSnapshot()` loads catalogues,
   randomly selects a course, conditions, and 3–8 unique snails, then computes
   suitability, win probabilities, display odds, and odds badges.
3. The controller writes the new snapshot into `Game.races` and saves the game.
   Starting odds are captured before any auction.
4. A stable auction may appear (60% chance) with a randomly selected enhancement
   from +1 to +5. Applying it changes one visible snail stat in the snapshot,
   recalculates suitability/probabilities/current odds, and clears any existing
   result. Starting odds remain frozen.
5. The first race-page request generates finishing places using weighted,
   no-replacement selection from the runners' probabilities. The full placements
   and top three are stored once, so subsequent page loads show the same result.
6. Results display the saved values. `POST /results/next` increments the race
   counter and returns to betting, or marks the game finished after the final
   race.

### Suitability, odds, and placing calculations

- Suitability combines ground (30%), distance (20%), bends (20%), obstacles
  (15%), and weather (15%). Ground class chooses a profile that mixes the
  relevant ground stat with core snail attributes. The weighted 1–10 result is
  normalized to a 0–100-style percentage.
- Suitability is converted to relative win probability using an exponential
  strength curve (`ODDS_TEMPERATURE = 12`). Display odds apply an 8% margin,
  round to the nearest half, and have a 1.5 minimum.
- Odds badges label favorite(s), second favorite, and high-odds outliers.
- Finishing order is drawn one position at a time without replacement, weighting
  each remaining snail by `winProbability ^ 1.6`. Thus each snail receives one
  unique place; this selection is distinct from merely sorting by suitability.

### Browser-only interactions

- The relationship modal presents a static map from race traits to relevant
  snail attributes. Its print button invokes the browser print dialog.
- The results returns calculator reads starting/current odds from HTML `data-*`
  attributes, accepts a stake, and updates the displayed amount in the browser.
  It does not submit a wager or persist a balance.

## 7. Key interactions and common flows

### Start or continue a game

- `views/home.ejs` posts to `/game/start` or links to the current stage.
- `app.js` routes to `home.startGame` or `home.index`.
- `home.startGame` replaces old game documents with one active game.
- `home.index` derives the continue path from `currentStage`.

### Show a betting card

- `home.betting` validates the game stage and calls `ensureCurrentRace`.
- `ensureCurrentRace` calls `createRaceSnapshot` only when no snapshot exists.
- The snapshot and calculated data are passed to `views/betting.ejs`.
- The view includes `views/includes/relationship_modal.ejs`; the shared layout
  loads `gameplay.css` and `relationship-modal.js`.

### Apply a stable auction bonus

- `views/auction.ejs` submits snail name and stat key to `/auction/next`, or
  submits `intent=skip`.
- `home.auctionNext` validates the stage, stat key, snail, and auction state.
- An applied bonus mutates the selected snail in the snapshot, records before and
  after values, recalculates post-auction suitability and current odds, and moves
  to `auctionResult`. A skip marks the auction applied/skipped and goes to `race`.
- `views/auction_result.ejs` shows updated stats. `home.auctionResultNext` then
  moves the game to `race`.

### Generate and display race results

- `home.race` creates placements only if the race has no saved result.
- The placements are stored before `views/race.ejs` is rendered.
- `/race/next` transitions to results; `home.results` provides the saved top
  three/full order and final-race status to `views/results.ejs`.
- `public/javascripts/results.js` enhances the calculator; `/results/next`
  advances or completes the game.

### Seed or maintain catalogues

- Source arrays live in `utils/db_seeding/*SeedData.js`.
- The corresponding `seed*.js` scripts connect to the configured Mongo database
  and upsert records through the Mongoose models.
- `addSnailRaceNumbers.js` is a maintenance operation that backfills numbers and
  ensures a unique index; it is not part of ordinary app startup.

## 8. Extension points

| Desired change | Typical files to update |
| --- | --- |
| Add/modify a page or game stage | `app.js` for route registration; `controllers/home.js` for handler/stage transitions; `models/Game.js` if persisted state changes; new or existing `views/*.ejs`; relevant styles/scripts under `public/`. Update `STAGE_PATHS` and stage validation when adding a stage. |
| Change race suitability, odds, or placing rules | `controllers/home.js` (`calculateSuitability`, `assignOdds`, `toDecimalOdds`, `createPlacings`) and possibly `utils/results_tester.js` so simulation comparisons reflect runtime behavior. |
| Add a snail attribute | `models/Snail.js`, `utils/db_seeding/snailSeedData.js`, seed/backfill procedures as needed, `controllers/home.js` snapshot projection/calculation, and relevant betting/auction templates. If auction-eligible, update `AUCTION_STAT_OPTIONS`. |
| Add or change courses/conditions | The relevant Mongoose model and `utils/db_seeding/courseSeedData.js` or `raceConditionSeedData.js`; update its seeder if identity/upsert behavior changes. Update label mappings and suitability logic in `controllers/home.js` if the numeric semantics change. |
| Change auction rules | `controllers/home.js` for appearance chance, bonus range, validation, and recalculation; `models/Game.js` if auction snapshot structure changes; `views/auction.ejs` and `views/auction_result.ejs` for UI. |
| Add a browser interaction | Add a script in `public/javascripts/`; select it via the relevant controller's `js_page` render local; add markup/data attributes in the EJS view. |
| Change shared appearance/layout | `views/layouts/boilerplate.ejs` and `public/stylesheets/boilerplate.css`; gameplay-specific styles should generally be added to `public/stylesheets/gameplay/` and imported by `gameplay.css`. |
| Change error behavior | `utils/ExpressError.js`, `utils/errorHandler.js`, route setup in `app.js`, and `views/error.ejs`. |
| Add automated verification | The project currently has no automated test script. Add a test runner and tests in a dedicated test structure; keep the standalone design/simulation utilities clearly differentiated from automated tests. |

## 9. Current architectural boundaries

- Game state and business logic are concentrated in `controllers/home.js`; there
  is no separate service/domain layer.
- Catalogues are stored as MongoDB documents, while the race-specific values and
  outcomes are denormalized into `Game.races`.
- Game access is shared and unauthenticated; there is no user/session ownership
  model in the current flow.
- Most endpoints are page/form endpoints rather than a JSON API. Aside from
  `/health`, interactions render pages and redirect between stages.
- The race page currently presents precomputed placings as HTML. The product
  design notes mention future Phaser visuals, but no Phaser runtime module is
  currently connected to the application.
- `public/stylesheets/boilerplate.css` requests `/images/snail.png`, while the
  tracked asset is `public/images/Snail.png`. Static paths can be case-sensitive
  in deployment environments, so these names should be kept aligned if the
  background asset is expected to load everywhere.
