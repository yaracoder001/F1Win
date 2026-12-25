const mongoose = require("mongoose");

const productsSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    image: {
      type: String,
      required: true,
      default: "",
    },

    driver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Driver",
    },

    car: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Car",
    },

    seller_team: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Team",
      default: null,
    },

    vip_state: {
      type: Boolean,
      default: false,
    },
    vip_value: {
      type: Number,
      min: 0,
      default: 15000,
    },
    coin: {
      type: Number,
      min: 0,
      default: 1000,
    },
    category: {
      type: String,
      enum: ["car", "driver", "coin"],
      required: true,
    },
    status: {
      type: String,
      enum: ["sell", "buyed"],
      default: "sell",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", productsSchema);
