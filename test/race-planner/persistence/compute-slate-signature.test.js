const test = require("node:test");
const assert = require("node:assert/strict");

const {
  computeSlateSignature,
  normalizeSlateForSignature,
} = require("../../../src/race-planner/persistence/compute-slate-signature");
const { buildValidSlateFixture } = require("../helpers/slate-fixture");

const PLANNING_VERSION = "phase-06-race-slate-planner/v1";
const OUTCOME = {
  oddsTemperature: 10,
  placingProbabilityGamma: 1.6,
};

test("computeSlateSignature is deterministic and order-stable for snail entries", () => {
  const races = buildValidSlateFixture();
  const shuffledSnails = races.map((race) => ({
    ...race,
    snails: [...race.snails].reverse(),
  }));

  const baseline = computeSlateSignature({
    races,
    planningVersion: PLANNING_VERSION,
    outcome: OUTCOME,
  });
  const reordered = computeSlateSignature({
    races: shuffledSnails,
    planningVersion: PLANNING_VERSION,
    outcome: OUTCOME,
  });

  assert.equal(reordered, baseline);
});

test("computeSlateSignature changes when normalized race inputs change", () => {
  const races = buildValidSlateFixture();
  const mutated = buildValidSlateFixture();
  mutated[0].conditions = {
    raw: {
      weather: 99,
      obstacle: 1,
    },
  };

  const baseline = computeSlateSignature({
    races,
    planningVersion: PLANNING_VERSION,
    outcome: OUTCOME,
  });
  const changedCondition = computeSlateSignature({
    races: mutated,
    planningVersion: PLANNING_VERSION,
    outcome: OUTCOME,
  });
  const changedVersion = computeSlateSignature({
    races,
    planningVersion: "phase-06-race-slate-planner/v2",
    outcome: OUTCOME,
  });

  assert.notEqual(changedCondition, baseline);
  assert.notEqual(changedVersion, baseline);
});

test("normalizeSlateForSignature includes planner/tuning marker metadata", () => {
  const races = buildValidSlateFixture();
  const normalized = normalizeSlateForSignature({
    races,
    planningVersion: PLANNING_VERSION,
    outcome: OUTCOME,
  });

  assert.equal(normalized.planningVersion, PLANNING_VERSION);
  assert.equal(normalized.outcomeTuning.oddsTemperature, 10);
  assert.equal(normalized.outcomeTuning.placingProbabilityGamma, 1.6);
  assert.equal(normalized.races.length, 10);
});
