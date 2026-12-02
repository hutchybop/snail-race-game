# Backend code in controller

## Courses
### Select a random course
pull all courses from db, then use something similar to
```js
// Select 1 object from an array
const getRandomItem = (arr) => {
  return arr[Math.floor(Math.random() * arr.length)];
}

// Course
const selectedCourse = getRandomItem(courses)
```
### Need to convert course numerical values to charateristics
#### Calculate Ground Type display
Need to take the numerical ground type value and convert using:
| Characteristic | Ground Stat |
| --- | --- |
| Firm | 1-2 |
| Good | 3-4 |
| Soft | 5-6 |
| Heavy | 7-8 |
| Muddy | 9-10 |
So Ground type should read something like: Firm or Heavy ect
#### Calculate Distance display
Need to take the numerical distance value and convert using:
| Characteristic | Distance Stat |
| --- | --- |
| Short | 1-3 |
| Medium | 4-6 |
| Long | 7-10 |
So Distance should read: Short, Medium or Long
#### Calculate Bends display
Need to take the numerical bends value and convert using:
| Characteristic | Bend Stat |
| --- | --- |
| Gentle bends | 1-3 |
| Straight | 4-6 |
| Multiple bends | 7-8 |
| Sharp bends | 9-10 |
So Bends should read: Gentle, Straight, Multiple or Sharp

## Race Conditions
### Select race conditions
pull all race conditions from db, then use something similar to:
```js
// Select 1 object from an array
const getRandomItem = (arr) => {
  return arr[Math.floor(Math.random() * arr.length)];
}

// raceConditions
const selectedConditions = getRandomItem(raceConditions)
```
### Need to convert race condition numerical values to charateristics
#### Calculate Obstacle display
Need to take the numerical obstacle value and convert using:
| Characteristic | Obstacle Stat |
| --- | --- |
| Puddles | 1-3 |
| Uneven | 4-6 |
| Loose | 7-8 |
| flat | 9-10 |
So Obstacles should read: Puddles or Uneven ect
#### Calculate Weather display
Need to take the numerical weather value and convert using:
| Characteristic | Weather Stat |
| --- | --- |
| Dry | 1-4 |
| Rain | 5-7 |
| Windy | 8-10 |
So Weather should read: Dry, Rain or Windy

## Snails
### Calculation the number of snails to display
```js
// Pick the number of snails in the race (between 3 and 8)
const snailCount = Math.floor(Math.random() * 6) + 3;
```

### Choose random x number of snails from db
Pull all snails from db, then use something similar to:
```js
//  Select x amount of objects from an array
getRandomUniqueItems = (arr, count) => {
  const copy = [...arr]; // don't mutate the original
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

// Snails
const selectedSnails = getRandomUniqueItems(snails, snailCount);
```

### Odds
Odds will need calculating before the betting page is shown:
```js
const race = {
    snails: selectedSnails,
    course: selectedCourse,
    conditions: selectedConditions,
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


// Convert suitability scores into relative win probabilities and decimal odds.
const ODDS_TEMPERATURE = 12; // Lower values make the favorites stronger.
const BOOKMAKER_MARGIN = 0.08; // Set to 0 for fair odds.

const assignOdds = (snails) => {
  const bestSuitability = Math.max(...snails.map(snail => snail.suitability));

  const strengths = snails.map(snail =>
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
```
N.B Although this code gives win probability and decimal odds, The code here only needs the odds calculated using 'oddsToNearestHalf'. This should be used for the display to the user

# betting.ejs page

## Course display
The course:
- Course Name
- Ground type
- Distance
- Bends

## Race Conditions display
Race Conditions:
- Obstacles
- Weather

## Snail display
User should be shown all the snails racing:
- Name
- Speed
- Stamina
- Acceleration
- Agility
- Temperament
- Prefered Ground Type
- Odds

## Other detail
Should have buttons to progress to race and progress to result
Leave buttons unhooked for now
Should show race number - but this can be a placeholder for now

