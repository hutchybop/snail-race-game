# Phase 5 Plan: Snail Asset Generation + Phaser Integration

> Status: **Phase 5 complete** (full 26-snail collection generated, validated, and wired with deterministic runtime mapping).

## 1) Current project stage (assessment)

Phase 4 is complete (`36/36` track variants).  
Phase 5 runtime now uses deterministic snail image assets (`/assets/race/snails/snail-01.png` … `snail-26.png`) rather than the old shared fallback path.

## 2) Geometry audit (requested)

Audit run across all 36 `lanes.json` files:
- all variants have 8 authored lanes
- lane sets are consistent within each course family

Measured in authored source space:

| Course | Min adjacent lane separation | Avg adjacent separation | Min lane1→lane8 width |
|---|---:|---:|---:|
| terracotta-hairpin-loop | 11.90 | 11.91 | 83.33 |
| mossy-garden-switchbacks | 15.59 | 15.60 | 109.16 |
| swamp-hollow-bog | 18.18 | 18.24 | 127.42 |
| damp-compost-circuit | 19.40 | 19.45 | 135.88 |
| sunbaked-patio-sprint | 19.72 | 19.73 | 138.08 |
| clover-meadow-dash | 20.22 | 20.23 | 141.60 |

### Findings
1. The old `44px` source-space snail-width contract is not compatible with current authored lane spacing.
2. Existing course geometry should **not** be retrofitted just for Phase 5.
3. Some courses (especially terracotta / mossy) require smaller rendered snails than wider courses.
4. Scale should be race-level consistent: all snails in a race use the same scale.

## 3) Locked Phase 5 technical contract (proposed)

## 3.1 Asset export contract
- Format: individual transparent PNG
- Size: **match master exactly (`pilot-snail-01.png`)**
  - current locked master size: **1024 x 1024**
- Orientation: head points **up** in source art
- Alignment: centered, full character visible
- Safe padding: **10–15%**
- Pivot/anchor: center (`0.5, 0.5`)
- Number plate: blank plate included in art (no digits baked into image)
- Naming: `snail-01.png` … `snail-26.png`
- Path: `public/assets/race/snails/`

## 3.2 Runtime rendering contract
- Keep course geometry unchanged unless a specific breakage is proven.
- Use one uniform snail scale per race (not per snail).
- Derive that race scale from computed lane spacing (`trackLayout.laneWidth`) so tighter courses render proportionally smaller snails.
- Apply one global orientation correction offset for head-up art:
  - `ART_FORWARD_OFFSET_RAD = Math.PI / 2`
- Render number text in Phaser and attach to the snail container so it rotates/moves with the snail.

## 4) Pilot-first workflow (required)

## Stage A — Pilot assets only
- Generate exactly **2 contrasting snails** (`snail-01`, `snail-02`) using the contract above.

## Stage B — Integrate pilots into live Phaser race
Validate in actual race scene:
- readability at normal camera zoom
- number plate readability
- movement/rotation correctness in all directions and bends
- neighbour-lane overlap behavior
- consistent sizing within each race

Dev review forcing:
- Query toggle (non-production): `/race?pilotSnails=1`
- Env toggle (non-production): `FORCE_PILOT_SNAIL_ASSETS=true`

## Stage C — Approval gate
Do not generate remaining 24 until pilot is approved.

### Stage B/C outcome (complete)
- Pilot movement/rotation/orientation validated.
- True-alpha PNG pilot files in place.
- Number overlay placement accepted.
- `pilot-snail-01.png` chosen as the geometry master for full set generation.

## 5) Full collection workflow (after pilot sign-off)

1. Generate `snail-02` … `snail-26` as **master-geometry variants** of `pilot-snail-01`. ✅
2. Maintain stable identity mapping (never random reassignment). ✅
3. Run technical validation pass:
   - transparency ✅
   - orientation baseline ✅
   - naming completeness ✅
   - in-race readability ✅
4. Keep simulation/outcome logic untouched. ✅

## 6) Acceptance criteria (Phase 5)

Phase 5 is done when:
1. Deterministic identity-to-asset mapping exists for all 26 snails. ✅
2. Pilot and full-set assets remain readable during motion/rotation. ✅
3. Number overlay is attached and legible in-race. ✅
4. No course geometry changes were required unless explicitly approved. ✅
5. Replay determinism and stage flow remain unchanged. ✅
