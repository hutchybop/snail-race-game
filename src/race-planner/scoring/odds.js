/**
 * Pure decimal-odds helpers.
 */
const BOOKMAKER_MARGIN = 0.08;
const MIN_DECIMAL_ODDS = 1.5;

const toDecimalOdds = (winProbability) => {
  const decimalOdds = 1 / (winProbability * (1 + BOOKMAKER_MARGIN));
  const oddsToNearestHalf = Math.round(decimalOdds * 2) / 2;
  return Math.max(MIN_DECIMAL_ODDS, oddsToNearestHalf);
};

const assignDecimalOdds = (snails) =>
  snails.map((snail) => ({
    ...snail,
    odds: toDecimalOdds(snail.winProbability),
  }));

module.exports = {
  toDecimalOdds,
  assignDecimalOdds,
};
