/**
 * Pure win-probability scoring from suitability values.
 */
const calculateWinProbabilities = (
  snails,
  { oddsTemperature }
) => {
  const bestSuitability = Math.max(...snails.map((snail) => snail.suitability));
  const strengths = snails.map((snail) =>
    Math.exp((snail.suitability - bestSuitability) / oddsTemperature)
  );
  const totalStrength = strengths.reduce((sum, strength) => sum + strength, 0);

  return snails.map((snail, index) => ({
    ...snail,
    winProbability: strengths[index] / totalStrength,
  }));
};

module.exports = {
  calculateWinProbabilities,
};
