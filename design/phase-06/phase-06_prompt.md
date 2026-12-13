You are working in the `snail-race-game` repo.

## Important context

- This app uses documentation under `design/` as implementation guidance.
- The source-of-truth plan for this work is:
  `design/phase-06/phase_6_race_slate_planner_contract.md`
- The specific issue to implement is:
  `<PASTE ISSUE TITLE OR NUMBER>`
- Issue draft details are in:
  `design/phase-06/issues/<ISSUE_FILE>.md`
- The intended Git branch is:
  `phase-06-race-slate-planner`

## Instructions

1. First, verify that you are on `phase-06-race-slate-planner`. Stop if you are on another branch.
2. Read the Phase 6 contract and the specific issue draft before making changes.
3. Inspect the existing code and understand how it currently works before implementing anything.
4. Implement only that issue's scope.
5. Keep implementation modular (no monolithic files); follow the module boundaries in the contract.
6. Keep config-first design with rich comments for tweakable variables.
7. Do not implement future phases unless required for compilation or functionality.
8. Add/update tests required by this issue.
9. Run relevant tests and checks. Fix any failures caused by your changes.
10. Review your changes before committing.
11. Commit and push the changes to the existing branch.
12. At the end, provide:
   - concise summary of changes,
   - files changed,
   - how to validate,
   - any follow-up work for the next issue.

## Important restrictions

- Never change Git branches.
- Never merge into `main`.
- Never modify or discard unrelated existing changes.
- Do not silently change agreed requirements. Flag any conflicts between the contract, issue and existing code before proceeding.

## Locked constraints

- `oddsTemperature = 10`
- `placingProbabilityGamma = 1.6`
- Failure behaviour: HTTP 503 + redirect `/` + flash.
- Explicit "Start anyway (relaxed planner)" path.
- Diversity: hard minimum unique snails = 18, soft target = 20, maximum appearances per snail = 4.
- Atomic slate uniqueness required.
