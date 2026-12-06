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

- Each person starts with £200.00: £10 per race, plus money for stable auctions.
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


### Course types

| Characteristic | Examples |
| --- | --- |
| Ground | Firm, good, soft, heavy, muddy |
| Distance | Short, medium, long |
| Bends | Gentle, sharp, multiple, straight |

### Course Conditions

| Characteristic | Examples |
| --- | --- |
| Obstacles/features | Puddles, uneven ground, loose turf |
| Weather | Dry, rain, windy |

### Ground Stats

| Characteristic | Ground Stat |
| --- | --- |
| Firm ground | 1-2 |
| Good ground | 3-4 |
| Soft Ground | 5-6 |
| Heavy Ground | 7-8 |
| Muddy Ground | 9-10 |

### Distance Stats

| Characteristic | Distance Stat |
| --- | --- |
| Short distance | 1-3 |
| Medium distance | 4-6 |
| Long distance | 7-10 |

### Bends stats

| Characteristic | Bend Stat |
| --- | --- |
| Gentle bends | 1-3 |
| Straight | 4-6 |
| Multiple bends | 7-8 |
| Sharp bends | 9-10 |

### Obstacle Stats

| Characteristic | Obstacle Stat |
| --- | --- |
| Puddles | 1-3 |
| Uneven | 4-6 |
| Loose | 7-8 |
| flat | 9-10 |

### Weather Stats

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

## Stable Aution
- Happens after betting
- Odds do not change and the payout stays the same
- Should happen 60% of the time
- Should have random enhancements between 1-5, which the user should see
- Should be able to add the enhancement to any user visiable snail stat and push the stat past 10
  - speed
  - stamina
  - accel
  - agility
  - temp


## Race Screen
- Should use phaser
- Each course should have its own layout
- Each snail graphic should be unique
- Each snail should have a race personality - but this should not influence the race result.


#### Snail personalities and running styles

Each snail also receives a running style. These are behavioural characteristics rather than additional numerical attributes.

| Running style | Behaviour | Secretly Adds stat to |
| --- | --- | --- |
| Front Runner | Attempts to lead from the start | speed |
| Stalker | Maintains a position behind the leaders |     |
| Closer | Conserves energy and accelerates late |     |
| All-rounder | Adapts to different race situations |     |
| Wildcard | Inconsistent performance, potentially brilliant |     |

Running styles should influence how the snail behaves during the simulation and how it uses its attributes.
