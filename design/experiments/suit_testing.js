// Scratchpad script for manually inspecting suitability calculations on fixed input.
// Kept outside runtime app flow as an ad-hoc local testing utility.
// const snails = [
//   {
//     name: "Turbo Escargot",
//     speed: 9,
//     stamina: 5,
//     accel: 9,
//     agility: 6,
//     temp: 4,
//     ground_suit: "Firm",
//     firm: 10,
//     good: 6,
//     soft: 4,
//     heavy: 2,
//     muddy: 1
//   },
//   {
//     name: "Goo-dini",
//     speed: 6,
//     stamina: 8,
//     accel: 8,
//     agility: 10,
//     temp: 7,
//     ground_suit: "Firm-Good",
//     firm: 9,
//     good: 10,
//     soft: 6,
//     heavy: 3,
//     muddy: 2
//   },
//   {
//     name: "Mucus Maximus",
//     speed: 5,
//     stamina: 10,
//     accel: 3,
//     agility: 4,
//     temp: 9,
//     ground_suit: "Heavy-Muddy",
//     firm: 1,
//     good: 3,
//     soft: 6,
//     heavy: 9,
//     muddy: 10
//   },
//   {
//     name: "Slow-Mo Joe",
//     speed: 3,
//     stamina: 9,
//     accel: 4,
//     agility: 7,
//     temp: 10,
//     ground_suit: "Good",
//     firm: 6,
//     good: 10,
//     soft: 6,
//     heavy: 3,
//     muddy: 2
//   },
//   {
//     name: "Shell Shocked",
//     speed: 7,
//     stamina: 4,
//     accel: 8,
//     agility: 5,
//     temp: 2,
//     ground_suit: "Soft-Heavy",
//     firm: 2,
//     good: 5,
//     soft: 9,
//     heavy: 10,
//     muddy: 7
//   },
//   {
//     name: "Slipstream",
//     speed: 8,
//     stamina: 7,
//     accel: 6,
//     agility: 8,
//     temp: 6,
//     ground_suit: "Good-Soft",
//     firm: 4,
//     good: 9,
//     soft: 10,
//     heavy: 6,
//     muddy: 3
//   },
//   {
//     name: "Mach Snail",
//     speed: 10,
//     stamina: 4,
//     accel: 10,
//     agility: 5,
//     temp: 3,
//     ground_suit: "Firm",
//     firm: 10,
//     good: 6,
//     soft: 4,
//     heavy: 2,
//     muddy: 1
//   },
//   {
//     name: "Barnaby Shellby",
//     speed: 8,
//     stamina: 7,
//     accel: 7,
//     agility: 7,
//     temp: 8,
//     ground_suit: "Firm",
//     firm: 10,
//     good: 6,
//     soft: 4,
//     heavy: 2,
//     muddy: 1
//   },
//   {
//     name: "Usain Slime",
//     speed: 9,
//     stamina: 6,
//     accel: 10,
//     agility: 8,
//     temp: 6,
//     ground_suit: "Firm-Good",
//     firm: 9,
//     good: 10,
//     soft: 6,
//     heavy: 3,
//     muddy: 2
//   },
//   {
//     name: "Shell-don",
//     speed: 6,
//     stamina: 8,
//     accel: 6,
//     agility: 9,
//     temp: 10,
//     ground_suit: "Firm-Good",
//     firm: 9,
//     good: 10,
//     soft: 6,
//     heavy: 3,
//     muddy: 2
//   },
//   {
//     name: "Blinking Fast",
//     speed: 8,
//     stamina: 3,
//     accel: 9,
//     agility: 6,
//     temp: 2,
//     ground_suit: "Good",
//     firm: 6,
//     good: 10,
//     soft: 6,
//     heavy: 3,
//     muddy: 2
//   },
//   {
//     name: "No Rush",
//     speed: 4,
//     stamina: 10,
//     accel: 4,
//     agility: 7,
//     temp: 9,
//     ground_suit: "Good",
//     firm: 6,
//     good: 10,
//     soft: 6,
//     heavy: 3,
//     muddy: 2
//   },
//   {
//     name: "Sir Slimes-a-Lot",
//     speed: 7,
//     stamina: 8,
//     accel: 6,
//     agility: 7,
//     temp: 7,
//     ground_suit: "Good-Soft",
//     firm: 4,
//     good: 9,
//     soft: 10,
//     heavy: 6,
//     muddy: 3
//   },
//   {
//     name: "Spiralout",
//     speed: 6,
//     stamina: 6,
//     accel: 7,
//     agility: 10,
//     temp: 3,
//     ground_suit: "Good-Soft",
//     firm: 4,
//     good: 9,
//     soft: 10,
//     heavy: 6,
//     muddy: 3
//   },
//   {
//     name: "Ooze Bolt",
//     speed: 9,
//     stamina: 5,
//     accel: 8,
//     agility: 6,
//     temp: 4,
//     ground_suit: "Soft",
//     firm: 3,
//     good: 7,
//     soft: 10,
//     heavy: 7,
//     muddy: 4
//   },
//   {
//     name: "Taco Shell",
//     speed: 5,
//     stamina: 7,
//     accel: 6,
//     agility: 8,
//     temp: 8,
//     ground_suit: "Soft",
//     firm: 3,
//     good: 7,
//     soft: 10,
//     heavy: 7,
//     muddy: 4
//   },
//   {
//     name: "Laps-a-Lot",
//     speed: 3,
//     stamina: 10,
//     accel: 5,
//     agility: 6,
//     temp: 8,
//     ground_suit: "Soft",
//     firm: 3,
//     good: 7,
//     soft: 10,
//     heavy: 7,
//     muddy: 4
//   },
//   {
//     name: "Pebble Crusher",
//     speed: 6,
//     stamina: 9,
//     accel: 4,
//     agility: 5,
//     temp: 7,
//     ground_suit: "Soft-Heavy",
//     firm: 2,
//     good: 5,
//     soft: 9,
//     heavy: 10,
//     muddy: 7
//   },
//   {
//     name: "Napoleon Blownapart",
//     speed: 7,
//     stamina: 5,
//     accel: 8,
//     agility: 7,
//     temp: 2,
//     ground_suit: "Soft-Heavy",
//     firm: 2,
//     good: 5,
//     soft: 9,
//     heavy: 10,
//     muddy: 7
//   },
//   {
//     name: "Clutch Cargo",
//     speed: 5,
//     stamina: 8,
//     accel: 5,
//     agility: 6,
//     temp: 9,
//     ground_suit: "Soft-Heavy",
//     firm: 2,
//     good: 5,
//     soft: 9,
//     heavy: 10,
//     muddy: 7
//   },
//   {
//     name: "Lord of the Slime",
//     speed: 7,
//     stamina: 9,
//     accel: 6,
//     agility: 6,
//     temp: 8,
//     ground_suit: "Heavy",
//     firm: 2,
//     good: 4,
//     soft: 7,
//     heavy: 10,
//     muddy: 7
//   },
//   {
//     name: "Snail Mail",
//     speed: 2,
//     stamina: 10,
//     accel: 3,
//     agility: 5,
//     temp: 10,
//     ground_suit: "Heavy",
//     firm: 2,
//     good: 4,
//     soft: 7,
//     heavy: 10,
//     muddy: 7
//   },
//   {
//     name: "Goo-zilla",
//     speed: 6,
//     stamina: 9,
//     accel: 4,
//     agility: 4,
//     temp: 6,
//     ground_suit: "Heavy-Muddy",
//     firm: 1,
//     good: 3,
//     soft: 6,
//     heavy: 9,
//     muddy: 10
//   },
//   {
//     name: "Sludge Hammer",
//     speed: 5,
//     stamina: 10,
//     accel: 3,
//     agility: 5,
//     temp: 7,
//     ground_suit: "Heavy-Muddy",
//     firm: 1,
//     good: 3,
//     soft: 6,
//     heavy: 9,
//     muddy: 10
//   },
//   {
//     name: "Bog Rocket",
//     speed: 8,
//     stamina: 6,
//     accel: 7,
//     agility: 6,
//     temp: 4,
//     ground_suit: "Muddy",
//     firm: 1,
//     good: 2,
//     soft: 4,
//     heavy: 7,
//     muddy: 10
//   },
//   {
//     name: "Mire Cruiser",
//     speed: 4,
//     stamina: 9,
//     accel: 4,
//     agility: 8,
//     temp: 8,
//     ground_suit: "Muddy",
//     firm: 1,
//     good: 2,
//     soft: 4,
//     heavy: 7,
//     muddy: 10
//   }

