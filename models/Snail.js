const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const SnailSchema = new Schema(
  {
    // Basic identity
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    race_number: {
      type: Number,
      required: true,
      min: 1,
      unique: true,
    },
    ground_suit: {
      type: String,
      required: true,
      enum: [
        "Firm",
        "Firm-Good",
        "Good",
        "Good-Soft",
        "Soft",
        "Soft-Heavy",
        "Heavy",
        "Heavy-Muddy",
        "Muddy",
      ],
    },

    // Core race stats (1-10 scale)
    speed: { type: Number, required: true, min: 1, max: 10 },
    stamina: { type: Number, required: true, min: 1, max: 10 },
    accel: { type: Number, required: true, min: 1, max: 10 },
    agility: { type: Number, required: true, min: 1, max: 10 },
    temp: { type: Number, required: true, min: 1, max: 10 },

    // Ground preference stats (1-10 scale)
    firm: { type: Number, required: true, min: 1, max: 10 },
    good: { type: Number, required: true, min: 1, max: 10 },
    soft: { type: Number, required: true, min: 1, max: 10 },
    heavy: { type: Number, required: true, min: 1, max: 10 },
    muddy: { type: Number, required: true, min: 1, max: 10 },
  },
  {
    // Keep createdAt/updatedAt for easier admin/debug later.
    timestamps: true,
  }
);

const Snail = mongoose.model("Snail", SnailSchema);
module.exports.Snail = Snail;
