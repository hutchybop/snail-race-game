// CLI seeding script: upserts all course records from courseSeedData.
if (process.env.NODE_ENV !== "production") {
  require("dotenv").config();
}

const mongoose = require("mongoose");
const { Course } = require("../../models/Course");
const { courseSeedData } = require("./courseSeedData");

// Keep DB connection format aligned with app.js
const dbName = "snailRace";
const dbUrl = [
  "mongodb+srv://hutch:",
  encodeURIComponent(process.env.MONGODB || ""),
  "@hutchybop.kpiymrr.mongodb.net/",
  dbName,
  "?retryWrites=true&w=majority&appName=hutchyBop",
].join("");

const seedCourses = async () => {
  if (!process.env.MONGODB) {
    throw new Error("Set MONGODB in your .env file before running the seed.");
  }

  await mongoose.connect(dbUrl);
  console.log("Database connected");

  // Upsert by name so reruns update data instead of creating duplicates.
  const operations = courseSeedData.map((course) => ({
    updateOne: {
      filter: { name: course.name },
      update: { $set: course },
      upsert: true,
    },
  }));

  const result = await Course.bulkWrite(operations, { ordered: true });
  const total = await Course.countDocuments();

  console.log(`Upserted/updated ${operations.length} courses.`);
  console.log(`Collection now contains ${total} courses.`);
  console.log(
    `Result summary: matched=${result.matchedCount}, modified=${result.modifiedCount}, upserted=${result.upsertedCount}`
  );
};

seedCourses()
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
