/**
 * Pure suitability scoring for one snail in one race setup.
 */
const { OUTCOME_TUNING, getRaceBucketLabel } = require("../../../config/race-outcome-tuning");
const { groundProfiles: GROUND_PROFILES, suitabilityWeights: SUITABILITY_WEIGHTS } = OUTCOME_TUNING;

const GROUND_TYPES = {
  firm: [1, 2],
  good: [3, 4],
  soft: [5, 6],
  heavy: [7, 8],
  muddy: [9, 10],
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

  const distance = getRaceBucketLabel("distance", course.distance);
  const distanceScore =
    distance === "Short"
      ? (snail.speed + snail.accel) / 2
      : distance === "Medium"
        ? (snail.speed + snail.temp) / 2
        : (snail.speed + snail.stamina) / 2;

  const bends = getRaceBucketLabel("bends", course.bends);
  const bendScore =
    bends === "Gentle"
      ? (snail.speed + snail.agility) / 2
      : bends === "Straight"
        ? (snail.speed + snail.accel) / 2
        : bends === "Multiple"
          ? (snail.agility + snail.stamina) / 2
          : snail.agility;

  const obstacle = getRaceBucketLabel("obstacle", conditions.obstacle);
  const obstacleScore =
    obstacle === "Puddles"
      ? (snail.muddy + snail.agility) / 2
      : obstacle === "Uneven"
        ? (snail.agility + snail.stamina) / 2
        : obstacle === "Loose"
          ? (snail.heavy + snail.agility) / 2
          : (snail.speed + snail.accel) / 2;

  const weather = getRaceBucketLabel("weather", conditions.weather);
  const weatherScore =
    weather === "Dry"
      ? (snail.speed + snail.temp) / 2
      : weather === "Rain"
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
