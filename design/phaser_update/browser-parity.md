# Phase 4 — Browser parity evidence

Phase 3 was committed at `7598849` and closed as completed in
[#12](https://github.com/hutchybop/snail-race-game/issues/12). The comparison
uses the [approved Phaser 3 baseline](baseline/README.md), its unchanged
eight-entrant fixtures, and the 3.90.0 bundle from `44fad1f`. The target is
4.3.0. No application, bundle, art, or lane changes were needed for the
comparisons completed here.

## Repeatable browser smoke test

From the repository root (Node 24.22.1, npm 11.19.1):

```sh
npm run build:race-client
node design/phaser_update/baseline/serve-fixtures.cjs
```

The fixture server uses no database. On `http://127.0.0.1:30102`, use:

| Path | Check |
|---|---|
| `/race/short`, `/race/medium`, `/race/long` | Target in normal `AUTO`; use `?engine=3` for the same payload and view with the baseline bundle. |
| `/race/medium?renderer=canvas` | Forced Canvas; append `&engine=3` for the paired comparison. |
| `/race/short?renderer=auto-failure` | WebGL detection succeeds, but `ANGLE_instanced_arrays` is withheld during renderer creation. Expect the `Could not create WebGL Renderer, falling back to CanvasRenderer` warning and one Canvas race with eight entrants. |
| `/race/short?course=clover`, `?course=mossy`, `?course=damp` | Track-art samples for the other three base courses; the fixtures above already cover Sunbaked, Terracotta and Swamp. |
| `/race/short?invalid=1` | No canvas, **Try Again** reloads, **Skip to Results** posts to `/race/next`. The fixture server returns its deliberate 405; only the real app has a Results page. |
| `/race/medium?missing=snail`, `?missing=track`, `?missing=lanes`, `?missing=audio` | Four isolated 404s: one marker with fallback art, drawn track without the PNG, track-unavailable panel, and no UI click sound, respectively. Move On is available even when the track cannot render. Add `&engine=3` for comparison. |
| `/race/medium?missing=lanes&failure=transport` | Interrupt the lane request before the response, exercising the retry branch. `window.assetFailureAttempts` gives attempt times in ms. |
| `/race/short?missing=winner-audio` | Separately reproduces the pre-existing missing-commentary exception when the winner cue is requested. |

Use the [baseline DevTools probe](baseline/README.md#reproduce-the-race-views)
after the track appears. For normal starts, require one canvas, `RaceScene`
as the only active scene, eight entrants, no track error, and renderer `2`
for WebGL or `1` for forced Canvas. For exact pose samples while paused, set
`window.__SNAIL_RACE_GAME__.scene.keys.RaceScene.raceClockMs` to `0`, `7000`,
half the third-place trigger, or 1000 ms before it. Wait a frame and read the
probe on each engine at the same viewport. Reload for the timing run: click
Play and let it advance naturally. Pass if the clock freezes on the first
foreground frame reaching the trigger below, trailing entrants hold in
place, and the named winner spins, lands centered at 4× scale and −12° after
about 1.5 s, then gets a pill and confetti. Compare confetti by its bursts and
layering. Replay should clear the celebration and reset all eight to the start.

## Checks run

- `npm test` (70 passed), `npm run lint`, `npm ls phaser` (4.3.0),
  `npm run build:race-client` (both tracked outputs unchanged),
  `node --check design/phaser_update/baseline/serve-fixtures.cjs` and
  `git diff --check`. New Node coverage checks all 36 PNG headers and their
  JSON bounds/eight lanes, fill mapping at three viewport sizes, and
  deterministic eight-lane timelines for the fixed payloads. The Phase 2
  rejection tests still cover 1, 3, 6, 7 and 9.
- macOS in-app **Chromium 152.0.7977.167**, WebGL: all three payloads matched
  v3 at four clock samples for all eight lanes, at **740×560, 888×678 and
  1440×760 CSS px** (sized browser frames). Positions, headings, image
  scales, label text and measured label widths matched exactly. Medium
  matched in **forced Canvas** at all three sizes. Visual checks covered the
  Medium mid-race and winner captures, fallback track lines and error
  panel, and one variant of each of the six base courses. The title/winner
  pills, alpha, texture appearance, label legibility and confetti layering
  showed no material v4 difference in those captures; default SDF was retained.
- Chromium foreground playback: Short WebGL froze at **18,292 ms** (trigger
  **18,286**, Ooze Bolt); Medium WebGL at **27,434 ms** and forced Canvas
  at **27,433 ms** (trigger **27,430**, Goo-dini); Long WebGL at
  **45,717 ms** (trigger **45,715**, No Rush). The payloads stayed
  **20,000 / 30,000 / 50,000 ms**. Winner landings were within **1.509 to
  1.517 s**. Medium on both renderers and Long on WebGL showed about
  **618° / 618° / 442°** of forward rotation.
- In paired WebGL resize probes, play/pause and wide/narrow remapping kept
  art and racers aligned; paused clocks held and moving clocks continued.
  Celebration resize reproduced the same misplaced hero and offset pill
  on both engines. Mouse Replay and DOM `KeyR` and `Space` handler probes
  worked; the in-app tool did not deliver `code: "KeyR"` from its `r` input.
  Audio event probes recorded one click on each control input, music
  play/pause/resume and one winner commentary cue on the normal Short
  run. Both in-app tab switching and restoring failed to produce a real
  `visibilitychange`. Audio events do not prove audible output.
- Chromium `AUTO` recovery reached actual Canvas (`1`), with eight
  entrants and one canvas, without setting `FORCE_CANVAS`; the expected
  extension warning was logged. The single-entrant rejection mounted no
  game or canvas; clicked Retry and verified the deliberate 405 on Skip.
  All four 404 asset cases matched the v3 fallbacks. Each 404 made one
  attempt; the separate lane transport loss made three attempts on v3
  (error panel by ~0.34 s) and six on v4 (error panel by ~3.19 s, retry
  gaps ~0.1/0.2/0.4/0.8/1.6 s). The missing winner commentary threw on
  both engines and prevented the pill from appearing. These are isolated
  fault injections; loader defaults were retained.
- Cache-bypassed Medium WebGL reloads showed eight racers ready by
  **384 ms / 328 ms** (v3/v4); transfer size **7,053,970 / 6,557,573 bytes**
  on loopback. V4 foreground Short WebGL was **8.3 ms median / 9.2 ms p95**
  during motion and **8.3 / 9.3 ms** during confetti. Long WebGL was
  **8.3 / 9.3 ms** in motion and **8.3 / 9.1 ms** during the spin, close
  to the baseline's **8.3 / 9.3 ms** motion sample. Medium motion
  measured **8.3 / 9.3 ms** on each renderer. These are observed rAF
  intervals and startup samples, not CPU profiles or performance budgets.
- Live integration used `NODE_ENV=production HOST=127.0.0.1 PORT=30105`
  with `node app.js` and seeded disposable MongoDB 8.0.17, bound to
  `127.0.0.1:37120` (`phaserParity` single-member replica set).
  Node HTTP checks verified `/health`, byte-identical tracked bundle
  delivery, identical payloads on refresh, eight server placements in
  order in Results for all ten races, and the final `/finished` path.
  Chromium WebGL separately mounted one canvas with eight racers,
  refreshed, clicked Move On before playback, checked the full order
  and clicked Next Race to `/betting`. On the next live race, playback
  froze at **27,432 ms** and showed **Taco Shell** as winner. Move On
  paused the celebration and music on submit, and Results showed the
  same eight saved placements with no race mounted. No unexplained
  warnings or errors in the sampled normal Chromium paths.

## Baseline behavior and open checks

Both engines show overlap at tightly grouped starts, no visible dimming
(fill alpha `0`, object alpha `0.38`), and can leave music playing after
Replay. Resizing after the winner has landed can move the hero and other
racers to lane starts without moving the pill. Missing commentary is an
existing failure case. No Phase 4 runtime fix was justified by these
comparisons.

Safari 26.6.2 WebDriver exited before opening a session; native Safari
rendering and timing, physical key input, real tab visibility changes and
audible output remain for the Mac acceptance run. The fixture preview has
no game progression. Do not record Safari or audio sign-off based on
Chromium screenshots or game-state sound events.
