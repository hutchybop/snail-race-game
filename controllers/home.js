const { Course } = require("../models/Course");
const { RaceCondition } = require("../models/RaceCondition");
const { Snail } = require("../models/Snail");
const { Game } = require("../models/Game");
const { OUTCOME_TUNING } = require("../config/race-outcome-tuning");
const { STABLE_AUCTION_CONFIG, resolveStableAuctionFrequency } = require("../config/stable-auction");
const { calculateSuitability } = require("../src/race-planner/scoring/suitability");
const { calculateWinProbabilities } = require("../src/race-planner/scoring/probabilities");
const { toDecimalOdds } = require("../src/race-planner/scoring/odds");
const { RACE_PLANNER_CONFIG } = require("../src/race-planner/config");
const { PLANNING_MODE } = require("../src/race-planner/types");
const { buildSlate } = require("../src/race-planner/planner/build-slate");
const { scheduleStableAuctions } = require("../src/race-planner/planner/schedule-stable-auctions");
const { getPlannerConfigForMode } = require("../src/race-planner/planner/get-planner-config-for-mode");
const { createUniqueGameFromPlannerSafe } = require("../src/race-planner/persistence/slate-history-repo");
const { createStartGameHandler } = require("../src/race-planner/http/start-game-handler");
const {
  consumePlannerFlash,
  issuePlannerFailureFlash,
  readRelaxedOverrideToken,
  clearRelaxedOverrideToken,
} = require("../src/race-planner/http/planner-flash");
const { createHash } = require("node:crypto");

// Game length for a full host session.
const TOTAL_RACES = RACE_PLANNER_CONFIG.generation.racesPerSlate;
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

  const snailsWithWinProbability = calculateWinProbabilities(race.snails, {
    oddsTemperature: ODDS_TEMPERATURE,
  });

  race.snails.forEach((snail, index) => {
    snail.winProbability = snailsWithWinProbability[index].winProbability;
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

const buildPlannedSlate = async (planningMode = PLANNING_MODE.STRICT) => {
  // Build full 10-race slate up front for the full game.
  const [allCourses, allRaceConditions, snails] = await Promise.all([
    Course.find({}).lean(),
    RaceCondition.find({}).lean(),
    Snail.find({}).lean(),
  ]);

  if (!allCourses.length || !allRaceConditions.length || !snails.length) {
    throw new Error("Missing seed data for courses, race conditions, or snails.");
  }

  const canForceTrackVariant = process.env.NODE_ENV !== "production";
  const forcedCourseName = process.env.FORCE_COURSE_NAME?.trim();
  const forcedWeather = getOptionalNumericEnv(process.env.FORCE_WEATHER);
  const forcedObstacle = getOptionalNumericEnv(process.env.FORCE_OBSTACLE);

  let courses = allCourses;
  if (canForceTrackVariant && forcedCourseName) {
    const matchingCourses = allCourses.filter((course) => course.name === forcedCourseName);
    if (matchingCourses.length) courses = matchingCourses;
  }

  let raceConditions = allRaceConditions;
  if (canForceTrackVariant && (forcedWeather !== null || forcedObstacle !== null)) {
    const matchingConditions = allRaceConditions.filter((condition) => {
      const weatherMatches = forcedWeather === null || condition.weather === forcedWeather;
      const obstacleMatches = forcedObstacle === null || condition.obstacle === forcedObstacle;
      return weatherMatches && obstacleMatches;
    });
    if (matchingConditions.length) raceConditions = matchingConditions;
  }

  const plannerConfig = getPlannerConfigForMode(RACE_PLANNER_CONFIG, planningMode);
  const plannerResult = buildSlate(
    {
      courses,
      raceConditions,
      snails,
    },
    {
      config: plannerConfig,
    }
  );

  return plannerResult;
};

const startGamePlanner = ({ planningMode, auctionFrequency }) =>
  createUniqueGameFromPlannerSafe({
    planningVersion: RACE_PLANNER_CONFIG.planningVersion,
    outcomeConfig: RACE_PLANNER_CONFIG.outcome,
    maxSignatureCollisionRetries: RACE_PLANNER_CONFIG.generation.maxSlateSignatureCollisionRetries,
    buildSlate: () => buildPlannedSlate(planningMode),
    buildGameDoc: ({ races }) => ({
      status: "active",
      currentRaceNumber: 1,
      totalRaces: TOTAL_RACES,
      currentStage: "betting",
      races: scheduleStableAuctions(races, STABLE_AUCTION_CONFIG.counts[auctionFrequency]),
      planningMode,
    }),
  });

const ensureCurrentRace = async (game) => {
  const currentRace = getCurrentRace(game);
  if (currentRace) return currentRace;

  throw new Error(`Missing planned race snapshot for race ${game.currentRaceNumber}.`);
};

module.exports.index = async (req, res) => {
  // Home decides whether to show "continue game" and where it should go.
  const game = await getGame();
  const hasActiveGame = Boolean(game && game.currentStage !== "finished");
  const continuePath = game
    ? getStagePath(game.currentStage)
    : "/betting";
  const plannerFlash = consumePlannerFlash(req, res, RACE_PLANNER_CONFIG.override);
  const relaxedOverrideToken = readRelaxedOverrideToken(req, RACE_PLANNER_CONFIG.override);

  res.render("home", {
    title: "Snail Race",
    css_page: "home",
    hasActiveGame,
    continuePath,
    currentRaceNumber: hasActiveGame ? game.currentRaceNumber : null,
    plannerFlash,
    relaxedOverrideToken,
    auctionCounts: STABLE_AUCTION_CONFIG.counts,
    auctionFrequency: resolveStableAuctionFrequency(plannerFlash?.auctionFrequency),
  });
};

module.exports.startGame = createStartGameHandler({
  startGamePlanner,
  readRelaxedOverrideToken: (req) => readRelaxedOverrideToken(req, RACE_PLANNER_CONFIG.override),
  clearRelaxedOverrideToken: (res) => clearRelaxedOverrideToken(res, RACE_PLANNER_CONFIG.override),
  issuePlannerFailureFlash: (res, payload) =>
    issuePlannerFailureFlash(res, payload, RACE_PLANNER_CONFIG.override),
  logger: console,
});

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
  // Use the auction schedule saved when the game started.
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
