## Title
Phase 6.3 — Implement planner constraints + selectors

## Summary
Build reusable selector and constraint modules for slate generation, including hard checks, soft scoring, and relaxation policy.

## Source of truth
- `design/phase-06/phase_6_race_slate_planner_contract.md`

## Scope
- Add selectors:
  - `src/race-planner/selectors/pick-course.js`
  - `src/race-planner/selectors/pick-snails.js`
- Add constraints:
  - `src/race-planner/constraints/check-race.js`
  - `src/race-planner/constraints/check-slate-hard.js`
  - `src/race-planner/constraints/score-slate-soft.js`
  - `src/race-planner/constraints/relaxation-policy.js`

## Hard constraints to enforce
- 10 races
- 8 unique snails/race
- all 6 base courses represented
- max 3 races per base course
- low-odds total <= 2
- dominant <= 2
- max appearances per snail <= 4
- unique snails per game >= 18

## Soft targets
- low-odds total in [1,2]
- dominant in [1,2]
- unique snails >= 20
- lower repetition concentration
- avoid immediate course repetition where possible

## Out of scope
- route integration
- DB persistence/uniqueness reservation

## Acceptance criteria
- Hard-check module returns deterministic pass/fail + violations.
- Soft-score module ranks candidates consistently.
- Relaxation policy is explicit and bounded.

