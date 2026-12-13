## Title
Phase 6.7 — Telemetry + automated planner test suite (success/collision/failure)

## Summary
Add observability and automated tests for planner correctness, concurrency behavior, and failure handling.

## Source of truth
- `design/phase-06/phase_6_race_slate_planner_contract.md`

## Scope
- Add telemetry module:
  - `src/race-planner/telemetry/compute-slate-metrics.js`
- Emit per-game planner summary metrics.
- Add automated tests covering:
  - scoring determinism fixtures
  - hard constraint pass/fail cases
  - soft scoring ranking behavior
  - dominant/low-odds overlap correctness
  - concurrency uniqueness collision path
  - impossible-config failure path
  - override-mode flow
  - regression fixture(s) for locked config

## Validation targets (for sim/monitoring)
- favorite win rate: 60–65%
- low-odds favorite race share: 10–20%
- dominant race share: <=20%

## Out of scope
- UI redesign
- economy changes

## Acceptance criteria
- CI (or local scripted test run) includes planner suite.
- Logs/metrics expose low-odds, dominant, course distribution, snail diversity.
- Failure and override paths are both test-covered.

