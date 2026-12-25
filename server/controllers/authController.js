const Team = require("../models/team");
const Driver = require('../models/drivers')
const jwt = require("jsonwebtoken");
require("dotenv").config();

const login = async (req, res) => {
  try {
    const { teamName, teamCode } = req.body;

    const team = await Team.findOne({
      team_name: teamName,
      team_code: teamCode,
    });

    if (!team) {
      return res.json({
        message: "نام تیم یا تیم کد اشتباه است.",
      });
    }

    const token = await jwt.sign(
      {
        teamId: team._id,
      },
      process.env.JWT_SECRET,
      { expiresIn: "30d" },
    );

    res.json({
      message: "Success Login",
      token,
    });
  } catch (err) {
    res.json({
      message: `خطا در هنگام ورود به تیم: ${err.message}`,
    });
  }
};

const getTeamData = async (req, res) => {
  try {
    const { teamId } = req.body;

    const team = await Team.findById(teamId)
        .populate("drivers")
        .populate("first_driver")
        .populate("second_driver")
        .populate('cars')
        .populate('current_car')
    if (!team) {
      return res.json({
        message: "تیمی یافت نشد",
      });
    }

    res.json({
      message: "دریافت اطلاعات موفقیت آمیز بود!",
      team,
    });
  } catch (err) {
    res.json({
      message: `خطا در دریافت اطلاعات تیم: ${err.message}`,
    });
  }
};

module.exports = {
  login,
  getTeamData,
};
