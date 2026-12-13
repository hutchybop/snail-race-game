const buildCatalogFixture = () => {
  const courses = [
    { name: "Garden Dash", ground_type: 2, distance: 2, bends: 3 },
    { name: "Pond Loop", ground_type: 4, distance: 5, bends: 6 },
    { name: "Moss Hollow", ground_type: 6, distance: 8, bends: 7 },
    { name: "Briar Bend", ground_type: 8, distance: 4, bends: 9 },
    { name: "Mud Mile", ground_type: 10, distance: 9, bends: 2 },
    { name: "Compost Curve", ground_type: 5, distance: 7, bends: 5 },
  ];

  const raceConditions = [
    { obstacle: 2, weather: 2 },
    { obstacle: 5, weather: 4 },
    { obstacle: 7, weather: 6 },
    { obstacle: 9, weather: 8 },
  ];

  const snails = Array.from({ length: 26 }, (_, index) => {
    const n = index + 1;
    return {
      _id: `snail-${n}`,
      name: `Snail ${n}`,
      race_number: n,
      ground_suit: "Good",
      speed: 3 + (n % 8),
      stamina: 3 + ((n + 2) % 8),
      accel: 3 + ((n + 4) % 8),
      agility: 3 + ((n + 6) % 8),
      temp: 3 + ((n + 1) % 8),
      firm: 2 + (n % 9),
      good: 2 + ((n + 1) % 9),
      soft: 2 + ((n + 2) % 9),
      heavy: 2 + ((n + 3) % 9),
      muddy: 2 + ((n + 4) % 9),
    };
  });

  return { courses, raceConditions, snails };
};

const makeSeededRng = (seed = 12345) => {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
};

module.exports = {
  buildCatalogFixture,
  makeSeededRng,
};
