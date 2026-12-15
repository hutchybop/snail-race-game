const { createHash } = require("node:crypto");
const { PLAYBACK_TUNING } = require("../../config/race-playback-tuning");

const ANIMATION_PAYLOAD_SCHEMA_VERSION = "1.1.0";
const {
  distanceDurationMs: DISTANCE_DURATION_MS,
  fallbackDurationMs: FALLBACK_DURATION_MS,
  animationMinGapMs: ANIMATION_MIN_GAP_MS,
  finishWindowRatio: FINISH_WINDOW_RATIO,
} = PLAYBACK_TUNING;

const toAssetSlug = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "unknown";

const getRaceDurationMs = (distanceLabel) =>
  DISTANCE_DURATION_MS[distanceLabel] || FALLBACK_DURATION_MS;

const getSafeSnailId = (snail, index) => {
  if (Number.isFinite(snail.race_number)) return `snail-${snail.race_number}`;
  return `snail-${toAssetSlug(snail.name)}-${index + 1}`;
};

const getSnailAssetNumber = (raceNumber) => {
  const parsed = Number.parseInt(String(raceNumber), 10);
  if (Number.isNaN(parsed) || parsed < 1) return "01";
  return String(parsed).padStart(2, "0");
};

const getSnailAssetDescriptor = ({ snail, index, forcePilotSnailAssets = false }) => {
  if (forcePilotSnailAssets) {
    const pilotKeys = ["pilot-snail-01", "pilot-snail-02"];
    const pilotKey = pilotKeys[index % pilotKeys.length];
    return {
      spriteKey: pilotKey,
      imagePath: `/assets/race/snails/${pilotKey}.png`,
    };
  }

  const snailAssetNumber = getSnailAssetNumber(snail?.race_number);
  const snailAssetKey = `snail-${snailAssetNumber}`;
  return {
    spriteKey: snailAssetKey,
    imagePath: `/assets/race/snails/${snailAssetKey}.png`,
  };
};

const getFinishTimeline = (placements, durationMs) => {
  const totalPlacings = placements.length;
  if (totalPlacings === 0) return [];
  if (totalPlacings === 1) {
    return [{ ...placements[0], finishAtMs: Math.round(durationMs * 0.9) }];
  }

  const targetWindowMs = Math.round(durationMs * FINISH_WINDOW_RATIO);
  const minimumWindowMs = ANIMATION_MIN_GAP_MS * (totalPlacings - 1);
  const finishWindowMs = Math.max(targetWindowMs, minimumWindowMs);
  const firstFinishAtMs = Math.max(1, durationMs - finishWindowMs);
  const availableWindowMs = Math.max(durationMs - firstFinishAtMs, minimumWindowMs);
  const baseGapMs = Math.floor(availableWindowMs / (totalPlacings - 1));
  const remainderMs = availableWindowMs - baseGapMs * (totalPlacings - 1);

  let elapsedGapMs = 0;
  return placements.map((placing, index) => {
    if (index > 0) {
      const gapForThisPlacement = baseGapMs + (index <= remainderMs ? 1 : 0);
      elapsedGapMs += gapForThisPlacement;
    }

    return {
      place: placing.place,
      placeLabel: placing.placeLabel,
      snailId: placing.snailId,
      snailName: placing.snailName,
      snailRaceNumber: placing.snailRaceNumber,
      displayOddsDecimal: placing.displayOddsDecimal,
      finishAtMs: Math.min(firstFinishAtMs + elapsedGapMs, durationMs),
    };
  });
};

const buildRaceSeed = ({ raceNumber, course, conditions, placements }) => {
  const seedMaterial = {
    raceNumber,
    courseName: course.name,
    courseRaw: course.raw,
    conditionsRaw: conditions.raw,
    placements: [...placements]
      .sort((a, b) => a.place - b.place)
      .map((placement) => ({
        place: placement.place,
        snailId: placement.snailId,
      })),
  };

  return createHash("sha256").update(JSON.stringify(seedMaterial)).digest("hex").slice(0, 16);
};

const buildAnimationPayload = ({
  raceNumber,
  course,
  conditions,
  snails,
  placements,
  forcePilotSnailAssets = false,
}) => {
  const durationMs = getRaceDurationMs(course.distance);
  const snailIdByKey = new Map();

  const payloadSnails = snails.map((snail, index) => {
    const snailId = getSafeSnailId(snail, index);
    const key = `${snail.name}::${snail.race_number}`;
    snailIdByKey.set(key, snailId);

    const assetDescriptor = getSnailAssetDescriptor({
      snail,
      index,
      forcePilotSnailAssets,
    });

    return {
      id: snailId,
      name: snail.name,
      raceNumber: snail.race_number,
      stats: {
        speed: snail.speed,
        stamina: snail.stamina,
        accel: snail.accel,
        agility: snail.agility,
        temp: snail.temp,
      },
      groundSuitability: {
        firm: snail.firm,
        good: snail.good,
        soft: snail.soft,
        heavy: snail.heavy,
        muddy: snail.muddy,
      },
      assets: assetDescriptor,
    };
  });

  const payloadPlacements = placements.map((placing) => {
    const key = `${placing.name}::${placing.race_number}`;
    const fallbackId = `snail-${toAssetSlug(placing.name)}`;
    const snailId = snailIdByKey.get(key) || fallbackId;
    return {
      place: placing.place,
      placeLabel: placing.placeLabel,
      snailId,
      snailName: placing.name,
      snailRaceNumber: placing.race_number,
      displayOddsDecimal: placing.odds,
    };
  });

  const sortedPayloadPlacements = [...payloadPlacements].sort((a, b) => a.place - b.place);
  const timelinePlacements = getFinishTimeline(sortedPayloadPlacements, durationMs);
  const laneBySnailId = new Map(payloadSnails.map((snail, index) => [snail.id, index + 1]));
  const finishPlan = timelinePlacements.map((placement) => ({
    snailId: placement.snailId,
    lane: laneBySnailId.get(placement.snailId) || 1,
    finishTimeMs: placement.finishAtMs,
    events: {
      surge: null,
      stumble: null,
    },
  }));
  const raceSeed = buildRaceSeed({
    raceNumber,
    course,
    conditions,
    placements: timelinePlacements,
  });

  return {
    schemaVersion: ANIMATION_PAYLOAD_SCHEMA_VERSION,
    raceNumber,
    raceSeed,
    durationMs,
    course: {
      name: course.name,
      labels: {
        groundType: course.groundType,
        distance: course.distance,
        bends: course.bends,
      },
      raw: {
        groundType: course.raw.ground_type,
        distance: course.raw.distance,
        bends: course.raw.bends,
      },
      assets: {
        trackThemeKey: `course-${toAssetSlug(course.name)}`,
        groundTextureKey: `ground-${toAssetSlug(course.groundType)}`,
      },
    },
    conditions: {
      labels: {
        obstacle: conditions.obstacle,
        weather: conditions.weather,
      },
      raw: {
        obstacle: conditions.raw.obstacle,
        weather: conditions.raw.weather,
      },
      assets: {
        weatherEffectKey: `weather-${toAssetSlug(conditions.weather)}`,
        obstacleSetKey: `obstacle-${toAssetSlug(conditions.obstacle)}`,
      },
    },
    snails: payloadSnails,
    finishPlan,
    outcome: {
      authoritativeSource: "server-placements",
      placements: timelinePlacements,
      minGapMs: ANIMATION_MIN_GAP_MS,
    },
  };
};

module.exports = { buildAnimationPayload, getSnailAssetDescriptor };
