# Phase 6 Contract: Configurable 10-Race Slate Planner (Fairness + Diversity)

> Status: **Proposed (ready for review)**  
> Goal: Replace per-race random generation with a **preplanned 10-race slate** that is tunable from config files, modular in code structure, and constrained for game quality.

---

## 1) Locked Product Intent

For each game:

- Generate all 10 races up front.
- Use **8 snails per race**.
- Use fixed baseline tuning (current validated baseline):
  - `oddsTemperature = 10`
  - `placingProbabilityGamma = 1.6`
- Enforce fairness and variety constraints:
  - low-odds favorite races: target **1–2**, hard max **2**
  - dominant races: target **1–2**, hard max **2**
  - all 6 base courses used at least once
  - max 3 races from the same base course
- Persist a deterministic slate signature and never reuse the same slate.

---

## 2) Metric Definitions (must be explicit in code)

Use these exact definitions:

- **Favorite**: snail(s) with minimum displayed odds.
- **Low-odds favorite race**: `favoriteOdds <= 2.0`.
- **Dominant race**: `favoriteOdds <= 2.0` and `(secondFavoriteOdds - favoriteOdds) >= 3.0`.
- **Normal race**: race not matching dominant and not matching low-odds-favorite.

Important:
- `dominant` is a subset of low-odds-favorite by definition.  
- Counters must avoid double-count confusion by tracking:
  - `dominantCount`
  - `lowOddsNonDominantCount`
  - `lowOddsTotalCount = dominantCount + lowOddsNonDominantCount`

---

## 3) Config-First Design (highly tunable, commented)

Keep important knobs in dedicated config files with rich comments (same style as `config/race-outcome-tuning.js`).

## 3.1 File split

```txt
config/
  race-outcome-tuning.js           // existing outcome math knobs
  race-planner-constraints.js      // fairness quotas + hard caps
  race-planner-diversity.js        // course/snail distribution rules
  race-planner-generation.js       // retry/backtracking/relaxation settings
  race-planner-baseline-profiles.js // optional profile presets (strict/balanced/chaotic)
```

## 3.2 Variable policy

Every exposed variable should include:

- Plain-language purpose
- “Lower vs Higher” behavior notes
- Suggested starter range
- Baseline value
- Active value
- Whether it is **hard constraint**, **soft target**, or **generation heuristic**

## 3.3 Initial values (baseline proposal)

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
- `minUniqueSnailsPerGame = 20` (soft target), `minUniqueSnailsPerGameHard = 18` (hard)

---

## 4) Modular Implementation Contract (no monoliths)

Create a focused planner module tree:

```txt
src/race-planner/
  config/
    index.js
  types.js
  selectors/
    pick-course.js
    pick-snails.js
  scoring/
    suitability.js
    probabilities.js
    odds.js
    classify-race.js
  constraints/
    check-race.js
    check-slate-hard.js
    score-slate-soft.js
    relaxation-policy.js
  planner/
    build-race-candidate.js
    build-slate-attempt.js
    build-slate.js
  persistence/
    compute-slate-signature.js
    slate-history-repo.js
  telemetry/
    compute-slate-metrics.js
```

### Module responsibilities

