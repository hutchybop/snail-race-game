# Phaser Race Animation Design Plan

## Purpose

Build the race experience on `views/race.ejs` using **Phaser 3**, while keeping a strict separation between:

- **Race simulation** (server-side, already implemented in `controllers/home.js`)
- **Race animation** (client-side, visual playback only)

This document is the implementation and design plan to deliver that step by step with user sign-off at each phase.

---

## Locked Decisions

- Visual style: **Cartoon**
- Camera/view: **Top-down**, whole track visible
- Track type: **Looped circuit** (car-racing style with hairpins/S-bends)
- Lanes: **Fixed lanes**, support up to **8 snails**
- Course assets: **fully handcrafted static variants per course+condition**
- Snail assets: **fully handcrafted static designs per snail**
- Build stack: **Phaser 3 + esbuild + npm scripts**
- Duration by distance:
  - Short: **20s**
  - Medium: **30s**
  - Long: **40s**
- Controls target: **Play/Pause toggle, Replay, Move On**
- UI style: **clean text/buttons first**; keep track/race as visual focus
- No procedural runtime generation for course geometry or snail visuals

### Motion constants (current contract)

- `minGapMs` is server-authored per payload (not fixed to a single global value)
- Gap spread style: **moderate**
- Max surges per snail: **1**
- Max stumbles per snail: **1**
- Stat influence strength: **0.7** (`0..1`)
- Keyframe step: **100ms**

---

## Non-Negotiable Architecture Rules

1. **Animation must not choose winners.**
   - Finishing order always comes from persisted `race.result.placements`.
2. **Simulation logic remains in server/controller.**
   - Phaser reads payload and renders only.
3. **Deterministic playback for a race snapshot.**
   - Restart replays the same race timeline (unless explicitly changed later).
4. **Every persistent game entity maps to persistent visuals.**
   - Snail identity -> fixed snail art
   - Course identity/stat profile -> fixed course look template
   - Condition profile -> fixed obstacle/weather overlay style
5. **Backend finish timing is authoritative.**
   - Client motion must lock to persisted finish times and minimum gap rules.

---

## Proposed Folder Structure

```txt
src/
  race/
    index.js
    config.js
    payload.js
    scenes/
      BootScene.js
      RaceScene.js
      UIScene.js
    assets/
      track-manifest.js
      track-keys.js
    systems/
      motion-model.js
      playback.js
      effects.js
      camera-fit.js
public/
  build/
    race.bundle.js
  assets/
    race/
      snails/
      courses/
      conditions/
      weather/
      effects/
      ui/
design/
  phaser_design.md
```

---

## Data Contract (Server -> Race Page -> Phaser)

The race page will output a serialized `animationPayload` object with only display/playback data:

- `raceNumber`
- `raceSeed`
- `course`: `{ name, groundType, distance, bends, raw }`
- `conditions`: `{ obstacle, weather, raw }`
- `placements`: ordered finish list (authoritative)
- `finishPlan`: per-snail finish timing + lane + optional event windows
- `snails`: race entrants with identity + display stats (for motion flavor)

### Payload Rules

- `placements` is the source of truth for finish order.
- `finishPlan` is the source of truth for finish timing.
- Motion system can use stats for pacing flavor but must not alter final order.
- Course + condition resolve a deterministic handcrafted `variantKey` for track assets.
- If payload is missing/invalid, show fallback UI (safe failure).
- Full payload structure is versioned in `design/core-design/animation_payload_contract.md`.

---

## Visual Mapping Rules

### Snails

- Each snail gets a stable art key (from `race_number` or `name`).
- Same snail always uses the same handcrafted design across races.
- Current locked scope: **26 predefined snail designs**, no procedural variants.

### Courses

- Each race surface is a handcrafted static track pack selected by:
  - `courseSlug` (from course name)
  - `conditionSlug` (from race condition)
- Locked matrix: **6 courses × 6 conditions = 36 handcrafted track variants**.
- Each variant includes authored visuals and authored lane path data (up to 8 lanes).
- No procedural track geometry generation at runtime.

### Conditions

- Conditions are represented by selecting a handcrafted track variant for that course-condition combination.
- Additional FX overlays are optional polish, not geometry generation.

---

## Race Motion Model (Stat-Driven, Outcome-Safe)

This phase defines how snails *feel* like they race to stats while preserving the saved result.
Locked details are documented in `design/phase-02/phase2_motion_contract.md`.

## Motion Principles

1. Each snail gets a normalized progress curve `0 -> 1`.
2. The curve is shaped by:
   - snail stats (speed/stamina/accel/agility/temp + ground suitability)
   - course/condition context
   - personality modifiers (optional layer)
3. Curves are time-warped so finish timestamps match backend `finishPlan`.
4. Mid-race overtakes are allowed.

### Timing

- Total race time by distance bucket:
  - Short: 20s
  - Medium: 30s
  - Long: 40s

### Outcome Lock

- Backend persists each snail's target finish timestamp in `finishPlan`.
- Enforce minimum adjacent finish gap (`minGapMs` from payload).
- Generate stat-based curve shape first, then remap time to hit target finish timestamp.
- This preserves expressive pacing (surges/slumps) without changing winners.

### Suggested Flavor Behaviors

- High `accel`: stronger early burst
- High `stamina`: less late fade
- High `agility`: smoother bend speed retention
- High ground suitability: fewer terrain penalties
- High `temp`: less random wobble
- Low `temp`: more stumble/wobble likelihood (limited and deterministic)

---

## Camera and Layout (Top-Down Circuit)

- Render full looped circuit in viewport with dynamic fit.
- For 3-8 lanes, scale/zoom to keep:
  - start line
  - active pack
  - finish line
  visible without harsh jumps.
- Prefer stable full-track framing; only subtle follow bias if readability is preserved.

