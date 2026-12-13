const { computeSlateHardMetrics } = require("../constraints/check-slate-hard");
const {
  countImmediateCourseRepeats,
  computeRepetitionConcentration,
} = require("../constraints/score-slate-soft");

const roundTo4 = (value) => Math.round(value * 10000) / 10000;

const buildAppearanceHistogram = (snailAppearanceCounts) => {
  const histogram = {};
  Object.values(snailAppearanceCounts).forEach((appearanceCount) => {
    const key = String(appearanceCount);
    histogram[key] = (histogram[key] ?? 0) + 1;
  });
  return histogram;
};

const toPlainObject = (value) => {
  if (!value) return {};
  if (typeof value.entries === "function") {
    return Object.fromEntries(value.entries());
  }
  return { ...value };
};

const computeSlateMetrics = (
  races,
  config,
  {
    planningVersion = null,
    planningMode = null,
    attemptsRan = null,
    appliedRelaxationSteps = [],
    hardMetrics = null,
    softScore = null,
  } = {}
) => {
  const metrics = hardMetrics || computeSlateHardMetrics(races, config);
  const raceCount = races.length;
  const snailAppearanceCounts = toPlainObject(metrics.snailAppearanceCounts);
  const baseCourseCounts = toPlainObject(metrics.baseCourseCounts);
  const maxRacesOnSingleBaseCourse = Math.max(0, ...Object.values(baseCourseCounts));
  const immediateCourseRepeats = countImmediateCourseRepeats(races);
  const repetitionConcentration = computeRepetitionConcentration(snailAppearanceCounts);

  return {
    planningVersion,
    planningMode,
    attemptsRan,
    appliedRelaxationSteps: [...appliedRelaxationSteps],
    raceCount,
    snailsPerRace: config.diversity.snailsPerRace,
    fairness: {
      dominantCount: metrics.dominantCount,
      lowOddsNonDominantCount: metrics.lowOddsNonDominantCount,
      lowOddsTotalCount: metrics.lowOddsTotalCount,
      dominantShare: raceCount ? roundTo4(metrics.dominantCount / raceCount) : 0,
      lowOddsShare: raceCount ? roundTo4(metrics.lowOddsTotalCount / raceCount) : 0,
      thresholds: {
        lowOddsFavoriteThreshold: config.constraints.lowOddsFavoriteThreshold,
        dominantGapThreshold: config.constraints.dominantGapThreshold,
      },
      hardCaps: {
        lowOddsHardMax: config.constraints.lowOddsHardMax,
        dominantHardMax: config.constraints.dominantHardMax,
      },
      targets: {
        lowOddsTargetMin: config.constraints.lowOddsTargetMin,
        lowOddsTargetMax: config.constraints.lowOddsTargetMax,
        dominantTargetMin: config.constraints.dominantTargetMin,
        dominantTargetMax: config.constraints.dominantTargetMax,
      },
      dominantSubsetOfLowOdds: metrics.dominantCount <= metrics.lowOddsTotalCount,
    },
    courseDistribution: {
      requiredDistinctBaseCourses: config.diversity.requiredDistinctBaseCourses,
      maxPerBaseCourse: config.diversity.maxPerBaseCourse,
      uniqueBaseCourseCount: metrics.uniqueBaseCourseCount,
      maxRacesOnSingleBaseCourse,
      immediateCourseRepeats,
      baseCourseCounts,
    },
    snailDiversity: {
      targetMinUniqueSnailsPerGame: config.diversity.minUniqueSnailsPerGame,
      hardMinUniqueSnailsPerGame: config.diversity.minUniqueSnailsPerGameHard,
      hardMaxAppearancesPerSnail: config.diversity.maxAppearancesPerSnail,
      uniqueSnailsPerGame: metrics.uniqueSnailsPerGame,
      maxAppearancesPerSnail: metrics.maxAppearancesPerSnail,
      repetitionConcentration: roundTo4(repetitionConcentration),
      appearanceHistogram: buildAppearanceHistogram(snailAppearanceCounts),
      snailAppearanceCounts,
    },
    softScore: softScore
      ? {
          score: softScore.score,
          penalties: { ...softScore.penalties },
        }
      : null,
  };
};

const summarizeSlateMetricsForLog = (slateMetrics = null) => {
  if (!slateMetrics) return null;
  if (slateMetrics.fairness && slateMetrics.courseDistribution && slateMetrics.snailDiversity) {
    return {
      raceCount: slateMetrics.raceCount,
      dominantCount: slateMetrics.fairness.dominantCount,
      lowOddsTotalCount: slateMetrics.fairness.lowOddsTotalCount,
      uniqueBaseCourseCount: slateMetrics.courseDistribution.uniqueBaseCourseCount,
      maxRacesOnSingleBaseCourse: slateMetrics.courseDistribution.maxRacesOnSingleBaseCourse,
      uniqueSnailsPerGame: slateMetrics.snailDiversity.uniqueSnailsPerGame,
      maxAppearancesPerSnail: slateMetrics.snailDiversity.maxAppearancesPerSnail,
      immediateCourseRepeats: slateMetrics.courseDistribution.immediateCourseRepeats,
      repetitionConcentration: slateMetrics.snailDiversity.repetitionConcentration,
    };
  }

  return {
    dominantCount: slateMetrics.dominantCount,
    lowOddsTotalCount: slateMetrics.lowOddsTotalCount,
    uniqueBaseCourseCount: slateMetrics.uniqueBaseCourseCount,
    uniqueSnailsPerGame: slateMetrics.uniqueSnailsPerGame,
    maxAppearancesPerSnail: slateMetrics.maxAppearancesPerSnail,
  };
};

module.exports = {
  computeSlateMetrics,
  summarizeSlateMetricsForLog,
};
