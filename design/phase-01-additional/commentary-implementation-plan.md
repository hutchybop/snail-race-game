# Commentary Implementation Plan (Locked Direction: Pass A Generic-Only)

## Goal

Add race commentary audio that improves race atmosphere while staying simple, reliable, and easy to maintain.

**Locked decision:** Use **generic-only commentary** (Pass A baseline) and **do not implement Pass B event-gated commentary** for this game.

---

## Current Audio Inventory

From [`public/assets/race/commentary/`](../../public/assets/race/commentary/):

- `race-start/` — 15 clips
- `early-race/` — 15 clips
- `mid-race/` — 30 clips
- `overtakes/` — 15 clips
- `final-stretch/` — 15 clips
- `race-winner/` — 20 clips
- `funny/` — 20 clips

Course music lives in [`music/`](../../public/assets/race/music/) and the
controls use [`effects/ui-click.wav`](../../public/assets/race/effects/ui-click.wav).

---

## Implemented Runtime Scope (Pass A)

### 1) Asset Serving Layout

The canonical clip paths are `public/assets/race/commentary/<category>/<nn>.mp3`,
including clips outside the runtime selection.

### 2) Commentary Manifest

`src/race/assets/commentary-manifest.js` defines **Pass A generic-safe pools only**:

- `race-start`
- `early-race` (generic-safe subset)
- `mid-race` (generic-safe subset)
- `final-stretch` (generic-safe subset)
- `race-winner`
- `funny`

No overtake/event-gated pools are used.

### 3) Commentary Director

`src/race/systems/commentary-director.js` handles:

- deterministic seeded ordering (`raceSeed`)
- phase cue scheduling
- one-line-at-a-time playback
- cooldown/no-overlap behavior
- winner call trigger handling
- pause/resume/replay integration

---

## Scheduling Windows

Current timing windows:

- **Race start**: ~0.5s to 2.0s after playback starts
- **Early race**: ~10% to 30% of race duration
- **Mid race**: ~35% to 70%
- **Final stretch**: ~75% to 95%
- **Winner**: on/just after winner sequence trigger
- **Funny filler**: timed late-mid race slot

---

## Playback Rules

- Only one commentary clip at a time
- Cooldown between clips (target ~2.5s–4s)
- Winner call can preempt currently playing line
- Pause/resume race should pause/resume commentary
- Replay should reset commentary timeline/state
- Avoid repeating the same clip within a race

---

## Determinism and Replay Consistency

Use seeded randomness (`raceSeed`) so the same race replay yields the same commentary pattern.

---

## Integration Points

- **BootScene**: preloads commentary audio keys from Pass A manifest
- **RaceScene**: owns commentary director lifecycle and update loop
- **Controls**: replay/pause hooks feed commentary pause/reset behavior

No changes to authoritative race outcomes; commentary remains presentational only.

---

## Locked Product Direction

- Pass A is the target and accepted experience.
- Pass B (event-gated commentary) is intentionally out of scope.
- Prefer broad, always-safe commentary over context-dependent lines.
- Future sound-bite curation should remove/de-prioritize lines that require exact on-screen event matching.

---

## Acceptance Criteria

- Commentary should remain broad and non-contradictory
- Winner line always plays at finish sequence
- Replay of same race remains deterministic
- Controls (pause/replay/next) do not cause audio glitches or overlap
- No impact to simulation authority or race result integrity
