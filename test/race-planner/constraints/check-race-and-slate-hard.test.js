const test = require("node:test");
const assert = require("node:assert/strict");

const { checkRaceHard } = require("../../../src/race-planner/constraints/check-race");
const { checkSlateHard } = require("../../../src/race-planner/constraints/check-slate-hard");
const { RACE_PLANNER_CONFIG } = require("../../../src/race-planner/config");
const { buildValidSlateFixture } = require("../helpers/slate-fixture");

const clone = (value) => JSON.parse(JSON.stringify(value));
const getCodes = (result) => result.violations.map((violation) => violation.code);

test("checkRaceHard passes valid race", () => {
  const race = buildValidSlateFixture()[0];
  const result = checkRaceHard(race, {
    snailsPerRace: RACE_PLANNER_CONFIG.diversity.snailsPerRace,
  });
  assert.equal(result.ok, true);
  assert.equal(result.violations.length, 0);
});

test("checkRaceHard fails deterministic codes on invalid race", () => {
  const race = clone(buildValidSlateFixture()[0]);
  race.course.baseCourseKey = "";
  race.snails = race.snails.slice(0, 7);
  race.snails.push({ ...race.snails[0] });

  const result = checkRaceHard(race, {
    snailsPerRace: RACE_PLANNER_CONFIG.diversity.snailsPerRace,
  });

  assert.equal(result.ok, false);
  assert.deepEqual(getCodes(result), [
    "RACE_MISSING_BASE_COURSE_KEY",
    "RACE_DUPLICATE_SNAIL_ENTRY",
  ]);
});

test("checkSlateHard passes valid fixture and keeps overlap counters consistent", () => {
  const slate = buildValidSlateFixture();
  const result = checkSlateHard(slate, RACE_PLANNER_CONFIG);

  assert.equal(result.ok, true);
  assert.equal(result.violations.length, 0);
  assert.equal(
    result.metrics.lowOddsTotalCount,
    result.metrics.dominantCount + result.metrics.lowOddsNonDominantCount
  );
});

test("fails when race count is not 10", () => {
  const slate = buildValidSlateFixture().slice(0, 9);
  const result = checkSlateHard(slate, RACE_PLANNER_CONFIG);
  assert.ok(getCodes(result).includes("SLATE_INVALID_RACE_COUNT"));
});

test("fails when a race does not include 8 unique snails", () => {
  const slate = buildValidSlateFixture();
  slate[2].snails[7] = { ...slate[2].snails[0] };
  const result = checkSlateHard(slate, RACE_PLANNER_CONFIG);
  assert.ok(getCodes(result).includes("RACE_DUPLICATE_SNAIL_ENTRY"));
});

test("fails when all 6 base courses are not represented", () => {
  const slate = buildValidSlateFixture();
  slate.forEach((race) => {
    if (race.course.baseCourseKey === "F") race.course.baseCourseKey = "E";
  });
  const result = checkSlateHard(slate, RACE_PLANNER_CONFIG);
  assert.ok(getCodes(result).includes("SLATE_BASE_COURSE_DIVERSITY_TOO_LOW"));
});

test("fails when base course count exceeds max per base course", () => {
  const slate = buildValidSlateFixture();
  slate[8].course.baseCourseKey = "A";
  slate[9].course.baseCourseKey = "A";
  const result = checkSlateHard(slate, RACE_PLANNER_CONFIG);
  assert.ok(getCodes(result).includes("SLATE_BASE_COURSE_MAX_EXCEEDED"));
});

test("fails when low-odds total exceeds hard max", () => {
  const slate = buildValidSlateFixture();
  slate[2].snails[0].odds = 2.0;
  slate[2].snails[1].odds = 4.0;
  const result = checkSlateHard(slate, RACE_PLANNER_CONFIG);
  assert.ok(getCodes(result).includes("SLATE_LOW_ODDS_HARD_MAX_EXCEEDED"));
});

test("fails when dominant count exceeds hard max", () => {
  const slate = buildValidSlateFixture();
  [2, 3].forEach((raceIndex) => {
    slate[raceIndex].snails[0].odds = 2.0;
    slate[raceIndex].snails[1].odds = 5.5;
  });
  const result = checkSlateHard(slate, RACE_PLANNER_CONFIG);
  assert.ok(getCodes(result).includes("SLATE_DOMINANT_HARD_MAX_EXCEEDED"));
});

test("fails when max appearances per snail is exceeded", () => {
  const slate = buildValidSlateFixture();
  for (let raceIndex = 0; raceIndex < slate.length; raceIndex += 1) {
    slate[raceIndex].snails[0] = { id: "snail-overused", odds: 3.5 };
  }
  const result = checkSlateHard(slate, RACE_PLANNER_CONFIG);
  assert.ok(getCodes(result).includes("SLATE_MAX_APPEARANCES_PER_SNAIL_EXCEEDED"));
});

test("fails when unique snails per game is below hard minimum", () => {
  const slate = buildValidSlateFixture();
  const smallPool = Array.from({ length: 16 }, (_, i) => `snail-small-${i + 1}`);
  slate.forEach((race, raceIndex) => {
    race.snails = Array.from({ length: 8 }, (_, i) => ({
      id: smallPool[(raceIndex + i) % smallPool.length],
      odds: 3 + i,
    }));
  });
  const result = checkSlateHard(slate, RACE_PLANNER_CONFIG);
  assert.ok(getCodes(result).includes("SLATE_UNIQUE_SNAILS_BELOW_HARD_MIN"));
});
