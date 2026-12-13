const { getBaseCourseKey } = require("../selectors/pick-course");
const { getSnailKey } = require("../selectors/pick-snails");

const buildViolation = (code, message, details = {}) => ({
  code,
  message,
  details,
});

const checkRaceHard = (race, { snailsPerRace }) => {
  const violations = [];
  const snails = race?.snails ?? [];
  const snailKeys = snails.map(getSnailKey).filter(Boolean);
  const uniqueSnailKeys = new Set(snailKeys);
  const baseCourseKey = getBaseCourseKey(race?.course);

  if (!baseCourseKey) {
    violations.push(
      buildViolation("RACE_MISSING_BASE_COURSE_KEY", "Race must include a base course key.")
    );
  }

  if (snails.length !== snailsPerRace) {
    violations.push(
      buildViolation(
        "RACE_INVALID_SNAIL_COUNT",
        `Race must include exactly ${snailsPerRace} snails.`,
        { expected: snailsPerRace, actual: snails.length }
      )
    );
  }

  if (uniqueSnailKeys.size !== snails.length) {
    violations.push(
      buildViolation(
        "RACE_DUPLICATE_SNAIL_ENTRY",
        "Race snails must be unique within the same race.",
        { snailCount: snails.length, uniqueSnailCount: uniqueSnailKeys.size }
      )
    );
  }

  if (snailKeys.length !== snails.length) {
    violations.push(
      buildViolation(
        "RACE_MISSING_SNAIL_KEY",
        "Each race snail must have a stable key/id for planner constraints."
      )
    );
  }

  return {
    ok: violations.length === 0,
    violations,
    metrics: {
      snailCount: snails.length,
      uniqueSnailCount: uniqueSnailKeys.size,
      baseCourseKey,
    },
  };
};

module.exports = {
  checkRaceHard,
};
