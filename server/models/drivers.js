const mongoose = require("mongoose");

const driverSchema = new mongoose.Schema(
  {
    fullname: {
      type: String,
      required: true,
    },

    image: {
      type: String,
      default: "",
    },

    nationality: {
      type: String,
      default: "",
    },

    age: {
      type: Number,
      min: 18,
      max: 60,
    },

    level: {
      type: Number,
      default: 1,
      min: 1,
      max: 10,
    },

    pace: {
      type: Number,
      default: 10,
      min: 1,
      max: 100,
    },

    consistency: {
      type: Number,
      default: 10,
      min: 1,
      max: 100,
    },

    start_skill: {
      type: Number,
      default: 10,
      min: 1,
      max: 100,
    },

    wet_skill: {
      type: Number,
      default: 10,
      min: 1,
      max: 100,
    },

    tire_management: {
      type: Number,
      default: 10,
      min: 1,
      max: 100,
    },

    reaction: {
      type: Number,
      default: 10,
      min: 1,
      max: 100,
    },

    pressure_resistance: {
      type: Number,
      default: 10,
      min: 1,
      max: 100,
    },

    error_rate: {
      type: Number,
      default: 50,
      min: 0,
      max: 100,
    },

    injury_risk: {
      type: Number,
      default: 50,
      min: 0,
      max: 100,
    },

    fatigue: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },

    value: {
      type: Number,
      default: 1000,
      min: 0,
    },

    status: {
      type: String,
      enum: ["available", "contracted", "inactive"],
      default: "available",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Driver", driverSchema);