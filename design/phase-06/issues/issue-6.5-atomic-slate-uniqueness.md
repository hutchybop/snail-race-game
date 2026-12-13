## Title
Phase 6.5 — Atomic slate uniqueness reservation (concurrency-safe)

## Summary
Ensure planned slates are never reused, even under simultaneous game creation.

## Source of truth
- `design/phase-06/phase_6_race_slate_planner_contract.md`

## Scope
- Add:
  - `src/race-planner/persistence/compute-slate-signature.js`
  - `src/race-planner/persistence/slate-history-repo.js`
- Add `UsedSlate` model with unique index on `signature`.
- Implement atomic flow:
  1) compute signature
  2) reserve via insert (unique index)
  3) commit game write with same signature
  4) on duplicate-key, regenerate and retry
- Use transaction/session where available so no partial state persists.

## Out of scope
- failure UX/override flow
- telemetry polish

## Acceptance criteria
- Duplicate signatures cannot be persisted.
- Concurrent creation test proves only one reservation succeeds.
- Failed transaction does not leave half-committed game/sig records.

