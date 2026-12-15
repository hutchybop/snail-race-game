/**
 * Shared planner contracts for Phase 6 modules.
 *
 * This file is intentionally runtime-light and JSDoc-first so all planner
 * modules can import one vocabulary in plain JavaScript.
 */

/**
 * Canonical race classification names from the contract.
 * - dominant is always a subset of low-odds in metric counters
 */
const RACE_CLASSIFICATION = {
  NORMAL: "normal",
  LOW_ODDS_NON_DOMINANT: "low-odds-non-dominant",
  DOMINANT: "dominant",
};

/**
 * Planning mode names used for strict path vs explicit override path.
 */
const PLANNING_MODE = {
  STRICT: "strict",
  RELAXED_OVERRIDE: "relaxed-override",
};

/**
 * Version marker used in signatures/telemetry.
 * Update when planner logic or normalized signature inputs change.
 */
const PLANNING_VERSION = "phase-06-race-slate-planner/v1";

/**
 * @typedef {"normal" | "low-odds-non-dominant" | "dominant"} RaceClassification
 */

/**
 * @typedef {"strict" | "relaxed-override"} PlanningMode
 */

/**
 * @typedef {Object} PlannerConstraintConfig
 * @property {number} lowOddsFavoriteThreshold
 * @property {number} dominantGapThreshold
 * @property {number} lowOddsTargetMin
 * @property {number} lowOddsTargetMax
 * @property {number} lowOddsHardMax
 * @property {number} dominantTargetMin
 * @property {number} dominantTargetMax
 * @property {number} dominantHardMax
 */

/**
 * @typedef {Object} PlannerDiversityConfig
 * @property {number} snailsPerRace
 * @property {number} requiredDistinctBaseCourses
 * @property {number} maxPerBaseCourse
 * @property {number} maxAppearancesPerSnail
 * @property {number} minUniqueSnailsPerGame
 * @property {number} minUniqueSnailsPerGameHard
 */

/**
 * @typedef {Object} PlannerGenerationConfig
 * @property {number} racesPerSlate
 * @property {number} maxStrictAttempts
 * @property {number} topAttemptPoolSize
 * @property {string[]} relaxationOrder
 */

/**
 * @typedef {Object} PlannerOutcomeConfig
 * @property {number} oddsTemperature
 * @property {number} placingProbabilityGamma
 */

/**
 * @typedef {Object} PlannerOverrideConfig
 * @property {string} plannerFlashCookieName
 * @property {string} relaxedOverrideTokenCookieName
 * @property {number} relaxedOverrideTokenTtlMs
 */

/**
 * @typedef {Object} PlannerConfig
 * @property {string} planningVersion
 * @property {PlannerOutcomeConfig} outcome
 * @property {PlannerConstraintConfig} constraints
 * @property {PlannerDiversityConfig} diversity
 * @property {PlannerGenerationConfig} generation
 * @property {PlannerOverrideConfig} override
 */

/**
 * @typedef {Object} RaceClassificationCounters
 * @property {number} dominantCount
 * @property {number} lowOddsNonDominantCount
 * @property {number} lowOddsTotalCount
 */

module.exports = {
  RACE_CLASSIFICATION,
  PLANNING_MODE,
  PLANNING_VERSION,
};
