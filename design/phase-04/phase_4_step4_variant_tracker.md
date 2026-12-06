# Phase 4 Step 4 — Course Variant Tracker

Use this file as the working checklist for generating **all handcrafted track variants**.

> Status: **Completed and signed off (Dec 2026)**.


Scope for each variant:
- Course image asset (background/track art)
- `lanes.json` authored/mapped to that exact course image
- Manifest entry wired to runtime

---

## Source of truth (keys and mapping)

- Key format: `courseSlug__conditionSlug`
- `courseSlug` comes from `course.name` slug (see `src/race/assets/track-keys.js`)
- `conditionSlug` comes from `weatherLabel-obstacleLabel` slug (weather first, obstacle second)

### Courses (6)

1. `sunbaked-patio-sprint`
2. `clover-meadow-dash`
3. `mossy-garden-switchbacks`
4. `damp-compost-circuit`
5. `swamp-hollow-bog`
6. `terracotta-hairpin-loop`

### Race condition slugs (6)

1. `dry-flat` (weather: Dry, obstacle: Flat)
2. `rain-puddles` (weather: Rain, obstacle: Puddles)
3. `windy-uneven` (weather: Windy, obstacle: Uneven)
4. `dry-loose` (weather: Dry, obstacle: Loose)
5. `windy-puddles` (weather: Windy, obstacle: Puddles)
6. `rain-uneven` (weather: Rain, obstacle: Uneven)

---

## Checklist (36 variants)

For each variant:
- [x] Image created in `public/assets/race/tracks/<course-slug>/<condition-slug>/`
- [x] `lanes.json` created/mapped for that image
- [x] Added to `src/race/assets/track-manifest.js`

### 1) `sunbaked-patio-sprint` (pilot course)

- `sunbaked-patio-sprint__dry-flat`
  - [x] Image
  - [x] `lanes.json`
  - [x] Manifest
- `sunbaked-patio-sprint__rain-puddles`
  - [x] Image
  - [x] `lanes.json`
  - [x] Manifest
- `sunbaked-patio-sprint__windy-uneven`
  - [x] Image
  - [x] `lanes.json`
  - [x] Manifest
- `sunbaked-patio-sprint__dry-loose`
  - [x] Image
  - [x] `lanes.json`
  - [x] Manifest
- `sunbaked-patio-sprint__windy-puddles`
  - [x] Image
  - [x] `lanes.json`
  - [x] Manifest
- `sunbaked-patio-sprint__rain-uneven`
  - [x] Image
  - [x] `lanes.json`
  - [x] Manifest

### 2) `clover-meadow-dash`

- `clover-meadow-dash__dry-flat`
  - [x] Image
  - [x] `lanes.json`
  - [x] Manifest
- `clover-meadow-dash__rain-puddles`
  - [x] Image
  - [x] `lanes.json`
  - [x] Manifest
- `clover-meadow-dash__windy-uneven`
  - [x] Image
  - [x] `lanes.json`
  - [x] Manifest
- `clover-meadow-dash__dry-loose`
  - [x] Image
  - [x] `lanes.json`
  - [x] Manifest
- `clover-meadow-dash__windy-puddles`
  - [x] Image
  - [x] `lanes.json`
  - [x] Manifest
- `clover-meadow-dash__rain-uneven`
  - [x] Image
  - [x] `lanes.json`
  - [x] Manifest

### 3) `mossy-garden-switchbacks`

- `mossy-garden-switchbacks__dry-flat`
  - [x] Image
  - [x] `lanes.json`
  - [x] Manifest
- `mossy-garden-switchbacks__rain-puddles`
  - [x] Image
  - [x] `lanes.json`
  - [x] Manifest
- `mossy-garden-switchbacks__windy-uneven`
  - [x] Image
  - [x] `lanes.json`
  - [x] Manifest
- `mossy-garden-switchbacks__dry-loose`
  - [x] Image
  - [x] `lanes.json`
  - [x] Manifest
- `mossy-garden-switchbacks__windy-puddles`
  - [x] Image
  - [x] `lanes.json`
  - [x] Manifest
