const { createHash } = require("node:crypto");
const { getBaseCourseKey } = require("../selectors/pick-course");
const { getSnailKey } = require("../selectors/pick-snails");

const getConditionVariantKey = (conditions = {}) => {
  const obstacle = conditions?.raw?.obstacle ?? conditions?.obstacle ?? "";
  const weather = conditions?.raw?.weather ?? conditions?.weather ?? "";
  return `weather:${String(weather).trim()}|obstacle:${String(obstacle).trim()}`;
};

const getSortedRaceIndices = (races = []) =>
  [...races]
    .map((race, index) => ({
      race,
      raceNumber: Number.isFinite(race?.raceNumber) ? race.raceNumber : index + 1,
    }))
    .sort((a, b) => a.raceNumber - b.raceNumber);

const normalizeSlateForSignature = ({ races = [], planningVersion, outcome = {} }) => ({
  planningVersion,
  outcomeTuning: {
    oddsTemperature: outcome.oddsTemperature,
    placingProbabilityGamma: outcome.placingProbabilityGamma,
  },
  races: getSortedRaceIndices(races).map(({ race, raceNumber }) => ({
    raceNumber,
    baseCourseKey: getBaseCourseKey(race?.course),
    conditionVariantKey: getConditionVariantKey(race?.conditions),
    snailKeys: (race?.snails ?? []).map(getSnailKey).filter(Boolean).sort(),
  })),
});

const computeSlateSignature = ({ races, planningVersion, outcome }) => {
  const normalized = normalizeSlateForSignature({
    races,
    planningVersion,
    outcome,
  });

  return createHash("sha256").update(JSON.stringify(normalized)).digest("hex");
};

module.exports = {
  computeSlateSignature,
  normalizeSlateForSignature,
};
