const test = require("node:test");
const assert = require("node:assert/strict");

const { RACE_PLANNER_CONFIG } = require("../../../src/race-planner/config");
const { scoreSlateSoft } = require("../../../src/race-planner/constraints/score-slate-soft");
const {
  RELAXATION_STEP,
  getRelaxationSteps,
  getAppliedRelaxationSteps,
  applyRelaxationPolicy,
} = require("../../../src/race-planner/constraints/relaxation-policy");
const { buildValidSlateFixture } = require("../helpers/slate-fixture");

const clone = (value) => JSON.parse(JSON.stringify(value));

test("scoreSlateSoft consistently ranks better slate over worse slate", () => {
  const better = buildValidSlateFixture();
  const worse = clone(better);

  worse.forEach((race) => {
    race.snails[0].odds = 2.7;
    race.snails[1].odds = 3.0;
  });
  worse[1].course.baseCourseKey = worse[0].course.baseCourseKey;
  worse[3].course.baseCourseKey = worse[2].course.baseCourseKey;
  worse[5].course.baseCourseKey = worse[4].course.baseCourseKey;

  const betterScore = scoreSlateSoft(better, RACE_PLANNER_CONFIG);
  const worseScore = scoreSlateSoft(worse, RACE_PLANNER_CONFIG);

  assert.ok(betterScore.score > worseScore.score);
});

test("relaxation steps follow explicit configured order", () => {
  const steps = getRelaxationSteps(RACE_PLANNER_CONFIG.generation);
  assert.deepEqual(steps, [
    RELAXATION_STEP.SOFTEN_ADJACENCY_HEURISTICS,
    RELAXATION_STEP.SOFTEN_DIVERSITY_WEIGHTS,
    RELAXATION_STEP.ALLOW_ZERO_DOMINANT_RACES,
    RELAXATION_STEP.ALLOW_ZERO_LOW_ODDS_RACES,
  ]);
});

test("relaxation steps are bounded by configured step count", () => {
  const steps = getAppliedRelaxationSteps(RACE_PLANNER_CONFIG.generation, 999);
  assert.equal(steps.length, getRelaxationSteps(RACE_PLANNER_CONFIG.generation).length);
});

test("applyRelaxationPolicy only relaxes intended soft targets and heuristics", () => {
  const output = applyRelaxationPolicy(RACE_PLANNER_CONFIG, {
    completedRelaxationCount: 4,
  });

  assert.equal(output.config.constraints.dominantTargetMin, 0);
  assert.equal(output.config.constraints.lowOddsTargetMin, 0);

  assert.equal(
    output.config.constraints.dominantHardMax,
    RACE_PLANNER_CONFIG.constraints.dominantHardMax
  );
  assert.equal(
    output.config.constraints.lowOddsHardMax,
    RACE_PLANNER_CONFIG.constraints.lowOddsHardMax
  );
  assert.equal(
    output.config.diversity.maxAppearancesPerSnail,
    RACE_PLANNER_CONFIG.diversity.maxAppearancesPerSnail
  );
  assert.equal(
    output.config.diversity.minUniqueSnailsPerGameHard,
    RACE_PLANNER_CONFIG.diversity.minUniqueSnailsPerGameHard
  );
});
