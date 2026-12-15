# Phase 1 — Phaser 3.90.0 baseline

Source baseline: `44fad1f` on `phaser_update`. Server, client, dependencies, authored art/lane geometry, bundle and source map are unchanged. The JSON files are the complete `#animation-payload` values from three real `/race` responses, pretty-printed; they contain no database configuration, cookies or session records. Keep these inputs fixed for the later comparisons.

## Reproduce the race views

From the repository root with Node 24.22.1 and npm 11.19.1:

```sh
npm ci
npm run build:race-client
node design/phaser_update/baseline/serve-fixtures.cjs
```

The loopback-only preview uses the normal `views/race.ejs`, static files and current checked-out bundle. It needs no MongoDB. Rebuild before comparing an engine change. The preview has no game progression; **Move On** there deliberately returns 405. Live Results evidence is recorded separately below.

| Fixture URL | Race / course | Seed | First place | Payload | Third place triggers | Eighth place scheduled |
|---|---|---|---|---:|---:|---:|
| [Short](http://127.0.0.1:30102/race/short) | 4 / Sunbaked Patio Sprint | `a1887313716f5b2a` | Ooze Bolt #15 | 20,000 ms | 18,286 ms | 20,000 ms |
| [Medium](http://127.0.0.1:30102/race/medium) | 2 / Terracotta Hairpin Loop | `b5f03066ffe7c437` | Goo-dini #2 | 30,000 ms | 27,430 ms | 30,000 ms |
| [Long](http://127.0.0.1:30102/race/long) | 1 / Swamp Hollow Bog | `ece6d80269543568` | No Rush #12 | 50,000 ms | 45,715 ms | 50,000 ms |

These are **race-clock** times. With regular foreground playback, the measured clock freezes on the first update at or beyond the third-place time; it can overshoot by a frame. The third-place time remains the trigger even if a sprite appears slightly short of the painted finish on the frozen frame. The winner animation runs on its own tween clock while the race clock is frozen.

For comparison, use this read-only DevTools expression once the racers appear and at any later checkpoint (renderer `2` = WebGL, `1` = Canvas):

```js
(() => {
  const game = window.__SNAIL_RACE_GAME__;
  const scene = game.scene.getScene("RaceScene");
  return {
    viewport: [innerWidth, innerHeight, devicePixelRatio],
    canvas: [game.canvas.width, game.canvas.height],
    renderer: game.renderer.type,
    activeScenes: game.scene.getScenes(true).map((active) => active.scene.key),
    variant: scene.variantKey,
    trackError: scene.trackError,
    entrants: scene.snailSprites.length,
    clock: scene.raceClockMs,
    trigger: scene.finishTriggerTimeMs,
    celebrating: scene.finishSequenceTriggered,
    winner: scene.winnerPill?.list[1].text,
    musicPlaying: scene.courseMusicSound?.isPlaying,
    poses: scene.snailSprites.map(({ lane, sprite }) => [lane, sprite.x, sprite.y, sprite.angle]),
  };
})()
```

## Visual checkpoints

[Medium reference captures](medium-checkpoints.jpg), clockwise from upper left: start, paused mid-race, replay, winner landing. Source viewport/canvas **888 × 678 CSS px**, DPR **2**, macOS in-app Chromium **152.0.7977.167**, WebGL. Variant `terracotta-hairpin-loop__windy-uneven`.

| Medium race clock | Observable checkpoint (same fixture and viewport) |
|---:|---|
| 0 | Eight distinct lanes/entrants in RaceScene, one canvas, painted track and title present; tightly grouped on the upper-left line, heading right. Overlapping sprites and labels here are baseline. |
| ~7,000 ms | The field is on the right-side bends; headings vary by lane. Goo-dini was at roughly `(522, 308)`, `−162°`. |
| ~13,715 ms | Field rounds onto the bottom straight, mostly facing left. Goo-dini was at `(434, 578)`, `−89°`. The paused screenshot is at 13,808 ms. |
| ~26,430 ms | Goo-dini is back at the upper-left line; the rest string out around the final bend. |
| ≥27,430 ms | Normal motion stops with trailing entrants still on course. Goo-dini spins forward (about 617° observed over successive samples), grows to 4× its starting container scale and lands at `(444, 339)`, `−12°` in about 1.5 s. The white **Winner • Goo-dini** pill appears above the winner, then confetti falls in successive bursts. Compare timing and layering; individual particles vary. |
| Replay | Clock resets to zero and eight entrants return to their starting lane positions; winner pill, dim object, confetti and finish timers/tweens are cleared. |

### Pre-existing behavior observed on Phaser 3

- **Dimming:** No visible darkening in the Medium reference. The rectangle's fill alpha is `0`; its object alpha reaches `0.38`.
- **Replay:** The Medium Replay button restored all start positions and cleared celebration objects, but the course music kept playing while motion was paused. Goo-dini also appeared in front of some overlapping markers on replay (see captures).
- **Resize:** Changing the canvas parent's CSS size from `888 × 678` to `740 × 560` and emitting `resize` while paused remapped the track and racers without advancing the clock. During celebration, `handleResize()` calls `layoutSnailMarkers()`, which puts all eight at their lane start points. The active celebration leaves ordinary rendering frozen, so resizing back does not restore their finish positions. The winner retains its enlarged scale, and the pill and dim rectangle keep their original targets. The host reproduced the upper-left lineup and offset winner pill using an actual Chrome window resize after landing.
- **Audio:** Chromium game-state probes observed first-click and music `play` events and music `pause`/`resume` with Space. Short also played normal commentary cues and a single winner cue at the third-place trigger (`commentary-race-winner-04`, sampled at 18,288 ms on the replayed fixture). These probes do not establish audible output on the host's speakers.

## Checks run

- `npm ci`; `npm ls phaser` → `3.90.0`; `npm test` → 59 passed; `npm run lint` → clean; `npm run build:race-client` → clean build with no tracked bundle or source map drift. `npm ci` reported npm's install-script approval warning for esbuild; the subsequent build worked.
- Live integration used MongoDB **8.0.17** in a fresh data directory and a loopback-only single-member replica set `phaserBaseline` at `127.0.0.1:37117` (the start-game transaction needs a replica set). Ran `npm run seed:snails`, `npm run seed:snail-race-numbers`, `npm run seed:courses`, and `npm run seed:conditions` with `NODE_ENV=production` and `MONGODB_URI='mongodb://127.0.0.1:37117/phaser3_baseline?replicaSet=phaserBaseline'` to seed that database. Started the app with:

  ```sh
  NODE_ENV=production HOST=127.0.0.1 PORT=30101 \
    MONGODB_URI='mongodb://127.0.0.1:37117/phaser3_baseline?replicaSet=phaserBaseline' npm start
  ```

  A Node `fetch` smoke run against `http://127.0.0.1:30101` checked `/health` and the served 3.90.0 bundle; posted `/game/start` (`auctionFrequency=low`); then for each of ten races posted `/betting/next`, posted `/auction/next` (`intent=skip`) when offered, fetched `/race` twice and compared its raw JSON both times. All ten had eight unique entrants, eight finish-plan entries and eight placements, with the nominal duration appropriate to the distance. The third finish time matched the third placement time and preceded the eighth. `POST /race/next` redirected to `/results` and the rendered full order matched the payload for all ten. `POST /results/next` reached betting on races 1–9 and `/finished` on race 10.
- In the macOS in-app Chromium browser (same viewport and WebGL renderer as above), a separate **live** `/race` mounted eight racers with only RaceScene active. Reload left the embedded payload byte-identical. Clicking **Move On** during playback reached `/results`; the eight displayed names matched the server's ordered placements, and **Next Race** went to `/betting`.
- A Node `fetch` check of `http://127.0.0.1:30102/race/{short,medium,long}` confirmed each parsed payload equals its saved JSON; fixture `POST /race/next` returned 405 as designed. Chromium rendered all three eight-lane races. A cache-bypassed reload of Short observed one canvas, the authored Sunbaked background, eight lanes, and RaceScene alone active at about **328 ms from navigation start**. That is one observed ready time, not a budget. Normal playback froze at **18,292 / 27,433 / 45,717 ms** (Short/Medium/Long, rounded), with the correct pill for each. Medium and Long measured about **8.3 ms median / 9.3 ms p95** between foreground `requestAnimationFrame` callbacks during normal motion; Medium had similar values during the spin and the first confetti burst. Long's trigger-to-landing sample was about **1.51 s**. These measurements describe this run and display refresh, not renderer CPU time.
- Medium: mouse Play, real Space pause/resume, parent resize during pause and celebration, mouse Replay, and synthetic `keydown` with `code: "KeyR"` all exercised. The browser tool did not deliver a physical R equivalent, and in-app tab switching did not produce `visibilitychange`. Separate headless Chrome launch and Safari WebDriver startup did not succeed. Safari, forced Canvas and the failure matrix remain for the later parity phase.

## Host evidence — macOS Chrome

The host reported completing the checklist with the post-landing resize defect as the only failure. The pre-play probe showed a `988 × 746` CSS px viewport and canvas at DPR 2, WebGL (`renderer: 2`), only RaceScene active, the `terracotta-hairpin-loop__windy-uneven` variant, no track error, eight entrants, clock `0`, no music or celebration active, and a `27,430 ms` trigger. The host confirmed the approximately 1.5-second winner spin. After resizing the window and returning to its original size, the host's screenshot showed the enlarged Goo-dini at the upper-left start area, covering smaller racers, with the winner pill offset. This confirms the existing Phase 1 resize defect on a normal Mac browser window; it is a comparison point for the upgrade.

## Host approval check on a Mac

1. Run the three setup commands above and open **http://127.0.0.1:30102/race/medium** in Safari, at normal zoom with sound enabled. Use a roughly MacBook-size window and record the viewport and renderer with the DevTools expression. Pass: one race view with eight entrants and the authored Terracotta Hairpin Loop, clock at zero and audio silent before input. Compare to the first panel; a different viewport will change screen coordinates.
2. Click **Play**. Listen for the click, music and race commentary. At about 14 seconds of active playback, press **Space**, narrow the window, then restore it. Pass: clock and racers hold while paused, music pauses, and the track and entrants still fit the narrowed view. Press **Space** again; pass if movement and music resume. Switch to another Safari tab for about two seconds and return; record what happened to clock/audio. Pass the focus check if the controls and race remain usable and there is no duplicate track or overlapping commentary on return.
3. Keep the tab foregrounded through the finish. Pass: when the race clock reaches about **27.43 s**, trailing entrants stop short of finishing; **Goo-dini #2** spins forward, grows and lands near center in about **1.5 s**, then the named pill and confetti appear. Baseline does not visibly dim. Widen the window after landing and note the existing hero/pill offset described above. Press the physical **R** key. Pass: all eight return to the start, paused, with the pill and particles cleared; music may continue. Start again and confirm a single race starts. The live Results path has already been checked on disposable data.

Record whether this is the comparison baseline you approve; Phase 2 starts only after approval.
