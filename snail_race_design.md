# Snail Race Design

## Game Flow

1.  Home screen --> Start Game
2.  Start Game --> Betting Screen
3.  Betting Screen --> Stable Aution Screen (If there is a stable aution)
4.  Betting/Aution Screen --> Race Screen
5.  Race Screen --> Winning Bet Calulation Screen
6.  Winning Bet Calulation Screen --> Next Round Betting Screen

## Home Screen

- Shows game rules
- Show stable aution rules
- Shows game tips
- Option to 'Start New Game'
- Option to 'Continue Race'
    - Race state can be stored locally in broswer local storage. Allows user to contiune if theres an issue and the broswer closes
    - Just jumps straight to were they left off

#### Game Rules

- Each person starts with £100.00!
- Total of 10 races
- Minimum bet is £1.00
- Winnings given to the nearest £1.00 (e.g £2.35 = £2.00 or £5.50 = £6.00)
- Winning bets will return the original stake as well as the winnings
- Bet on as many snails as you like
- Have the most money at the end to win!
- Integrity is important to the game! Do not cheat

#### Game Tips

- Take a note of the snail number
- Look at all the stats
- Don't leave all your betting untill the last race, it might be too late by then
- Take note of the race distance (miles and furlongs)
- Take note of the course condition (soft/firm/muddy)
- Odds are decimal:- e.g 6 = 6/1 or 2.5 = 5/2
- Basically £1 will return whatever the odds say. So odds of 3.5 will return £3.50 per pound bet
- Odd are given as the starting price
- If a horse has no odds it means it didn't start

#### Stable Aution Rules

- Your chance to enhance a snail
- After betting has closed, the stable aution starts
- Win the stable aution to enhance a random stat of your chosen snail
- There are a random number of stable autions per game - you never know when the last one will be!
- The stable aution does not affect any snail odds

## Betting Screen

- Shows all snails in the race
    - Number of snails should be between 3 and 8 set dynamically:
    - Snails will be choosen from a db of snails
- Each snail will have:
    - Odds
    - Snail race number
    - 7 Snail stats
    - Snail Icon
- Shows the type of course

### Snail Stat description

| Attribute | Purpose | Range |
| --- | --- | --- |
| Speed | Determines basic running speed | 1-slow, 10-fast |
| Stamina | Determines how well the snail maintains speed | 1-low, 10-high |
| Acceleration | Ability to increase speed quickly | 1-slow, 10-fast |
| Agility | Ability to handle bends and difficult terrain | 1-low, 10-high |
| Temperament | How consistently the snail performs | 1-inconsistent, 10-consistent |
| Ground sutibility | Preference to course ground type | Use ground suitability stats |

#### Hidden Snail ground sutibility stats
| User sees | Firm | Good | Soft | Heavy | Muddy |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Firm** | 10 | 6 | 4 | 2 | 1 |
| **Firm-Good** | 9 | 10 | 6 | 3 | 2 |
| **Good** | 6 | 10 | 6 | 3 | 2 |
| **Good-Soft** | 4 | 9 | 10 | 6 | 3 |
| **Soft** | 3 | 7 | 10 | 7 | 4 |
| **Soft-Heavy** | 2 | 5 | 9 | 10 | 7 |
| **Heavy** | 2 | 4 | 7 | 10 | 7 |
| **Heavy-Muddy** | 1 | 3 | 6 | 9 | 10 |
| **Muddy** | 1 | 2 | 4 | 7 | 10 |


#### Course types

| Characteristic | Examples |
| --- | --- |
| Ground | Firm, good, soft, heavy, muddy |
| Distance | Short, medium, long |
| Bends | Gentle, sharp, multiple, straight |

#### Course Conditions

| Characteristic | Examples |
| --- | --- |
| Obstacles/features | Puddles, uneven ground, loose turf |
| Weather | Dry, rain, windy |

#### Ground Stats

