/**
 * Pure decimal-odds helpers.
 */
const BOOKMAKER_MARGIN = 0.08;
const MIN_DECIMAL_ODDS = 1.5;

const toDecimalOdds = (winProbability) => {
  const decimalOdds = 1 / (winProbability * (1 + BOOKMAKER_MARGIN));
  const roundedOdds = Math.round(decimalOdds * 100) / 100;
  return Math.max(MIN_DECIMAL_ODDS, roundedOdds);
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
