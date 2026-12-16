## Session 11
### Wednesday December 16th
<br>

**Summary:** This session refreshed the app’s color scheme and page styling, applying a coordinated palette and refining race headers, cards, buttons, and form controls across gameplay screens. It also simplified the relationship modal and removed its print-specific script and styles.

**Git Branch:** main <br>
**Git commits:** <br>
24312d2, 798ba3d

**Session git history:**
- update ui colour scheme 20261216-0001 - *Refined the color scheme and gameplay page styling, simplified the relationship modal, and removed its print helper.*
- update ui colour scheme - *Introduced a coordinated color palette for the app and scoped the shared styling away from the race page.*
---
<br>

## Session 10
### Tuesday December 15th
<br>

**Summary:** This session fixed Phaser race playback issues and completed the first codebase-cleanup pass, extracting race-placement and animation-payload logic, isolating the winner celebration, and centralizing gameplay settings. It also removed duplicate design audio, refreshed project documentation, and improved the race-page restart control.

**Git Branch:** main <br>
**Git commits:** <br>
9b5f99f, 8d7daea, ba7c0db, 7d14b7e

**Session git history:**
- update race ui restart button 20261215-2158 - *Improved the race-page restart button and its styling.*
- cleanup codebase pass 1 20261215-2148 - *Extracted race logic into focused modules, centralized tuning settings, removed duplicate design audio, and refreshed project documentation.*
- add codebase_cleanup pass_1 plan 20261215-2124 - *Documented the cleanup scope, behavior-preservation requirements, and verification plan.*
- fix phaser bugs 20261215-2043 - *Fixed Phaser race playback issues and added commentary-director regression coverage.*
---
<br>

## Session 9
### Tuesday December 15th
<br>

**Summary:** This session designed and implemented a configurable 10-race slate planner, including scoring, constraints, atomic uniqueness reservation, failure handling, relaxed overrides, and telemetry with regression coverage. It also refined odds, simulations, stable-auction scheduling, and gameplay presentation, updated dependencies and EJS layouts, and completed a Phaser update with browser-parity fixtures and release-verification documentation.

**Git Branch:** main <br>
**Git commits:** <br>
cdc9685, 0e68fc5, 0c5a4d7, fc3da32, d5dc081, 5e50f47, b1e6367, aedde0b, 0d3631b, 1f12a61, b02e8aa, 47e3c52, 2eb23d3, 0c4aafb, 8d7974e, 44fad1f, 019d675, ad3ecc9, 7598849, dee587d, 023d1b3

**Session git history:**
- add phaser_update phase 5 20261215-1933 - *Added release-verification guidance for the Phaser update.*
- add phaser_update phase 4 20261215-1917 - *Added browser-parity documentation, fixtures, and rendering-parity tests.*
- add phaser_update phase 3 20261215-1846 - *Upgraded Phaser and rebuilt the race client bundle.*
- add phaser_update phase 2 20261215-1827 - *Aligned the race payload contract and added client-contract coverage for the Phaser update.*
- add phaser_update phase 1 20261215-1817 - *Captured pre-upgrade race baselines and documented known post-upgrade defects.*
- update phaser npm update plan docs 20261215-1711 - *Added a phased plan and agent prompts for the Phaser dependency update.*
- update EJS npm package 20261215-1532 - *Updated EJS, split the shared page layout, and added error-view coverage.*
- update npm packages 20261215-1514 - *Updated project package dependencies and lockfile.*
- update track lengths and ui 20261214-2153 - *Adjusted course track lengths and the home-page presentation.*
- Schedule stable auctions and refine race odds and simulations - *Added scheduled stable auctions and refined odds, simulation utilities, and related gameplay presentation.*
- Add planner telemetry metrics and regression coverage - *Added slate-planning telemetry and regression tests.*
- Fix failure redirects to navigate back home - *Corrected planner failure redirects and covered status-based navigation.*
- Add planner failure path and relaxed override flow - *Added planner failure handling, user-facing override flow, and configuration for relaxed planning.*
- update docs 20261213-2102 - *Updated the phase 6 planner prompt documentation.*
- Add atomic race slate uniqueness reservation - *Added persistent slate signatures and atomic uniqueness reservation.*
- feat(phase-6.4): build and integrate 10-race slate planner - *Implemented and integrated the 10-race slate planner.*
- feat(phase-6.3): add planner selectors and constraint engine modules - *Added course and snail selectors, slate constraints, and relaxation/scoring logic.*
- update phase-06-prompt 20261213-2003 - *Refined the phase 6 implementation prompt.*
- feat(phase-6.2): extract pure scoring modules with parity tests - *Extracted race classification, suitability, probability, and odds scoring into tested modules.*
- feat(phase-6.1): add planner config foundations and shared types - *Added planner configuration foundations, shared types, and tests.*
- add phase 6 design docs 20261213-1858 - *Documented the race-slate planner contract and implementation issues.*
---
<br>

## Session 8
### Monday December 7th
<br>

