# DB Seeding (Simple Guide)

## 1) Check your data files

- `utils/db_seeding/snailSeedData.js`
- `utils/db_seeding/courseSeedData.js`
- `utils/db_seeding/raceConditionSeedData.js`

Each file should export an array in this style:

#### Snails
```js
const snailSeedData = [
  {
    name: "Turbo Escargot",
    race_number: 1,
    speed: 9,
    stamina: 5,
    accel: 9,
    agility: 6,
    temp: 4,
    ground_suit: "Firm",
    firm: 10,
    good: 6,
    soft: 4,
    heavy: 2,
    muddy: 1,
  },
```
#### Courses
```js
const courseSeedData = [
  {
    name: "Sunbaked Patio Sprint",
    ground_type: 1,
    distance: 2,
    bends: 5,
  },
]
```
#### Race conditions
```js
const raceConditionSeedData = [
  {
    obstacle: 10, // Flat
    weather: 2, // Dry
  },
];
```

## 2) Configure MongoDB

Copy `.env.example` to `.env` and set `MONGODB_URI` to your full MongoDB
connection URI. URL-encode special characters in the username or password.
The example URI uses the project's current Atlas cluster; replace it if you
are connecting to a different cluster.

## 3) Run seed scripts from repo root

```bash
npm run seed:snails
npm run seed:snail-race-numbers
npm run seed:courses
npm run seed:conditions
```

## Notes

- Scripts use **upsert**, so running again updates existing records instead of creating duplicates.
- These scripts write to the configured database. Confirm `MONGODB_URI` points
  to the intended database before running them.
- `seed:snail-race-numbers` backfills `race_number` on any existing snail docs already in DB.
- `race_number` is unique in DB, so duplicate race numbers are rejected.
- If seeding fails, check `.env` and your seed data format first.
