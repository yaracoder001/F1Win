const mongoose = require("mongoose");

const raceResultSchema = new mongoose.Schema(
  {
    race: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Race",
      required: true,
    },
    team: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Team",
      required: true,
    },
    position: {
      type: Number,
      required: true,
    },
    points: {
      type: Number,
      default: 0,
    },
    coin_reward: {
      type: Number,
      default: 0,
    },
    fastest_lap: {
      type: Boolean,
      default: false,
    },
    dnf: {
      type: Boolean,
      default: false,
    },
    total_time_ms: {
      type: Number,
      default: 0,
    },
    gap_ms: {
      type: Number,
      default: 0,
    },
    best_lap_ms: {
      type: Number,
      default: 0,
    },
    pit_stops: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("RaceResult", raceResultSchema);
