const mongoose = require("mongoose");

const teamSchema = new mongoose.Schema(
  {
    team_name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    team_code: {
      type: String,
      required: true,
      unique: true,
      min: 10000,
      max: 99999,
    },

    logo: {
      type: String,
      default: "",
    },

    coin: {
      type: Number,
      default: 10000,
      min: 0,
    },

    wallet: {
      type: Number,
      default: 0,
      min: 0,
    },

    drivers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Driver",
      },
    ],

    first_driver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Driver",
      default: null,
    },

    second_driver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Driver",
      default: null,
    },

    cars: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Car",
      },
    ],

    current_car: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Car",
      default: null,
    },

    staff: {
      chief_engineer: {
        name: {
          type: String,
          default: "",
        },
        level: {
          type: Number,
          default: 1,
          min: 1,
        },
        skill: {
          type: Number,
          default: 50,
          min: 0,
          max: 100,
        },
      },

      aerodynamicist: {
        name: {
          type: String,
          default: "",
        },
        level: {
          type: Number,
          default: 1,
          min: 1,
        },
        skill: {
          type: Number,
          default: 50,
          min: 0,
          max: 100,
        },
      },

      strategist: {
        name: {
          type: String,
          default: "",
        },
        level: {
          type: Number,
          default: 1,
          min: 1,
        },
        skill: {
          type: Number,
          default: 50,
          min: 0,
          max: 100,
        },
      },

      pit_crew: {
        level: {
          type: Number,
          default: 1,
          min: 1,
        },
        skill: {
          type: Number,
          default: 50,
          min: 0,
          max: 100,
        },
      },
    },

    development: {
      team_level: {
        type: Number,
        default: 1,
        min: 1,
      },

      research_level: {
        type: Number,
        default: 1,
        min: 1,
      },

      research_points: {
        type: Number,
        default: 0,
        min: 0,
      },
    },

    statistics: {
      points: {
        type: Number,
        default: 0,
        min: 0,
      },

      wins: {
        type: Number,
        default: 0,
        min: 0,
      },

      podiums: {
        type: Number,
        default: 0,
        min: 0,
      },

      races: {
        type: Number,
        default: 0,
        min: 0,
      },

      dnfs: {
        type: Number,
        default: 0,
        min: 0,
      },

      fastest_laps: {
        type: Number,
        default: 0,
        min: 0,
      },
    },

    status: {
      type: String,
      enum: ["active", "suspended", "inactive"],
      default: "active",
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("Team", teamSchema);
