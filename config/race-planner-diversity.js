/**
 * Race slate diversity constraints for Phase 6 planner.
 *
 * Constraint categories:
 * - hard constraint: must pass for strict planning mode
 * - soft target: planner should prefer meeting it, but may miss it
 * - generation heuristic: affects search behavior, not validity by itself
 */
const RACE_PLANNER_DIVERSITY = {
  /**
   * Number of entrants per race in the planned slate.
   * Lower => less combinatoric variety and shorter cards.
   * Higher => more variety and wider race fields.
   * starter range: 6 - 10
   * baseline: 8
   * active value: 8
   * category: hard constraint
   */
  snailsPerRace: 8,

  /**
   * Required count of distinct base courses across one 10-race slate.
   * Lower => allows repeating fewer course identities.
   * Higher => forces broader course coverage.
   * starter range: 4 - 6
   * baseline: 6
   * active value: 6
   * category: hard constraint
   */
  requiredDistinctBaseCourses: 6,

  /**
   * Maximum races that can use the same base course key in a slate.
   * Lower => less concentration on one course identity.
   * Higher => allows more repetition.
   * starter range: 2 - 4
   * baseline: 3
   * active value: 3
   * category: hard constraint
   */
  maxPerBaseCourse: 3,

  /**
   * Maximum appearances per snail across the full 10-race slate.
   * Lower => wider rotation, less repeated entrants.
   * Higher => allows more repeated top snails.
   * starter range: 3 - 5
   * baseline: 4
   * active value: 4
   * category: hard constraint
   */
  maxAppearancesPerSnail: 4,

  /**
   * Preferred minimum unique snails represented in one game.
   * Lower => planner accepts narrower roster usage.
   * Higher => planner biases toward broader participation.
   * starter range: 18 - 22
   * baseline: 20
   * active value: 20
   * category: soft target
   */
  minUniqueSnailsPerGame: 20,

  /**
   * Non-relaxed hard minimum unique snails represented in one game.
   * Lower => easier planner feasibility.
   * Higher => stronger diversity guarantee.
   * starter range: 16 - 20
   * baseline: 18
   * active value: 18
   * category: hard constraint
   */
  minUniqueSnailsPerGameHard: 18,
};

module.exports = {
  RACE_PLANNER_DIVERSITY,
};
