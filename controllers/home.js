const { Course } = require("../models/Course");
const { RaceCondition } = require("../models/RaceCondition");
const { Snail } = require("../models/Snail");
const { Game } = require("../models/Game");
const { OUTCOME_TUNING } = require("../config/race-outcome-tuning");
const { createHash } = require("node:crypto");

// Game length for a full host session.
const TOTAL_RACES = 10;
// Stage-to-route map used for guarded redirects.
const STAGE_PATHS = {
  betting: "/betting",
  auction: "/auction",
  auctionResult: "/auction/result",
  race: "/race",
  results: "/results",
  finished: "/finished",
};

const AUCTION_STAT_OPTIONS = [
  { key: "speed", label: "Speed" },
  { key: "stamina", label: "Stamina" },
  { key: "accel", label: "Acceleration" },
  { key: "agility", label: "Agility" },
  { key: "temp", label: "Temperament" },
];

const ANIMATION_PAYLOAD_SCHEMA_VERSION = "1.1.0";
const {
  oddsTemperature: ODDS_TEMPERATURE,
  placingProbabilityGamma: PLACING_PROBABILITY_GAMMA,
  animationMinGapMs: ANIMATION_MIN_GAP_MS,
  finishWindowRatio: FINISH_WINDOW_RATIO,
} = OUTCOME_TUNING;
const DISTANCE_DURATION_MS = {
  Short: 20_000,
  Medium: 30_000,
  Long: 40_000,
};

// Return a single random item from an array.
const getRandomItem = (arr) => arr[Math.floor(Math.random() * arr.length)];

// Return a random set of unique items (shuffle + slice).
const getRandomUniqueItems = (arr, count) => {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
};

// Map numeric course stat (1-10) to display label.
const getGroundTypeLabel = (value) => {
  if (value <= 2) return "Firm";
  if (value <= 4) return "Good";
  if (value <= 6) return "Soft";
  if (value <= 8) return "Heavy";
  return "Muddy";
};

// Map numeric distance stat (1-10) to display label.
const getDistanceLabel = (value) => {
  if (value <= 3) return "Short";
  if (value <= 6) return "Medium";
  return "Long";
};

// Map numeric bends stat (1-10) to display label.
const getBendsLabel = (value) => {
  if (value <= 3) return "Gentle";
  if (value <= 6) return "Straight";
  if (value <= 8) return "Multiple";
  return "Sharp";
};

// Map numeric obstacle stat (1-10) to display label.
const getObstacleLabel = (value) => {
  if (value <= 3) return "Puddles";
  if (value <= 6) return "Uneven";
  if (value <= 8) return "Loose";
  return "Flat";
};

// Map numeric weather stat (1-10) to display label.
const getWeatherLabel = (value) => {
  if (value <= 4) return "Dry";
  if (value <= 7) return "Rain";
  return "Windy";
};

// Numeric ranges used to determine current ground category.
const groundTypes = {
  firm: [1, 2],
  good: [3, 4],
  soft: [5, 6],
  heavy: [7, 8],
  muddy: [9, 10],
};

// Weighting profile per ground type (weights sum to 1).
const groundProfiles = {
  firm: { firm: 0.6, speed: 0.2, accel: 0.2 },
  good: { good: 0.6, speed: 0.2, accel: 0.2 },
  soft: { soft: 0.7, stamina: 0.3 },
  heavy: { heavy: 0.6, stamina: 0.2, agility: 0.2 },
  muddy: { muddy: 0.6, stamina: 0.2, agility: 0.2 },
};

// Relative importance of each race factor in final suitability score.
const suitabilityWeights = {
  ground: 30,
  distance: 20,
  bend: 20,
  obstacle: 15,
  weather: 15,
};

