/**
 * Monte Carlo tester for race outcome behavior against current app-style logic.
 *
 * What it checks:
 * - How often the lowest-odds runner ("favorite") wins.
 * - How often the highest-odds runner ("longshot") finishes last.
 *
 * It compares 3 modes:
 * 1) originalWinnerOnly  -> winner-only draw from winProbability (no full placings)
 * 2) rawPlacings         -> full placings using winProbability directly
 * 3) currentPlacings     -> full placings using app-style weighting:
 *                           weight = winProbability ^ placingGamma
 *
 * Defaults:
 * - oddsTemperature comes from config/race-outcome-tuning.js
 * - placingGamma comes from config/race-outcome-tuning.js unless CLI arg #3 is provided
 * - bookmaker margin remains local in this script (currently 0.08)
 *
 * Usage:
 *   node utils/results_tester.js
 *   node utils/results_tester.js 100000
 *   node utils/results_tester.js 100000 1.6
 *
 * Output:
 * - For all modes: favorite-win metrics
 * - For placings modes (rawPlacings/currentPlacings): longshot-last metrics
 */

// Example outputs + what differs:
// - originalWinnerOnly prints only favorite metrics.
// - rawPlacings and currentPlacings print favorite + longshot metrics.
// - currentPlacings uses app-style gamma re-weighting:
//   weight = winProbability ^ placingGamma
//
// Example metric meanings:
// - favorite wins (% all races): 38.34
// In 38.34% of all simulated races, a snail tied for lowest odds won.
// - single-favorite races (%): 87.34
// In 87.34% of races, there was exactly one lowest-odds snail (no joint favorite).
// - single favorite wins (within single-favorite races): 35.74
// Looking only at those single-favorite races, that one favorite won 35.74% of the time.
// - longest-odds runner last (% all races): 32.82
// In 32.82% of all races, a snail tied for highest odds finished last.
// - single-longshot races (%): 96.21
// In 96.21% of races, there was exactly one highest-odds snail.
// - single longshot last (within single-longshot races): 31.85
// Looking only at those single-longshot races, that one longshot finished last 31.85% of the time.

const { snailSeedData } = require("./db_seeding/snailSeedData");
const { courseSeedData } = require("./db_seeding/courseSeedData");
const { raceConditionSeedData } = require("./db_seeding/raceConditionSeedData");
const { OUTCOME_TUNING } = require("../config/race-outcome-tuning");

const iterations = Number.parseInt(process.argv[2] || "50000", 10);
const placingGamma = Number.parseFloat(
  process.argv[3] || String(OUTCOME_TUNING.placingProbabilityGamma)
);

if (!Number.isInteger(iterations) || iterations <= 0) {
  console.error("Please provide a positive integer for trial count.");
  process.exit(1);
}
if (!Number.isFinite(placingGamma) || placingGamma <= 0) {
  console.error("Please provide a positive number for placing gamma.");
  process.exit(1);
}

const getRandomItem = (arr) => arr[Math.floor(Math.random() * arr.length)];

const getRandomUniqueItems = (arr, count) => {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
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

const ODDS_TEMPERATURE = OUTCOME_TUNING.oddsTemperature;
const BOOKMAKER_MARGIN = 0.08;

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

    snail.winProbability = winProbability;
    snail.odds = Math.max(1.5, oddsToNearestHalf);
  });
};

const pickWinnerOriginal = (snails) => {
  let draw = Math.random();
  for (const snail of snails) {
    draw -= snail.winProbability;
    if (draw <= 0) return snail;
  }
  return snails[snails.length - 1];
};

const pickWeightedRaw = (snails) => {
  const totalWeight = snails.reduce((sum, snail) => sum + snail.winProbability, 0);
  let draw = Math.random() * totalWeight;
  for (const snail of snails) {
    draw -= snail.winProbability;
    if (draw <= 0) return snail;
  }
  return snails[snails.length - 1];
};

const pickWeightedCurrent = (snails) => {
  // Mirrors current app placement weighting (controllers/home.js):
  // weight = winProbability ^ gamma
  const weightedSnails = snails.map((snail) => ({
    snail,
    weight: Math.pow(snail.winProbability, placingGamma),
  }));

  const totalWeight = weightedSnails.reduce((sum, item) => sum + item.weight, 0);
  let draw = Math.random() * totalWeight;

  for (const item of weightedSnails) {
    draw -= item.weight;
    if (draw <= 0) return item.snail;
  }
  return snails[snails.length - 1];
};

