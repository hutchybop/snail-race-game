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

- `schemaVersion`: `"1.0.0"`

## Payload Shape

```json
{
  "schemaVersion": "1.0.0",
  "raceNumber": 1,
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
        "imagePath": "/images/snail.png"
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
    ]
  }
}
```

## Validation Requirements (Client)

Client must validate before Phaser initialises:

- Presence and parseability of payload JSON.
- `schemaVersion` match.
- Required fields and object/array shape.
- Data types and numeric ranges:
  - course/condition raw values in `1..10`
  - `durationMs` in safe race range
  - snail stat and suitability ranges
  - placement timing within race duration
- Unique identifiers:
  - snail IDs unique
  - snail race numbers unique
  - placement places unique
  - placement snail references unique and valid

On validation failure, client must show fallback UI and not start Phaser.
