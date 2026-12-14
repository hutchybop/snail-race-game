/**
 * Server-side race outcome tuning.
 *
 * These values affect WHO wins and finish order probabilities.
 * They are read by controllers/home.js.
 *
 * Starter ranges:
 * - conservative (lower chaos / stronger favorites)
 * - medium (balanced)
 * - high chaos (more upsets)
 *
 * NOTE:
 * - "baseline" = reference values you can return to.
 * - "active value" should match the number currently set.
 */

// To change how strongly suitability affects the odds, adjust oddsTemperature.
// Lower it to widen the gap between favorites and outsiders; raise it to bring their odds closer together.
// placingProbabilityGamma controls how strongly the win probabilities influence finishing positions
// and does not change the quoted odds.

const OUTCOME_TUNING = {
  /**
   * Controls spread in win probabilities from suitability.
   * Lower => favorites stronger. Higher => flatter field.
   * conservative: 10
   * medium: 15
   * high chaos: 20
   * baseline: 12
   * active value: 12
   */
  oddsTemperature: 12,

  /**
   * Re-weighting strength for placement draws: weight = winProbability ^ gamma.
   * Higher => stronger runners place high more often.
   * Lower => more random placings/upsets.
   * conservative: 1.9
   * medium: 1.3
   * high chaos: 1.1
   * baseline: 1.8
   * active value: 2.0
   */
  placingProbabilityGamma: 2.0,

  /**
   * Minimum finish-time gap (ms) between adjacent placings in animation payload.
   * Larger => more spread at the line. Smaller => tighter pack finish.
   * conservative: 380
   * medium: 240
   * high chaos: 140
   * baseline: 300
   * active value: 300
   */
  animationMinGapMs: 180,

  /**
   * Portion of race duration used as target finish window near race end.
   * Used in getFinishTimeline: targetWindowMs = durationMs * finishWindowRatio.
   * Larger => field more spread near finish.
   * Smaller => tighter bunch near finish.
   * conservative: 0.26
   * medium: 0.18
   * high chaos: 0.12
   * baseline: 0.22
   * active value: 0.12
   */
  finishWindowRatio: 0.12,
};

module.exports = {
  OUTCOME_TUNING,
};
