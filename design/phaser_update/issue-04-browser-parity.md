## Objective

Compare Phaser 4.3.0 with the captured Phaser 3 behavior on the app's real desktop rendering paths. Fix only reproduced migration regressions. Depends on approval of phase 3; use the full matrix in `design/phaser_update/phaser_npm_update.md`.

## Work

- Compare the same eight-entrant 20/30/50 s fixtures and fixed playback checkpoints on macOS Safari and Chromium. Cover typical MacBook, small desktop and wide desktop viewports.
- Exercise WebGL and test-only forced Canvas; distinguish forced Canvas from a tested `AUTO` construction failure. Check art, lane registration, heading, labels, finish effects, resize while paused/moving/celebrating, controls, replay, focus, audio and Results. Verify console/network and compare cold boot and busy-race frame times.
- Check all 36 manifest pairs and deliberately exercise missing snail image, track image, lane JSON and audio separately. Verify loader timing and fallback behaviors. Reuse the Phase 2 negative-count tests; unsupported counts do not need rendering coverage.
- Add focused repeatable manifest and camera-fit/motion assertions not already covered. Record a repeatable browser smoke test with the available tooling.
- If target WebGL shapes differ materially, compare `render.sdfShapes: false` in `src/race/config.js` and keep it only if warranted. Treat resize, dim alpha or audio behavior reproduced under v3 as baseline findings. Rebuild both checked-in files for any client source change.

## Acceptance and approval

- [ ] Report actual renderer and browser for each completed check, v3/v4 comparisons, fixes and any unsupported or unverified case.
- [ ] Lint, automated tests and client build pass; no unexplained errors, console warnings or performance regressions remain on the supported path.
- [ ] Host approves visual/audio parity on their Mac. Give a short runnable checklist for any Safari, audio, resize or visual checks still needed, with expected results. Explicitly mark the `AUTO` recovery path unverified if it could not be induced.