// Convert snail + race setup into a single suitability percentage (0-100 scale).
const calculateSuitability = (snail, race) => {
  const { course, conditions } = race;
  // Find ground bucket (firm/good/soft/heavy/muddy) from course value.
  const ground = Object.keys(groundTypes).find((type) =>
    groundTypes[type].includes(course.ground_type)
  );

  // Ground score from the selected profile mix.
  const groundProfile = groundProfiles[ground];
  const groundScore = Object.entries(groundProfile).reduce(
    (score, [attribute, weight]) => score + snail[attribute] * weight,
    0
  );

  // Distance score profile by short/medium/long bucket.
  const distanceScore =
    course.distance <= 3
      ? (snail.speed + snail.accel) / 2
      : course.distance <= 6
        ? (snail.speed + snail.temp) / 2
        : (snail.speed + snail.stamina) / 2;

  // Bend score profile by straightness/turn intensity.
  const bendScore =
    course.bends <= 3
      ? (snail.speed + snail.agility) / 2
      : course.bends <= 6
        ? (snail.speed + snail.accel) / 2
        : course.bends <= 8
          ? (snail.agility + snail.stamina) / 2
          : snail.agility;

  // Obstacle score profile by obstacle severity.
  const obstacleScore =
    conditions.obstacle <= 3
      ? (snail.muddy + snail.agility) / 2
      : conditions.obstacle <= 6
        ? (snail.agility + snail.stamina) / 2
        : conditions.obstacle <= 8
          ? (snail.heavy + snail.agility) / 2
          : (snail.speed + snail.accel) / 2;

  // Weather score profile by dry/rain/windy bucket.
  const weatherScore =
    conditions.weather <= 4
      ? (snail.speed + snail.temp) / 2
      : conditions.weather <= 7
        ? (snail.temp + snail.accel) / 2
        : (snail.stamina + snail.temp) / 2;

  // Normalize weighted total to one final figure.
  const totalWeight = Object.values(suitabilityWeights).reduce(
    (sum, weight) => sum + weight,
    0
  );

  const overall =
    (groundScore * suitabilityWeights.ground +
      distanceScore * suitabilityWeights.distance +
      bendScore * suitabilityWeights.bend +
      obstacleScore * suitabilityWeights.obstacle +
      weatherScore * suitabilityWeights.weather) /
    totalWeight;

  return Math.round(((overall - 1) / 9) * 1000) / 10;
};

// House edge used when converting probability to displayed decimal odds.
// Set to 0 for "fair" odds.
const BOOKMAKER_MARGIN = 0.08;

// Turn suitability into win probabilities + rounded display odds.
const toDecimalOdds = (winProbability) => {
  const decimalOdds = 1 / (winProbability * (1 + BOOKMAKER_MARGIN));
  const oddsToNearestHalf = Math.round(decimalOdds * 2) / 2;
  return Math.max(1.5, oddsToNearestHalf);
};

const assignOdds = (snails) => {
  const bestSuitability = Math.max(...snails.map((snail) => snail.suitability));
  const strengths = snails.map((snail) =>
    Math.exp((snail.suitability - bestSuitability) / ODDS_TEMPERATURE)
  );
  const totalStrength = strengths.reduce((sum, strength) => sum + strength, 0);

  snails.forEach((snail, index) => {
    const winProbability = strengths[index] / totalStrength;

    snail.winProbability = winProbability;
    snail.odds = toDecimalOdds(winProbability);
  });
};

// Small utility for outlier badge thresholding.
const getMedian = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);

  if (sorted.length % 2 === 0) {
    return (sorted[middle - 1] + sorted[middle]) / 2;
  }
  return sorted[middle];
};

// Assign one odds badge per snail using display odds tiers.
const assignOddsBadges = (snails) => {
  if (!snails.length) return;

  const sortedUniqueOdds = [...new Set(snails.map((snail) => snail.odds))].sort(
    (a, b) => a - b
  );

  const favoriteOdds = sortedUniqueOdds[0];
  const secondFavoriteOdds = sortedUniqueOdds[1];
  const favoriteCount = snails.filter((snail) => snail.odds === favoriteOdds).length;
  const medianOdds = getMedian(snails.map((snail) => snail.odds));
  const outlierThreshold = Math.max(10, medianOdds + 2);

  snails.forEach((snail) => {
    snail.oddsBadge = null;

    if (snail.odds === favoriteOdds) {
      snail.oddsBadge = {
        label: favoriteCount > 1 ? "JOINT FAV" : "FAV",
        tone: "fav",
      };
      return;
    }

    if (
      typeof secondFavoriteOdds !== "undefined" &&
      snail.odds === secondFavoriteOdds
    ) {
      snail.oddsBadge = {
        label: "2ND FAV",
        tone: "second",
      };
      return;
    }

    if (snail.odds >= outlierThreshold) {
      snail.oddsBadge = {
        label: "OUTLIER",
        tone: "outlier",
      };
    }
  });
};

