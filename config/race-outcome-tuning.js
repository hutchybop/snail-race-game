/**
 * Server-side race outcome tuning.
 *
 * These values affect WHO wins and finish order probabilities.
 * The server scoring modules and controller use these settings.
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

  bookmakerMargin: 0.08,
  minDecimalOdds: 1.5,

  suitabilityWeights: {
    ground: 30,
    distance: 20,
    bend: 20,
    obstacle: 15,
    weather: 15,
  },
  groundProfiles: {
    firm: { firm: 0.6, speed: 0.2, accel: 0.2 },
    good: { good: 0.6, speed: 0.2, accel: 0.2 },
    soft: { soft: 0.7, stamina: 0.3 },
    heavy: { heavy: 0.6, stamina: 0.2, agility: 0.2 },
    muddy: { muddy: 0.6, stamina: 0.2, agility: 0.2 },
  },
};

// Inclusive upper bounds, checked in order. The fallback covers the last bucket.
// Ground labels and scoring use different comparisons and remain separate.
const RACE_LABEL_BUCKETS = {
  distance: { upperBounds: [[3, "Short"], [6, "Medium"]], fallback: "Long" },
  bends: { upperBounds: [[3, "Gentle"], [6, "Straight"], [8, "Multiple"]], fallback: "Sharp" },
  obstacle: { upperBounds: [[3, "Puddles"], [6, "Uneven"], [8, "Loose"]], fallback: "Flat" },
  weather: { upperBounds: [[4, "Dry"], [7, "Rain"]], fallback: "Windy" },
};

const getRaceBucketLabel = (trait, value) => {
  const { upperBounds, fallback } = RACE_LABEL_BUCKETS[trait];
  for (const [limit, label] of upperBounds) {
    if (value <= limit) return label;
  }
  return fallback;
};

module.exports = {
  OUTCOME_TUNING,
  getRaceBucketLabel,
};
