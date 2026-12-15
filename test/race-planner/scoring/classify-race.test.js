const test = require("node:test");
const assert = require("node:assert/strict");

const { classifyRaceByOdds } = require("../../../src/race-planner/scoring/classify-race");
const { RACE_CLASSIFICATION } = require("../../../src/race-planner/types");

const THRESHOLDS = {
  lowOddsFavoriteThreshold: 2.0,
  dominantGapThreshold: 3.0,
};

test("classifies dominant race when favorite is low-odds and gap threshold is met", () => {
  const result = classifyRaceByOdds(
    [{ odds: 1.60 }, { odds: 4.60 }, { odds: 8.0 }],
    THRESHOLDS
  );

  assert.equal(result.classification, RACE_CLASSIFICATION.DOMINANT);
  assert.equal(result.gapToSecondFavorite, 3);
  assert.equal(result.isLowOddsFavoriteRace, true);
  assert.equal(result.isDominantRace, true);
});

test("classifies low-odds non-dominant race when favorite is low-odds and gap is below threshold", () => {
  const result = classifyRaceByOdds(
    [{ odds: 2.0 }, { odds: 4.5 }, { odds: 7.0 }],
    THRESHOLDS
  );

  assert.equal(result.classification, RACE_CLASSIFICATION.LOW_ODDS_NON_DOMINANT);
  assert.equal(result.isLowOddsFavoriteRace, true);
  assert.equal(result.isDominantRace, false);
});

test("classifies normal race when favorite is not low-odds", () => {
  const result = classifyRaceByOdds(
    [{ odds: 2.5 }, { odds: 4.0 }, { odds: 6.5 }],
    THRESHOLDS
  );

  assert.equal(result.classification, RACE_CLASSIFICATION.NORMAL);
  assert.equal(result.isLowOddsFavoriteRace, false);
  assert.equal(result.isDominantRace, false);
});

test("dominant implies low-odds classification overlap is preserved", () => {
  const dominant = classifyRaceByOdds(
    [{ odds: 1.5 }, { odds: 5.5 }, { odds: 9.0 }],
    THRESHOLDS
  );

  assert.equal(dominant.isDominantRace, true);
  assert.equal(dominant.isLowOddsFavoriteRace, true);
});