- `mossy-garden-switchbacks__rain-uneven`
  - [x] Image
  - [x] `lanes.json`
  - [x] Manifest

### 4) `damp-compost-circuit`

- `damp-compost-circuit__dry-flat`
  - [x] Image
  - [x] `lanes.json`
  - [x] Manifest
- `damp-compost-circuit__rain-puddles`
  - [x] Image
  - [x] `lanes.json`
  - [x] Manifest
- `damp-compost-circuit__windy-uneven`
  - [x] Image
  - [x] `lanes.json`
  - [x] Manifest
- `damp-compost-circuit__dry-loose`
  - [x] Image
  - [x] `lanes.json`
  - [x] Manifest
- `damp-compost-circuit__windy-puddles`
  - [x] Image
  - [x] `lanes.json`
  - [x] Manifest
- `damp-compost-circuit__rain-uneven`
  - [x] Image
  - [x] `lanes.json`
  - [x] Manifest

### 5) `swamp-hollow-bog`

- `swamp-hollow-bog__dry-flat`
  - [x] Image
  - [x] `lanes.json`
  - [x] Manifest
- `swamp-hollow-bog__rain-puddles`
  - [x] Image
  - [x] `lanes.json`
  - [x] Manifest
- `swamp-hollow-bog__windy-uneven`
  - [x] Image
  - [x] `lanes.json`
  - [x] Manifest
- `swamp-hollow-bog__dry-loose`
  - [x] Image
  - [x] `lanes.json`
  - [x] Manifest
- `swamp-hollow-bog__windy-puddles`
  - [x] Image
  - [x] `lanes.json`
  - [x] Manifest
- `swamp-hollow-bog__rain-uneven`
  - [x] Image
  - [x] `lanes.json`
  - [x] Manifest

### 6) `terracotta-hairpin-loop`

- `terracotta-hairpin-loop__dry-flat`
  - [x] Image
  - [x] `lanes.json`
  - [x] Manifest
- `terracotta-hairpin-loop__rain-puddles`
  - [x] Image
  - [x] `lanes.json`
  - [x] Manifest
- `terracotta-hairpin-loop__windy-uneven`
  - [x] Image
  - [x] `lanes.json`
  - [x] Manifest
- `terracotta-hairpin-loop__dry-loose`
  - [x] Image
  - [x] `lanes.json`
  - [x] Manifest
- `terracotta-hairpin-loop__windy-puddles`
  - [x] Image
  - [x] `lanes.json`
  - [x] Manifest
- `terracotta-hairpin-loop__rain-uneven`
  - [x] Image
  - [x] `lanes.json`
  - [x] Manifest

---

## “Resume in new AI context” prompt (copy/paste)

```md
Continue Phase 4 Step 4 for Snail Race Phaser track assets.

Start by reading:
- design/context/project_context_for_ai.md
- design/core-design/phaser_design.md
- design/phase-04/phase_4_plan.md
- design/phase-04/course_lanes_gen.md
- design/phase-04/phase_4_step4_variant_tracker.md

Context:
- We are implementing handcrafted static race track variants only (no runtime procedural generation).
- Variant key format is `courseSlug__conditionSlug`.
- `conditionSlug` is `weather-obstacle` (weather first), matching `src/race/assets/track-keys.js`.
- Goal is to complete all 36 variants (6 courses x 6 seeded race conditions).

Current task:
1) Find the first unfinished variant in `design/phase-04/phase_4_step4_variant_tracker.md`.
2) Create/update assets under `public/assets/race/tracks/<course-slug>/<condition-slug>/`.
3) Ensure `lanes.json` matches that variant's image using the method in `design/phase-04/course_lanes_gen.md`.
4) Add/update the manifest entry in `src/race/assets/track-manifest.js`.
5) Mark checklist boxes in `design/phase-04/phase_4_step4_variant_tracker.md` for completed items.
6) Stop after the requested number of variants and summarize exactly what was completed.

Constraints:
- Do not change race outcome logic.
- Do not add procedural track generation fallbacks.
- Keep deterministic key resolution and asset loading behavior.
```
