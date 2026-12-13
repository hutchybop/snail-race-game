## Title
Phase 6.6 — Explicit planner failure path + “Start anyway” override

## Summary
If planner cannot find a valid slate after max retries, fail explicitly and provide host-controlled continuation option.

## Source of truth
- `design/phase-06/phase_6_race_slate_planner_contract.md`

## Scope
- Add typed planner failure error (`RaceSlatePlanningError`).
- Integrate route/controller handling:
  - HTTP 503
  - redirect to `/`
  - flash message explaining failure
- Add explicit one-time action: **Start anyway (relaxed planner)**.
- Relaxed mode:
  - keeps integrity constraints (10 races, 8 unique snails/race, course coverage, max 3/course, atomic unique signature)
  - may bypass strict fairness/diversity caps for that game only
- Mark and log override-created games:
  - `planningMode: "relaxed-override"`

## Out of scope
- telemetry metrics expansion
- long-run statistical retuning

## Acceptance criteria
- Impossible-config path returns explicit failure (not silent invalid fallback).
- Host can intentionally continue via override.
- Override mode is never auto-enabled silently.
- Override games are clearly marked in persistence/logging.

