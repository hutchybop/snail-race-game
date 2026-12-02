const { Course } = require("../models/Course");
const { RaceCondition } = require("../models/RaceCondition");
const { Snail } = require("../models/Snail");

const getRandomItem = (arr) => arr[Math.floor(Math.random() * arr.length)];

const getRandomUniqueItems = (arr, count) => {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
};

const getGroundTypeLabel = (value) => {
  if (value <= 2) return "Firm";
  if (value <= 4) return "Good";
  if (value <= 6) return "Soft";
  if (value <= 8) return "Heavy";
  return "Muddy";
};

const getDistanceLabel = (value) => {
  if (value <= 3) return "Short";
  if (value <= 6) return "Medium";
  return "Long";
};

const getBendsLabel = (value) => {
  if (value <= 3) return "Gentle";
  if (value <= 6) return "Straight";
  if (value <= 8) return "Multiple";
  return "Sharp";
};

const getObstacleLabel = (value) => {
  if (value <= 3) return "Puddles";
  if (value <= 6) return "Uneven";
  if (value <= 8) return "Loose";
  return "Flat";
};

const getWeatherLabel = (value) => {
  if (value <= 4) return "Dry";
  if (value <= 7) return "Rain";
  return "Windy";
};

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

const calculateSuitability = (snail, race) => {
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

const ODDS_TEMPERATURE = 12;
const BOOKMAKER_MARGIN = 0.08;

const assignOdds = (snails) => {
  const bestSuitability = Math.max(...snails.map((snail) => snail.suitability));
  const strengths = snails.map((snail) =>
    Math.exp((snail.suitability - bestSuitability) / ODDS_TEMPERATURE)
  );
  const totalStrength = strengths.reduce((sum, strength) => sum + strength, 0);

  snails.forEach((snail, index) => {
    const winProbability = strengths[index] / totalStrength;
    const decimalOdds = 1 / (winProbability * (1 + BOOKMAKER_MARGIN));
    const oddsToNearestHalf = Math.round(decimalOdds * 2) / 2;

    snail.odds = Math.max(1.5, oddsToNearestHalf);
  });
};

const getMedian = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);

  if (sorted.length % 2 === 0) {
    return (sorted[middle - 1] + sorted[middle]) / 2;
  }
  return sorted[middle];
};

const assignOddsBadges = (snails) => {
  if (!snails.length) return;

  const sortedUniqueOdds = [...new Set(snails.map((snail) => snail.odds))].sort(
    (a, b) => a - b
  );

  const favoriteOdds = sortedUniqueOdds[0];
  const secondFavoriteOdds = sortedUniqueOdds[1];
  const favoriteCount = snails.filter((snail) => snail.odds === favoriteOdds).length;

  const medianOdds = getMedian(snails.map((snail) => snail.odds));
  const outlierThreshold = Math.max(10, medianOdds + 2);

  snails.forEach((snail) => {
    snail.oddsBadge = null;

    if (snail.odds === favoriteOdds) {
      snail.oddsBadge = {
        label: favoriteCount > 1 ? "JOINT FAV" : "FAV",
        tone: "fav",
      };
      return;
    }

    if (
      typeof secondFavoriteOdds !== "undefined" &&
      snail.odds === secondFavoriteOdds
    ) {
      snail.oddsBadge = {
        label: "2ND FAV",
        tone: "second",
      };
      return;
    }

    if (snail.odds >= outlierThreshold) {
      snail.oddsBadge = {
        label: "OUTLIER",
        tone: "outlier",
      };
    }
  });
};

module.exports.index = (req, res) => {
  res.render("home", {
    title: "Snail Race",
    css_page: "Home",
  });
};

module.exports.betting = async (req, res) => {
  const [courses, raceConditions, snails] = await Promise.all([
    Course.find({}).lean(),
    RaceCondition.find({}).lean(),
    Snail.find({}).lean(),
  ]);

  if (!courses.length || !raceConditions.length || !snails.length) {
    throw new Error("Missing seed data for courses, race conditions, or snails.");
  }

  const selectedCourse = getRandomItem(courses);
  const selectedConditions = getRandomItem(raceConditions);

  const requestedSnailCount = Math.floor(Math.random() * 6) + 3;
  const snailCount = Math.min(requestedSnailCount, snails.length);
  const selectedSnails = getRandomUniqueItems(snails, snailCount);

  const race = {
    snails: selectedSnails,
    course: selectedCourse,
    conditions: selectedConditions,
  };

  selectedSnails.forEach((snail) => {
    snail.suitability = calculateSuitability(snail, race);
  });
  assignOdds(selectedSnails);
  assignOddsBadges(selectedSnails);

  res.render("betting", {
    title: "Betting | Snail Race",
    css_page: "Betting",
    raceNumber: 1,
    course: {
      name: selectedCourse.name,
      groundType: getGroundTypeLabel(selectedCourse.ground_type),
      distance: getDistanceLabel(selectedCourse.distance),
      bends: getBendsLabel(selectedCourse.bends),
    },
    conditions: {
      obstacle: getObstacleLabel(selectedConditions.obstacle),
      weather: getWeatherLabel(selectedConditions.weather),
    },
    snails: selectedSnails,
  });
};

module.exports.health = (req, res) => {
  res.status(200).json({ status: "ok" });
};
