const { classifyRaceByOdds } = require("../scoring/classify-race");
const { getBaseCourseKey } = require("../selectors/pick-course");
const { getSnailKey } = require("../selectors/pick-snails");
const { checkRaceHard } = require("./check-race");

const buildViolation = (code, message, details = {}) => ({
  code,
  message,
  details,
});

const countMapToObject = (map) =>
  [...map.entries()].reduce((acc, [key, value]) => {
    acc[key] = value;
    return acc;
  }, {});

const computeSlateHardMetrics = (races, config) => {
  const baseCourseCounts = new Map();
  const snailAppearanceCounts = new Map();
  const raceChecks = races.map((race, raceIndex) => ({
    raceIndex,
    result: checkRaceHard(race, {
      snailsPerRace: config.diversity.snailsPerRace,
    }),
  }));

  let dominantCount = 0;
  let lowOddsNonDominantCount = 0;

  races.forEach((race) => {
    const baseCourseKey = getBaseCourseKey(race?.course);
    if (baseCourseKey) {
      baseCourseCounts.set(baseCourseKey, (baseCourseCounts.get(baseCourseKey) ?? 0) + 1);
    }

    (race?.snails ?? []).forEach((snail) => {
      const snailKey = getSnailKey(snail);
      if (!snailKey) return;
      snailAppearanceCounts.set(snailKey, (snailAppearanceCounts.get(snailKey) ?? 0) + 1);
    });

    const classification = classifyRaceByOdds(race?.snails ?? [], config.constraints);
    if (classification.isDominantRace) {
      dominantCount += 1;
    } else if (classification.isLowOddsFavoriteRace) {
      lowOddsNonDominantCount += 1;
    }
  });

  const lowOddsTotalCount = dominantCount + lowOddsNonDominantCount;
  const uniqueBaseCourseCount = baseCourseCounts.size;
  const uniqueSnailsPerGame = snailAppearanceCounts.size;
  const maxAppearancesPerSnail = Math.max(0, ...snailAppearanceCounts.values());

  return {
    raceChecks,
    dominantCount,
    lowOddsNonDominantCount,
    lowOddsTotalCount,
    uniqueBaseCourseCount,
    baseCourseCounts,
    uniqueSnailsPerGame,
    maxAppearancesPerSnail,
    snailAppearanceCounts,
  };
};

const checkSlateHard = (races, config) => {
  const violations = [];
  const metrics = computeSlateHardMetrics(races, config);

  if (races.length !== config.generation.racesPerSlate) {
    violations.push(
      buildViolation(
        "SLATE_INVALID_RACE_COUNT",
        `Slate must include exactly ${config.generation.racesPerSlate} races.`,
        { expected: config.generation.racesPerSlate, actual: races.length }
      )
    );
  }

  metrics.raceChecks.forEach(({ raceIndex, result }) => {
    result.violations.forEach((violation) => {
      violations.push({
        ...violation,
        details: { ...violation.details, raceIndex },
      });
    });
  });

  if (metrics.uniqueBaseCourseCount < config.diversity.requiredDistinctBaseCourses) {
    violations.push(
      buildViolation(
        "SLATE_BASE_COURSE_DIVERSITY_TOO_LOW",
        "Slate must represent all required distinct base courses.",
        {
          required: config.diversity.requiredDistinctBaseCourses,
          actual: metrics.uniqueBaseCourseCount,
        }
      )
    );
  }

  const baseCourseOverages = [...metrics.baseCourseCounts.entries()].filter(
    ([, count]) => count > config.diversity.maxPerBaseCourse
  );
  if (baseCourseOverages.length) {
    violations.push(
      buildViolation(
        "SLATE_BASE_COURSE_MAX_EXCEEDED",
        "Slate exceeds max races per base course.",
        {
          maxPerBaseCourse: config.diversity.maxPerBaseCourse,
          overages: baseCourseOverages.map(([baseCourseKey, count]) => ({
            baseCourseKey,
            count,
          })),
        }
      )
    );
  }

  if (metrics.lowOddsTotalCount > config.constraints.lowOddsHardMax) {
    violations.push(
      buildViolation("SLATE_LOW_ODDS_HARD_MAX_EXCEEDED", "Low-odds race hard max exceeded.", {
        hardMax: config.constraints.lowOddsHardMax,
        actual: metrics.lowOddsTotalCount,
      })
    );
  }

  if (metrics.dominantCount > config.constraints.dominantHardMax) {
    violations.push(
      buildViolation("SLATE_DOMINANT_HARD_MAX_EXCEEDED", "Dominant race hard max exceeded.", {
        hardMax: config.constraints.dominantHardMax,
        actual: metrics.dominantCount,
      })
    );
  }

  if (metrics.dominantCount > metrics.lowOddsTotalCount) {
    violations.push(
      buildViolation(
        "SLATE_DOMINANT_LOW_ODDS_OVERLAP_INVALID",
        "Dominant races must be a subset of total low-odds races."
      )
    );
  }

  if (metrics.maxAppearancesPerSnail > config.diversity.maxAppearancesPerSnail) {
    violations.push(
      buildViolation(
        "SLATE_MAX_APPEARANCES_PER_SNAIL_EXCEEDED",
        "A snail appears in too many races.",
        {
          hardMax: config.diversity.maxAppearancesPerSnail,
          actual: metrics.maxAppearancesPerSnail,
        }
      )
    );
  }

  if (metrics.uniqueSnailsPerGame < config.diversity.minUniqueSnailsPerGameHard) {
    violations.push(
      buildViolation(
        "SLATE_UNIQUE_SNAILS_BELOW_HARD_MIN",
        "Slate does not meet hard minimum unique snails.",
        {
          hardMin: config.diversity.minUniqueSnailsPerGameHard,
          actual: metrics.uniqueSnailsPerGame,
        }
      )
    );
  }

  return {
    ok: violations.length === 0,
    violations,
    metrics: {
      ...metrics,
      baseCourseCounts: countMapToObject(metrics.baseCourseCounts),
      snailAppearanceCounts: countMapToObject(metrics.snailAppearanceCounts),
    },
  };
};

module.exports = {
  checkSlateHard,
  computeSlateHardMetrics,
};
