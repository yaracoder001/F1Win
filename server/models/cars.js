const mongoose = require("mongoose");

const carSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    image: {
      type: String,
      required: true,
      default: "",
    },

    level: {
      type: Number,
      default: 1,
      min: 1,
    },

    engine: {
      type: Number,
      default: 10,
      min: 0,
      max: 100,
    },

    gearbox: {
      type: Number,
      default: 10,
      min: 0,
      max: 100,
    },

    chassis: {
      type: Number,
      default: 10,
      min: 0,
      max: 100,
    },

    front_wing: {
      type: Number,
      default: 10,
      min: 0,
      max: 100,
    },

    rear_wing: {
      type: Number,
      default: 10,
      min: 0,
      max: 100,
    },

    brakes: {
      type: Number,
      default: 10,
      min: 0,
      max: 100,
    },

    cooling: {
      type: Number,
      default: 10,
      min: 0,
      max: 100,
    },

    overall_rating: {
      type: Number,
      default: 50,
      min: 0,
      max: 100,
    },

    overall_reliability: {
      type: Number,
      default: 50,
      min: 0,
      max: 100,
    },

    status: {
      type: String,
      enum: ["active", "inactive", "destroyed"],
      default: "active",
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("Car", carSchema);
