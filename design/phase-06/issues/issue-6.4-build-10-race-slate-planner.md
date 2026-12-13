## Title
Phase 6.4 — Build 10-race slate planner and integrate generation path

## Summary
Generate full 10-race slate up front using modular planner pieces; replace ad-hoc per-race snapshot generation.

## Source of truth
- `design/phase-06/phase_6_race_slate_planner_contract.md`

## Scope
- Add planner orchestrators:
  - `src/race-planner/planner/build-race-candidate.js`
  - `src/race-planner/planner/build-slate-attempt.js`
  - `src/race-planner/planner/build-slate.js`
- Integrate planner into game initialization flow.
- Persist planned races into `Game.races` for all 10 races.

## Rules
- 8 snails per race
- uses fixed tuning baseline (`oddsTemperature=10`, `gamma=1.6` unless overridden by config)
- applies hard constraints before accepting slate

## Out of scope
- signature uniqueness persistence (Phase 6.5)
- failure UX behavior (Phase 6.6)

## Acceptance criteria
- New games start with a full 10-race planned slate.
- Generated slate meets hard constraints.
- Existing stage progression (`betting -> ... -> finished`) remains intact.

