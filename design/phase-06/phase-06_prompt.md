You are working in the `snail-race-game` repo.

Important context:
- This app uses docs under `design/` as implementation guidance.
- The source-of-truth plan for this work is:
  `design/phase-06/phase_6_race_slate_planner_contract.md`
- The specific issue to implement is:
  `<PASTE ISSUE TITLE OR NUMBER>`
- Issue draft details are in:
  `design/phase-06/issues/<ISSUE_FILE>.md`

Instructions:
1. Read the Phase 6 contract and the specific issue draft first.
2. Implement only that issue’s scope.
3. Keep implementation modular (no monolithic files); follow the module boundaries in the contract.
4. Keep config-first design with rich comments for tweakable variables.
5. Do not implement future phases unless required for compilation.
6. Add/update tests required by this issue.
7. At the end, provide:
   - concise summary of changes,
   - files changed,
   - how to validate,
   - any follow-up work for the next issue.

Constraints already locked:
- `oddsTemperature = 10`
- `placingProbabilityGamma = 1.6`
- failure behavior: HTTP 503 + redirect `/` + flash
- explicit "Start anyway (relaxed planner)" path
- diversity: hard min unique snails = 18, soft target = 20, max appearances per snail = 4
- atomic slate uniqueness required