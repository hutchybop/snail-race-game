const test = require("node:test");
const assert = require("node:assert/strict");

const { buildSlateAttempt } = require("../../../src/race-planner/planner/build-slate-attempt");
const { RACE_PLANNER_CONFIG } = require("../../../src/race-planner/config");
const { buildCatalogFixture, makeSeededRng } = require("../helpers/catalog-fixture");

test("buildSlateAttempt generates 10-race attempt and computes hard/soft outputs", () => {
  const catalog = buildCatalogFixture();
  const rng = makeSeededRng(101);

  const attempt = buildSlateAttempt(catalog, {
    config: RACE_PLANNER_CONFIG,
    runtime: {
      selectors: {
        avoidImmediateCourseRepeat: true,
        avoidImmediateSnailRepeat: true,
      },
    },
    rng,
  });

  assert.equal(attempt.races.length, 10);
  assert.ok(attempt.hardCheck);
  assert.ok(attempt.softScore);
  assert.equal(typeof attempt.ok, "boolean");
});
