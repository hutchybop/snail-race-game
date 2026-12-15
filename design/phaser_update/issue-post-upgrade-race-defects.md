## Objective

Fix the race-client defects recorded during the Phaser 3.90.0 baseline that still reproduce after the upgrade. Start only after Phase 5 (production artifact verification) is approved. This follow-up does not gate any of the five upgrade phases.

Evidence: `design/phaser_update/baseline/README.md` (visual checkpoints, pre-existing behavior, and the host's macOS Chrome resize report) and `design/phaser_update/phaser_npm_update.md` (commentary load handling).

## Known issues and acceptance criteria

- [ ] **Resize during or after the winner celebration — confirmed in macOS Chrome.** With the saved Medium fixture, narrow the browser window and restore its original size during the winner spin, then repeat after landing. The trailing racers must stay at their frozen progress on their own lanes. The winner must complete the spin at the resized center or stay centered if already landed, with the winner pill above it and the dim overlay sized to the race view. Resizing must not advance the race clock or restart the celebration.
- [ ] **Celebration dimming is invisible — observed in the Medium baseline.** The overlay's fill alpha is zero even as its object alpha rises. During the celebration the track and trailing field should visibly dim, while the winner, pill, and confetti remain readable. Replay must clear the overlay.
- [ ] **Course music can keep playing after Replay — observed in the Medium baseline.** After a finished race, try both the Replay button and the physical R key. The race must reset to the paused start with course music silent. Play must start one instance of the course music, and Space must still pause and resume it with playback.
- [ ] **Racer layering can differ after Replay — observed in the Medium baseline.** Compare a fresh start with Replay after the celebration at the same viewport. All eight racers must return to the same start poses and draw order; the former winner must lose its celebration scale and draw priority. Normal overlap at the authored start line is expected.
- [ ] **Failed commentary loads lack a guard at sound creation — identified in the upgrade plan, browser failure not yet confirmed.** Block a commentary asset in a local browser run and exercise the affected cue, including a winner cue. Missing clips must be skipped without an uncaught error, and the race, available audio, celebration, Replay, and Results navigation must still work.

## Verification

Reproduce each item against the approved Phase 5 build first. If an issue is already resolved, record the evidence for that item. Use `node design/phaser_update/baseline/serve-fixtures.cjs` and `/race/medium` at `http://127.0.0.1:30102` for repeatable playback checks. Verify resize, finish effects, and Replay in macOS Chrome and Safari; use the live app with disposable data to check Results.

Keep the authored track and lane geometry, all eight entrants, the 20/30/50-second payloads, the third-place celebration trigger, and the server's authoritative placements. Run `npm test` and `npm run lint`, and rebuild both checked-in race-client artifacts if the client source changes.
