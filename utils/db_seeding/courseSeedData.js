// Seed data copied from race_design.js
const courseSeedData = [
  {
    name: "Sunbaked Patio Sprint",
    ground_type: 1,
    distance: 2,
    bends: 5,
  },
  {
    name: "Clover Meadow Dash",
    ground_type: 4,
    distance: 4,
    bends: 2,
  },
  {
    name: "Mossy Garden Switchbacks",
    ground_type: 6,
    distance: 6,
    bends: 9,
  },
  {
    name: "Damp Compost Circuit",
    ground_type: 8,
    distance: 8,
    bends: 7,
  },
  {
    name: "Swamp Hollow Bog",
    ground_type: 10,
    distance: 9,
    bends: 4,
  },
  {
    name: "Terracotta Hairpin Loop",
    ground_type: 2,
    distance: 5,
    bends: 10,
  },
];

// Exported for both DB seeding and local simulation/testing utilities.
module.exports.courseSeedData = courseSeedData;
