const test = require("node:test");
const assert = require("node:assert/strict");

const { buildRaceCandidate } = require("../../../src/race-planner/planner/build-race-candidate");
const { RACE_PLANNER_CONFIG } = require("../../../src/race-planner/config");
const { buildCatalogFixture, makeSeededRng } = require("../helpers/catalog-fixture");

test("buildRaceCandidate creates one race snapshot with expected shape", () => {
  const catalog = buildCatalogFixture();
  const rng = makeSeededRng(42);

  const race = buildRaceCandidate(
    {
      raceNumber: 1,
      plannedRaces: [],
      courses: catalog.courses,
      raceConditions: catalog.raceConditions,
      snails: catalog.snails,
    },
    {
      config: RACE_PLANNER_CONFIG,
      runtime: {
        selectors: {
          avoidImmediateCourseRepeat: true,
          avoidImmediateSnailRepeat: true,
        },
      },
      rng,
    }
  );

  assert.ok(race);
  assert.equal(race.raceNumber, 1);
  assert.equal(race.snails.length, 8);
  assert.equal(new Set(race.snails.map((snail) => snail.race_number)).size, 8);
  assert.ok(race.course.baseCourseKey);
  assert.ok(race.course.raw);
  assert.ok(race.conditions.raw);
  assert.equal(typeof race.stableAuction.appears, "boolean");
});
