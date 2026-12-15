const pickWeightedEntrant = (entrants, gamma, rng) => {
  const weightedEntrants = entrants.map((entrant) => ({
    entrant,
    weight: Math.pow(entrant.winProbability, gamma),
  }));
  const totalWeight = weightedEntrants.reduce((sum, item) => sum + item.weight, 0);
  let draw = rng() * totalWeight;

  for (const item of weightedEntrants) {
    draw -= item.weight;
    if (draw <= 0) return item.entrant;
  }

  return entrants[entrants.length - 1];
};

// Draw once per finishing position, preserving the remaining entrants' order.
const drawPlacements = (entrants, gamma, rng) => {
  const remaining = entrants.map((entrant) => ({ ...entrant }));
  const ordered = [];

  while (remaining.length) {
    const placed = pickWeightedEntrant(remaining, gamma, rng);
    ordered.push(placed);
    const index = remaining.findIndex((entrant) => entrant.name === placed.name);
    remaining.splice(index, 1);
  }

  return ordered;
};

module.exports = { drawPlacements };
