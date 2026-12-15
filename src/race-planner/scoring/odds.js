/**
 * Pure decimal-odds helpers.
 */
const { OUTCOME_TUNING } = require("../../../config/race-outcome-tuning");
const { bookmakerMargin: BOOKMAKER_MARGIN, minDecimalOdds: MIN_DECIMAL_ODDS } = OUTCOME_TUNING;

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
