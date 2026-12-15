const assert = require("node:assert/strict");
const { test } = require("node:test");
const { validateAnimationPayload } = require("../../src/race/payload");
const medium = require("../../design/phaser_update/baseline/medium.json");
const short = require("../../design/phaser_update/baseline/short.json");

const entrantCountError = "snails: must include exactly 8 entrants";

test("accepts a complete eight-entrant server payload", () => {
  assert.equal(medium.snails.length, 8);
  assert.deepEqual(validateAnimationPayload(medium), { isValid: true, errors: [] });
});

for (const count of [1, 3, 6, 7]) {
  test(`rejects ${count} entrants with otherwise consistent finish and placement rows`, () => {
    const payload = structuredClone(medium);
    payload.outcome.placements = payload.outcome.placements.slice(0, count);
    const entrantIds = new Set(payload.outcome.placements.map(({ snailId }) => snailId));
    payload.snails = payload.snails.filter(({ id }) => entrantIds.has(id));
    payload.finishPlan = payload.finishPlan.filter(({ snailId }) => entrantIds.has(snailId));

    assert.equal(payload.snails.length, count);
    assert.deepEqual(validateAnimationPayload(payload), {
      isValid: false,
      errors: [entrantCountError],
    });
  });
}

test("rejects nine entrants for count even with valid lane numbers and timing", () => {
  const payload = structuredClone(medium);
  const extraSnail = short.snails.find(({ id }) => !medium.snails.some((snail) => snail.id === id));
  const extraPlacement = short.outcome.placements.find(({ snailId }) => snailId === extraSnail.id);

  // Open a finish slot without exceeding the payload duration.
  for (const entry of payload.finishPlan) entry.finishTimeMs -= payload.outcome.minGapMs;
  for (const placement of payload.outcome.placements) placement.finishAtMs -= payload.outcome.minGapMs;

  payload.snails.push(extraSnail);
  // An unsupported ninth entrant has no ninth authored lane. Reuse an in-range
  // lane so this fixture isolates the count check from lane range validation.
  payload.finishPlan.push({ snailId: extraSnail.id, lane: 8, finishTimeMs: payload.durationMs });
  payload.outcome.placements.push({
    ...extraPlacement,
    place: 9,
    placeLabel: "9th",
    finishAtMs: payload.durationMs,
  });

  assert.equal(payload.snails.length, 9);
  assert.deepEqual(validateAnimationPayload(payload), {
    isValid: false,
    errors: [entrantCountError],
  });
});

test("still rejects a placement whose finish time disagrees with the finish plan", () => {
  const payload = structuredClone(medium);
  payload.outcome.placements[0].finishAtMs += 1;

  assert.deepEqual(validateAnimationPayload(payload), {
    isValid: false,
    errors: [
      "outcome.placements[place=1].finishAtMs: must match finishPlan.finishTimeMs for the same snail",
    ],
  });
});
