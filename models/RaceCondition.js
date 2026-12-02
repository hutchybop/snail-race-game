const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const RaceConditionSchema = new Schema(
  {
    // Generated race environment values (1-10 scale)
    obstacle: { type: Number, required: true, min: 1, max: 10 },
    weather: { type: Number, required: true, min: 1, max: 10 },
  },
  {
    // Keep timestamps for easier admin/debug later.
    timestamps: true,
  }
);

const RaceCondition = mongoose.model("RaceCondition", RaceConditionSchema);
module.exports.RaceCondition = RaceCondition;
