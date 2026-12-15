const makeSnail = (id, odds) => ({ id, odds });

const buildRace = ({ raceNumber, baseCourseKey, snailIds, oddsByIndex }) => ({
  raceNumber,
  course: {
    baseCourseKey,
    name: baseCourseKey,
  },
  snails: snailIds.map((id, index) => makeSnail(id, oddsByIndex[index])),
});

const buildValidSlateFixture = () => {
  const allSnailIds = Array.from({ length: 20 }, (_, i) => `snail-${i + 1}`);
  const courseKeys = ["A", "B", "C", "D", "E", "F", "A", "B", "C", "D"];

  return Array.from({ length: 10 }, (_, raceIndex) => {
    const start = (raceIndex * 2) % allSnailIds.length;
    const snailIds = Array.from(
      { length: 8 },
      (_, i) => allSnailIds[(start + i) % allSnailIds.length]
    );

    const normalOdds = [2.5, 3.5, 5, 6, 7, 8, 9, 10];
    const lowOddsNonDominant = [2.0, 4.5, 5.5, 6, 7.5, 8, 9.5, 11];
    const dominantOdds = [2.0, 5.5, 6, 7, 8, 9, 10, 12];

    const oddsByIndex = raceIndex === 0
      ? dominantOdds
      : raceIndex === 1
        ? lowOddsNonDominant
        : normalOdds;

    return buildRace({
      raceNumber: raceIndex + 1,
      baseCourseKey: courseKeys[raceIndex],
      snailIds,
      oddsByIndex,
    });
  });
};

module.exports = {
  buildValidSlateFixture,
};