// ];

// const courses = [
//   {
//     name: "Sunbaked Patio Sprint",
//     ground_type: 1,
//     distance: 2,
//     bends: 5
//   },
//   {
//     name: "Clover Meadow Dash",
//     ground_type: 4,
//     distance: 4,
//     bends: 2
//   },
//   {
//     name: "Mossy Garden Switchbacks",
//     ground_type: 6,
//     distance: 6,
//     bends: 9
//   },
//   {
//     name: "Damp Compost Circuit",
//     ground_type: 8,
//     distance: 8,
//     bends: 7
//   },
//   {
//     name: "Swamp Hollow Bog",
//     ground_type: 10,
//     distance: 9,
//     bends: 4
//   },
//   {
//     name: "Terracotta Hairpin Loop",
//     ground_type: 2,
//     distance: 5,
//     bends: 10
//   }
// ];

// const raceConditions = [
//   {
//     obstacle: 10, // Flat
//     weather: 2    // Dry
//   },
//   {
//     obstacle: 2,  // Puddles
//     weather: 6    // Rain
//   },
//   {
//     obstacle: 5,  // Uneven
//     weather: 9    // Windy
//   },
//   {
//     obstacle: 8,  // Loose
//     weather: 3    // Dry
//   },
//   {
//     obstacle: 3,  // Puddles
//     weather: 8    // Windy
//   },
//   {
//     obstacle: 6,  // Uneven
//     weather: 5    // Rain
//   }
// ];


