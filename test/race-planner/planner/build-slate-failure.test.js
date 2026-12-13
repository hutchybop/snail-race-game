const test = require("node:test");
const assert = require("node:assert/strict");

const { buildSlate } = require("../../../src/race-planner/planner/build-slate");
const { RaceSlatePlanningError } = require("../../../src/race-planner/planner/race-slate-planning-error");
const { RACE_PLANNER_CONFIG } = require("../../../src/race-planner/config");
const { buildCatalogFixture, makeSeededRng } = require("../helpers/catalog-fixture");

test("buildSlate throws RaceSlatePlanningError for impossible strict config", () => {
  const catalog = buildCatalogFixture();
  const rng = makeSeededRng(2026);
  const impossibleConfig = {
    ...RACE_PLANNER_CONFIG,
    diversity: {
      ...RACE_PLANNER_CONFIG.diversity,
      requiredDistinctBaseCourses: 99,
    },
    generation: {
      ...RACE_PLANNER_CONFIG.generation,
      maxStrictAttempts: 2,
    },
  };

  assert.throws(
    () =>
      buildSlate(catalog, {
        config: impossibleConfig,
        rng,
      }),
    (error) =>
      error instanceof RaceSlatePlanningError &&
      error.code === "RACE_SLATE_BUILD_FAILED" &&
      Number.isFinite(error.details?.attemptsRan) &&
      Array.isArray(error.details?.topViolationSummaries)
  );
});
