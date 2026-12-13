const getSnailKey = (snail) =>
  String(
    snail?._id ??
      snail?.id ??
      snail?.snailId ??
      snail?.race_number ??
      snail?.name ??
      ""
  ).trim();

const countSnailAppearances = (races = []) => {
  const counts = new Map();
  races.forEach((race) => {
    (race?.snails ?? []).forEach((snail) => {
      const key = getSnailKey(snail);
      if (!key) return;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    });
  });
  return counts;
};

const drawWeightedWithoutReplacement = (items, count, getWeight, rng = Math.random) => {
  const remaining = [...items];
  const selected = [];

  while (remaining.length && selected.length < count) {
    const weighted = remaining.map((item) => ({
      item,
      weight: Math.max(0, Number(getWeight(item, selected)) || 0),
    }));
    const total = weighted.reduce((sum, entry) => sum + entry.weight, 0);
    const chosen = total <= 0
      ? remaining[0]
      : (() => {
          let draw = rng() * total;
          for (const entry of weighted) {
            draw -= entry.weight;
            if (draw <= 0) return entry.item;
          }
          return weighted[weighted.length - 1].item;
        })();

    selected.push(chosen);
    const removeIndex = remaining.findIndex((item) => getSnailKey(item) === getSnailKey(chosen));
    if (removeIndex >= 0) remaining.splice(removeIndex, 1);
  }

  return selected;
};

const pickSnails = (
  snails,
  {
    plannedRaces = [],
    snailsPerRace,
    maxAppearancesPerSnail,
    avoidImmediateSnailRepeat = true,
    rng = Math.random,
  }
) => {
  const appearanceCounts = countSnailAppearances(plannedRaces);
  const uniqueByKey = new Map(
    snails
      .map((snail) => [getSnailKey(snail), snail])
      .filter(([key]) => Boolean(key))
  );

  let eligible = [...uniqueByKey.values()].filter((snail) => {
    const key = getSnailKey(snail);
    return (appearanceCounts.get(key) ?? 0) < maxAppearancesPerSnail;
  });

  if (avoidImmediateSnailRepeat && plannedRaces.length > 0) {
    const previousRaceKeys = new Set(
      (plannedRaces[plannedRaces.length - 1]?.snails ?? []).map(getSnailKey)
    );
    const nonRepeat = eligible.filter((snail) => !previousRaceKeys.has(getSnailKey(snail)));
    if (nonRepeat.length >= snailsPerRace) eligible = nonRepeat;
  }

  if (eligible.length < snailsPerRace) return null;

  return drawWeightedWithoutReplacement(
    [...eligible].sort((a, b) => getSnailKey(a).localeCompare(getSnailKey(b))),
    snailsPerRace,
    (snail) => {
      const appearances = appearanceCounts.get(getSnailKey(snail)) ?? 0;
      return 1 / (1 + appearances);
    },
    rng
  );
};

module.exports = {
  pickSnails,
  getSnailKey,
  countSnailAppearances,
};
