const test = require("node:test");
const assert = require("node:assert/strict");

const { pickCourse, countBaseCourses } = require("../../../src/race-planner/selectors/pick-course");
const {
  pickSnails,
  countSnailAppearances,
  getSnailKey,
} = require("../../../src/race-planner/selectors/pick-snails");
const { buildValidSlateFixture } = require("../helpers/slate-fixture");

const fixedRng = () => 0;

test("pickCourse prefers unseen base courses when distinct coverage is still needed", () => {
  const courses = [
    { baseCourseKey: "A" },
    { baseCourseKey: "B" },
    { baseCourseKey: "C" },
    { baseCourseKey: "D" },
    { baseCourseKey: "E" },
    { baseCourseKey: "F" },
  ];

  const plannedRaces = [
    { course: { baseCourseKey: "A" } },
    { course: { baseCourseKey: "B" } },
    { course: { baseCourseKey: "C" } },
  ];

  const picked = pickCourse(courses, {
    plannedRaces,
    requiredDistinctBaseCourses: 6,
    maxPerBaseCourse: 3,
    rng: fixedRng,
  });

  assert.ok(["D", "E", "F"].includes(picked.baseCourseKey));
});

test("pickCourse respects max per base course cap", () => {
  const courses = [{ baseCourseKey: "A" }, { baseCourseKey: "B" }];
  const plannedRaces = [
    { course: { baseCourseKey: "A" } },
    { course: { baseCourseKey: "A" } },
    { course: { baseCourseKey: "A" } },
  ];

  const picked = pickCourse(courses, {
    plannedRaces,
    requiredDistinctBaseCourses: 2,
    maxPerBaseCourse: 3,
    rng: fixedRng,
  });

  assert.equal(picked.baseCourseKey, "B");
});

test("pickSnails selects unique snails and respects max appearances", () => {
  const slate = buildValidSlateFixture();
  const plannedRaces = slate.slice(0, 9);
  const snails = Array.from({ length: 24 }, (_, i) => ({ id: `snail-${i + 1}` }));

  const picked = pickSnails(snails, {
    plannedRaces,
    snailsPerRace: 8,
    maxAppearancesPerSnail: 4,
    rng: fixedRng,
  });

  assert.equal(picked.length, 8);
  assert.equal(new Set(picked.map(getSnailKey)).size, 8);

  const appearanceCounts = countSnailAppearances(plannedRaces);
  picked.forEach((snail) => {
    const current = appearanceCounts.get(getSnailKey(snail)) ?? 0;
    assert.ok(current < 4);
  });
});

test("count helper utilities are deterministic", () => {
  const baseCounts = countBaseCourses(buildValidSlateFixture());
  assert.equal(baseCounts.get("A"), 2);
  assert.equal(baseCounts.get("E"), 1);

  const snailCounts = countSnailAppearances(buildValidSlateFixture());
  assert.equal(snailCounts.get("snail-1"), 4);
  assert.equal(snailCounts.get("snail-20"), 4);
});
