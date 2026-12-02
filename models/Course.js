const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const CourseSchema = new Schema(
  {
    // Course identity
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    // Course attributes (1-10 scale in race_design.js)
    ground_type: { type: Number, required: true, min: 1, max: 10 },
    distance: { type: Number, required: true, min: 1, max: 10 },
    bends: { type: Number, required: true, min: 1, max: 10 },
  },
  {
    // Keep timestamps for easier admin/debug later.
    timestamps: true,
  }
);

const Course = mongoose.model("Course", CourseSchema);
module.exports.Course = Course;
