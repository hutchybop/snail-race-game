// One-off maintenance script: backfill + enforce unique race_number on Snail docs.
if (process.env.NODE_ENV !== "production") {
  require("dotenv").config();
}

const mongoose = require("mongoose");
const { Snail } = require("../../models/Snail");
const { snailSeedData } = require("./snailSeedData");

const dbName = "snailRace";
const dbUrl = [
  "mongodb+srv://hutch:",
  encodeURIComponent(process.env.MONGODB || ""),
  "@hutchybop.kpiymrr.mongodb.net/",
  dbName,
  "?retryWrites=true&w=majority&appName=hutchyBop",
].join("");

// Ensure schema-level uniqueness is also enforced at the MongoDB index level.
const ensureUniqueRaceNumberIndex = async () => {
  const indexes = await Snail.collection.indexes();
  const raceNumberIndex = indexes.find(
    (index) =>
      index.key &&
      Object.keys(index.key).length === 1 &&
      index.key.race_number === 1
  );

  if (raceNumberIndex && !raceNumberIndex.unique) {
    await Snail.collection.dropIndex(raceNumberIndex.name);
    console.log(`Dropped non-unique index: ${raceNumberIndex.name}`);
  }

  await Snail.collection.createIndex({ race_number: 1 }, { unique: true });
  console.log("Ensured unique index on race_number.");
};

const backfillRaceNumbers = async () => {
  if (!process.env.MONGODB) {
    throw new Error("Set MONGODB in your .env file before running this script.");
  }

  await mongoose.connect(dbUrl);
  console.log("Database connected");

  // Seed names are treated as source-of-truth when they match existing docs.
  const seedNameToNumber = new Map(
    snailSeedData.map((snail) => [snail.name, snail.race_number])
  );
  const snails = await Snail.find({}).lean();

  if (!snails.length) {
    console.log("No snails found.");
    await ensureUniqueRaceNumberIndex();
    return;
  }

  const usedNumbers = new Set();
  const assignedById = new Map();

  // 1) Assign known race numbers from seed names first.
  for (const snail of snails) {
    const seedNumber = seedNameToNumber.get(snail.name);
    if (Number.isInteger(seedNumber) && seedNumber > 0) {
      assignedById.set(String(snail._id), seedNumber);
      usedNumbers.add(seedNumber);
    }
  }

  // 2) Keep existing valid numbers for non-seed snails where possible.
  for (const snail of snails) {
    const id = String(snail._id);
    if (assignedById.has(id)) continue;

    if (
      Number.isInteger(snail.race_number) &&
      snail.race_number > 0 &&
      !usedNumbers.has(snail.race_number)
    ) {
      assignedById.set(id, snail.race_number);
      usedNumbers.add(snail.race_number);
    }
  }

  // 3) Fill any remaining snails with the next available number.
  let nextNumber = 1;
  for (const snail of snails) {
    const id = String(snail._id);
    if (assignedById.has(id)) continue;

    while (usedNumbers.has(nextNumber)) {
      nextNumber += 1;
    }
    assignedById.set(id, nextNumber);
    usedNumbers.add(nextNumber);
    nextNumber += 1;
  }

  const operations = snails.map((snail) => ({
    updateOne: {
      filter: { _id: snail._id },
      update: { $set: { race_number: assignedById.get(String(snail._id)) } },
    },
  }));

  const result = await Snail.bulkWrite(operations, { ordered: true });
  console.log(`Updated ${operations.length} snails with race_number.`);
  console.log(
    `Result summary: matched=${result.matchedCount}, modified=${result.modifiedCount}`
  );

  await ensureUniqueRaceNumberIndex();
};

backfillRaceNumbers()
  .then(async () => {
    await mongoose.connection.close();
    console.log("Database connection closed");
  })
  .catch(async (error) => {
    console.error("Backfill failed:", error.message);
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
    process.exitCode = 1;
  });
