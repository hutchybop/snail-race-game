const { buildSlateAttempt } = require("./build-slate-attempt");
const {
  applyRelaxationPolicy,
  getRelaxationSteps,
} = require("../constraints/relaxation-policy");
const { RaceSlatePlanningError } = require("./race-slate-planning-error");
const { computeSlateMetrics } = require("../telemetry/compute-slate-metrics");

const summarizeViolations = (violations = []) =>
  violations.reduce((acc, violation) => {
    const code = violation.code || "UNKNOWN";
    acc[code] = (acc[code] ?? 0) + 1;
    return acc;
  }, {});

const buildSlate = (
  {
    courses,
    raceConditions,
    snails,
  },
  {
    config,
    rng = Math.random,
  }
) => {
  if (!courses?.length || !raceConditions?.length || !snails?.length) {
    throw new Error("Planner requires non-empty courses, race conditions, and snails catalog.");
  }

  const relaxationSteps = getRelaxationSteps(config.generation);
  const maxRelaxationStages = relaxationSteps.length;
  let bestValidAttempt = null;
  const hardInvalidViolationCounts = {};
  let attemptsRan = 0;

  for (
    let completedRelaxationCount = 0;
    completedRelaxationCount <= maxRelaxationStages;
    completedRelaxationCount += 1
  ) {
    const relaxation = applyRelaxationPolicy(config, { completedRelaxationCount });

    for (let i = 0; i < config.generation.maxStrictAttempts; i += 1) {
      attemptsRan += 1;
      const attempt = buildSlateAttempt(
        {
          courses,
          raceConditions,
          snails,
        },
        {
          config: relaxation.config,
          runtime: relaxation.config.runtime,
          rng,
        }
      );

      if (!attempt.ok) {
        const counts = summarizeViolations(attempt.hardCheck?.violations);
        Object.entries(counts).forEach(([code, count]) => {
          hardInvalidViolationCounts[code] = (hardInvalidViolationCounts[code] ?? 0) + count;
        });
        continue;
      }

      if (
        !bestValidAttempt ||
        attempt.softScore.score > bestValidAttempt.softScore.score
      ) {
        bestValidAttempt = {
          ...attempt,
          appliedRelaxationSteps: relaxation.appliedSteps,
        };
      }
    }

    if (bestValidAttempt) break;
  }

  if (!bestValidAttempt) {
    const topViolationSummaries = Object.entries(hardInvalidViolationCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([code, count]) => ({ code, count }));

    throw new RaceSlatePlanningError(
      "Unable to build a hard-valid race slate within configured attempt budget.",
      {
        code: "RACE_SLATE_BUILD_FAILED",
        details: {
          attemptsRan,
          hardInvalidViolationCounts,
          topViolationSummaries,
          configSnapshot: {
            constraints: { ...config.constraints },
            diversity: { ...config.diversity },
            generation: { ...config.generation },
            outcome: { ...config.outcome },
          },
        },
      }
    );
  }

  return {
    races: bestValidAttempt.races,
    hardCheck: bestValidAttempt.hardCheck,
    softScore: bestValidAttempt.softScore,
    attemptsRan,
    appliedRelaxationSteps: bestValidAttempt.appliedRelaxationSteps,
    slateMetrics: computeSlateMetrics(bestValidAttempt.races, config, {
      planningVersion: config.planningVersion ?? null,
      attemptsRan,
      appliedRelaxationSteps: bestValidAttempt.appliedRelaxationSteps,
      hardMetrics: bestValidAttempt.hardCheck.metrics,
      softScore: bestValidAttempt.softScore,
    }),
  };
};

module.exports = {
  buildSlate,
};
