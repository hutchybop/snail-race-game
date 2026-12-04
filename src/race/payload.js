const SUPPORTED_SCHEMA_VERSION = "1.0.0";
const VALID_DISTANCE_LABELS = new Set(["Short", "Medium", "Long"]);
const VALID_WEATHER_LABELS = new Set(["Dry", "Rain", "Windy"]);
const VALID_OBSTACLE_LABELS = new Set(["Puddles", "Uneven", "Loose", "Flat"]);
const VALID_GROUND_LABELS = new Set(["Firm", "Good", "Soft", "Heavy", "Muddy"]);
const VALID_BEND_LABELS = new Set(["Gentle", "Straight", "Multiple", "Sharp"]);

const isObject = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);

const isFiniteNumber = (value) => Number.isFinite(value);
const isIntegerInRange = (value, min, max) =>
  Number.isInteger(value) && value >= min && value <= max;
const hasText = (value) => typeof value === "string" && value.trim().length > 0;

const pushError = (errors, path, message) => {
  errors.push(`${path}: ${message}`);
};

export function readAnimationPayloadFromDom() {
  const payloadNode = document.getElementById("animation-payload");
  if (!payloadNode) {
    return {
      payload: null,
      parseError: "Missing #animation-payload script node.",
    };
  }

  const raw = payloadNode.textContent || "";
  if (!raw.trim()) {
    return {
      payload: null,
      parseError: "Animation payload script is empty.",
    };
  }

  try {
    return {
      payload: JSON.parse(raw),
      parseError: null,
    };
  } catch (error) {
    return {
      payload: null,
      parseError: `Animation payload JSON parse failed: ${error.message}`,
    };
  }
}

