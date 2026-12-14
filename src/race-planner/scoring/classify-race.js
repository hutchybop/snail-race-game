const { RACE_CLASSIFICATION } = require("../types");

const getRaceFavoriteOddsSummary = (snails) => {
  const sortedUniqueOdds = [...new Set(snails.map((snail) => snail.odds))].sort(
    (a, b) => a - b
  );

  const favoriteOdds = sortedUniqueOdds[0];
  const secondFavoriteOdds = sortedUniqueOdds[1];
  const gapToSecondFavorite =
    typeof secondFavoriteOdds === "number"
      ? Math.round((secondFavoriteOdds - favoriteOdds) * 100) / 100
      : 0;
  const favoriteCount = snails.filter((snail) => snail.odds === favoriteOdds).length;

  return {
    favoriteOdds,
    secondFavoriteOdds,
    gapToSecondFavorite,
    favoriteCount,
  };
};

const classifyRaceByOdds = (
  snails,
  { lowOddsFavoriteThreshold, dominantGapThreshold }
) => {
  const { favoriteOdds, secondFavoriteOdds, gapToSecondFavorite } =
    getRaceFavoriteOddsSummary(snails);

  const isLowOddsFavoriteRace = favoriteOdds <= lowOddsFavoriteThreshold;
  const isDominantRace =
    isLowOddsFavoriteRace && gapToSecondFavorite >= dominantGapThreshold;

  const classification = isDominantRace
    ? RACE_CLASSIFICATION.DOMINANT
    : isLowOddsFavoriteRace
      ? RACE_CLASSIFICATION.LOW_ODDS_NON_DOMINANT
      : RACE_CLASSIFICATION.NORMAL;

  return {
    classification,
    favoriteOdds,
    secondFavoriteOdds,
    gapToSecondFavorite,
    isLowOddsFavoriteRace,
    isDominantRace,
  };
};

module.exports = {
  classifyRaceByOdds,
  getRaceFavoriteOddsSummary,
};
