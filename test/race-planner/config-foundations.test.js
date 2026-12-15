const test = require("node:test");
const assert = require("node:assert/strict");

const { OUTCOME_TUNING } = require("../../config/race-outcome-tuning");
const { RACE_PLANNER_CONSTRAINTS } = require("../../config/race-planner-constraints");
const { RACE_PLANNER_DIVERSITY } = require("../../config/race-planner-diversity");
const { RACE_PLANNER_GENERATION } = require("../../config/race-planner-generation");
const { RACE_PLANNER_OVERRIDE } = require("../../config/race-planner-override");
const {
  RACE_CLASSIFICATION,
  PLANNING_MODE,
  PLANNING_VERSION,
} = require("../../src/race-planner/types");
const {
  RACE_PLANNER_CONFIG,
  RACE_PLANNER_BASELINE_PROFILES,
} = require("../../src/race-planner/config");

test("current outcome defaults and Phase 6.1 planner limits are encoded", () => {
  assert.equal(OUTCOME_TUNING.oddsTemperature, 12);
  assert.equal(OUTCOME_TUNING.placingProbabilityGamma, 2.0);

  assert.equal(RACE_PLANNER_CONSTRAINTS.lowOddsFavoriteThreshold, 2.0);
  assert.equal(RACE_PLANNER_CONSTRAINTS.dominantGapThreshold, 3.0);
  assert.equal(RACE_PLANNER_CONSTRAINTS.lowOddsTargetMin, 1);
  assert.equal(RACE_PLANNER_CONSTRAINTS.lowOddsTargetMax, 2);
  assert.equal(RACE_PLANNER_CONSTRAINTS.lowOddsHardMax, 2);
  assert.equal(RACE_PLANNER_CONSTRAINTS.dominantTargetMin, 1);
  assert.equal(RACE_PLANNER_CONSTRAINTS.dominantTargetMax, 2);
  assert.equal(RACE_PLANNER_CONSTRAINTS.dominantHardMax, 2);

  assert.equal(RACE_PLANNER_DIVERSITY.requiredDistinctBaseCourses, 6);
  assert.equal(RACE_PLANNER_DIVERSITY.maxPerBaseCourse, 3);
  assert.equal(RACE_PLANNER_DIVERSITY.snailsPerRace, 8);
  assert.equal(RACE_PLANNER_DIVERSITY.maxAppearancesPerSnail, 4);
  assert.equal(RACE_PLANNER_DIVERSITY.minUniqueSnailsPerGame, 20);
  assert.equal(RACE_PLANNER_DIVERSITY.minUniqueSnailsPerGameHard, 18);
});

test("planner aggregator exposes centralized config and version marker", () => {
  assert.equal(RACE_PLANNER_CONFIG.planningVersion, PLANNING_VERSION);
  assert.equal(RACE_PLANNER_CONFIG.outcome.oddsTemperature, OUTCOME_TUNING.oddsTemperature);
  assert.equal(RACE_PLANNER_CONFIG.outcome.placingProbabilityGamma, OUTCOME_TUNING.placingProbabilityGamma);
  assert.equal(RACE_PLANNER_CONFIG.constraints.lowOddsHardMax, 2);
  assert.equal(RACE_PLANNER_CONFIG.diversity.maxAppearancesPerSnail, 4);
  assert.equal(RACE_PLANNER_CONFIG.generation.racesPerSlate, 10);
  assert.equal(RACE_PLANNER_CONFIG.override.relaxedOverrideTokenTtlMs, 10 * 60 * 1000);

  assert.ok(RACE_PLANNER_BASELINE_PROFILES.balanced);
  assert.ok(RACE_PLANNER_BASELINE_PROFILES.strict);
  assert.ok(RACE_PLANNER_BASELINE_PROFILES.chaotic);
});

test("planner shared classification and mode names remain stable", () => {
  assert.deepEqual(RACE_CLASSIFICATION, {
    NORMAL: "normal",
    LOW_ODDS_NON_DOMINANT: "low-odds-non-dominant",
    DOMINANT: "dominant",
  });

  assert.deepEqual(PLANNING_MODE, {
    STRICT: "strict",
    RELAXED_OVERRIDE: "relaxed-override",
  });
});

test("generation config includes required relaxation order shape", () => {
  assert.equal(RACE_PLANNER_GENERATION.maxSlateSignatureCollisionRetries, 8);
  assert.equal(RACE_PLANNER_GENERATION.relaxationOrder.length, 4);
  assert.deepEqual(RACE_PLANNER_GENERATION.relaxationOrder, [
    "softenAdjacencyHeuristics",
    "softenDiversityWeights",
    "allowZeroDominantRaces",
    "allowZeroLowOddsRaces",
  ]);
});

test("override config exposes one-time relaxed mode controls", () => {
  assert.equal(RACE_PLANNER_OVERRIDE.plannerFlashCookieName, "planner_flash");
  assert.equal(RACE_PLANNER_OVERRIDE.relaxedOverrideTokenCookieName, "planner_override_token");
  assert.equal(RACE_PLANNER_OVERRIDE.relaxedOverrideTokenTtlMs, 10 * 60 * 1000);
});
