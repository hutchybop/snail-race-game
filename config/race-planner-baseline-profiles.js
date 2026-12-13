const { OUTCOME_TUNING } = require("./race-outcome-tuning");
const { RACE_PLANNER_CONSTRAINTS } = require("./race-planner-constraints");
const { RACE_PLANNER_DIVERSITY } = require("./race-planner-diversity");
const { RACE_PLANNER_GENERATION } = require("./race-planner-generation");

/**
 * Optional preset profiles used for tuning experiments.
 *
 * IMPORTANT:
 * - "balanced" reflects current locked baseline values.
 * - The planner should load one profile (or direct config) in a single place.
 * - This file is data-only for now; behavior wiring lands in later phases.
 */
const RACE_PLANNER_BASELINE_PROFILES = {
  /**
   * Baseline profile aligned with the phase contract's validated values.
   */
  balanced: {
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
  },

  /**
   * Slightly stricter profile for experimentation.
   * Keeps all hard limits valid for current contract scope.
   */
  strict: {
    outcome: {
      oddsTemperature: OUTCOME_TUNING.oddsTemperature,
      placingProbabilityGamma: OUTCOME_TUNING.placingProbabilityGamma,
    },
    constraints: {
      ...RACE_PLANNER_CONSTRAINTS,
      lowOddsTargetMin: 2,
      dominantTargetMin: 1,
    },
    diversity: {
      ...RACE_PLANNER_DIVERSITY,
      minUniqueSnailsPerGame: 21,
    },
    generation: {
      ...RACE_PLANNER_GENERATION,
      maxStrictAttempts: 550,
    },
  },

  /**
   * More permissive profile for experimentation.
   * Keeps all hard limits valid for current contract scope.
   */
  chaotic: {
    outcome: {
      oddsTemperature: OUTCOME_TUNING.oddsTemperature,
      placingProbabilityGamma: OUTCOME_TUNING.placingProbabilityGamma,
    },
    constraints: {
      ...RACE_PLANNER_CONSTRAINTS,
      lowOddsTargetMin: 0,
      dominantTargetMin: 0,
    },
    diversity: {
      ...RACE_PLANNER_DIVERSITY,
      minUniqueSnailsPerGame: 19,
    },
    generation: {
      ...RACE_PLANNER_GENERATION,
      maxStrictAttempts: 250,
    },
  },
};

module.exports = {
  RACE_PLANNER_BASELINE_PROFILES,
};