---

## Controls and UX

- In-canvas controls (icon-first):
  - Play/Pause toggle
  - Replay (reset to start frame, paused)
  - Move On (`/race/next`)
- Keyboard fallback:
  - `Space` toggles play/pause
  - `R` mirrors replay/reset behavior

---

## Effects Scope

During-race atmospheric FX are deferred to an additional phase after core UI/finish work.

### Finish

- Winner highlight
- Flags/confetti/celebration burst
- Clear CTA to continue (`/race/next`)

---

## Phased Delivery + Sign-Off Gates

### Current Status Snapshot

- **Phases 1-7: Complete**
- **Next active phase:** Phase 8 (validation check, MacBook target)
- **Deferred atmospheric work:** tracked as Additional Phase 2

## Phase 1: Build + Phaser Shell

- Install Phaser + esbuild
- Bundle race client code to `public/build/race.bundle.js`
- Mount Phaser canvas in `views/race.ejs`
- Full-screen race area in page

**Sign-off:** shell renders reliably on refresh/navigation.
**Phase 1 Complete**

## Phase 2: Payload Contract

- Inject `animationPayload` safely in `race.ejs`
- Validate payload client-side
- Fallback UI if payload missing/invalid
- Formal contract documented in `design/core-design/animation_payload_contract.md`

**Sign-off:** payload is stable and logged/inspectable.
**Phase 2 Complete**

## Phase 3: Motion Model (Stat-Driven, Placement-Locked)

- Implement `motion-model.js`
- Deterministic replay seed per race snapshot
- Distance-based total duration (20/30/40)
- Enforce backend `finishPlan` timing and payload `minGapMs`
- Use fixed keyframe generation step (`100ms`)

**Sign-off:** race feels stat-driven, allows overtakes, always matches placements, and respects minimum finish gap.
**Phase 3 Complete**

## Phase 4: Handcrafted Course Variants + Camera Fit

- Implement static track pack system for course-condition variants
- Support and map all **36** variants (`6 courses × 6 conditions`)
- Each pack contains handcrafted visuals + authored lane paths (3–8 lane support)
- Runtime selects pack by slug key; no procedural geometry generation
- Camera fit rules ensure full-track readability at target viewports
- Detailed implementation plan: `design/phase-04/phase_4_plan.md`

**Sign-off:** all variants load deterministically, remain readable, and show no malformed/crossing lanes.
**Phase 4 Complete**

## Phase 5: Handcrafted Snails + Core Animation

- Integrate **26** predefined snail assets (no procedural snail rendering)
- Stable snail-to-asset mapping by identity key
- Lane-follow movement + orientation + baseline anim polish
- Lock the canonical snail sizing contract used by course art + lane authoring:
  - `SNAIL_WIDTH_PX = 44` (cross-track footprint in source-space coordinates)
  - `SNAIL_GAP_PX = 8`
  - `EDGE_MARGIN_PX = 12` (each side of race surface)
  - `MIN_TRACK_WIDTH_PX = 432`
- Ensure snail render scale resolves to the 44px contract in canonical track space so 8-racer spacing remains valid on every authored variant.

**Sign-off:** each snail always uses its authored design, obeys the 44px sizing contract in canonical space, and remains readable in motion.
**Phase 5 Complete**

## Phase 6: UI Clean-Up + Race Controls

- Add/finish race controls: **Start, Stop, Replay, Skip**
- Clean up race UI text and button presentation (labels, spacing, contrast, consistency)
- Keep this phase scoped to UI polish only (no new weather/condition FX systems)

**Sign-off:** controls are clear and reliable; race UI looks polished without distracting from the track.
**Phase 6 complete**

## Phase 7: Finish Sequence + UI Integration

- Winner/placement reveal
- Celebration effects
- Continue-to-results integration

**Sign-off:** satisfying finish and clean stage transition.
**Phase 7 complete**

## Phase 8: Validation Check (MacBook Target)

- Run end-to-end validation pass on the integrated race flow
- Confirm deterministic playback, controls behavior, and stage transitions
- Validate visual/readability quality on **MacBook-sized screens only**
- Capture any final fix list; no mobile-specific validation required for current scope

**Sign-off:** race flow is stable and sign-off ready for the target desktop use case.
**Phase 8 complete**

## Additional Phase 1: Sound Effects

- Add race SFX layer (e.g., start cue, crowd/ambience loop, finish stinger, button clicks)
- Add simple volume/mute control suitable for the race UI
- Keep SFX non-authoritative and purely presentational
- Commentary direction is now locked to **Pass A generic-only** (phase-scheduled, deterministic, non-event-gated)
- Do **not** implement Pass B event-gated commentary for current game scope

**Sign-off:** audio adds energy without reducing clarity or control usability.

## Additional Phase 2: Conditions + Weather + Mid-Race FX

- Reintroduce atmospheric FX scope:
  - weather overlays/particles
  - obstacle/terrain response FX
  - subtle slime/splash/dust polish
- Ensure FX intensity does not reduce race readability
- Keep all outcome logic server-authoritative and unchanged

**Sign-off:** effects improve atmosphere while preserving legibility and deterministic playback behavior.

---

## Initial Technical Implementation Notes

- Keep existing `race.ejs` placement cards hidden as temporary fallback until Phaser parity is approved.
- Add npm scripts for race bundle build and watch mode.
- Keep race-specific JS/CSS isolated to avoid side effects on betting/results pages.
- Course and snail visuals are authored assets; runtime composes by manifest lookup only.

---

## Future Extensions (Post-MVP)

- Sprite sheets for richer snail animation cycles
- Track authoring tooling/exporters for handcrafted packs
- Optional alternate camera modes
- Accessibility overlays (high-contrast lanes/effects toggle)
