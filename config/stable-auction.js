const { RACE_PLANNER_GENERATION } = require("./race-planner-generation");

const STABLE_AUCTION_CONFIG = {
  defaultFrequency: "medium",
  counts: {
    low: 2,
    medium: 4,
    high: 6,
  },
  enhancement: {
    min: 1,
    max: 5,
  },
  statOptions: [
    { key: "speed", label: "Speed" },
    { key: "stamina", label: "Stamina" },
    { key: "accel", label: "Acceleration" },
    { key: "agility", label: "Agility" },
    { key: "temp", label: "Temperament" },
  ],
};

const { counts, defaultFrequency } = STABLE_AUCTION_CONFIG;
const { racesPerSlate } = RACE_PLANNER_GENERATION;

if (!Object.hasOwn(counts, defaultFrequency)) {
  throw new Error("The default stable auction frequency must be a configured preset.");
}

for (const [frequency, count] of Object.entries(counts)) {
  if (!Number.isInteger(count) || count < 0 || count > racesPerSlate) {
    throw new Error(`Stable auction count for "${frequency}" must be an integer from 0 to ${racesPerSlate}.`);
  }
}

const resolveStableAuctionFrequency = (frequency) =>
  typeof frequency === "string" && Object.hasOwn(counts, frequency)
    ? frequency
    : defaultFrequency;

module.exports = { STABLE_AUCTION_CONFIG, resolveStableAuctionFrequency };