| Characteristic | Ground Stat |
| --- | --- |
| Firm ground | 1-2 |
| Good ground | 3-4 |
| Soft Ground | 5-6 |
| Heavy Ground | 7-8 |
| Muddy Ground | 9-10 |

#### Distance Stats

| Characteristic | Distance Stat |
| --- | --- |
| Short distance | 1-3 |
| Medium distance | 4-6 |
| Long distance | 7-10 |

#### Bends stats

| Characteristic | Bend Stat |
| --- | --- |
| Gentle bends | 1-3 |
| Straight | 4-6 |
| Multiple bends | 7-8 |
| Sharp bends | 9-10 |

#### Obstacle Stats

| Characteristic | Obstacle Stat |
| --- | --- |
| Puddles | 1-3 |
| Uneven | 4-6 |
| Loose | 7-8 |
| flat | 9-10 |

#### Weather Stats

| Characteristic | Weather Stat |
| --- | --- |
| Dry | 1-4 |
| Rain | 5-7 |
| Windy | 8-10 |

### Snail and course relationships

| Course Characteristic | Snail Attribute |
| --- | --- |
| Firm ground |  firm suitability, speed, acceleration   |
| Good ground |  good suitability, speed, acceleration   |
| Soft Ground | soft suitability, stamina  |
| Heavy Ground | heavy suitability, stamina, agility  |
| Muddy Ground | muddy suitability, stamina, agility  |
| Short distance | speed, acceleration |
| Medium distance | speed, temperament |
| Long distance | stamina, speed |
| Gentle bends | speed, agility |
| Straight | speed, acceleration |
| Multiple bends | agility, stamina |
| Sharp bends | agility |
| Puddles |  muddy suitability, agility  |
| Uneven | agility, stamina |
| Loose |  heavy suitability, agility  |
| flat | speed, acceleration |
| Dry | speed, temperament |
| Rain | temperament, acceleration |
| Windy | stamina, temperament |


### Snail to course suitability calculation
- 



#### ~~Snail personalities and running styles~~

~~Each snail also receives a running style. These are behavioural characteristics rather than additional numerical attributes.~~

| ~~Running style~~ | ~~Behaviour~~ | ~~Secretly Adds stat to~~ |
| --- | --- | --- |
| ~~Front Runner~~ | ~~Attempts to lead from the start~~ | ~~speed~~ |
| ~~Stalker~~ | ~~Maintains a position behind the leaders~~ |     |
| ~~Closer~~ | ~~Conserves energy and accelerates late~~ |     |
| ~~All-rounder~~ | ~~Adapts to different race situations~~ |     |
| ~~Wildcard~~ | ~~Inconsistent performance, potentially brilliant~~ |     |

~~Running styles should influence how the snail behaves during the simulation and how it uses its attributes.~~

**Maybe use the above personalities later in the design for how the simulation will actually run.**

**Maybe used just for the simulation and not to actually affect how the horse will perform or the horse starts.**

#### Hidden characteristics

Most snail statistics should be visible to players, but some characteristics should remain hidden.

Possible hidden characteristics include:

- A snail secretly dislikes sharp bends.
- A snail performs exceptionally well in rain.
- A snail has a hidden finishing bonus.
- A snail is more unpredictable than its published temperament suggests.

Players should have enough information to make informed bets, but not enough to predict every outcome.

Most snails should perform broadly in line with their published statistics. Hidden characteristics should be occasional and should add uncertainty without making the visible statistics meaningless.

### Snail Objects
```js
snail = {
    name: <name>,
    speed: <speed>,
    stamina: <stamina>,
    accel: <acceleration>,
    agilty: <agilty>,
    temp: <temperament>,
    ground_suit: <user_suit>,
	firm: <firm>,
	good: <good>,
	soft: <soft>,
	heavy: <heavy>,
	muddy: <muddy>
}

```

