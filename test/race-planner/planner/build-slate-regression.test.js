const test = require("node:test");
const assert = require("node:assert/strict");

const { buildSlate } = require("../../../src/race-planner/planner/build-slate");
const { RACE_PLANNER_CONFIG } = require("../../../src/race-planner/config");
const { buildCatalogFixture, makeSeededRng } = require("../helpers/catalog-fixture");

test("regression: locked config + seeded RNG keeps expected planner metric outcomes", () => {
  const catalog = buildCatalogFixture();
  const rng = makeSeededRng(2026);
  const config = {
    ...RACE_PLANNER_CONFIG,
    outcome: {
      oddsTemperature: 10,
      placingProbabilityGamma: 1.6,
    },
    generation: {
      ...RACE_PLANNER_CONFIG.generation,
      maxStrictAttempts: 40,
    },
  };

  const result = buildSlate(catalog, { config, rng });
  const { slateMetrics } = result;

  assert.equal(result.hardCheck.ok, true);
  assert.equal(slateMetrics.fairness.lowOddsTotalCount, 2);
  assert.equal(slateMetrics.fairness.dominantCount, 1);
  assert.equal(slateMetrics.courseDistribution.uniqueBaseCourseCount, 6);
  assert.equal(slateMetrics.courseDistribution.maxRacesOnSingleBaseCourse, 2);
  assert.equal(slateMetrics.snailDiversity.uniqueSnailsPerGame, 26);
  assert.equal(slateMetrics.snailDiversity.maxAppearancesPerSnail, 4);
  assert.equal(slateMetrics.snailDiversity.repetitionConcentration, 0.0397);
  assert.deepEqual(slateMetrics.appliedRelaxationSteps, []);
});
