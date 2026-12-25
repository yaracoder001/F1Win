const mongoose = require("mongoose");

const raceEventSchema = new mongoose.Schema(
  {
    lap: { type: Number, default: 1 },
    time_sec: { type: Number, default: 0 },
    type: {
      type: String,
      enum: [
        "start",
        "overtake",
        "pitstop",
        "fastest_lap",
        "weather",
        "safety_car",
        "incident",
        "dnf",
        "finish",
      ],
      default: "incident",
    },
    team: { type: mongoose.Schema.Types.ObjectId, ref: "Team", default: null },
    team_name: { type: String, default: "" },
    message: { type: String, required: true },
  },
  { _id: false }
);

const snapshotEntrySchema = new mongoose.Schema(
  {
    team: { type: mongoose.Schema.Types.ObjectId, ref: "Team" },
    team_name: { type: String, default: "" },
    logo: { type: String, default: "" },
    position: { type: Number, required: true },
    total_time_ms: { type: Number, default: 0 },
    gap_ms: { type: Number, default: 0 },
    last_lap_ms: { type: Number, default: 0 },
    best_lap_ms: { type: Number, default: 0 },
    pit_stops: { type: Number, default: 0 },
    dnf: { type: Boolean, default: false },
  },
  { _id: false }
);

const liveSnapshotSchema = new mongoose.Schema(
  {
    lap: { type: Number, required: true },
    time_sec: { type: Number, required: true },
    standings: [snapshotEntrySchema],
  },
  { _id: false }
);

const raceSchema = new mongoose.Schema(
  {
    week: {
      type: Number,
      required: true,
      min: 1,
    },
    name: {
      type: String,
      required: true,
    },
    track: {
      type: String,
      required: true,
    },
    laps: {
      type: Number,
      required: true,
      min: 1,
    },
    weather: {
      type: String,
      enum: ["dry", "cloudy", "rain", "storm"],
      default: "dry",
    },
    temperature: {
      type: Number,
      default: 25,
    },
    track_temperature: {
      type: Number,
      default: 30,
    },
    rain_probability: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    start_time: {
      type: Date,
    },
    end_time: {
      type: Date,
    },
    duration_seconds: {
      type: Number,
      default: 1800,
      min: 30,
    },
    status: {
      type: String,
      enum: ["upcoming", "running", "finished"],
      default: "upcoming",
    },
    teams: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Team",
        required: true,
      },
    ],
    events: [raceEventSchema],
    live_snapshots: [liveSnapshotSchema],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Race", raceSchema);