// // Pick the number of snails in the race (between 3 and 8)
// const snailCount = Math.floor(Math.random() * 6) + 3;

// // Select 1 object from an array
// const getRandomItem = (arr) => {
//   return arr[Math.floor(Math.random() * arr.length)];
// }

// //  Select x amount of objects from an array
// getRandomUniqueItems = (arr, count) => {
//   const copy = [...arr]; // don't mutate the original
//   for (let i = copy.length - 1; i > 0; i--) {
//     const j = Math.floor(Math.random() * (i + 1));
//     [copy[i], copy[j]] = [copy[j], copy[i]];
//   }
//   return copy.slice(0, count);
// }

// // Snails
// const selectedSnails = getRandomUniqueItems(snails, snailCount);
// // console.log(selectedSnails)

// // Course
// const selectedCourse = getRandomItem(courses)
// // console.log(selectedCourse)

// // raceConditions
// const selectedConditions = getRandomItem(raceConditions)
// // console.log(selectedConditions)

// const race = {
//     snails: selectedSnails,
//     course: selectedCourse,
//     conditions: selectedConditions
// }
// console.log(race)

const race = {
  snails: [
    {
      name: 'Mire Cruiser',
      speed: 4,
      stamina: 9,
      accel: 4,
      agility: 8,
      temp: 8,
      ground_suit: 'Muddy',
      firm: 1,
      good: 2,
      soft: 4,
      heavy: 7,
      muddy: 10
    },
    {
      name: 'Usain Slime',
      speed: 9,
      stamina: 6,
      accel: 10,
      agility: 8,
      temp: 6,
      ground_suit: 'Firm-Good',
      firm: 9,
      good: 10,
      soft: 6,
      heavy: 3,
      muddy: 2
    },
    {
      name: 'Sludge Hammer',
      speed: 5,
      stamina: 10,
      accel: 3,
      agility: 5,
      temp: 7,
      ground_suit: 'Heavy-Muddy',
      firm: 1,
      good: 3,
      soft: 6,
      heavy: 9,
      muddy: 10
    },
    {
      name: 'Pebble Crusher',
      speed: 6,
      stamina: 9,
      accel: 4,
      agility: 5,
      temp: 7,
      ground_suit: 'Soft-Heavy',
      firm: 2,
      good: 5,
      soft: 9,
      heavy: 10,
      muddy: 7
    },
    {
      name: 'Mach Snail',
      speed: 10,
      stamina: 4,
      accel: 10,
      agility: 5,
      temp: 3,
      ground_suit: 'Firm',
      firm: 10,
      good: 6,
      soft: 4,
      heavy: 2,
      muddy: 1
    },
    {
      name: 'Barnaby Shellby',
      speed: 8,
      stamina: 7,
      accel: 7,
      agility: 7,
      temp: 8,
      ground_suit: 'Firm',
      firm: 10,
      good: 6,
      soft: 4,
      heavy: 2,
      muddy: 1
    }
  ],
  course: {
    name: 'Terracotta Hairpin Loop',
    ground_type: 2,
    distance: 5,
    bends: 10
  },
  conditions: { obstacle: 5, weather: 9 }
}