- **selectors/**: choose inputs (course/snails), no scoring logic.
- **scoring/**: pure deterministic math.
- **constraints/**: pure validations and soft scoring.
- **planner/**: orchestration/backtracking/attempt loop only.
- **persistence/**: uniqueness + history.
- **telemetry/**: reporting only.

Controller (`controllers/home.js`) should only call one orchestration entrypoint.

---

## 5) Generation Algorithm Contract

## 5.1 High-level flow

1. Load catalog data (snails, courses, conditions).
2. Build candidate 10-race slate attempts.
3. Reject attempts failing hard constraints.
4. Rank hard-valid attempts by soft score.
5. Pick best attempt.
6. Compute slate signature and verify uniqueness.
7. Persist signature + slate + metrics.
8. Save races into `Game.races`.

Note on persistence:
- Signature reservation/check and slate save must be handled atomically (see section 6).

## 5.2 Hard constraints (never relaxed)

- Exactly 10 races
- Exactly 8 unique snails per race
- All 6 base courses represented at least once
- No base course count > 3
- `lowOddsTotalCount <= 2`
- `dominantCount <= 2`
- `dominantCount <= lowOddsTotalCount`
- Slate signature must be new (not previously used)
- `maxAppearancesPerSnail <= 4`
- `uniqueSnailsPerGame >= 18`

## 5.3 Soft targets (prefer, may relax in order)

- `lowOddsTotalCount` in `[1,2]`
- `dominantCount` in `[1,2]`
- `uniqueSnailsPerGame >= 20`
- lower concentration in snail appearance histogram
- Avoid immediate course repetition where possible

## 5.4 Relaxation order (bounded retries)

If no acceptable slate after N attempts, relax in this order:

1. Soften anti-repeat heuristics (course/snail adjacency preferences)
2. Soften snail diversity scoring weights
3. Allow `dominantCount = 0` if needed
4. Allow `lowOddsTotalCount = 0` if needed

Do **not** relax hard caps or uniqueness.

## 5.5 Failure behavior (explicit, non-silent)

If planner cannot produce a hard-valid slate within configured attempt budget:

- Throw a typed error (`RaceSlatePlanningError`) with:
  - failure reason code
  - attempt counts
  - top violation summaries from best attempts
- Do **not** create/update game state with invalid fallback races.
- Return an explicit failure path: HTTP **503** and redirect to `/` with flash message.
- Emit structured log event with planner config snapshot + reason.

### Continue-anyway operator escape hatch

If planner failure repeats, host must be able to continue playing:

- Home flash includes action: **Start anyway (relaxed planner)**.
- This action triggers a one-time relaxed planning mode for that game start.
- Relaxed mode keeps core integrity constraints:
  - 10 races
  - 8 unique snails per race
  - all 6 base courses represented
  - max 3 per base course
  - unique signature atomic reservation
- Relaxed mode may bypass only these strict fairness/diversity caps:
  - `lowOddsTotalCount <= 2`
  - `dominantCount <= 2`
  - `minUniqueSnailsPerGameHard >= 18`
  - `maxAppearancesPerSnail <= 4`
- Game created via relaxed mode must be marked:
  - `planningMode: "relaxed-override"`
  - include warning in logs/metrics.

---

## 6) Slate Signature Contract

Signature input must be normalized and deterministic:

- ordered race index (1..10)
- base course key + condition variant key
- sorted snail IDs in each race
- planner/tuning version marker

Store hash in a dedicated collection/table with unique index.  
On collision: regenerate new slate (do not silently reuse).

## 6.1 Atomic uniqueness requirement

Uniqueness enforcement must be atomic to prevent duplicate slates under concurrency:

- Compute signature
- Attempt atomic insert into `UsedSlate` (unique index on `signature`)
- If insert succeeds: proceed with game save using this signature
- If duplicate key error (`E11000`): treat as collision and regenerate another slate

Recommended implementation:
- Use one DB transaction that includes:
  1) signature reservation insert
  2) game document create/update with same signature
- If transaction fails, no partial reservation/game write should remain committed.

---

## 7) Data/Model Contract Additions

Suggested minimal additions:

- `Game` document:
  - `planningVersion`
  - `slateSignature`
  - optional `slateMetrics` summary
- New history model:
  - `UsedSlate` with `{ signature, createdAt, planningVersion, metrics }`
  - unique index: `{ signature: 1 }`

---

## 8) Validation Contract

Need both simulation and runtime checks.

## 8.1 Simulation acceptance (large sample)

Targets:

- favorite win rate: **60–65%**
- low-odds favorite race share: **10–20%**
- dominant race share: **<=20%**

Run over sufficiently large samples (e.g. 10k+ games).

## 8.2 Runtime acceptance (single game)

Per generated game:

- 10 races, 8 snails each
- all 6 base courses used
- max 3 races per base course
- low-odds races <= 2
- dominant races <= 2
- no snail appears more than 4 times
- unique snails in game >= 18 (hard), target >=20
- signature unique
- uniqueness reservation + game write is atomic

Override-mode acceptance:
- If game is started with explicit relaxed override, enforce only override-safe constraints listed in section 5.5.
- Override mode must never activate silently.

## 8.3 Automated tests (required)

Add automated tests for planner modules and orchestration:

- **Scoring tests**
  - deterministic suitability/probability/odds for fixed fixtures
- **Constraint tests**
  - hard pass/fail checks for each rule independently
  - overlap correctness (`dominant ⊆ lowOdds`)
- **Planner success-path tests**
  - generated slate meets all hard constraints
  - soft scoring preference works (when multiple valid slates exist)
- **Concurrency/uniqueness tests**
  - parallel attempts with same synthetic signature path
  - only one succeeds reservation; others retry
- **Failure-mode tests**
  - intentionally impossible config (e.g., impossible course/snail caps)
  - planner throws `RaceSlatePlanningError`
  - no invalid game persisted
- **Regression tests**
  - lock known config fixture and verify stable constraint outcomes

---

## 9) Phased Implementation Plan (token-window safe)

Designed to be delivered in chunks suitable for sessions under ~120k tokens.

## Phase 6.1 — Config Foundations + Type Contracts

**Scope**
- Add planner config files with full comments.
- Add `src/race-planner/types.js` typedefs/interfaces.
- Add version marker strategy (`planningVersion`).

**Output**
- No behavior change yet; contracts + config only.

**Why first**
- Keeps all future tuning centralized and editable.

---

## Phase 6.2 — Extract Pure Scoring Modules

**Scope**
- Move suitability/probability/odds/classification into `scoring/`.
- Keep output parity with current logic for a single race.

**Output**
- Current generation still works, now through reusable modules.

**Checks**
- Snapshot/console compare old vs new scoring outputs for fixed inputs.

---

## Phase 6.3 — Build Constraint Engine + Selectors

**Scope**
- Implement `selectors/` and `constraints/` modules.
- Implement hard checks + soft scoring + relaxation policy.

**Output**
- Reusable primitives for slate planning.

**Checks**
- Unit-like script assertions for hard-constraint pass/fail behavior.

---

## Phase 6.4 — Implement Slate Planner (10 races up front)

**Scope**
- Implement `planner/build-slate.js` orchestration.
- Generate full 10-race slate before race 1 starts.
- Integrate into game-start or first-race initialization path.

**Output**
- Game uses precomputed 10-race slate instead of ad-hoc per-race random generation.

**Checks**
- Automated tests confirm constraints on generated slates.
- Manual run confirms end-to-end game flow still works.

---

## Phase 6.5 — Add Atomic Uniqueness Persistence (never reuse slate)

**Scope**
- Add signature computation + history repository.
- Enforce unique signature reservation with DB-level atomicity.
- Handle duplicate-key collision retries safely.

**Output**
- Historical non-reuse guarantee.

**Checks**
- Concurrent collision test path proves only one reservation wins.
- Transaction rollback leaves no partial invalid state.

---

## Phase 6.6 — Failure Path + Operational Guardrails

**Scope**
- Add explicit planner failure behavior in route/controller integration.
- Return explicit host-visible error state (503 + redirect `/` + flash).
- Add explicit "Start anyway (relaxed planner)" one-time host action.
- Add structured logging for failures and near-miss attempts.

**Output**
- Safe failure mode in production and local dev.

**Checks**
- Forced impossible-config test produces deterministic explicit failure path.
- Override flow test confirms game can still be started intentionally.
- Override games are clearly marked in persisted metadata/logs.

---

## Phase 6.7 — Telemetry + Tuning Loop + Test Expansion

**Scope**
- Add `telemetry/compute-slate-metrics.js`.
- Log per-game summary and add optional simulation script updates.
- Add automated regression tests for target metric ranges.
- Tune only via config values.

**Output**
- Observable system ready for iterative balancing.

**Checks**
- Metrics visible and align with definition contract.
- CI test set covers success, collision, and impossible-config failure paths.

---

## 10) GitHub Issue Slicing (recommended)

Create one issue per phase (6.1–6.7), each with:

- Scope boundary
- Files/modules touched
- Acceptance checklist
- Out-of-scope list

This keeps implementation modular and reviewable.

---

## 11) Out of Scope (for this phase)

- UI redesign of betting/race/results pages
- New snail stat rebalance pass
- Economy/betting payout redesign
- Phaser animation behavior changes unrelated to planner constraints

---

## 12) Notes on Your Combinatorics

- `C(26,8) = 1,562,275` snail combinations.
- `1,562,275 × 36 = 56,241,900` race setups.

Your rough “~56 million” estimate is correct for single-race combinations.
