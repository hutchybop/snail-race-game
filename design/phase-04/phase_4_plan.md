# Phase 4 Plan: Handcrafted Course Variants + Camera Fit

> Status: **Completed and signed off (Dec 2026)**.

## Purpose

Implement Phase 4 with **fully handcrafted** race tracks and lane paths.

No runtime procedural course generation is used. Runtime behavior is strictly:
- resolve variant key,
- load authored assets,
- render and play back motion on authored lane paths.

This plan is implementation-ready for an AI coding model.

---

## Locked Decisions

1. **Stable course key** = slug from `course.name`.
2. **Stable condition key** = slug from condition labels (or deterministic mapping from condition data).
3. **Track content is fully handcrafted static assets**:
   - track layout
   - style/look
   - graphics
   - authored lane paths
4. **No dynamic/procedural runtime track generation**.
5. **Track variant matrix is locked**:
   - `6 courses × 6 conditions = 36 handcrafted track variants`.
6. **Visual configuration remains separate from DB seeding files**.
7. **Snail direction alignment (Phase 5 lock)**:
   - `26 handcrafted snail designs`
   - no procedural snail generation.

---

## Non-Negotiable Constraints

- Backend remains race-outcome authoritative (Phase 3 unchanged).
- Track/lane assets must not alter winners/order/timing.
- Same payload must resolve the same variant key and same assets every replay.
- Lanes must support races with **3–8 snails**.
- No lane crossovers/malformed bends in authored data.

---

## Proposed File Structure (Phase 4)

```txt
design/
  phase_4_plan.md
  course_asset_contract.md            (new)
  course_asset_workflow.md            (new)

src/race/
  systems/
    camera-fit.js                     (new)
  assets/
    track-manifest.js                 (new, key->asset map)
    track-keys.js                     (new, slug/key helpers)

public/assets/race/
  tracks/
    <course-slug>/
      <condition-slug>/
        <variant-key>.png             (or background.png)
        track.png
        fx.png                        (optional)
        lanes.json                    (authored lane paths + gates)
```

`<variant-key>` format:
- `courseSlug__conditionSlug`
- example: `sunbaked-patio-sprint__dry-flat`

Path example:
- `public/assets/race/tracks/sunbaked-patio-sprint/dry-flat/sunbaked-patio-sprint__dry-flat.png`

---

## Course Asset Contract (Runtime)

Each variant must provide:

1. **Visuals**
   - `background.png`
   - `track.png`
   - optional `fx.png`

2. **Geometry data** (`lanes.json`)
   - `lanes`: array of lane polylines, authored for up to 8 lanes
   - `startLine`: `{ a: {x,y}, b: {x,y} }`
   - `finishLine`: `{ a: {x,y}, b: {x,y} }` (can match start for looped circuit)
   - `bounds`: track bounds for camera fit
   - optional metadata (`scale`, `authorVersion`, notes)

3. **Validation rules**
   - lane count supports 8 authored lanes
   - each lane is continuous and non-self-intersecting
   - adjacent lane spacing stays above minimum threshold
   - start/finish lines are valid and inside bounds

---

## Implementation Sequence

## Step 1: Golden Variant (Pilot)

Create one fully authored variant and lock the format.

Recommended pilot:
- `sunbaked-patio-sprint__dry-flat` (real seeded condition combo)

Pilot done when:
- visual style accepted,
- lane data works for 3/5/8 snails,
- no malformed geometry.

**Step 1 complete for** `sunbaked-patio-sprint__dry-flat`

## Step 2: Runtime Asset Wiring (replaces generator work)

- Add key resolver: payload -> `courseSlug`, `conditionSlug`, `variantKey`.
- Add manifest lookup for variant assets.
- Load and render static variant assets in `RaceScene`.
- Replace geometry generator dependency with authored `lanes.json`.
- Keep Phase 3 motion system unchanged; map progress onto authored lane paths.

If key/assets missing:
- fail safely to fallback UI with clear reason (no silent procedural fallback).

**Step 2 complete**

## Step 3: Camera Fit

Implement `camera-fit.js` for authored tracks:
- fit `bounds` + padding,
- keep start/finish readable,
- resize-safe behavior.

**Step 3 complete**

## Step 4: Expand to All Variants

- Author remaining 35 variants using locked template.
- Add all keys to manifest.
- Validate each variant with lane + bounds checks.

**Step 4 complete (`36/36` variants wired and tested)**

---

## Validation & Sign-Off Checklist

Phase 4 complete when all are true:

1. [x] All 36 variant keys resolve to valid assets.
2. [x] Tracks are handcrafted/static; runtime does not generate geometry.
3. [x] 3–8 snail races render correctly on authored lanes.
4. [x] No lane crossovers/malformed path issues at target viewports.
5. [x] Camera fit works on load and resize for every variant.
6. [x] Replay determinism and Phase 3 outcome lock remain intact.

---

## Repeatable “Add New Course/Condition Variant” Workflow

When adding future content:

1. Add/update course/condition in DB seed data (existing workflow).
2. Author new variant assets under `public/assets/race/tracks/<course-slug>/<condition-slug>/`.
3. Add manifest entry for `<variant-key>`.
4. Run lane/bounds validation checks.
5. Smoke test 3/5/8 lanes + resize.
6. Update docs only if contract fields change.

---

## Explicitly Out of Scope for Phase 4

- Snail art production pipeline itself (Phase 5)
- Dynamic weather/obstacle generation logic
- Finish celebration sequence
- Performance polish pass