**Summary:** This session finalized race-tuning ergonomics and playback reliability. It introduced explicit outcome and motion tuning config files, added a live-route simulation helper (`utils/snail-odds-place.js`) with structured logging, fixed race payload validation behavior so `minGapMs` is truly tunable, and cleaned Sunbaked Patio Sprint lane data to improve start orientation and late-race heading smoothness across all condition variants. Documentation was then refreshed to align with current scripts, Node engine requirements, and tuning/simulation workflows.

**Git Branch:** main <br>
**Git commits:** <br>
working-tree updates (not yet committed)

**Session highlights:**
- added outcome tuning config + motion tuning config wiring
- added helper simulator/log output for bulk race checks
- removed fixed `minGapMs=300` client lock; validator now accepts server-provided `minGapMs`
- corrected and propagated Sunbaked Patio Sprint lane fixes across all variants
- refreshed README/docs/design context and contract docs to match current behavior
---
<br>

## Session 7
### Sunday December 6th
<br>

**Summary:** This session prepared the app for container-based distribution, adding a Docker image, an example Compose configuration, and a GitHub Actions workflow for publishing images to GHCR, alongside runtime and package updates. It also improved project and setup documentation, added printable currency and betting-slip assets, and updated the development log.

**Git Branch:** main <br>
**Git commits:** <br>
b7ab097, e3ea984, eed2a94, 0170201

**Session git history:**
- add docker ghrc 20261206-2213 - *Added Docker packaging, an example Compose configuration, and a GitHub Actions workflow for publishing images to GHCR, with supporting runtime and dependency updates.*
- update for github push - *Added README and license documentation, refined app configuration, and updated project and seed-data guidance.*
- add money files - *Added printable pound-note and betting-slip documents and updated ignored-file rules.*
- update dev-log - *Recorded the completed Phaser animation and documentation work in the development log.*
---
<br>

## Session 6
### Sunday December 6th
<br>

**Summary:** This session replaced the race animation with a Phaser-based implementation, building out motion, course-specific tracks and condition variants, camera fitting, snail sprites, interface controls, and finish sequencing. It also added race commentary and course music, improved the host-facing UI, and reorganized and updated project documentation throughout the phased implementation.

**Git Branch:** phaser <br>
**Git commits:** <br>
3804cb2, 0b5a7ea, 472bbe6, 0909950, 0715e31, b0bb5d5, c071439, 88f4871, 4764f26, 3a22541, aa571cd, a46cee1, f0cdb91, ae16cb9, 18945fc, f65fecf, 9c920e2, e8f086a, 9e4ffe9, 37326c6, b0a4806, f822319, 2d283d3

**Session git history:**
- update docs & improve ui - *Refined the home and auction interfaces and consolidated project architecture and setup documentation.*
- add course music - *Added course-specific race music and integrated music playback into the Phaser race.*
- add phaser phase 01 additional pass a - Generic commentary - *Added categorized race-commentary audio assets and a director to play them during races.*
- start phaser phase 1 additional - Commentary - *Added sound effects and commentary audio assets, plus the initial commentary implementation plan and playback hooks.*
- add phaser pahse 7 - Finish Sequence + UI Integration - *Implemented the race finish sequence and integrated it with the race UI.*
- update phaser pahse 6 - buttons and text - *Added race controls and on-screen race text with supporting UI styling.*
- update phaser plan - *Revised the Phaser design plan to reflect implementation progress and remaining work.*
- update phase 5 completion in docs - *Updated project context and phase 5 handoff documentation.*
- add phaser phase 5 - snail image completion - *Added race sprites for the snail roster and connected them to the race animation.*
- add phaser phase 5 step 4 - Pilot snail images - *Added pilot snail artwork and wired sprite loading and rendering into the race.*
- update docs and phase 5 readiness - *Reorganized design references and documented phase 5 readiness and phase 4 handoff.*
- complete phaser pahse 4 - Handcrafted Course Variants + Camera Fit - *Completed handcrafted lane data for course-condition variants and connected it to runtime course selection.*
- add phaser phase 4 step 4 - course images - *Added course-condition track artwork and expanded the track asset manifest and variant documentation.*
- add phase 4 step 4 docs - *Added course-image generation guidance and a tracker for phase 4 variants.*
- add phaser phase 4 step 3 - camera fit - *Added camera fitting logic so varied course tracks fit the race viewport.*
- add phaser phase 4 step 2 - runtime asset wiring - *Added runtime track-asset resolution and connected it to Phaser scene loading.*
- add phaser phase 4 step 1 - pilot course - *Introduced a pilot course track, lane data, and track asset-loading foundations.*
- update docs - *Expanded the Phaser design and motion documentation.*
- add phaser phase 3 - *Implemented the race motion model and connected its output to the Phaser animation.*
- add and update Phaser Phase 3 design docs (Motion) - *Documented the motion contract and updated the animation payload and Phaser design references.*
- add phaser phase 2 - *Added the animation payload contract and connected server-generated race data to the Phaser client.*
- add Phaser Phase 1 - *Introduced the Phaser game, initial scenes, build setup, and race-page integration.*
- add docs - *Added the architecture reference and documentation entry points.*
---
<br>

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
