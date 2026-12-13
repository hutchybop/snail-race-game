const { buildRaceCandidate } = require("./build-race-candidate");
const { checkSlateHard, computeSlateHardMetrics } = require("../constraints/check-slate-hard");
const { scoreSlateSoft } = require("../constraints/score-slate-soft");

const MAX_RACE_CANDIDATE_RETRIES = 60;

const violatesPartialHardCaps = (races, config) => {
  const metrics = computeSlateHardMetrics(races, config);
  const baseCourseOverages = [...metrics.baseCourseCounts.values()].some(
    (count) => count > config.diversity.maxPerBaseCourse
  );
  return (
    baseCourseOverages ||
    metrics.lowOddsTotalCount > config.constraints.lowOddsHardMax ||
    metrics.dominantCount > config.constraints.dominantHardMax ||
    metrics.maxAppearancesPerSnail > config.diversity.maxAppearancesPerSnail
  );
};

const buildSlateAttempt = (
  {
    courses,
    raceConditions,
    snails,
  },
  {
    config,
    runtime = {},
    rng = Math.random,
  }
) => {
  const races = [];

  for (let raceNumber = 1; raceNumber <= config.generation.racesPerSlate; raceNumber += 1) {
    let raceCandidate = null;
    for (let candidateTry = 0; candidateTry < MAX_RACE_CANDIDATE_RETRIES; candidateTry += 1) {
      const candidate = buildRaceCandidate(
        {
          raceNumber,
          plannedRaces: races,
          courses,
          raceConditions,
          snails,
        },
        {
          config,
          runtime,
          rng,
        }
      );

      if (!candidate) continue;
      if (violatesPartialHardCaps([...races, candidate], config)) continue;
      raceCandidate = candidate;
      break;
    }

    if (!raceCandidate) {
      return {
        ok: false,
        races,
        hardCheck: {
          ok: false,
          violations: [
            {
              code: "SLATE_CANDIDATE_BUILD_FAILED",
              message: "Unable to build race candidate under current selector constraints.",
              details: {
                raceNumber,
              },
            },
          ],
          metrics: null,
        },
        softScore: null,
      };
    }

    races.push(raceCandidate);
  }

  const hardCheck = checkSlateHard(races, config);
  const softScore = scoreSlateSoft(races, config, runtime.softScoring);

  return {
    ok: hardCheck.ok,
    races,
    hardCheck,
    softScore,
  };
};

module.exports = {
  buildSlateAttempt,
};
