## Session 5
### Friday December 4th
<br>

**Summary:** This session added a reusable snail/course relationship guide and print interaction, then reorganized gameplay styles and scripts into clearer modules. It also polished the race-day visuals and UI, added sequential snail race numbers with a database backfill utility, and moved design references into a dedicated directory.

**Git Branch:** main <br>
**Git commits:** <br>
c0048ed, 7ada6af, b8175a6, fefa462

**Session git history:**
- update design file structure - *Moved design notes, prototypes, and the printable reference into the `design/` directory.*
- update public css and js file structure, add comments - *Split gameplay styles and browser scripts into dedicated files, updated asset paths, and added explanatory comments.*
- Add snail-course relationship modal - *Added a reusable relationship guide with print support, refreshed results presentation, and updated shared styles and image assets.*
- add: BG image, snail race numbers and minor ui updates - *Added a snail race-number backfill utility, assigned race numbers in seed data, switched the background image, and refined gameplay pages.*
---
<br>

## Session 4
### Thursday December 3rd
<br>

**Summary:** This session focused on improving gameplay page presentation. It added a track background and simplified the buttons and page layouts across betting, race, results, and auction-result screens.

**Git Branch:** main <br>
**Git commits:** <br>
26fddb9

**Session git history:**
- update UI buttons and BG image - *Added the snail-track background and streamlined buttons and layouts on the gameplay pages.*
---
<br>

## Session 3
### Wednesday December 2nd
<br>

**Summary:** This evening session established the data and page foundations for playable races, then built out betting, odds indicators, game persistence, race results, and stable-auction flows. It concluded with UI and logic refinements for applying and displaying auction enhancements.

**Git Branch:** main <br>
**Git commits:** <br>
e501769, 88881b0, 1512726, e1829dd, 6870927, ffa175e

**Session git history:**
- update stable auction ui - *Added the auction-result page, refined auction state handling, and updated results to show post-auction information.*
- update stable auction logic and ui - *Expanded auction selection and application logic and improved the auction, race, and results interfaces.*
- Add game logic and persistence - *Implemented shared game state, race generation and persistence, auction and results flows, and a standalone outcome simulator.*
- add odds badges - *Calculated and displayed favorite, second-favorite, and long-shot badges on betting cards.*
- Add: betting page - *Implemented the betting page and its controller calculations, route, template, and styling.*
- add: seeding helper files - *Added snail, course, and race-condition models, seed data and seed scripts, plus betting-page design notes.*
---
<br>

## Session 2
### Wednesday December 2nd
<br>

**Summary:** This session created the initial Node.js and Express application backbone on `main`. It added server configuration, a home route and page, shared layout elements, and basic error handling.

**Git Branch:** main <br>
**Git commits:** <br>
b2b7496

**Session git history:**
- Add node/express backbone - *Set up the Express app, controller, shared EJS layout, home and error pages, and supporting configuration.*
---
<br>

## Session 1
### Tuesday December 1st
<br>

**Summary:** This session developed the initial race-design prototype, adding suitability testing, odds calculation and formatting, winner selection, and stable-auction behavior. It also introduced an AI-created Express framework on `ai_express`; the earlier design commits are shared with `main`.

**Git Branch:** ai_express <br>
**Git commits:** <br>
9e5eab8, 4d6aa03, f80ae0d, 97d05be, f33b53c, d3d1887

**Session git history:**
- ai created express framework - *Added an initial Express application framework, environment configuration, starter pages, and a basic application test.*
- Add stable Auction logic - *Implemented stable-auction behavior in the race prototype and condensed the design notes around it.*
- add race winner logic - *Added race-winner selection to the prototype.*
- add odds formatting - *Refined how calculated odds are displayed.*
- add odds calculation - *Added odds calculations to the race prototype.*
- First commit, initial race design - *Introduced the race-design prototype, suitability scratchpad, design notes, and comparison utility.*
---
<br>