// Single shared host game document (always one in this app design).
const getGame = () => Game.findOne({});

// Fetch current race snapshot from stored races array.
const getCurrentRace = (game) =>
  game.races.find((race) => race.raceNumber === game.currentRaceNumber) || null;

// Convert number to ordinal for display (1st, 2nd, 3rd...).
const toOrdinal = (position) => {
  if (position % 10 === 1 && position % 100 !== 11) return `${position}st`;
  if (position % 10 === 2 && position % 100 !== 12) return `${position}nd`;
  if (position % 10 === 3 && position % 100 !== 13) return `${position}rd`;
  return `${position}th`;
};

// Safe route lookup for stage redirects.
const getStagePath = (stage) => STAGE_PATHS[stage] || "/";

const pickWeightedSnail = (snails) => {
  // Re-weight probabilities for placings (keeps no ties, tunable strength).
  const weightedSnails = snails.map((snail) => ({
    snail,
    weight: Math.pow(snail.winProbability, PLACING_PROBABILITY_GAMMA),
  }));
  const totalWeight = weightedSnails.reduce((sum, item) => sum + item.weight, 0);
  let draw = Math.random() * totalWeight;

  for (const item of weightedSnails) {
    draw -= item.weight;
    if (draw <= 0) return item.snail;
  }

  return snails[snails.length - 1];
};

const createPlacings = (snails) => {
  // Draw without replacement so each snail gets a unique finishing place.
  const remaining = snails.map((snail) => ({ ...snail }));
  const placements = [];
  let place = 1;

  while (remaining.length) {
    const placed = pickWeightedSnail(remaining);
    placements.push({
      place,
      placeLabel: toOrdinal(place),
      name: placed.name,
      race_number: placed.race_number,
      odds: placed.startingOdds ?? placed.odds,
      startingOdds: placed.startingOdds ?? placed.odds,
      currentOdds: placed.currentOdds ?? placed.odds,
    });

    const removeIndex = remaining.findIndex((snail) => snail.name === placed.name);
    remaining.splice(removeIndex, 1);
    place += 1;
  }

  return placements;
};

const recalculateRaceAfterAuction = (race) => {
  const courseInput = race?.course?.raw;
  const conditionsInput = race?.conditions?.raw;
  if (!courseInput || !conditionsInput) return;

  const raceInput = {
    course: courseInput,
    conditions: conditionsInput,
  };

  race.snails.forEach((snail) => {
    snail.suitability = calculateSuitability(snail, raceInput);
  });

  const bestSuitability = Math.max(...race.snails.map((snail) => snail.suitability));
  const strengths = race.snails.map((snail) =>
    Math.exp((snail.suitability - bestSuitability) / ODDS_TEMPERATURE)
  );
  const totalStrength = strengths.reduce((sum, strength) => sum + strength, 0);

  race.snails.forEach((snail, index) => {
    snail.winProbability = strengths[index] / totalStrength;
    snail.currentOdds = toDecimalOdds(snail.winProbability);
  });

  // Force race/results to regenerate using updated suitability/probabilities.
  race.result = null;
};

const getAuctionSummary = (race) => {
  const auction = race?.stableAuction;
  if (!auction?.appears || !auction.applied) return null;

  if (auction.skipped) {
    return {
      type: "skipped",
      enhancement: auction.enhancement,
    };
  }

  if (!auction.selection) return null;
  const statLabel =
    AUCTION_STAT_OPTIONS.find((option) => option.key === auction.selection.statKey)
      ?.label || auction.selection.statKey;

  return {
    type: "applied",
    enhancement: auction.enhancement,
    snailName: auction.selection.snailName,
    statKey: auction.selection.statKey,
    statLabel,
    beforeValue: auction.selection.beforeValue,
    afterValue: auction.selection.afterValue,
  };
};

