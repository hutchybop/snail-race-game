# Phase 4 Handoff (Compact)

## Locked Direction
- No dynamic/procedural course generation.
- No dynamic/procedural snail visuals.
- Handcrafted assets only:
  - Tracks: `6 courses × 6 conditions = 36` variants
  - Snails: `26` predefined designs
- Variant key format: `courseSlug__conditionSlug`
- Track asset folder structure: `public/assets/race/tracks/<course-slug>/<condition-slug>/`
- Current pilot: `sunbaked-patio-sprint__dry-flat` (real seeded condition combo).

## What’s Implemented
- Manifest + key resolution scaffold:
  - `src/race/assets/track-keys.js`
  - `src/race/assets/track-manifest.js`
- Boot preloads track pack assets and `lanes.json`:
  - `src/race/scenes/BootScene.js`
- Race scene consumes authored lanes and moves snails on lane paths:
  - `src/race/scenes/RaceScene.js`
- Old runtime pathway removed:
  - deleted `src/race/systems/track-generator.js`
  - deleted `src/race/course-config/*`
- Golden pilot folder scaffolded:
  - `public/assets/race/tracks/sunbaked-patio-sprint/dry-flat/`
  - contains:
    - `sunbaked-patio-sprint__dry-flat.png`
    - `lanes.json` (currently authored placeholder, 8 lanes, clockwise)
    - `README.md`

## Recent Fixes
- Track image switched to `backgroundImagePath` in manifest.
- Dedicated camera-fit system added in `src/race/systems/camera-fit.js`.
- Camera mode is now explicitly `fill` for race runtime:
  - image + lanes use the same mapping basis
  - fills the full canvas (no letterboxing)
  - allows non-uniform scaling when course/image aspect is off.

## Current User-Reported State
- Last reported issue before final fix: blue canvas/no track/no snails.
- Fix for that error has been applied and bundle rebuilt.
- Needs user re-test with hard refresh.

## Critical Files (now)
- `src/race/assets/track-manifest.js`
- `src/race/assets/track-keys.js`
- `src/race/scenes/BootScene.js`
- `src/race/scenes/RaceScene.js`
- `src/race/systems/camera-fit.js`
- `public/assets/race/tracks/sunbaked-patio-sprint/dry-flat/lanes.json`
- `public/assets/race/tracks/sunbaked-patio-sprint/dry-flat/sunbaked-patio-sprint__dry-flat.png`

## If Continuing in New Context (next steps)
1. Verify `/race` renders after hard refresh.
2. If visible but misaligned: tune `lanes.json` points only (not architecture).
3. Add temporary debug overlay in `RaceScene` if needed:
   - variant key
   - lanes loaded count
   - texture exists flags
4. Lock pilot once lane alignment is approved.
5. Replicate format for remaining 35 variants.

## Notes
- One `lanes.json` per variant is the intended workflow.
- Reusing a lanes file is technically possible but not recommended for long-term maintainability.
