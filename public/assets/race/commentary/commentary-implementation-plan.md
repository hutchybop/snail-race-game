# Commentary Implementation Plan (Option B: Hybrid Gated System)

## Goal

Add race commentary audio that feels dynamic and race-aware, while preventing lines from playing when they do not match what is happening on screen.

This plan uses:

- **Generic commentary** as the safe baseline
- **Specific commentary** only when event/phase gates are true
- **Fallback selection** to safe lines whenever a specific line is not valid

---

## Current Audio Inventory

From `design/phase-01-additional/`:

- `race-start/` — 15 clips
- `early-race/` — 15 clips
- `mid-race/` — 30 clips
- `overtakes/` — 15 clips
- `final-stretch/` — 15 clips
- `race-winner/` — 20 clips
- `funny/` — 20 clips
- `ui-click.wav` (already wired for controls)

---

## High-Level Architecture

### 1) Asset Serving Layout

Keep `design/phase-01-additional` as authoring source and copy runtime commentary assets to:

`public/assets/race/commentary/<category>/<nn>.mp3`

This keeps frontend loading simple and consistent with existing static asset serving.

### 2) Commentary Manifest

Create:

- `src/race/assets/commentary-manifest.js`

Manifest entries define:

- `id`
- `category`
- `path`
- `triggerType` (`start`, `phase`, `overtake`, `winner`, `filler`)
- `gates` (conditions required)
- `weight` (selection bias)

This allows flexible grouping independent of source folder naming/order.

### 3) Commentary Director System

Create:

- `src/race/systems/commentary-director.js`

Responsibilities:

- Determine which clips are eligible at each moment
- Schedule playback windows by race phase
- Enforce cooldown and no-overlap rules
- Prioritize event commentary over filler
- Select deterministically using `raceSeed`
- Apply fallback when a gated line is not eligible

---

## Event Model and Gate Inputs

Build an event snapshot from race timeline/keyframes at race start:

- Overtake events (rank order swaps over time)
- Leader pressure windows (small/closing 1st↔2nd gap)
- Leader breakaway windows (large 1st↔2nd gap)
- Photo-finish likelihood (top-2 finish gap threshold)
- Stumble windows (from existing motion events)

These derived events drive eligibility for specific commentary lines.

---

## Gating Rules (Core of Option B)

Specific lines are only selectable when matching conditions are true:

- **Overtake lines**: only when true overtake event occurs
- **“Leader under pressure / challengers closing”**: only when lead gap is below threshold late race
- **“Pulling ahead / daylight between leaders”**: only when lead gap is above threshold
- **“Photo finish”**: only when top-2 finish gap is very small
- **“Slip” lines**: only during real stumble windows

If a gated line fails eligibility at trigger time, select a safe generic fallback for that phase.

---

## Scheduling Windows

Baseline timing windows:

- **Race start**: ~0.5s to 2.0s after playback starts
- **Early race**: ~10% to 30% of race duration
- **Mid race**: ~35% to 70%
- **Final stretch**: ~75% to 95%
- **Winner**: on/just after winner sequence trigger
- **Funny filler**: only when no high-priority event is pending and cooldown allows

---

## Playback Rules

- Only one commentary clip at a time
- Cooldown between clips (target ~2.5s–4s)
- Event commentary can preempt filler (winner call highest priority)
- Pause/resume race should pause/resume commentary
- Replay should reset commentary timeline/state
- Avoid repeating the same clip within a race

---

## Determinism and Replay Consistency

Use seeded randomness (`raceSeed`) so the same race replay yields the same commentary pattern (unless explicitly changed by future design).

Maintain a small recent-history buffer per category to avoid immediate repeats.

---

## Integration Points

- **BootScene**: preload commentary audio keys (or lazy-load by category)
- **RaceScene**: create/update commentary director each frame (or via timed callbacks)
- **Existing controls**: replay/pause hooks already available and should feed director state

No changes to authoritative race outcomes; commentary remains presentational only.

---

## Phased Delivery Plan

### Pass A (Safe Baseline)

Implement:

- Manifest + director scaffolding
- Start/phase/winner/funny playback
- Generic-safe line pools only
- Cooldown/no-overlap/deterministic selection

### Pass B (Event-Rich)

Enable:

- Overtake event detection
- Conditional pools (overtakes, pressure, breakaway, photo-finish, slip)
- Fallback logic from gated -> generic when conditions fail

---

## Acceptance Criteria

- Commentary never contradicts visible race state
- Overtake lines only play on real overtakes
- Winner line always plays at finish sequence
- Replay of same race remains deterministic
- Controls (pause/replay/next) do not cause audio glitches or overlap
- No impact to simulation authority or race result integrity
