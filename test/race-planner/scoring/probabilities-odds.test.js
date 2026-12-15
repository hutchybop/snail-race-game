const test = require("node:test");
const assert = require("node:assert/strict");

const { calculateWinProbabilities } = require("../../../src/race-planner/scoring/probabilities");
const { assignDecimalOdds, toDecimalOdds } = require("../../../src/race-planner/scoring/odds");

const ODDS_TEMPERATURE = 10;

const legacyWinProbabilities = (snails) => {
  const bestSuitability = Math.max(...snails.map((snail) => snail.suitability));
  const strengths = snails.map((snail) =>
    Math.exp((snail.suitability - bestSuitability) / ODDS_TEMPERATURE)
  );
  const totalStrength = strengths.reduce((sum, strength) => sum + strength, 0);
  return strengths.map((strength) => strength / totalStrength);
};

test("keeps win probabilities and assigns two-decimal odds for fixed suitability values", () => {
  const fixture = [
    { name: "Alpha", suitability: 86.4 },
    { name: "Beta", suitability: 79.1 },
    { name: "Gamma", suitability: 77.2 },
    { name: "Delta", suitability: 63.8 },
  ];

  const expectedProbabilities = legacyWinProbabilities(fixture);
  const scored = assignDecimalOdds(
    calculateWinProbabilities(fixture, {
      oddsTemperature: ODDS_TEMPERATURE,
    })
  );

  assert.deepEqual(scored.map((snail) => snail.winProbability), expectedProbabilities);
  assert.deepEqual(scored.map((snail) => snail.odds), [1.84, 3.81, 4.61, 17.61]);
  assert.equal(toDecimalOdds(0.9), 1.5);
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
