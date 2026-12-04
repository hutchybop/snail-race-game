# DB Seeding (Simple Guide)

## 1) Check your data files

- `utils/db_seeding/snailSeedData.js`
- `utils/db_seeding/courseSeedData.js`
- `utils/db_seeding/raceConditionSeedData.js`

Each file should export an array in this style:

#### snails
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
#### raceConditions
```js
const raceConditionSeedData = [
  {
    obstacle: 10, // Flat
    weather: 2, // Dry
  },
  ```

## 2) Make sure your `.env` has MongoDB password

```env
MONGODB=your_mongodb_password
```

## 3) Run seed scripts from repo root

```bash
npm run seed:snails
npm run seed:snail-race-numbers
npm run seed:courses
npm run seed:conditions
```

## Notes

- Scripts use **upsert**, so running again updates existing records instead of creating duplicates.
- `seed:snail-race-numbers` backfills `race_number` on any existing snail docs already in DB.
- `race_number` is unique in DB, so duplicate race numbers are rejected.
- If seeding fails, check `.env` and your seed data format first.
