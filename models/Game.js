const mongoose = require("mongoose");
const { Schema } = mongoose;
const { PLANNING_MODE } = require("../src/race-planner/types");

const GameSchema = new Schema(
  {
    // One game is "active" until all 10 races are complete.
    status: {
      type: String,
      enum: ["active", "finished"],
      default: "active",
      required: true,
    },
    // 1-based race counter for the current game.
    currentRaceNumber: {
      type: Number,
      min: 1,
      max: 10,
      default: 1,
      required: true,
    },
    // Kept explicit so this can be changed later without hard-coding in views.
    totalRaces: {
      type: Number,
      default: 10,
      required: true,
    },
    // Current screen/state in the round flow.
    currentStage: {
      type: String,
      enum: ["betting", "auction", "auctionResult", "race", "results", "finished"],
      default: "betting",
      required: true,
    },
    // Stored race snapshots for continuity between pages/reloads.
    races: {
      type: [Schema.Types.Mixed],
      default: [],
    },
    // Planner signature version used to build this game's race slate.
    planningVersion: {
      type: String,
      trim: true,
      default: null,
    },
    // Deterministic unique signature for the planned 10-race slate.
    slateSignature: {
      type: String,
      trim: true,
      default: null,
    },
    // Optional planner metrics captured at game creation time.
    slateMetrics: {
      type: Schema.Types.Mixed,
      default: null,
    },
    // Strict by default; relaxed-override only when host explicitly chooses it.
    planningMode: {
      type: String,
      enum: [PLANNING_MODE.STRICT, PLANNING_MODE.RELAXED_OVERRIDE],
      default: PLANNING_MODE.STRICT,
      required: true,
    },
  },
  { timestamps: true }
);

const Game = mongoose.model("Game", GameSchema);
module.exports.Game = Game;
