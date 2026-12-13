const { calculateSuitability } = require("../scoring/suitability");
const { calculateWinProbabilities } = require("../scoring/probabilities");
const { assignDecimalOdds } = require("../scoring/odds");
const { getRaceFavoriteOddsSummary } = require("../scoring/classify-race");
const { pickCourse } = require("../selectors/pick-course");
const { pickSnails } = require("../selectors/pick-snails");

const getRandomItem = (arr, rng = Math.random) => {
  if (!arr.length) return null;
  return arr[Math.floor(rng() * arr.length)];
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

const getMedian = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 0) return (sorted[middle - 1] + sorted[middle]) / 2;
  return sorted[middle];
};

const withOddsBadges = (snails) => {
  if (!snails.length) return snails;

  const { favoriteOdds, secondFavoriteOdds, favoriteCount } =
    getRaceFavoriteOddsSummary(snails);
  const medianOdds = getMedian(snails.map((snail) => snail.odds));
  const outlierThreshold = Math.max(10, medianOdds + 2);

  return snails.map((snail) => {
    if (snail.odds === favoriteOdds) {
      return {
        ...snail,
        oddsBadge: {
          label: favoriteCount > 1 ? "JOINT FAV" : "FAV",
          tone: "fav",
        },
      };
    }

    if (typeof secondFavoriteOdds !== "undefined" && snail.odds === secondFavoriteOdds) {
      return {
        ...snail,
        oddsBadge: {
          label: "2ND FAV",
          tone: "second",
        },
      };
    }

    if (snail.odds >= outlierThreshold) {
      return {
        ...snail,
        oddsBadge: {
          label: "OUTLIER",
          tone: "outlier",
        },
      };
    }

    return {
      ...snail,
      oddsBadge: null,
    };
  });
};

const mapRaceCourse = (course) => ({
  name: course.name,
  baseCourseKey: course.name,
  groundType: getGroundTypeLabel(course.ground_type),
  distance: getDistanceLabel(course.distance),
  bends: getBendsLabel(course.bends),
  raw: {
    ground_type: course.ground_type,
    distance: course.distance,
    bends: course.bends,
  },
});

const mapRaceConditions = (conditions) => ({
  obstacle: getObstacleLabel(conditions.obstacle),
  weather: getWeatherLabel(conditions.weather),
  raw: {
    obstacle: conditions.obstacle,
    weather: conditions.weather,
  },
});

const mapRaceSnail = (snail) => ({
  name: snail.name,
  race_number: snail.race_number,
  speed: snail.speed,
  stamina: snail.stamina,
  accel: snail.accel,
  agility: snail.agility,
  temp: snail.temp,
  ground_suit: snail.ground_suit,
  firm: snail.firm,
  good: snail.good,
  soft: snail.soft,
  heavy: snail.heavy,
  muddy: snail.muddy,
  suitability: snail.suitability,
  winProbability: snail.winProbability,
  odds: snail.odds,
  startingOdds: snail.odds,
  currentOdds: snail.odds,
  oddsBadge: snail.oddsBadge,
});

const buildRaceCandidate = (
  {
    raceNumber,
    plannedRaces,
    courses,
    raceConditions,
    snails,
  },
  {
    config,
    runtime = {},
    rng = Math.random,
  }
) => {
  const selectedCourse = pickCourse(courses, {
    plannedRaces,
    requiredDistinctBaseCourses: config.diversity.requiredDistinctBaseCourses,
    maxPerBaseCourse: config.diversity.maxPerBaseCourse,
    avoidImmediateCourseRepeat: runtime.selectors?.avoidImmediateCourseRepeat !== false,
    rng,
  });
  if (!selectedCourse) return null;

  const selectedConditions = getRandomItem(raceConditions, rng);
  if (!selectedConditions) return null;

  const selectedSnails = pickSnails(snails, {
    plannedRaces,
    snailsPerRace: config.diversity.snailsPerRace,
    maxAppearancesPerSnail: config.diversity.maxAppearancesPerSnail,
    avoidImmediateSnailRepeat: runtime.selectors?.avoidImmediateSnailRepeat !== false,
    rng,
  });
  if (!selectedSnails) return null;

  const raceInput = {
    course: selectedCourse,
    conditions: selectedConditions,
  };

  const snailsWithSuitability = selectedSnails.map((snail) => ({
    ...snail,
    suitability: calculateSuitability(snail, raceInput),
  }));
  const snailsWithProbabilities = calculateWinProbabilities(snailsWithSuitability, {
    oddsTemperature: config.outcome.oddsTemperature,
  });
  const snailsWithOdds = assignDecimalOdds(snailsWithProbabilities);
  const snailsWithBadges = withOddsBadges(snailsWithOdds);

  return {
    raceNumber,
    course: mapRaceCourse(selectedCourse),
    conditions: mapRaceConditions(selectedConditions),
    snails: snailsWithBadges.map(mapRaceSnail),
    stableAuction: {
      appears: rng() < 0.6,
      enhancement: Math.floor(rng() * 5) + 1,
      applied: false,
      skipped: false,
      selection: null,
    },
    result: null,
  };
};

module.exports = {
  buildRaceCandidate,
};
