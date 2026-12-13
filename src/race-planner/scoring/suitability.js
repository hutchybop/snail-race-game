/**
 * Pure suitability scoring for one snail in one race setup.
 */
const GROUND_TYPES = {
  firm: [1, 2],
  good: [3, 4],
  soft: [5, 6],
  heavy: [7, 8],
  muddy: [9, 10],
};

const GROUND_PROFILES = {
  firm: { firm: 0.6, speed: 0.2, accel: 0.2 },
  good: { good: 0.6, speed: 0.2, accel: 0.2 },
  soft: { soft: 0.7, stamina: 0.3 },
  heavy: { heavy: 0.6, stamina: 0.2, agility: 0.2 },
  muddy: { muddy: 0.6, stamina: 0.2, agility: 0.2 },
};

const SUITABILITY_WEIGHTS = {
  ground: 30,
  distance: 20,
  bend: 20,
  obstacle: 15,
  weather: 15,
};

const calculateSuitability = (snail, race) => {
  const { course, conditions } = race;
  const ground = Object.keys(GROUND_TYPES).find((type) =>
    GROUND_TYPES[type].includes(course.ground_type)
  );

  const groundProfile = GROUND_PROFILES[ground];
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

  const totalWeight = Object.values(SUITABILITY_WEIGHTS).reduce(
    (sum, weight) => sum + weight,
    0
  );

  const overall =
    (groundScore * SUITABILITY_WEIGHTS.ground +
      distanceScore * SUITABILITY_WEIGHTS.distance +
      bendScore * SUITABILITY_WEIGHTS.bend +
      obstacleScore * SUITABILITY_WEIGHTS.obstacle +
      weatherScore * SUITABILITY_WEIGHTS.weather) /
    totalWeight;

  return Math.round(((overall - 1) / 9) * 1000) / 10;
};

module.exports = {
  calculateSuitability,
};
