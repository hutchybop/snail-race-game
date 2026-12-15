const mongoose = require("mongoose");
const { Schema } = mongoose;

const UsedSlateSchema = new Schema(
  {
    // Deterministic hash of normalized race slate inputs.
    signature: {
      type: String,
      required: true,
      trim: true,
      unique: true,
      index: true,
    },
    // Planner logic/version marker included in signature inputs and audits.
    planningVersion: {
      type: String,
      required: true,
      trim: true,
    },
    // Optional snapshot for audit/debugging of why this slate was accepted.
    metrics: {
      type: Schema.Types.Mixed,
      default: null,
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const UsedSlate = mongoose.model("UsedSlate", UsedSlateSchema);
module.exports.UsedSlate = UsedSlate;
