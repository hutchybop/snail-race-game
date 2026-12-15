const { OUTCOME_TUNING } = require("../../../config/race-outcome-tuning");
const { RACE_PLANNER_CONSTRAINTS } = require("../../../config/race-planner-constraints");
const { RACE_PLANNER_DIVERSITY } = require("../../../config/race-planner-diversity");
const { RACE_PLANNER_GENERATION } = require("../../../config/race-planner-generation");
const { RACE_PLANNER_BASELINE_PROFILES } = require("../../../config/race-planner-baseline-profiles");
const { RACE_PLANNER_OVERRIDE } = require("../../../config/race-planner-override");
const { PLANNING_VERSION } = require("../types");

/**
 * Aggregated planner config for future planner entrypoints.
 *
 * Centralizing config imports here keeps planner modules independent from
 * root-level config file layout and makes profile-switching explicit.
 */
const RACE_PLANNER_CONFIG = {
  planningVersion: PLANNING_VERSION,
  outcome: {
    oddsTemperature: OUTCOME_TUNING.oddsTemperature,
    placingProbabilityGamma: OUTCOME_TUNING.placingProbabilityGamma,
  },
  constraints: {
    ...RACE_PLANNER_CONSTRAINTS,
  },
  diversity: {
    ...RACE_PLANNER_DIVERSITY,
  },
  generation: {
    ...RACE_PLANNER_GENERATION,
  },
  override: {
    ...RACE_PLANNER_OVERRIDE,
  },
};

module.exports = {
  RACE_PLANNER_CONFIG,
  RACE_PLANNER_BASELINE_PROFILES,
};
