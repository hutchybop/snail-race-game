# Phase 5 Step 4 Handoff (AI Agent)

This handoff is for starting a fresh context window and continuing Phase 5 safely.

## 1) Project snapshot

- App stack: Node + Express + EJS + MongoDB.
- Race playback: Phaser 3 (`src/race/**`) rendered on `views/race.ejs`.
- Phase 4 (tracks) is complete: 36/36 authored variants.
- Phase 5 focus: snail visual pipeline and runtime integration.

Authoritative rules still apply:
- Server decides outcomes.
- Client only visualizes saved race result/timing.
- Do not move simulation logic into client animation code.

## 2) Current Phase 5 status (as of this handoff)

Pilot integration is successful:
- Motion around track works.
- Rotation around bends works.
- Orientation offset is tuned for clockwise movement.
- Transparent PNG pilots now load correctly.
- Number overlay is visible and accepted in position.

Stage status:
- Step 4 Stage B: complete.
- Step 4 Stage C: passed.

## 3) Locked decisions from this chat

1. **Master geometry approach**
   - Use `pilot-snail-01.png` as the master geometry template.
   - Do not generate new geometry per snail.
   - New snails must be color/pattern/accessory variants over the same base proportions and shell/plate layout.

2. **Number plate standardization**
   - Plate is part of art (blank).
   - Number is Phaser text overlay.
   - One consistent placement offset for all snails is desired.

3. **Sizing/track compatibility**
   - Do not retrofit existing course geometry for snail assets.
   - Scale is race-level consistent (all snails in a race share same runtime scale).

4. **Master asset dimensions**
   - Use master snail image size exactly for all generated snails.
   - Current master size is `1024 x 1024`.

5. **Identity mapping**
   - Stable filenames: `snail-01.png` … `snail-26.png`.
   - Never randomize identity-to-art mapping.

## 4) Key implementation currently in code

## 4.1 Runtime snail rendering
- `src/race/scenes/RaceScene.js`
  - `SNAIL_ART_FORWARD_OFFSET_RAD = Math.PI / 2`
  - `SNAIL_WIDTH_TO_LANE_RATIO = 1.6`
  - `SNAIL_SCALE_MIN = 0.12`
  - `SNAIL_SCALE_MAX = 1.0`
  - label position/size tuned in `layoutSnailMarkers()`.

## 4.2 Asset preload
- `src/race/scenes/BootScene.js`
  - preloads snail textures from payload `snail.assets`.

## 4.3 Pilot forcing for review
- `controllers/home.js`
  - Non-production toggles:
    - query: `/race?pilotSnails=1`
    - env: `FORCE_PILOT_SNAIL_ASSETS=true`
  - Forced pilot assets currently point to:
    - `/assets/race/snails/pilot-snail-01.png`
    - `/assets/race/snails/pilot-snail-02.png`

## 4.4 Pilot files present
- `public/assets/race/snails/pilot-snail-01.png` (master geometry)
- `public/assets/race/snails/pilot-snail-02.png`

## 5) What remains before full rollout

This handoff item is now complete:
- Full set `snail-01.png` … `snail-26.png` is present under `public/assets/race/snails/`.
- Runtime mapping now uses deterministic identity mapping to `/assets/race/snails/snail-01..26.png`.
- Non-pilot `/images/snail.png` fallback was removed from active race payload usage.

## 6) GPT-6 Luna generation method (for remaining snails)

Use GPT-6 Luna to create `snail-02` … `snail-26` as master-geometry variants.

Hard constraints for each generated snail:
- Must use `pilot-snail-01.png` as structural reference.
- Keep exact geometry/proportions/plate placement.
- Head up orientation.
- Centered composition.
- Same canvas size as master (`1024x1024`).
- Transparent background PNG.
- Blank number plate (no digits baked in).
- Style consistency with master.

Allowed variation:
- shell color/pattern,
- body color,
- eye color,
- minor decorative details that do not shift geometry or plate location.

## 7) Critical transparency rule for agents

If the generation tool outputs JPG/checkerboard/non-alpha output:
- **Do not loop retries indefinitely.**
- Retry at most once with stricter transparency instruction.
- If still non-alpha, hand off to human for conversion/export to true transparent PNG.
- Record that handoff in notes and proceed only after valid PNG is supplied.

## 8) Suggested execution order in new context

1. Confirm master file dimensions and plate location from `pilot-snail-01.png`.
2. Generate a small batch (e.g., 3 variants) with strict master-geometry lock.
3. Validate dimensions + transparency + orientation.
4. Generate remaining variants.
5. Produce a filename tracker table (`snail-01..26`).
6. Only then wire full deterministic mapping in runtime payload/assets.

## 9) Quick local test commands

Build:
```bash
npm run build:race-client
```

Run app:
```bash
npm run dev
```

Pilot review mode:
- `http://localhost:3010/race?pilotSnails=1`

## 10) Reference docs

- `design/context/project_context_for_ai.md`
- `design/core-design/phaser_design.md`
- `design/phase-05/phase_5_snail_asset_generation_plan.md`
- `design/phase-05/snail_size_tweaking.md`
