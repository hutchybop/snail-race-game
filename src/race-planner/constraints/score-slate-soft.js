const { computeSlateHardMetrics } = require("./check-slate-hard");

const SOFT_SCORE_WEIGHTS = {
  lowOddsTargetMiss: 120,
  dominantTargetMiss: 120,
  uniqueSnailsShortfall: 18,
  repetitionConcentration: 180,
  immediateCourseRepeat: 35,
};

const distanceFromRange = (value, min, max) => {
  if (value < min) return min - value;
  if (value > max) return value - max;
  return 0;
};

const computeRepetitionConcentration = (snailAppearanceCounts) => {
  const counts = Object.values(snailAppearanceCounts);
  const total = counts.reduce((sum, count) => sum + count, 0);
  if (!total) return 0;
  return counts.reduce((sum, count) => {
    const share = count / total;
    return sum + share * share;
  }, 0);
};

const countImmediateCourseRepeats = (races = []) => {
  let repeats = 0;
  for (let i = 1; i < races.length; i += 1) {
    const current = races[i]?.course?.baseCourseKey ?? races[i]?.course?.name;
    const previous = races[i - 1]?.course?.baseCourseKey ?? races[i - 1]?.course?.name;
    if (current && previous && current === previous) repeats += 1;
  }
  return repeats;
};

const scoreSlateSoft = (races, config, options = {}) => {
  const metrics = computeSlateHardMetrics(races, config);
  const relaxedWeightScale = Number(options.relaxedDiversityWeightScale) || 1;

  const lowOddsDistance = distanceFromRange(
    metrics.lowOddsTotalCount,
    config.constraints.lowOddsTargetMin,
    config.constraints.lowOddsTargetMax
  );
  const dominantDistance = distanceFromRange(
    metrics.dominantCount,
    config.constraints.dominantTargetMin,
    config.constraints.dominantTargetMax
  );
  const uniqueSnailsShortfall = Math.max(
    0,
    config.diversity.minUniqueSnailsPerGame - metrics.uniqueSnailsPerGame
  );
  const repetitionConcentration = computeRepetitionConcentration(
    Object.fromEntries(metrics.snailAppearanceCounts.entries())
  );
  const immediateCourseRepeats = countImmediateCourseRepeats(races);

  const penalties = {
    lowOddsTargetMiss: lowOddsDistance * SOFT_SCORE_WEIGHTS.lowOddsTargetMiss,
    dominantTargetMiss: dominantDistance * SOFT_SCORE_WEIGHTS.dominantTargetMiss,
    uniqueSnailsShortfall:
      uniqueSnailsShortfall *
      SOFT_SCORE_WEIGHTS.uniqueSnailsShortfall *
      relaxedWeightScale,
    repetitionConcentration:
      repetitionConcentration *
      SOFT_SCORE_WEIGHTS.repetitionConcentration *
      100 *
      relaxedWeightScale,
    immediateCourseRepeat:
      immediateCourseRepeats * SOFT_SCORE_WEIGHTS.immediateCourseRepeat,
  };

  const totalPenalty = Object.values(penalties).reduce((sum, value) => sum + value, 0);

  return {
    score: -totalPenalty,
    penalties,
    metrics: {
      lowOddsTotalCount: metrics.lowOddsTotalCount,
      dominantCount: metrics.dominantCount,
      uniqueSnailsPerGame: metrics.uniqueSnailsPerGame,
      immediateCourseRepeats,
      repetitionConcentration,
    },
  };
};

module.exports = {
  scoreSlateSoft,
  countImmediateCourseRepeats,
  computeRepetitionConcentration,
};