const createPlacings = (snails, picker) => {
  const remaining = snails.map((snail) => ({ ...snail }));
  const ordered = [];

  while (remaining.length) {
    const picked = picker(remaining);
    ordered.push(picked);
    const index = remaining.findIndex((snail) => snail.name === picked.name);
    remaining.splice(index, 1);
  }

  return ordered;
};

const runSimulation = (mode) => {
  let favoriteWins = 0;
  let singleFavoriteWins = 0;
  let singleFavoriteRaces = 0;
  let longshotLast = 0;
  let singleLongshotLast = 0;
  let singleLongshotRaces = 0;

  for (let i = 0; i < iterations; i++) {
    const snailCount = Math.floor(Math.random() * 6) + 3;
    const selectedSnails = getRandomUniqueItems(snailSeedData, snailCount).map((snail) => ({
      ...snail,
    }));

    const race = {
      snails: selectedSnails,
      course: getRandomItem(courseSeedData),
      conditions: getRandomItem(raceConditionSeedData),
    };

    selectedSnails.forEach((snail) => {
      snail.suitability = calculateSuitability(snail, race);
    });
    assignOdds(selectedSnails);

    const minOdds = Math.min(...selectedSnails.map((snail) => snail.odds));
    const maxOdds = Math.max(...selectedSnails.map((snail) => snail.odds));
    const favorites = selectedSnails.filter((snail) => snail.odds === minOdds);
    const longshots = selectedSnails.filter((snail) => snail.odds === maxOdds);

    let winner;
    let last;

    if (mode === "originalWinnerOnly") {
      winner = pickWinnerOriginal(selectedSnails);
    } else if (mode === "rawPlacings") {
      const placings = createPlacings(selectedSnails, pickWeightedRaw);
      winner = placings[0];
      last = placings[placings.length - 1];
    } else if (mode === "currentPlacings") {
      const placings = createPlacings(selectedSnails, pickWeightedCurrent);
      winner = placings[0];
      last = placings[placings.length - 1];
    }

    if (favorites.some((snail) => snail.name === winner.name)) favoriteWins += 1;

    if (favorites.length === 1) {
      singleFavoriteRaces += 1;
      if (winner.name === favorites[0].name) singleFavoriteWins += 1;
    }

    if (last) {
      if (longshots.some((snail) => snail.name === last.name)) longshotLast += 1;
      if (longshots.length === 1) {
        singleLongshotRaces += 1;
        if (last.name === longshots[0].name) singleLongshotLast += 1;
      }
    }
  }

  return {
    mode,
    favoriteWinsPct: (favoriteWins / iterations) * 100,
    singleFavoriteRaceSharePct: (singleFavoriteRaces / iterations) * 100,
    singleFavoriteWinsPctWithinSingleFavorite: singleFavoriteRaces
      ? (singleFavoriteWins / singleFavoriteRaces) * 100
      : 0,
    longshotLastPct: longshotLast ? (longshotLast / iterations) * 100 : null,
    singleLongshotRaceSharePct: singleLongshotRaces
      ? (singleLongshotRaces / iterations) * 100
      : null,
    singleLongshotLastPctWithinSingleLongshot: singleLongshotRaces
      ? (singleLongshotLast / singleLongshotRaces) * 100
      : null,
  };
};

const printResult = (result) => {
  console.log(`\n=== ${result.mode} ===`);
  console.log(`trials: ${iterations}`);
  console.log(`favorite wins (% all races): ${result.favoriteWinsPct.toFixed(2)}`);
  console.log(
    `single-favorite races (%): ${result.singleFavoriteRaceSharePct.toFixed(2)}`
  );
  console.log(
    `single favorite wins (within single-favorite races): ${result.singleFavoriteWinsPctWithinSingleFavorite.toFixed(2)}`
  );

  if (result.longshotLastPct !== null) {
    console.log(
      `longest-odds runner last (% all races): ${result.longshotLastPct.toFixed(2)}`
    );
    console.log(
      `single-longshot races (%): ${result.singleLongshotRaceSharePct.toFixed(2)}`
    );
    console.log(
      `single longshot last (within single-longshot races): ${result.singleLongshotLastPctWithinSingleLongshot.toFixed(2)}`
    );
  }
};

console.log(
  `Running ${iterations.toLocaleString()} trial races per mode (placing gamma ${placingGamma})...`
);
const modes = ["originalWinnerOnly", "rawPlacings", "currentPlacings"];
for (const mode of modes) {
  printResult(runSimulation(mode));
}
