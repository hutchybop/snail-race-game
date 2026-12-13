/**
 * Planner generation settings for attempt loops, retries, and relaxation.
 *
 * These values do not define fairness/diversity validity directly.
 * They tune search behavior for finding a valid slate.
 */
const RACE_PLANNER_GENERATION = {
  /**
   * Hard-required races per slate attempt.
   * Lower => invalid relative to product contract.
   * Higher => invalid relative to product contract.
   * starter range: fixed at 10 for current product
   * baseline: 10
   * active value: 10
   * category: hard constraint
   */
  racesPerSlate: 10,

  /**
   * Maximum strict-mode slate attempts before planner fails explicitly.
   * Lower => faster failure, fewer compute cycles.
   * Higher => more chances to find a valid slate, more compute.
   * starter range: 100 - 1000
   * baseline: 400
   * active value: 400
   * category: generation heuristic
   */
  maxStrictAttempts: 400,

  /**
   * Number of top hard-valid attempts retained for soft-score comparison.
   * Lower => less candidate variety when selecting "best" slate.
   * Higher => better chance of high-quality soft-target fit, more memory/compute.
   * starter range: 5 - 30
   * baseline: 12
   * active value: 12
   * category: generation heuristic
   */
  topAttemptPoolSize: 12,

  /**
   * Maximum retries when a freshly planned slate collides with an already-used
   * signature at persistence time.
   * Lower => fail faster under heavy concurrency/collision pressure.
   * Higher => more chances to regenerate a unique slate before surfacing error.
   * starter range: 3 - 15
   * baseline: 8
   * active value: 8
   * category: generation heuristic
   */
  maxSlateSignatureCollisionRetries: 8,

  /**
   * Ordered strict-mode relaxation steps.
   * Applied only after strict attempts are exhausted.
   * Lower/earlier steps preserve behavior closer to baseline constraints.
   * Later steps permit wider acceptance to avoid dead-end generation.
   * starter range: keep current order unless profiling shows deadlocks
   * baseline: documented phase 6 order
   * active value: documented phase 6 order
   * category: generation heuristic
   */
  relaxationOrder: [
    "softenAdjacencyHeuristics",
    "softenDiversityWeights",
    "allowZeroDominantRaces",
    "allowZeroLowOddsRaces",
  ],
};

module.exports = {
  RACE_PLANNER_GENERATION,
};
