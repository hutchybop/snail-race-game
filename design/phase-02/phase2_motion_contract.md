# Phase 2 Motion Contract (Approved v1.1)

This document locks the motion model rules before implementation. It defines how race playback can feel stat-driven while always matching backend outcomes.

## Status

- **Approved**
- **Implementation status: aligned and implemented (Phase 2.1 + Phase 3)**

## Contract constants

- `minGapMs` is server-authored per race payload (no single fixed lock value)
- Gap spread style: **moderate**
- Maximum surges per snail: **1**
- Maximum stumbles per snail: **1**
- Stat influence strength: **0.7** (range `0..1`)
- Timeline keyframe step: **100ms**

## Architecture Rules

1. **Backend is authoritative**
   - Final order comes from persisted `placements`.
   - Backend owns finish timing (`finishPlan`).
2. **Client is playback only**
   - Client may shape motion feel, but must not change winners or finish sequence.
3. **Deterministic replay**
   - Same race snapshot must render exactly the same visual timeline on restart.

## Backend Contract Requirements

For each race snapshot, backend must provide:

- `placements` (authoritative)
- `raceSeed` (deterministic seed for playback generation)
- `finishPlan[]` with one entry per racing snail:
  - `snailId`
  - `finishTimeMs`
  - `lane`
  - optional deterministic event windows (`surge` / `stumble`)

### Finish Plan Constraints

- `finishTimeMs` must follow `placements` order exactly.
- Adjacent finishers must satisfy:
  - `finishTimeMs(place n+1) - finishTimeMs(place n) >= minGapMs`
- No ties allowed.

## Duration Rules

Race duration by distance bucket:

- Short: `20000ms`
- Medium: `30000ms`
- Long: `40000ms`

Backend should generate **moderate** spread across finishers, with occasional close finishes that still respect `minGapMs`.

## Client Motion Model Contract

For each snail:

1. Build a base motion profile from:
   - snail stats: `speed`, `stamina`, `accel`, `agility`, `temp`
   - ground suitability
   - course/condition/weather context
2. Add deterministic micro-variation and optional event modifiers:
   - up to 1 surge
   - up to 1 stumble
3. Produce a normalized monotonic progress curve `C(u)` with:
   - `u ∈ [0,1]`
   - `C(0)=0`
   - `C(1)=1`
4. Time-lock the curve to backend finish timing:
   - `progress(t) = C(clamp(t / finishTimeMs, 0..1))`

This allows overtakes during the race while preserving final outcome.

## Determinism Rules

- Seeded PRNG only (derived from `raceSeed` + `snailId`)
- No unseeded randomness during playback generation
- Precompute timeline at fixed `100ms` steps
- Runtime rendering only interpolates precomputed values
- Restart reuses the same generated timeline data

## Hard Invariants (Must Never Break)

1. Final finish order equals backend `placements`.
2. Minimum finish gap is always respected (`>= minGapMs` for that payload).
3. No ties.
4. No backward progress.
5. Lane boundaries are never crossed.
6. Restart produces identical playback for the same snapshot.

## Sign-off Acceptance Criteria (Phase 2)

Phase 2 is complete only when all checks pass:

1. Replaying the same snapshot 10 times yields identical timeline outputs.
2. Final order always matches backend placements.
3. Adjacent finish times are never below `minGapMs`.
4. Overtakes are possible and observed in at least some races.
5. Motion reads as stat-driven with limited, readable surges/stumbles.

## Notes

- The purpose of this contract is to prevent disputes about race fairness while preserving excitement and visual personality.
- Any changes to contract invariants should be documented with a version bump.
