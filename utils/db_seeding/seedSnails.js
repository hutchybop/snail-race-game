// CLI seeding script: upserts all snail records from snailSeedData.
if (process.env.NODE_ENV !== "production") {
  require("dotenv").config();
}

const mongoose = require("mongoose");
const { Snail } = require("../../models/Snail");
const { snailSeedData } = require("./snailSeedData");

const mongoUri = process.env.MONGODB_URI;

const seedSnails = async () => {
  if (!mongoUri) {
    throw new Error("Set MONGODB_URI in your .env file before running the seed.");
  }

  await mongoose.connect(mongoUri);
  console.log("Database connected");

  // Upsert by name so reruns update data instead of creating duplicates.
  const operations = snailSeedData.map((snail) => ({
    updateOne: {
      filter: { name: snail.name },
      update: { $set: snail },
      upsert: true,
    },
  }));

  const result = await Snail.bulkWrite(operations, { ordered: true });
  const total = await Snail.countDocuments();

  console.log(`Upserted/updated ${operations.length} snails.`);
  console.log(`Collection now contains ${total} snails.`);
  console.log(
    `Result summary: matched=${result.matchedCount}, modified=${result.modifiedCount}, upserted=${result.upsertedCount}`
  );
};

seedSnails()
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
