/**
 * Race slate fairness constraints for Phase 6 planner.
 *
 * Constraint categories:
 * - hard constraint: must pass for strict planning mode
 * - soft target: planner should prefer meeting it, but may miss it
 * - generation heuristic: affects search behavior, not validity by itself
 */
const RACE_PLANNER_CONSTRAINTS = {
  /**
   * Display-odds threshold used to mark a race as low-odds-favorite.
   * Lower => fewer races count as low-odds.
   * Higher => more races count as low-odds.
   * starter range: 1.8 - 2.4
   * baseline: 2.0
   * active value: 2.0
   * category: hard classification threshold
   */
  lowOddsFavoriteThreshold: 2.0,

  /**
   * Required minimum odds gap between favorite and second favorite
   * for a race to be marked dominant.
   * Lower => more races classify as dominant.
   * Higher => fewer races classify as dominant.
   * starter range: 2.0 - 4.0
   * baseline: 3.0
   * active value: 3.0
   * category: hard classification threshold
   */
  dominantGapThreshold: 3.0,

  /**
   * Preferred range for total low-odds races in a 10-race slate.
   * Lower minimum => planner may settle for fewer "favorite-heavy" races.
   * Higher minimum => planner pushes harder to include low-odds races.
   * starter range: min 0-2, max 1-3
   * baseline: min 1, max 2
   * active value: min 1, max 2
   * category: soft target
   */
  lowOddsTargetMin: 1,
  lowOddsTargetMax: 2,

  /**
   * Non-relaxed hard cap for low-odds races in a slate.
   * Lower => stricter cap, less favorite-heavy distribution.
   * Higher => allows more low-odds races.
   * starter range: 1 - 3
   * baseline: 2
   * active value: 2
   * category: hard constraint
   */
  lowOddsHardMax: 2,

  /**
   * Preferred range for dominant races in a 10-race slate.
   * Lower minimum => planner can accept fewer dominant races.
   * Higher minimum => planner seeks more dominant-race presence.
   * starter range: min 0-2, max 1-3
   * baseline: min 1, max 2
   * active value: min 1, max 2
   * category: soft target
   */
  dominantTargetMin: 1,
  dominantTargetMax: 2,

  /**
   * Non-relaxed hard cap for dominant races in a slate.
   * Lower => stricter cap on highly imbalanced races.
   * Higher => allows more dominant races.
   * starter range: 1 - 3
   * baseline: 2
   * active value: 2
   * category: hard constraint
   */
  dominantHardMax: 2,
};

module.exports = {
  RACE_PLANNER_CONSTRAINTS,
};
