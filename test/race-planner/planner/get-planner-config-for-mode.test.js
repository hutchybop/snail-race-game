const test = require("node:test");
const assert = require("node:assert/strict");

const { RACE_PLANNER_CONFIG } = require("../../../src/race-planner/config");
const { PLANNING_MODE } = require("../../../src/race-planner/types");
const {
  getPlannerConfigForMode,
} = require("../../../src/race-planner/planner/get-planner-config-for-mode");

test("strict mode preserves hard caps", () => {
  const strictConfig = getPlannerConfigForMode(RACE_PLANNER_CONFIG, PLANNING_MODE.STRICT);

  assert.equal(strictConfig.constraints.lowOddsHardMax, 2);
  assert.equal(strictConfig.constraints.dominantHardMax, 2);
  assert.equal(strictConfig.diversity.maxAppearancesPerSnail, 4);
  assert.equal(strictConfig.diversity.minUniqueSnailsPerGameHard, 18);
});

test("relaxed-override mode bypasses only allowed strict hard caps", () => {
  const relaxedConfig = getPlannerConfigForMode(
    RACE_PLANNER_CONFIG,
    PLANNING_MODE.RELAXED_OVERRIDE
  );

  assert.equal(relaxedConfig.generation.racesPerSlate, 10);
  assert.equal(relaxedConfig.diversity.snailsPerRace, 8);
  assert.equal(relaxedConfig.diversity.requiredDistinctBaseCourses, 6);
  assert.equal(relaxedConfig.diversity.maxPerBaseCourse, 3);

  assert.equal(relaxedConfig.constraints.lowOddsHardMax > 2, true);
  assert.equal(relaxedConfig.constraints.dominantHardMax > 2, true);
  assert.equal(relaxedConfig.diversity.maxAppearancesPerSnail > 4, true);
  assert.equal(relaxedConfig.diversity.minUniqueSnailsPerGameHard, 0);
});
