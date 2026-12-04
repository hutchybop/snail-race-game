// Seed data copied from race_design.js
const raceConditionSeedData = [
  {
    obstacle: 10, // Flat
    weather: 2, // Dry
  },
  {
    obstacle: 2, // Puddles
    weather: 6, // Rain
  },
  {
    obstacle: 5, // Uneven
    weather: 9, // Windy
  },
  {
    obstacle: 8, // Loose
    weather: 3, // Dry
  },
  {
    obstacle: 3, // Puddles
    weather: 8, // Windy
  },
  {
    obstacle: 6, // Uneven
    weather: 5, // Rain
  },
];

// Exported for both DB seeding and local simulation/testing utilities.
module.exports.raceConditionSeedData = raceConditionSeedData;
