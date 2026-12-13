## Title
Phase 6.2 — Extract pure scoring modules (parity with current behavior)

## Summary
Modularize suitability/probability/odds/classification into pure functions reusable by planner and existing flow.

## Source of truth
- `design/phase-06/phase_6_race_slate_planner_contract.md`

## Scope
- Add:
  - `src/race-planner/scoring/suitability.js`
  - `src/race-planner/scoring/probabilities.js`
  - `src/race-planner/scoring/odds.js`
  - `src/race-planner/scoring/classify-race.js`
- Update current race generation usage to call extracted scoring functions (no behavior drift intended).

## Key classification rules
- Dominant: `favoriteOdds <= 2.0 && gap >= 3.0`
- Low-odds non-dominant: `favoriteOdds <= 2.0 && gap < 3.0`
- Normal: otherwise

## Out of scope
- 10-race planning orchestration
- uniqueness persistence

## Acceptance criteria
- Extracted functions are pure and testable.
- Current single-race behavior remains equivalent for fixed fixtures.
- Classification overlap is correct (`dominant ⊆ lowOddsTotal`).

