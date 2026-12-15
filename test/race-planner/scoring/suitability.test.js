const test = require("node:test");
const assert = require("node:assert/strict");

const { calculateSuitability } = require("../../../src/race-planner/scoring/suitability");

const legacyCalculateSuitability = (snail, race) => {
  const groundTypes = {
    firm: [1, 2],
    good: [3, 4],
    soft: [5, 6],
    heavy: [7, 8],
    muddy: [9, 10],
  };
  const groundProfiles = {
    firm: { firm: 0.6, speed: 0.2, accel: 0.2 },
    good: { good: 0.6, speed: 0.2, accel: 0.2 },
    soft: { soft: 0.7, stamina: 0.3 },
    heavy: { heavy: 0.6, stamina: 0.2, agility: 0.2 },
    muddy: { muddy: 0.6, stamina: 0.2, agility: 0.2 },
  };
  const suitabilityWeights = {
    ground: 30,
    distance: 20,
    bend: 20,
    obstacle: 15,
    weather: 15,
  };

  const { course, conditions } = race;
  const ground = Object.keys(groundTypes).find((type) =>
    groundTypes[type].includes(course.ground_type)
  );

  const groundProfile = groundProfiles[ground];
  const groundScore = Object.entries(groundProfile).reduce(
    (score, [attribute, weight]) => score + snail[attribute] * weight,
    0
  );

  const distanceScore =
    course.distance <= 3
      ? (snail.speed + snail.accel) / 2
      : course.distance <= 6
        ? (snail.speed + snail.temp) / 2
        : (snail.speed + snail.stamina) / 2;

  const bendScore =
    course.bends <= 3
      ? (snail.speed + snail.agility) / 2
      : course.bends <= 6
        ? (snail.speed + snail.accel) / 2
        : course.bends <= 8
          ? (snail.agility + snail.stamina) / 2
          : snail.agility;

  const obstacleScore =
    conditions.obstacle <= 3
      ? (snail.muddy + snail.agility) / 2
      : conditions.obstacle <= 6
        ? (snail.agility + snail.stamina) / 2
        : conditions.obstacle <= 8
          ? (snail.heavy + snail.agility) / 2
          : (snail.speed + snail.accel) / 2;

  const weatherScore =
    conditions.weather <= 4
      ? (snail.speed + snail.temp) / 2
      : conditions.weather <= 7
        ? (snail.temp + snail.accel) / 2
        : (snail.stamina + snail.temp) / 2;

  const totalWeight = Object.values(suitabilityWeights).reduce(
    (sum, weight) => sum + weight,
    0
  );

  const overall =
    (groundScore * suitabilityWeights.ground +
      distanceScore * suitabilityWeights.distance +
      bendScore * suitabilityWeights.bend +
      obstacleScore * suitabilityWeights.obstacle +
      weatherScore * suitabilityWeights.weather) /
    totalWeight;

  return Math.round(((overall - 1) / 9) * 1000) / 10;
};

test("suitability module matches legacy suitability outputs for fixed fixtures", () => {
  const race = {
    course: {
      ground_type: 8,
      distance: 6,
      bends: 9,
    },
    conditions: {
      obstacle: 7,
      weather: 3,
    },
  };

  const snails = [
    {
      name: "Alpha",
      speed: 8,
      stamina: 6,
      accel: 7,
      agility: 9,
      temp: 5,
      firm: 3,
      good: 5,
      soft: 6,
      heavy: 9,
      muddy: 4,
    },
    {
      name: "Beta",
      speed: 6,
      stamina: 8,
      accel: 4,
      agility: 7,
      temp: 8,
      firm: 6,
      good: 6,
      soft: 8,
      heavy: 5,
      muddy: 7,
    },
    {
      name: "Gamma",
      speed: 9,
      stamina: 5,
      accel: 9,
      agility: 4,
      temp: 6,
      firm: 8,
      good: 7,
      soft: 4,
      heavy: 3,
      muddy: 2,
    },
  ];

  for (const snail of snails) {
    const legacyScore = legacyCalculateSuitability(snail, race);
    const extractedScore = calculateSuitability(snail, race);
    assert.equal(extractedScore, legacyScore, `${snail.name} score drifted`);
  }
});