const toAssetSlug = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "unknown";

const getRaceDurationMs = (distanceLabel) => DISTANCE_DURATION_MS[distanceLabel] || 30_000;

const getSafeSnailId = (snail, index) => {
  if (Number.isFinite(snail.race_number)) return `snail-${snail.race_number}`;
  return `snail-${toAssetSlug(snail.name)}-${index + 1}`;
};

const getFinishTimeline = (placements, durationMs, minGapMs = ANIMATION_MIN_GAP_MS) => {
  const totalPlacings = placements.length;
  if (totalPlacings === 0) return [];
  if (totalPlacings === 1) {
    return [{ ...placements[0], finishAtMs: Math.round(durationMs * 0.9) }];
  }

  const targetWindowMs = Math.round(durationMs * FINISH_WINDOW_RATIO);
  const minimumWindowMs = minGapMs * (totalPlacings - 1);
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
  const timelinePlacements = getFinishTimeline(
    sortedPayloadPlacements,
    durationMs,
    ANIMATION_MIN_GAP_MS
  );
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

const serializeForJsonScriptTag = (value) =>
  JSON.stringify(value).replace(/[<>&\u2028\u2029]/g, (character) => {
    const escapedChars = {
      "<": "\\u003c",
      ">": "\\u003e",
      "&": "\\u0026",
      "\u2028": "\\u2028",
      "\u2029": "\\u2029",
    };
    return escapedChars[character] || character;
  });

const getOptionalNumericEnv = (value) => {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  const parsed = Number.parseInt(trimmed, 10);
  return Number.isNaN(parsed) ? null : parsed;
};

const isTruthyFlag = (value) => {
  if (typeof value === "boolean") return value;
  if (typeof value !== "string") return false;
  const normalized = value.trim().toLowerCase();
  return normalized === "1" || normalized === "true" || normalized === "yes" || normalized === "on";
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

const withSnailCardImagePaths = (snails = []) =>
  snails.map((snail, index) => ({
    ...snail,
    imagePath:
      snail.imagePath ||
      getSnailAssetDescriptor({
        snail,
        index,
      }).imagePath,
  }));

const createRaceSnapshot = async (raceNumber) => {
  // Build one race snapshot so betting/race/results stay in sync.
  const [courses, raceConditions, snails] = await Promise.all([
    Course.find({}).lean(),
    RaceCondition.find({}).lean(),
    Snail.find({}).lean(),
  ]);

  if (!courses.length || !raceConditions.length || !snails.length) {
    throw new Error("Missing seed data for courses, race conditions, or snails.");
  }

  const canForceTrackVariant = process.env.NODE_ENV !== "production";
  const forcedCourseName = process.env.FORCE_COURSE_NAME?.trim();
  const forcedWeather = getOptionalNumericEnv(process.env.FORCE_WEATHER);
  const forcedObstacle = getOptionalNumericEnv(process.env.FORCE_OBSTACLE);

  // Race field size is random between 3 and 8 (capped by available snails).
  let selectedCourse = getRandomItem(courses);
  if (canForceTrackVariant && forcedCourseName) {
    const matchedCourse = courses.find((course) => course.name === forcedCourseName);
    if (matchedCourse) selectedCourse = matchedCourse;
  }

  let selectedConditions = getRandomItem(raceConditions);
  if (canForceTrackVariant && (forcedWeather !== null || forcedObstacle !== null)) {
    const matchedConditions = raceConditions.find((condition) => {
      const weatherMatches = forcedWeather === null || condition.weather === forcedWeather;
      const obstacleMatches = forcedObstacle === null || condition.obstacle === forcedObstacle;
      return weatherMatches && obstacleMatches;
    });

    if (matchedConditions) selectedConditions = matchedConditions;
  }

  const requestedSnailCount = Math.floor(Math.random() * 6) + 3;
  const snailCount = Math.min(requestedSnailCount, snails.length);
  const selectedSnails = getRandomUniqueItems(snails, snailCount);

  const raceInput = {
    snails: selectedSnails,
    course: selectedCourse,
    conditions: selectedConditions,
  };

  selectedSnails.forEach((snail) => {
    snail.suitability = calculateSuitability(snail, raceInput);
  });
  assignOdds(selectedSnails);
  assignOddsBadges(selectedSnails);

  // Persist only the data needed for display/progression continuity.
  return {
    raceNumber,
    course: {
      name: selectedCourse.name,
      groundType: getGroundTypeLabel(selectedCourse.ground_type),
      distance: getDistanceLabel(selectedCourse.distance),
      bends: getBendsLabel(selectedCourse.bends),
      raw: {
        ground_type: selectedCourse.ground_type,
        distance: selectedCourse.distance,
        bends: selectedCourse.bends,
      },
    },
    conditions: {
      obstacle: getObstacleLabel(selectedConditions.obstacle),
      weather: getWeatherLabel(selectedConditions.weather),
      raw: {
        obstacle: selectedConditions.obstacle,
        weather: selectedConditions.weather,
      },
    },
    snails: selectedSnails.map((snail, index) => ({
      name: snail.name,
      race_number: snail.race_number,
      speed: snail.speed,
      stamina: snail.stamina,
      accel: snail.accel,
      agility: snail.agility,
      temp: snail.temp,
      ground_suit: snail.ground_suit,
      firm: snail.firm,
      good: snail.good,
      soft: snail.soft,
      heavy: snail.heavy,
      muddy: snail.muddy,
      suitability: snail.suitability,
      winProbability: snail.winProbability,
      odds: snail.odds,
      startingOdds: snail.odds,
      currentOdds: snail.odds,
      oddsBadge: snail.oddsBadge,
      imagePath: getSnailAssetDescriptor({ snail, index }).imagePath,
    })),
    stableAuction: {
      appears: Math.random() < 0.6,
      enhancement: Math.floor(Math.random() * 5) + 1,
      applied: false,
      skipped: false,
      selection: null,
    },
    result: null,
  };
};

// Create and store current race snapshot only when first needed.
const ensureCurrentRace = async (game) => {
  const currentRace = getCurrentRace(game);
  if (currentRace) return currentRace;

  const newRace = await createRaceSnapshot(game.currentRaceNumber);
  game.races.push(newRace);
  game.markModified("races");
  await game.save();
  return newRace;
};

module.exports.index = async (req, res) => {
  // Home decides whether to show "continue game" and where it should go.
  const game = await getGame();
  const hasActiveGame = Boolean(game && game.currentStage !== "finished");
  const continuePath = game
    ? getStagePath(game.currentStage)
    : "/betting";

  res.render("home", {
    title: "Snail Race",
    css_page: "home",
    hasActiveGame,
    continuePath,
    currentRaceNumber: hasActiveGame ? game.currentRaceNumber : null,
  });
};

module.exports.startGame = async (req, res) => {
  // Single shared host game: replace any old game with a fresh one.
  await Game.deleteMany({});
  await Game.create({
    status: "active",
    currentRaceNumber: 1,
    totalRaces: TOTAL_RACES,
    currentStage: "betting",
    races: [],
  });

  res.redirect("/betting");
};

module.exports.betting = async (req, res) => {
  // Betting page is only valid during betting stage.
  const game = await getGame();
  if (!game) return res.redirect("/");
  if (game.currentStage !== "betting") return res.redirect(getStagePath(game.currentStage));

  const currentRace = await ensureCurrentRace(game);

  res.render("betting", {
    title: "Betting | Snail Race",
    css_page: "gameplay",
    // Handles modal print button behavior.
    js_page: "relationship-modal",
    raceNumber: game.currentRaceNumber,
    course: currentRace.course,
    conditions: currentRace.conditions,
    snails: withSnailCardImagePaths(currentRace.snails),
  });
};

module.exports.bettingNext = async (req, res) => {
  // Progress from betting into either auction or race.
  const game = await getGame();
  if (!game) return res.redirect("/");

  const currentRace = await ensureCurrentRace(game);
  // Stable auction appears 60% of the time for each race.
  const shouldShowAuction =
    currentRace.stableAuction &&
    currentRace.stableAuction.appears &&
    !currentRace.stableAuction.applied;

  game.currentStage = shouldShowAuction ? "auction" : "race";
  await game.save();

  res.redirect(getStagePath(game.currentStage));
};

module.exports.auction = async (req, res) => {
  // Auction page is only valid during auction stage.
  const game = await getGame();
  if (!game) return res.redirect("/");
  if (game.currentStage !== "auction") return res.redirect(getStagePath(game.currentStage));

  const currentRace = await ensureCurrentRace(game);
  if (!currentRace.stableAuction || !currentRace.stableAuction.appears) {
    game.currentStage = "race";
    await game.save();
    return res.redirect("/race");
  }

  res.render("auction", {
    title: "Stable Auction | Snail Race",
    css_page: "gameplay",
    // Handles modal print button behavior.
    js_page: "relationship-modal",
    raceNumber: game.currentRaceNumber,
    course: currentRace.course,
    conditions: currentRace.conditions,
    snails: withSnailCardImagePaths(currentRace.snails),
    enhancement: currentRace.stableAuction.enhancement,
    statOptions: AUCTION_STAT_OPTIONS,
  });
};

module.exports.auctionNext = async (req, res) => {
  // Auction input is host-entered after off-app bidding, with optional skip.
  const game = await getGame();
  if (!game) return res.redirect("/");
  if (game.currentStage !== "auction") return res.redirect(getStagePath(game.currentStage));

  const currentRace = await ensureCurrentRace(game);
  if (!currentRace.stableAuction || !currentRace.stableAuction.appears) {
    game.currentStage = "race";
    await game.save();
    return res.redirect("/race");
  }

  const { intent, snailName, statKey } = req.body;
  const validStatKeys = new Set(AUCTION_STAT_OPTIONS.map((option) => option.key));

  if (intent === "skip") {
    currentRace.stableAuction.applied = true;
    currentRace.stableAuction.skipped = true;
    currentRace.stableAuction.selection = null;
    game.currentStage = "race";
  } else {
    if (!validStatKeys.has(statKey)) {
      return res.redirect("/auction");
    }

    const chosenSnail = currentRace.snails.find((snail) => snail.name === snailName);
    if (!chosenSnail) {
      return res.redirect("/auction");
    }

    const oldValue = Number(chosenSnail[statKey]);
    const increase = Number(currentRace.stableAuction.enhancement);
    const newValue = oldValue + increase;

    chosenSnail[statKey] = newValue;
    currentRace.stableAuction.applied = true;
    currentRace.stableAuction.skipped = false;
    currentRace.stableAuction.selection = {
      snailName: chosenSnail.name,
      statKey,
      beforeValue: oldValue,
      afterValue: newValue,
    };

    // Re-run suitability/probability only; keep pre-auction betting odds frozen.
    recalculateRaceAfterAuction(currentRace);
    game.currentStage = "auctionResult";
  }

  game.markModified("races");
  await game.save();

  res.redirect(getStagePath(game.currentStage));
};

module.exports.auctionResult = async (req, res) => {
  // Auction-result page is only valid after an applied auction enhancement.
  const game = await getGame();
  if (!game) return res.redirect("/");
  if (game.currentStage !== "auctionResult") {
    return res.redirect(getStagePath(game.currentStage));
  }

  const currentRace = await ensureCurrentRace(game);
  const auction = currentRace.stableAuction;
  if (!auction?.appears || !auction.applied || auction.skipped || !auction.selection) {
    game.currentStage = "race";
    await game.save();
    return res.redirect("/race");
  }

  res.render("auction_result", {
    title: "Auction Result | Snail Race",
    css_page: "gameplay",
    // Handles modal print button behavior.
    js_page: "relationship-modal",
    raceNumber: game.currentRaceNumber,
    course: currentRace.course,
    conditions: currentRace.conditions,
    snails: withSnailCardImagePaths(currentRace.snails),
    auctionSummary: getAuctionSummary(currentRace),
  });
};

module.exports.auctionResultNext = async (req, res) => {
  // Move from auction-result display into race stage.
  const game = await getGame();
  if (!game) return res.redirect("/");

  game.currentStage = "race";
  await game.save();
  res.redirect("/race");
};

module.exports.race = async (req, res) => {
  // Race page is only valid during race stage.
  const game = await getGame();
  if (!game) return res.redirect("/");
  if (game.currentStage !== "race") return res.redirect(getStagePath(game.currentStage));

  const currentRace = await ensureCurrentRace(game);

  // Generate placements once, then reuse for consistent result screens.
  if (!currentRace.result || !currentRace.result.placements?.length) {
    const placements = createPlacings(currentRace.snails);
    currentRace.result = {
      placements,
      top3: placements.slice(0, 3),
    };
    game.markModified("races");
    await game.save();
  }

  const allowDevForcing = process.env.NODE_ENV !== "production";
  const forcePilotSnailAssets =
    allowDevForcing &&
    (isTruthyFlag(process.env.FORCE_PILOT_SNAIL_ASSETS) || isTruthyFlag(req.query.pilotSnails));

  const animationPayload = buildAnimationPayload({
    raceNumber: game.currentRaceNumber,
    course: currentRace.course,
    conditions: currentRace.conditions,
    snails: currentRace.snails,
    placements: currentRace.result.placements,
    forcePilotSnailAssets,
  });
  if (isTruthyFlag(process.env.DEBUG_RACE_PAYLOAD)) {
    console.log(
      "[race animation payload]",
      JSON.stringify(animationPayload, null, 2)
    );
  }

  res.render("race", {
    title: "Race | Snail Race",
    css_page: "gameplay",
    raceNumber: game.currentRaceNumber,
    animationPayloadJson: serializeForJsonScriptTag(animationPayload),
    runtimeEnv: process.env.NODE_ENV || "development",
  });
};

module.exports.raceNext = async (req, res) => {
  // Move to results stage for the same race.
  const game = await getGame();
  if (!game) return res.redirect("/");

  game.currentStage = "results";
  await game.save();
  res.redirect("/results");
};

module.exports.results = async (req, res) => {
  // Results page is only valid during results stage.
  const game = await getGame();
  if (!game) return res.redirect("/");
  if (game.currentStage !== "results") return res.redirect(getStagePath(game.currentStage));

  const currentRace = await ensureCurrentRace(game);
  // Defensive fallback if user jumps stages unexpectedly.
  if (!currentRace.result || !currentRace.result.placements?.length) {
    const placements = createPlacings(currentRace.snails);
    currentRace.result = {
      placements,
      top3: placements.slice(0, 3),
    };
    game.markModified("races");
    await game.save();
  }

  res.render("results", {
    title: "Results | Snail Race",
    css_page: "gameplay",
    // Powers the returns calculator UI.
    js_page: "results",
    raceNumber: game.currentRaceNumber,
    top3: currentRace.result.top3,
    placements: currentRace.result.placements,
    isFinalRace: game.currentRaceNumber >= game.totalRaces,
    auctionSummary: getAuctionSummary(currentRace),
  });
};

module.exports.resultsNext = async (req, res) => {
  // Move to next race, or finish the game after race 10.
  const game = await getGame();
  if (!game) return res.redirect("/");

  // Advance race-to-race until final page after race 10.
  if (game.currentRaceNumber >= game.totalRaces) {
    game.currentStage = "finished";
    game.status = "finished";
  } else {
    game.currentRaceNumber += 1;
    game.currentStage = "betting";
  }

  await game.save();
  res.redirect(getStagePath(game.currentStage));
};

module.exports.finished = async (req, res) => {
  // Finished page is only valid once game state is finished.
  const game = await getGame();
  if (!game) return res.redirect("/");
  if (game.currentStage !== "finished") {
    return res.redirect(getStagePath(game.currentStage));
  }

  res.render("finished", {
    title: "Game Finished | Snail Race",
    css_page: "gameplay",
  });
};

module.exports.health = (req, res) => {
  // Simple liveness check route.
  res.status(200).json({ status: "ok" });
};
