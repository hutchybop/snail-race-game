// CLI seeding script: upserts race condition combinations (obstacle + weather).
if (process.env.NODE_ENV !== "production") {
  require("dotenv").config();
}

const mongoose = require("mongoose");
const { RaceCondition } = require("../../models/RaceCondition");
const { raceConditionSeedData } = require("./raceConditionSeedData");

const mongoUri = process.env.MONGODB_URI;

// Utility for readable logging output.
const getConditionKey = (condition) => `${condition.obstacle}-${condition.weather}`;

const seedRaceConditions = async () => {
  if (!mongoUri) {
    throw new Error("Set MONGODB_URI in your .env file before running the seed.");
  }

  await mongoose.connect(mongoUri);
  console.log("Database connected");

  // Use obstacle+weather pair as the unique identity for each condition.
  const operations = raceConditionSeedData.map((condition) => ({
    updateOne: {
      filter: {
        obstacle: condition.obstacle,
        weather: condition.weather,
      },
      update: { $set: condition },
      upsert: true,
    },
  }));

  const result = await RaceCondition.bulkWrite(operations, { ordered: true });
  const total = await RaceCondition.countDocuments();

  console.log(
    `Upserted/updated ${operations.length} race conditions: ${raceConditionSeedData
      .map(getConditionKey)
      .join(", ")}`
  );
  console.log(`Collection now contains ${total} race conditions.`);
  console.log(
    `Result summary: matched=${result.matchedCount}, modified=${result.modifiedCount}, upserted=${result.upsertedCount}`
  );
};

seedRaceConditions()
  .then(async () => {
    await mongoose.connection.close();
    console.log("Database connection closed");
  })
  .catch(async (error) => {
    console.error("Seeding failed:", error.message);
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
    process.exitCode = 1;
  });
