## Objective

Capture a reproducible eight-entrant baseline on Phaser **3.90.0** before changing the payload validator or engine. First phase of the plan in `design/phaser_update/phaser_npm_update.md` on `phaser_update`.

## Work

- Use the project's Node/npm versions. Run `npm test`, `npm run lint`, `npm run build:race-client` and `npm start`; use a disposable MongoDB database for route testing.
- Capture or document how to reproduce stable eight-entrant inputs for Short (**20 s**), Medium (**30 s**) and Long (**50 s**). Save enough detail to use identical payloads later. Keep session details and secrets out of the evidence.
- Record browser, viewport, renderer, boot readiness, frame-time observations and screenshots or visible checkpoints for start, mid-race, winner landing and replay. Include resize in and out of the celebration, Space/R, audio/focus and Results.
- Record pre-existing differences separately, especially visible dimming, replay/audio and resizing during celebration. The winner trigger is third place's scheduled finish; normal motion freezes there.
- Leave production source, dependency versions and authored assets as they are. If building reveals unrelated artifact drift, report it separately.

## Acceptance and approval

- [ ] Results of existing automated checks and a live eight-entrant route smoke test are reported, with exact commands and any blockers.
- [ ] Comparable inputs and visual checkpoints are available for the Phaser 4 parity pass.
- [ ] Host can review one representative Phaser 3 race and confirm the baseline; if the agent could not capture it on the target Mac, give the host the URL, actions and expected results.

Do not begin the eight-entrant validation change before this baseline is approved.
