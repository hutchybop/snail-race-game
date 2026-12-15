# Animation Payload Contract (Phase 2)

This document defines the formal contract between the Express backend and the Phaser frontend for race playback data.

## Contract Principles

1. **Server authoritative outcomes**
   - Express constructs the payload from persisted race snapshot data.
   - The client must never determine winners or reorder placements.
2. **Schema versioned**
   - Every payload includes `schemaVersion`.
   - Phaser client validates version and required structure before boot.
3. **Display/playback only**
   - Payload contains race playback data, labels, and asset references only.
   - Unnecessary backend/internal data is excluded.

## Current Schema Version

- `schemaVersion`: `"1.1.0"`

## Payload Shape

This illustrative example shows one row per array. A valid payload requires all
eight entrants and their matching finish-plan and placement rows. See the
[complete Medium fixture](../phaser_update/baseline/medium.json).

```json
{
  "schemaVersion": "1.1.0",
  "raceNumber": 1,
  "raceSeed": "race-1-course-2-cond-4",
  "durationMs": 30000,
  "course": {
    "name": "Course Name",
    "labels": {
      "groundType": "Good",
      "distance": "Medium",
      "bends": "Multiple"
    },
    "raw": {
      "groundType": 4,
      "distance": 6,
      "bends": 7
    },
    "assets": {
      "trackThemeKey": "course-course-name",
      "groundTextureKey": "ground-good"
    }
  },
  "conditions": {
    "labels": {
      "obstacle": "Uneven",
      "weather": "Rain"
    },
    "raw": {
      "obstacle": 5,
      "weather": 7
    },
    "assets": {
      "weatherEffectKey": "weather-rain",
      "obstacleSetKey": "obstacle-uneven"
    }
  },
  "snails": [
    {
      "id": "snail-12",
      "name": "Turbo",
      "raceNumber": 12,
      "stats": {
        "speed": 8,
        "stamina": 7,
        "accel": 6,
        "agility": 9,
        "temp": 5
      },
      "groundSuitability": {
        "firm": 6,
        "good": 7,
        "soft": 4,
        "heavy": 5,
        "muddy": 3
      },
      "assets": {
        "spriteKey": "snail-12",
        "imagePath": "/assets/race/snails/snail-12.png"
      }
    }
  ],
  "finishPlan": [
    {
      "snailId": "snail-12",
      "lane": 1,
      "finishTimeMs": 23400,
      "events": {
        "surge": { "startMs": 9100, "endMs": 10800 },
        "stumble": null
      }
    }
  ],
  "outcome": {
    "authoritativeSource": "server-placements",
    "placements": [
      {
        "place": 1,
        "placeLabel": "1st",
        "snailId": "snail-12",
        "snailName": "Turbo",
        "snailRaceNumber": 12,
        "displayOddsDecimal": 2.5,
        "finishAtMs": 23400
      }
    ],
    "minGapMs": 300
  }
}
```

## Motion-Lock Additions (v1.1.0)

- `raceSeed` is required for deterministic timeline generation.
- `finishPlan` is required and is authoritative for per-snail finish timing.
- `outcome.minGapMs` is required and is server-provided per race payload
  (validated for range/integrity, not hard-locked to one fixed value).

## Validation Requirements (Client)

Client must validate before Phaser initialises:

- Presence and parseability of payload JSON.
- `schemaVersion` match.
- Required fields and object/array shape.
- `snails` is an array of exactly eight entrants, with one matching entry per
  entrant in both `finishPlan` and `outcome.placements`.
- Data types and numeric ranges:
  - course/condition raw values in `1..10`
  - `durationMs` in safe race range (server sends 20,000 / 30,000 / 50,000 ms
    for Short / Medium / Long)
  - snail stat and suitability ranges
  - placement timing within race duration
  - `finishPlan.finishTimeMs` within race duration
- Unique identifiers:
  - snail IDs unique
  - snail race numbers unique
  - placement places unique
  - placement snail references unique and valid
  - finish plan snail references unique and valid
- Timing integrity checks:
  - each placement's `finishAtMs` matches its `finishPlan.finishTimeMs`
  - placement order and finish timing order are consistent
  - adjacent finishers respect `minGapMs`

Normal playback stops at the third-place scheduled finish, which triggers the
winner sequence. The trailing entrants do not need to finish on screen.

On validation failure, the client shows the existing fallback with Try Again
and Skip to Results and mounts no Phaser canvas. This includes legacy snapshots
with any other entrant count; those snapshots are kept as stored.
