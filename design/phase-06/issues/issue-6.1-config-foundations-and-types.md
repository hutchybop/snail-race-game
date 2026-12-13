## Title
Phase 6.1 — Config foundations + planner type contracts

## Summary
Add config-first planner files (with rich comments) and shared planner typedefs/contracts. No behavior change yet.

## Source of truth
- `design/phase-06/phase_6_race_slate_planner_contract.md`

## Scope
- Add:
  - `config/race-planner-constraints.js`
  - `config/race-planner-diversity.js`
  - `config/race-planner-generation.js`
  - `config/race-planner-baseline-profiles.js` (optional presets)
- Keep comments style consistent with `config/race-outcome-tuning.js`.
- Add planner shared typedefs:
  - `src/race-planner/types.js`
- Add planner config aggregator:
  - `src/race-planner/config/index.js`

## Locked values to encode
- `oddsTemperature = 10`
- `placingProbabilityGamma = 1.6`
- `lowOddsFavoriteThreshold = 2.0`
- `dominantGapThreshold = 3.0`
- `lowOddsTargetMin = 1`, `lowOddsTargetMax = 2`, `lowOddsHardMax = 2`
- `dominantTargetMin = 1`, `dominantTargetMax = 2`, `dominantHardMax = 2`
- `requiredDistinctBaseCourses = 6`
- `maxPerBaseCourse = 3`
- `snailsPerRace = 8`
- `maxAppearancesPerSnail = 4` (hard)
- `minUniqueSnailsPerGame = 20` (soft)
- `minUniqueSnailsPerGameHard = 18` (hard)

## Out of scope
- No route/controller behavior changes
- No generation algorithm changes

## Acceptance criteria
- New config files exist and are documented.
- Config values can be changed in one place without code edits elsewhere.
- `src/race-planner/types.js` defines shared planner structures and classification names.

