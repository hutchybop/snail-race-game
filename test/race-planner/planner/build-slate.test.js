const test = require("node:test");
const assert = require("node:assert/strict");

const { buildSlate } = require("../../../src/race-planner/planner/build-slate");
const { RACE_PLANNER_CONFIG } = require("../../../src/race-planner/config");
const { buildCatalogFixture, makeSeededRng } = require("../helpers/catalog-fixture");

test("buildSlate returns hard-valid planned slate with 10 races", () => {
  const catalog = buildCatalogFixture();
  const rng = makeSeededRng(2026);
  const config = {
    ...RACE_PLANNER_CONFIG,
    generation: {
      ...RACE_PLANNER_CONFIG.generation,
      maxStrictAttempts: 40,
    },
  };

  const result = buildSlate(catalog, {
    config,
    rng,
  });

  assert.equal(result.races.length, 10);
  assert.equal(result.hardCheck.ok, true);
  assert.equal(result.hardCheck.metrics.uniqueBaseCourseCount >= 6, true);
  assert.equal(result.hardCheck.metrics.lowOddsTotalCount <= 2, true);
  assert.equal(result.hardCheck.metrics.dominantCount <= 2, true);
  assert.equal(result.hardCheck.metrics.maxAppearancesPerSnail <= 4, true);
  assert.equal(result.hardCheck.metrics.uniqueSnailsPerGame >= 18, true);
  assert.equal(result.slateMetrics.fairness.lowOddsTotalCount <= 2, true);
  assert.equal(result.slateMetrics.courseDistribution.uniqueBaseCourseCount >= 6, true);
  assert.equal(result.slateMetrics.snailDiversity.maxAppearancesPerSnail <= 4, true);
});
