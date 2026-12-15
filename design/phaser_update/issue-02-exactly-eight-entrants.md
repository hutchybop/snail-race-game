## Objective

Align the race client's entrant validation with the live planner's eight-entrant configuration. Do this under Phaser **3.90.0** so any behavioral change can be attributed to validation. Depends on approval of phase 1 in `design/phaser_update/phaser_npm_update.md`.

## Work

- In `src/race/payload.js`, require `payload.snails.length === 8` and use an explicit validation message. Preserve the array check and all existing identity, stat, lane, finish-plan, placement and timing checks. Do not change the payload schema version or the server planner.
- Keep the existing invalid-payload UI for unsupported counts, including old race snapshots. No client canvas should mount for an invalid payload; Retry and Skip to Results should remain available. No database or snapshot conversion.
- Add `test/race/client-contract.test.js` and a representative fixture if needed. Assert eight is accepted and 1, 3, 6, 7 and 9 are rejected for count. Adjust all linked payload rows when deriving fixtures; keep in-range, valid field data where possible and assert the entrant-count error specifically. Exercise a separate invalid finish-plan or placement case to prove existing validators still run.
- Update the current contract in `design/core-design/animation_payload_contract.md` and `design/context/project_context_for_ai.md`. Label any abbreviated payload example as illustrative. Run `npm run build:race-client` and include both generated artifacts.

## Acceptance and approval

- [ ] `npm test`, `npm run lint` and `npm run build:race-client` pass on 3.90.0.
- [ ] A valid eight-entrant payload boots and starts in a browser. One unsupported-count fixture shows the fallback, mounts no canvas, and can retry or skip to Results. Unsupported counts are not playback scenarios.
- [ ] Host is given steps to verify the eight-entrant race and invalid-field behavior if browser evidence is missing, plus explicit pass/fail criteria. No host rerun of already evidenced checks is required for this gate.