export function validateAnimationPayload(payload) {
  const errors = [];

  if (!isObject(payload)) {
    return {
      isValid: false,
      errors: ["payload: must be an object"],
    };
  }

  if (!hasText(payload.schemaVersion)) {
    pushError(errors, "schemaVersion", "is required and must be a string");
  } else if (payload.schemaVersion !== SUPPORTED_SCHEMA_VERSION) {
    pushError(
      errors,
      "schemaVersion",
      `unsupported version "${payload.schemaVersion}" (expected "${SUPPORTED_SCHEMA_VERSION}")`
    );
  }

  if (!isIntegerInRange(payload.raceNumber, 1, 10)) {
    pushError(errors, "raceNumber", "must be an integer between 1 and 10");
  }

  if (!isIntegerInRange(payload.durationMs, 5_000, 120_000)) {
    pushError(errors, "durationMs", "must be an integer between 5000 and 120000");
  }

  if (!isObject(payload.course)) {
    pushError(errors, "course", "must be an object");
  } else {
    if (!hasText(payload.course.name)) {
      pushError(errors, "course.name", "is required");
    }

    if (!isObject(payload.course.labels)) {
      pushError(errors, "course.labels", "must be an object");
    } else {
      if (!VALID_GROUND_LABELS.has(payload.course.labels.groundType)) {
        pushError(errors, "course.labels.groundType", "must be a known ground type label");
      }
      if (!VALID_DISTANCE_LABELS.has(payload.course.labels.distance)) {
        pushError(errors, "course.labels.distance", "must be Short, Medium, or Long");
      }
      if (!VALID_BEND_LABELS.has(payload.course.labels.bends)) {
        pushError(errors, "course.labels.bends", "must be a known bends label");
      }
    }

    if (!isObject(payload.course.raw)) {
      pushError(errors, "course.raw", "must be an object");
    } else {
      if (!isIntegerInRange(payload.course.raw.groundType, 1, 10)) {
        pushError(errors, "course.raw.groundType", "must be an integer between 1 and 10");
      }
      if (!isIntegerInRange(payload.course.raw.distance, 1, 10)) {
        pushError(errors, "course.raw.distance", "must be an integer between 1 and 10");
      }
      if (!isIntegerInRange(payload.course.raw.bends, 1, 10)) {
        pushError(errors, "course.raw.bends", "must be an integer between 1 and 10");
      }
    }

    if (!isObject(payload.course.assets)) {
      pushError(errors, "course.assets", "must be an object");
    } else {
      if (!hasText(payload.course.assets.trackThemeKey)) {
        pushError(errors, "course.assets.trackThemeKey", "is required");
      }
      if (!hasText(payload.course.assets.groundTextureKey)) {
        pushError(errors, "course.assets.groundTextureKey", "is required");
      }
    }
  }

  if (!isObject(payload.conditions)) {
    pushError(errors, "conditions", "must be an object");
  } else {
    if (!isObject(payload.conditions.labels)) {
      pushError(errors, "conditions.labels", "must be an object");
    } else {
      if (!VALID_OBSTACLE_LABELS.has(payload.conditions.labels.obstacle)) {
        pushError(errors, "conditions.labels.obstacle", "must be a known obstacle label");
      }
      if (!VALID_WEATHER_LABELS.has(payload.conditions.labels.weather)) {
        pushError(errors, "conditions.labels.weather", "must be Dry, Rain, or Windy");
      }
    }

    if (!isObject(payload.conditions.raw)) {
      pushError(errors, "conditions.raw", "must be an object");
    } else {
      if (!isIntegerInRange(payload.conditions.raw.obstacle, 1, 10)) {
        pushError(errors, "conditions.raw.obstacle", "must be an integer between 1 and 10");
      }
      if (!isIntegerInRange(payload.conditions.raw.weather, 1, 10)) {
        pushError(errors, "conditions.raw.weather", "must be an integer between 1 and 10");
      }
    }

    if (!isObject(payload.conditions.assets)) {
      pushError(errors, "conditions.assets", "must be an object");
    } else {
      if (!hasText(payload.conditions.assets.weatherEffectKey)) {
        pushError(errors, "conditions.assets.weatherEffectKey", "is required");
      }
      if (!hasText(payload.conditions.assets.obstacleSetKey)) {
        pushError(errors, "conditions.assets.obstacleSetKey", "is required");
      }
    }
  }

  const snailIds = new Set();
  const snailRaceNumbers = new Set();

  if (!Array.isArray(payload.snails)) {
    pushError(errors, "snails", "must be an array");
  } else {
    if (payload.snails.length < 3 || payload.snails.length > 8) {
      pushError(errors, "snails", "must include 3 to 8 entrants");
    }

    payload.snails.forEach((snail, index) => {
      const basePath = `snails[${index}]`;
      if (!isObject(snail)) {
        pushError(errors, basePath, "must be an object");
        return;
      }

      if (!hasText(snail.id)) {
        pushError(errors, `${basePath}.id`, "is required");
      } else if (snailIds.has(snail.id)) {
        pushError(errors, `${basePath}.id`, "must be unique");
      } else {
        snailIds.add(snail.id);
      }

      if (!hasText(snail.name)) {
        pushError(errors, `${basePath}.name`, "is required");
      }

      if (!Number.isInteger(snail.raceNumber) || snail.raceNumber < 1) {
        pushError(errors, `${basePath}.raceNumber`, "must be a positive integer");
      } else if (snailRaceNumbers.has(snail.raceNumber)) {
        pushError(errors, `${basePath}.raceNumber`, "must be unique");
      } else {
        snailRaceNumbers.add(snail.raceNumber);
      }

      if (!isObject(snail.stats)) {
        pushError(errors, `${basePath}.stats`, "must be an object");
      } else {
        ["speed", "stamina", "accel", "agility", "temp"].forEach((key) => {
          if (!isFiniteNumber(snail.stats[key]) || snail.stats[key] < 1 || snail.stats[key] > 15) {
            pushError(errors, `${basePath}.stats.${key}`, "must be a number between 1 and 15");
          }
        });
      }

      if (!isObject(snail.groundSuitability)) {
        pushError(errors, `${basePath}.groundSuitability`, "must be an object");
      } else {
        ["firm", "good", "soft", "heavy", "muddy"].forEach((key) => {
          if (
            !isFiniteNumber(snail.groundSuitability[key]) ||
            snail.groundSuitability[key] < 1 ||
            snail.groundSuitability[key] > 10
          ) {
            pushError(
              errors,
              `${basePath}.groundSuitability.${key}`,
              "must be a number between 1 and 10"
            );
          }
        });
      }

      if (!isObject(snail.assets)) {
        pushError(errors, `${basePath}.assets`, "must be an object");
      } else {
        if (!hasText(snail.assets.spriteKey)) {
          pushError(errors, `${basePath}.assets.spriteKey`, "is required");
        }
        if (!hasText(snail.assets.imagePath)) {
          pushError(errors, `${basePath}.assets.imagePath`, "is required");
        }
      }
    });
  }

  if (!isObject(payload.outcome)) {
    pushError(errors, "outcome", "must be an object");
  } else {
    if (payload.outcome.authoritativeSource !== "server-placements") {
      pushError(errors, "outcome.authoritativeSource", 'must equal "server-placements"');
    }

    const places = new Set();
    const placementSnailIds = new Set();
    if (!Array.isArray(payload.outcome.placements)) {
      pushError(errors, "outcome.placements", "must be an array");
    } else {
      if (Array.isArray(payload.snails) && payload.outcome.placements.length !== payload.snails.length) {
        pushError(errors, "outcome.placements", "must include exactly one placement per snail");
      }

      payload.outcome.placements.forEach((placement, index) => {
        const basePath = `outcome.placements[${index}]`;
        if (!isObject(placement)) {
          pushError(errors, basePath, "must be an object");
          return;
        }

        if (!Number.isInteger(placement.place) || placement.place < 1) {
          pushError(errors, `${basePath}.place`, "must be a positive integer");
        } else if (places.has(placement.place)) {
          pushError(errors, `${basePath}.place`, "must be unique");
        } else {
          places.add(placement.place);
        }

        if (!hasText(placement.placeLabel)) {
          pushError(errors, `${basePath}.placeLabel`, "is required");
        }

        if (!hasText(placement.snailId)) {
          pushError(errors, `${basePath}.snailId`, "is required");
        } else if (!snailIds.has(placement.snailId)) {
          pushError(errors, `${basePath}.snailId`, "must reference a known snail id");
        } else if (placementSnailIds.has(placement.snailId)) {
          pushError(errors, `${basePath}.snailId`, "must be unique across placements");
        } else {
          placementSnailIds.add(placement.snailId);
        }

        if (!hasText(placement.snailName)) {
          pushError(errors, `${basePath}.snailName`, "is required");
        }

        if (!Number.isInteger(placement.snailRaceNumber) || placement.snailRaceNumber < 1) {
          pushError(errors, `${basePath}.snailRaceNumber`, "must be a positive integer");
        }

        if (!isFiniteNumber(placement.displayOddsDecimal) || placement.displayOddsDecimal < 1) {
          pushError(errors, `${basePath}.displayOddsDecimal`, "must be a number >= 1");
        }

        if (!isIntegerInRange(placement.finishAtMs, 1, payload.durationMs)) {
          pushError(errors, `${basePath}.finishAtMs`, "must be an integer within durationMs");
        }
      });
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}
