const test = require("node:test");
const assert = require("node:assert/strict");

const { computeSlateMetrics } = require("../../../src/race-planner/telemetry/compute-slate-metrics");
const { RACE_PLANNER_CONFIG } = require("../../../src/race-planner/config");
const { PLANNING_MODE } = require("../../../src/race-planner/types");
const { buildValidSlateFixture } = require("../helpers/slate-fixture");

test("computeSlateMetrics reports fairness, course distribution, and snail diversity telemetry", () => {
  const slate = buildValidSlateFixture();

  const metrics = computeSlateMetrics(slate, RACE_PLANNER_CONFIG, {
    planningVersion: RACE_PLANNER_CONFIG.planningVersion,
    planningMode: PLANNING_MODE.STRICT,
    attemptsRan: 9,
    appliedRelaxationSteps: [],
  });

  assert.equal(metrics.planningVersion, RACE_PLANNER_CONFIG.planningVersion);
  assert.equal(metrics.planningMode, PLANNING_MODE.STRICT);
  assert.equal(metrics.raceCount, 10);
  assert.equal(metrics.snailsPerRace, 8);

  assert.equal(metrics.fairness.dominantCount, 1);
  assert.equal(metrics.fairness.lowOddsNonDominantCount, 1);
  assert.equal(metrics.fairness.lowOddsTotalCount, 2);
  assert.equal(metrics.fairness.dominantSubsetOfLowOdds, true);
  assert.equal(metrics.fairness.lowOddsShare, 0.2);
  assert.equal(metrics.fairness.dominantShare, 0.1);

  assert.equal(metrics.courseDistribution.uniqueBaseCourseCount, 6);
  assert.equal(metrics.courseDistribution.maxRacesOnSingleBaseCourse, 2);
  assert.equal(metrics.courseDistribution.immediateCourseRepeats, 0);

  assert.equal(metrics.snailDiversity.uniqueSnailsPerGame, 20);
  assert.equal(metrics.snailDiversity.maxAppearancesPerSnail, 4);
  assert.deepEqual(metrics.snailDiversity.appearanceHistogram, { 4: 20 });
});
