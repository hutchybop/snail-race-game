const test = require("node:test");
const assert = require("node:assert/strict");

const { calculateWinProbabilities } = require("../../../src/race-planner/scoring/probabilities");
const { assignDecimalOdds } = require("../../../src/race-planner/scoring/odds");

const ODDS_TEMPERATURE = 10;

const legacyAssignOdds = (snails) => {
  const bestSuitability = Math.max(...snails.map((snail) => snail.suitability));
  const strengths = snails.map((snail) =>
    Math.exp((snail.suitability - bestSuitability) / ODDS_TEMPERATURE)
  );
  const totalStrength = strengths.reduce((sum, strength) => sum + strength, 0);
  const BOOKMAKER_MARGIN = 0.08;

  snails.forEach((snail, index) => {
    const winProbability = strengths[index] / totalStrength;
    const decimalOdds = 1 / (winProbability * (1 + BOOKMAKER_MARGIN));
    const oddsToNearestHalf = Math.round(decimalOdds * 2) / 2;

    snail.winProbability = winProbability;
    snail.odds = Math.max(1.5, oddsToNearestHalf);
  });

  return snails;
};

test("probability and odds modules match legacy outputs for fixed suitability values", () => {
  const fixture = [
    { name: "Alpha", suitability: 86.4 },
    { name: "Beta", suitability: 79.1 },
    { name: "Gamma", suitability: 77.2 },
    { name: "Delta", suitability: 63.8 },
  ];

  const legacy = legacyAssignOdds(fixture.map((snail) => ({ ...snail })));
  const extracted = assignDecimalOdds(
    calculateWinProbabilities(fixture.map((snail) => ({ ...snail })), {
      oddsTemperature: ODDS_TEMPERATURE,
    })
  );

  extracted.forEach((snail, index) => {
    assert.equal(snail.winProbability, legacy[index].winProbability, `${snail.name} probability drifted`);
    assert.equal(snail.odds, legacy[index].odds, `${snail.name} odds drifted`);
  });
});

test("calculateWinProbabilities is pure and does not mutate inputs", () => {
  const input = [
    { name: "Alpha", suitability: 80 },
    { name: "Beta", suitability: 75 },
  ];
  const before = JSON.parse(JSON.stringify(input));

  void calculateWinProbabilities(input, { oddsTemperature: ODDS_TEMPERATURE });

  assert.deepEqual(input, before);
});