### Course objects
```js
course = {
	name: <course_name>,
	ground_type: <ground_type>,
	distance: <distance>,
	bends: <bends>,
}
```

### Condition objects
```js
race_conditions = {
	obstacle: <obstacle>,
	weather: <weather>
}
```

#### Example snails
```js
const snails = [
  {
    name: "Turbo Escargot",
    speed: 9,
    stamina: 5,
    accel: 9,
    agilty: 6,
    temp: 4,
    ground_suit: "Firm",
    firm: 10,
    good: 6,
    soft: 4,
    heavy: 2,
    muddy: 1
  },
  {
    name: "Goo-dini",
    speed: 6,
    stamina: 8,
    accel: 8,
    agilty: 10,
    temp: 7,
    ground_suit: "Firm-Good",
    firm: 9,
    good: 10,
    soft: 6,
    heavy: 3,
    muddy: 2
  },
  {
    name: "Mucus Maximus",
    speed: 5,
    stamina: 10,
    accel: 3,
    agilty: 4,
    temp: 9,
    ground_suit: "Heavy-Muddy",
    firm: 1,
    good: 3,
    soft: 6,
    heavy: 9,
    muddy: 10
  },
  {
    name: "Slow-Mo Joe",
    speed: 3,
    stamina: 9,
    accel: 4,
    agilty: 7,
    temp: 10,
    ground_suit: "Good",
    firm: 6,
    good: 10,
    soft: 6,
    heavy: 3,
    muddy: 2
  },
  {
    name: "Shell Shocked",
    speed: 7,
    stamina: 4,
    accel: 8,
    agilty: 5,
    temp: 2,
    ground_suit: "Soft-Heavy",
    firm: 2,
    good: 5,
    soft: 9,
    heavy: 10,
    muddy: 7
  },
  {
    name: "Slipstream",
    speed: 8,
    stamina: 7,
    accel: 6,
    agilty: 8,
    temp: 6,
    ground_suit: "Good-Soft",
    firm: 4,
    good: 9,
    soft: 10,
    heavy: 6,
    muddy: 3
  }
];

```

#### Example courses
```js
const courses = [
  {
    name: "Sunbaked Patio Sprint",
    ground_type: 1,
    distance: 2,
    bends: 5
  },
  {
    name: "Clover Meadow Dash",
    ground_type: 4,
    distance: 4,
    bends: 2
  },
  {
    name: "Mossy Garden Switchbacks",
    ground_type: 6,
    distance: 6,
    bends: 9
  },
  {
    name: "Damp Compost Circuit",
    ground_type: 8,
    distance: 8,
    bends: 7
  },
  {
    name: "Swamp Hollow Bog",
    ground_type: 10,
    distance: 9,
    bends: 4
  },
  {
    name: "Terracotta Hairpin Loop",
    ground_type: 2,
    distance: 5,
    bends: 10
  }
];

```

#### Example course conditions
```js
const raceConditions = [
  {
    obstacle: 10, // Flat
    weather: 2    // Dry
  },
  {
    obstacle: 2,  // Puddles
    weather: 6    // Rain
  },
  {
    obstacle: 5,  // Uneven
    weather: 9    // Windy
  },
  {
    obstacle: 8,  // Loose
    weather: 3    // Dry
  },
  {
    obstacle: 3,  // Puddles
    weather: 8    // Windy
  },
  {
    obstacle: 6,  // Uneven
    weather: 5    // Rain
  }
];
```

#### Race building
```js
// Pick the number of snails in the race (between 3 and 8)
const snailCount = Math.floor(Math.random() * 6) + 3;

// Select 1 object from an array
const getRandomItem = (arr) => {
  return arr[Math.floor(Math.random() * arr.length)];
}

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

// Course
const selectedCourse = getRandomItem(courses)

// raceConditions
const selectedConditions = getRandomItem(raceConditions)

const race = {
    snails: selectedSnails,
    course: selectedCourse,
    conditions: selectedConditions
}
```