// Define the ground types
const groundTypes = {
  firm: [1, 2],
  good: [3, 4],
  soft: [5, 6],
  heavy: [7, 8],
  muddy: [9, 10]
};

// Attribute weights used to calculate the score for each ground type.
// Each profile should add up to 1 so the resulting score stays on the 1–10 scale.
const groundProfiles = {
  firm:  { firm: 0.6, speed: 0.2, accel: 0.2 },
  good:  { good: 0.6, speed: 0.2, accel: 0.2 },
  soft:  { soft: 0.7, stamina: 0.3 },
  heavy: { heavy: 0.6, stamina: 0.2, agility: 0.2 },
  muddy: { muddy: 0.6, stamina: 0.2, agility: 0.2 }
};

// Weights.
const suitabilityWeights = {
  ground: 30,
  distance: 20,
  bend: 20,
  obstacle: 15,
  weather: 15
};

// Snail to course suitability
const calculateSuitability = (snail, race) => {
  const { course, conditions } = race;

  // Ground suitability
  // Find the ground category, then combine the snail attributes in its profile.
  const ground = Object.keys(groundTypes).find(type =>
    groundTypes[type].includes(course.ground_type)
  );
  const groundProfile = groundProfiles[ground];
  const groundScore = Object.entries(groundProfile).reduce(
    (score, [attribute, weight]) => score + snail[attribute] * weight,
    0
  );

  // Distance suitability
  const distanceScore = course.distance <= 3
    ? (snail.speed + snail.accel) / 2
    : course.distance <= 6
      ? (snail.speed + snail.temp) / 2
      : (snail.speed + snail.stamina) / 2;

  // Bend suitability
  const bendScore = course.bends <= 3
    ? (snail.speed + snail.agility) / 2
    : course.bends <= 6
      ? (snail.speed + snail.accel) / 2
      : course.bends <= 8
        ? (snail.agility + snail.stamina) / 2
        : snail.agility;

  // Obstacle suitability
  const obstacleScore = conditions.obstacle <= 3
    ? (snail.muddy + snail.agility) / 2
    : conditions.obstacle <= 6
      ? (snail.agility + snail.stamina) / 2
      : conditions.obstacle <= 8
        ? (snail.heavy + snail.agility) / 2
        : (snail.speed + snail.accel) / 2;

  // Weather suitability
  const weatherScore = conditions.weather <= 4
    ? (snail.speed + snail.temp) / 2
    : conditions.weather <= 7
      ? (snail.temp + snail.accel) / 2
      : (snail.stamina + snail.temp) / 2;

  // Overall suitability
  const weights = suitabilityWeights;
  const totalWeight = Object.values(weights).reduce((sum, weight) => sum + weight, 0);

  const overall = (
    groundScore * weights.ground +
    distanceScore * weights.distance +
    bendScore * weights.bend +
    obstacleScore * weights.obstacle +
    weatherScore * weights.weather
  ) / totalWeight;

  return Math.round(((overall - 1) / 9) * 1000) / 10;
}


// Get suitability for each racing snail:
race.snails.forEach(snail => {
  snail.suitability = calculateSuitability(snail, race);
});

// Display the snail suitabilities
race.snails
  .sort((a, b) => b.suitability - a.suitability)
  .forEach(snail => {
    console.log(`${snail.name}: ${snail.suitability}%`);
  });
