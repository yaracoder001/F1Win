const Driver = require("../models/drivers");
const Team = require("../models/team");
const Car = require("../models/cars");
const Admin = require("../models/admin");
const News = require("../models/news");
const Race = require("../models/races");
const RaceResult = require("../models/raceResult");
const { startRaceEngine, finalizeRaceEngine } = require("../utils/raceEngine");
const { FAMOUS_TRACKS } = require("../utils/tracks");
const { getAutoScheduleStatus, ensureDailyAutoSchedule } = require("../utils/autoScheduler");

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
require("dotenv").config();

const login = async (req, res) => {
  try {
    const { username, password } = req.body;
    const admin = await Admin.findOne({ username });

    if (!admin) {
      return res.json({
        message: "نام کاربری یا رمز عبور نادرست می باشد.",
      });
    }

    const matchPass = await bcrypt.compare(password, admin.password);

    if (!matchPass) {
      return res.json({
        message: "نام کاربری یا رمز عبور نادرست می باشد.",
      });
    }

    const adminToken = await jwt.sign(
      {
        adminId: admin._id,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "30d",
      },
    );

    res.json({
      message: "ورود موفق",
      adminToken,
    });
  } catch (err) {
    res.json({
      message: `خطا در ورود به مدیریت: ${err.message}`,
    });
  }
};

const addDriver = async (req, res) => {
  try {
    const {
      fullname,
      image,
      age,
      nationality,
      level,
      pace,
      consistency,
      start_skill,
      wet_skill,
      tire_management,
      reaction,
      pressure_resistance,
      error_rate,
      injury_risk,
      value,
      status,
    } = req.body;

    const existDriver = await Driver.findOne({ fullname });

    if (existDriver) {
      return res.json({
        message: "با این نام قبلا ثبت نام شده",
      });
    }

    const driver = new Driver({
      fullname,
      image: image || "",
      age: age || 20,
      nationality: nationality || "",
      level: level || 1,
      pace: pace ?? 10,
      consistency: consistency ?? 10,
      start_skill: start_skill ?? 10,
      wet_skill: wet_skill ?? 10,
      tire_management: tire_management ?? 10,
      reaction: reaction ?? 10,
      pressure_resistance: pressure_resistance ?? 10,
      error_rate: error_rate ?? 50,
      injury_risk: injury_risk ?? 50,
      value: value ?? 1000,
      status: status || "available",
    });

    await driver.save();

    res.json({
      message: "راننده با موفقیت ساخته شد",
      driver,
    });
  } catch (err) {
    res.json({
      message: `خطا در ساختن راننده: ${err.message}`,
    });
  }
};

const updateDriver = async (req, res) => {
  try {
    const {
      driverId,
      fullname,
      image,
      age,
      nationality,
      level,
      status,
      pace,
      consistency,
      start_skill,
      wet_skill,
      tire_management,
      reaction,
      pressure_resistance,
      error_rate,
      injury_risk,
    } = req.body;

    const updateFields = {};
    if (fullname !== undefined) updateFields.fullname = fullname;
    if (image !== undefined) updateFields.image = image;
    if (age !== undefined) updateFields.age = Number(age);
    if (nationality !== undefined) updateFields.nationality = nationality;
    if (level !== undefined) updateFields.level = Number(level);
    if (status !== undefined) updateFields.status = status;
    if (pace !== undefined) updateFields.pace = Number(pace);
    if (consistency !== undefined) updateFields.consistency = Number(consistency);
    if (start_skill !== undefined) updateFields.start_skill = Number(start_skill);
    if (wet_skill !== undefined) updateFields.wet_skill = Number(wet_skill);
    if (tire_management !== undefined) updateFields.tire_management = Number(tire_management);
    if (reaction !== undefined) updateFields.reaction = Number(reaction);
    if (pressure_resistance !== undefined) updateFields.pressure_resistance = Number(pressure_resistance);
    if (error_rate !== undefined) updateFields.error_rate = Number(error_rate);
    if (injury_risk !== undefined) updateFields.injury_risk = Number(injury_risk);

    const driver = await Driver.findByIdAndUpdate(driverId, updateFields, { new: true });
    if (!driver) {
      return res.json({ message: "راننده پیدا نشد" });
    }

    res.json({
      message: "راننده با موفقیت بروزرسانی شد",
      driver,
    });
  } catch (err) {
    res.status(500).json({
      message: `خطا در بروزرسانی راننده: ${err.message}`,
    });
  }
};

const deleteDriver = async (req, res) => {
  try {
    const { driverId } = req.body;
    const driver = await Driver.findByIdAndDelete(driverId);
    if (!driver) {
      return res.json({ message: "راننده پیدا نشد" });
    }
    res.json({
      message: "راننده با موفقیت حذف شد",
    });
  } catch (err) {
    res.status(500).json({
      message: `خطا در حذف راننده: ${err.message}`,
    });
  }
};

const addCar = async (req, res) => {
  try {
    const {
      name,
      image,
      level,
      engine,
      gearbox,
      chassis,
      front_wing,
      rear_wing,
      brakes,
      cooling,
      overall_rating,
      overall_reliability,
      status,
    } = req.body;

    const existCar = await Car.findOne({ name });

    if (existCar) {
      return res.json({
        message: "با این نام قبلا ساخته شده",
      });
    }

    const car = new Car({
      name,
      image: image || "",
      level: level || 1,
      engine: engine ?? 10,
      gearbox: gearbox ?? 10,
      chassis: chassis ?? 10,
      front_wing: front_wing ?? 10,
      rear_wing: rear_wing ?? 10,
      brakes: brakes ?? 10,
      cooling: cooling ?? 10,
      overall_rating: overall_rating ?? 50,
      overall_reliability: overall_reliability ?? 50,
      status: status || "active",
    });

    await car.save();

    res.json({
      message: "ماشین با موفقیت ساخته شد",
      car,
    });
  } catch (err) {
    res.json({
      message: `خطا در ساختن ماشین: ${err.message}`,
    });
  }
};

const updateCar = async (req, res) => {
  try {
    const {
      carId,
      name,
      image,
      level,
      engine,
      gearbox,
      chassis,
      front_wing,
      rear_wing,
      brakes,
      cooling,
      overall_rating,
      overall_reliability,
      status,
    } = req.body;

    const updateFields = {};
    if (name !== undefined) updateFields.name = name;
    if (image !== undefined) updateFields.image = image;
    if (level !== undefined) updateFields.level = Number(level);
    if (engine !== undefined) updateFields.engine = Number(engine);
    if (gearbox !== undefined) updateFields.gearbox = Number(gearbox);
    if (chassis !== undefined) updateFields.chassis = Number(chassis);
    if (front_wing !== undefined) updateFields.front_wing = Number(front_wing);
    if (rear_wing !== undefined) updateFields.rear_wing = Number(rear_wing);
    if (brakes !== undefined) updateFields.brakes = Number(brakes);
    if (cooling !== undefined) updateFields.cooling = Number(cooling);
    if (overall_rating !== undefined) updateFields.overall_rating = Number(overall_rating);
    if (overall_reliability !== undefined) updateFields.overall_reliability = Number(overall_reliability);
    if (status !== undefined) updateFields.status = status;

    const car = await Car.findByIdAndUpdate(carId, updateFields, { new: true });
    if (!car) {
      return res.json({ message: "ماشین پیدا نشد" });
    }

    res.json({
      message: "ماشین با موفقیت بروزرسانی شد",
      car,
    });
  } catch (err) {
    res.status(500).json({
      message: `خطا در بروزرسانی ماشین: ${err.message}`,
    });
  }
};

const deleteCar = async (req, res) => {
  try {
    const { carId } = req.body;
    const car = await Car.findByIdAndDelete(carId);
    if (!car) {
      return res.json({ message: "ماشین پیدا نشد" });
    }
    res.json({
      message: "ماشین با موفقیت حذف شد",
    });
  } catch (err) {
    res.status(500).json({
      message: `خطا در حذف ماشین: ${err.message}`,
    });
  }
};

const generateTeamCode = async () => {
  let teamCode;
  let exists = true;
  while (exists) {
    teamCode = String(Math.floor(10000 + Math.random() * 90000));
    exists = await Team.exists({ team_code: teamCode });
  }
  return teamCode;
};

const addTeam = async (req, res) => {
  try {
    const { teamLogo, teamName } = req.body;

    const teamCode = await generateTeamCode();

    const existTeam = await Team.findOne({
      $or: [{ team_name: teamName }, { team_code: teamCode }],
    });

    if (existTeam) {
      return res.json({
        message: "با این مشخصات قبلا ثبت نام شده",
      });
    }

    const team = new Team({
      logo: teamLogo,
      team_name: teamName,
      team_code: teamCode,
    });

    await team.save();

    res.json({
      message: "تیم با موفقیت ساخته شد",
      team,
    });
  } catch (err) {
    res.json({
      message: `خطا در ساختن تیم: ${err.message}`,
    });
  }
};

const addNews = async (req, res) => {
  try {
    const { adminId, image, title, details, event } = req.body;

    if (adminId) {
      const existAdmin = await Admin.findById(adminId);
      if (!existAdmin) {
        return res.json({
          message: "شما مدیر نیستید!",
        });
      }
    }

    const news = new News({
      title,
      details,
      event,
      image,
    });

    await news.save();

    res.json({
      message: "خبر با موفقیت ثبت شد.",
      news,
    });
  } catch (err) {
    res.json({
      message: `خطا در افزودن خبر: ${err.message}`,
    });
  }
};

const updateNews = async (req, res) => {
  try {
    const { newsId, image, title, details, event } = req.body;
    const news = await News.findByIdAndUpdate(
      newsId,
      { image, title, details, event },
      { new: true }
    );
    if (!news) {
      return res.json({ message: "خبر پیدا نشد" });
    }
    res.json({
      message: "خبر با موفقیت بروزرسانی شد",
      news,
    });
  } catch (err) {
    res.status(500).json({
      message: `خطا در بروزرسانی خبر: ${err.message}`,
    });
  }
};

const deleteNews = async (req, res) => {
  try {
    const { newsId } = req.body;
    const news = await News.findByIdAndDelete(newsId);
    if (!news) {
      return res.json({ message: "خبر پیدا نشد" });
    }
    res.json({
      message: "خبر با موفقیت حذف شد",
    });
  } catch (err) {
    res.status(500).json({
      message: `خطا در حذف خبر: ${err.message}`,
    });
  }
};

const getAdminData = async (req, res) => {
  try {
    const { adminId } = req.body;

    const admin = await Admin.findById(adminId);

    if (!admin) {
      return res.json({
        message: "ادمین پیدا نشد",
      });
    }

    res.json({
      adminData: {
        _id: admin._id,
        username: admin.username,
        fullname: admin.fullname,
        type: admin.type,
      },
    });
  } catch (err) {
    res.json({
      message: `خطا در دریافت اطلاعات ادمین: ${err.message}`,
    });
  }
};

const getAdminById = async (req, res) => {
  try {
    const { adminId } = req.params;
    const admin = await Admin.findById(adminId).select("-password");
    if (!admin) {
      return res.json({ message: "ادمین پیدا نشد" });
    }
    res.json({ admin });
  } catch (err) {
    res.status(500).json({
      message: `خطا در دریافت اطلاعات ادمین: ${err.message}`,
    });
  }
};

const addAdmin = async (req, res) => {
  try {
    const { username, fullname, type, password } = req.body;
    const existAdmin = await Admin.findOne({ username });
    if (existAdmin) {
      return res.json({ message: "این نام کاربری قبلاً ثبت شده است" });
    }
    const hashPass = await bcrypt.hash(password, 10);
    const admin = new Admin({
      username,
      fullname,
      type: type || "ادمین",
      password: hashPass,
    });
    await admin.save();
    res.json({
      message: "ادمین با موفقیت ساخته شد",
      admin: { _id: admin._id, username: admin.username, fullname: admin.fullname, type: admin.type },
    });
  } catch (err) {
    res.status(500).json({
      message: `خطا در ساخت ادمین: ${err.message}`,
    });
  }
};

const updateAdmin = async (req, res) => {
  try {
    const { adminId, username, fullname, type, password } = req.body;
    const updateFields = {};
    if (username !== undefined) updateFields.username = username;
    if (fullname !== undefined) updateFields.fullname = fullname;
    if (type !== undefined) updateFields.type = type;
    if (password && password.trim() !== "") {
      updateFields.password = await bcrypt.hash(password, 10);
    }

    const admin = await Admin.findByIdAndUpdate(adminId, updateFields, { new: true }).select("-password");
    if (!admin) {
      return res.json({ message: "ادمین پیدا نشد" });
    }
    res.json({
      message: "ادمین با موفقیت بروزرسانی شد",
      admin,
    });
  } catch (err) {
    res.status(500).json({
      message: `خطا در بروزرسانی ادمین: ${err.message}`,
    });
  }
};

const deleteAdmin = async (req, res) => {
  try {
    const { adminId } = req.body;
    const admin = await Admin.findByIdAndDelete(adminId);
    if (!admin) {
      return res.json({ message: "ادمین پیدا نشد" });
    }
    res.json({
      message: "ادمین با موفقیت حذف شد",
    });
  } catch (err) {
    res.status(500).json({
      message: `خطا در حذف ادمین: ${err.message}`,
    });
  }
};

const getTeamsData = async (req, res) => {
  try {
    const teams = await Team.find();

    res.json({
      teamsData: teams,
    });
  } catch (err) {
    res.json({
      message: `خطا در گرفتن تیم‌ها: ${err.message}`,
    });
  }
};

const getDriversData = async (req, res) => {
  try {
    const drivers = await Driver.find();
    res.json({
      driversData: drivers,
    });
  } catch (err) {
    res.json({
      message: `خطا در گرفتن راننده ها: ${err.message}`,
    });
  }
};

const getCarsData = async (req, res) => {
  try {
    const cars = await Car.find();
    res.json({
      carsData: cars,
    });
  } catch (err) {
    res.json({
      message: `خطا در گرفتن ماشین ها: ${err.message}`,
    });
  }
};

const getNewsData = async (req, res) => {
  try {
    const news = await News.find();
    res.json({
      newsData: news,
    });
  } catch (err) {
    res.json({
      message: `خطا در گرفتن اخبار: ${err.message}`,
    });
  }
};

const createRace = async (req, res) => {
  try {
    const {
      week,
      name,
      track,
      laps,
      weather,
      temperature,
      trackTemperature,
      rainProbability,
      startTime,
      endTime,
      durationSeconds,
      teams,
    } = req.body;

    const race = new Race({
      week: Number(week),
      name,
      track,
      laps: Number(laps),
      weather,
      temperature: Number(temperature ?? 25),
      track_temperature: Number(trackTemperature ?? 30),
      rain_probability: Number(rainProbability ?? 0),
      start_time: startTime,
      end_time: endTime,
      duration_seconds: durationSeconds ? Math.max(30, Number(durationSeconds)) : 1800,
      teams: teams || [],
    });

    await race.save();
    res.json({
      message: "مسابقه با موفقیت ایجاد شد",
      race,
    });
  } catch (err) {
    res.json({
      message: `خطا در ایجاد مسابقه: ${err.message}`,
    });
  }
};

const getRacesData = async (req, res) => {
  try {
    const races = await Race.find().sort({ week: 1, start_time: 1 }).populate("teams");
    const results = await RaceResult.find().sort({ position: 1 }).populate("team");
    res.json({
      racesData: races,
      resultsData: results,
    });
  } catch (err) {
    res.status(500).json({
      message: `خطا در گرفتن مسابقات: ${err.message}`,
    });
  }
};

const updateRace = async (req, res) => {
  try {
    const {
      raceId,
      week,
      name,
      track,
      laps,
      weather,
      temperature,
      trackTemperature,
      rainProbability,
      startTime,
      endTime,
      durationSeconds,
      status,
      teams,
    } = req.body;

    const updateFields = {};
    if (week !== undefined) updateFields.week = Number(week);
    if (name !== undefined) updateFields.name = name;
    if (track !== undefined) updateFields.track = track;
    if (laps !== undefined) updateFields.laps = Number(laps);
    if (weather !== undefined) updateFields.weather = weather;
    if (temperature !== undefined) updateFields.temperature = Number(temperature);
    if (trackTemperature !== undefined) updateFields.track_temperature = Number(trackTemperature);
    if (rainProbability !== undefined) updateFields.rain_probability = Number(rainProbability);
    if (startTime !== undefined) updateFields.start_time = startTime;
    if (endTime !== undefined) updateFields.end_time = endTime;
    if (status !== undefined) updateFields.status = status;
    if (durationSeconds !== undefined) updateFields.duration_seconds = Math.max(30, Number(durationSeconds));
    if (teams !== undefined) updateFields.teams = teams;

    const race = await Race.findByIdAndUpdate(raceId, updateFields, { new: true }).populate("teams");
    if (!race) {
      return res.json({ message: "مسابقه پیدا نشد" });
    }
    res.json({
      message: "مسابقه با موفقیت بروزرسانی شد",
      race,
    });
  } catch (err) {
    res.status(500).json({
      message: `خطا در بروزرسانی مسابقه: ${err.message}`,
    });
  }
};

const deleteRace = async (req, res) => {
  try {
    const { raceId } = req.body;
    const race = await Race.findByIdAndDelete(raceId);
    if (!race) {
      return res.json({ message: "مسابقه پیدا نشد" });
    }
    await RaceResult.deleteMany({ race: raceId });
    res.json({
      message: "مسابقه با موفقیت حذف شد",
    });
  } catch (err) {
    res.status(500).json({
      message: `خطا در حذف مسابقه: ${err.message}`,
    });
  }
};

const startRace = async (req, res) => {
  try {
    const { raceId, durationSeconds } = req.body;
    const race = await startRaceEngine(raceId, {
      resetClock: true,
      durationSeconds,
    });
    if (!race) {
      return res.json({ message: "مسابقه پیدا نشد" });
    }
    res.json({
      message: "مسابقه با موفقیت آغاز شد",
      race,
    });
  } catch (err) {
    res.status(500).json({
      message: `خطا در شروع مسابقه: ${err.message}`,
    });
  }
};

const finishRace = async (req, res) => {
  try {
    const { raceId } = req.body;
    const result = await finalizeRaceEngine(raceId);
    if (!result) {
      return res.json({ message: "مسابقه پیدا نشد" });
    }
    if (result.status === "finished" && !result.results) {
      return res.json({ message: "این مسابقه قبلاً به پایان رسیده است" });
    }
    res.json({
      message: "مسابقه با موفقیت برگزار و نتایج ثبت شد",
      results: result.results || [],
    });
  } catch (err) {
    res.status(500).json({
      message: `خطا در برگزاری مسابقه: ${err.message}`,
    });
  }
};

const getNextRace = async (req, res) => {
  try {
    const race = await Race.findOne({
      status: "upcoming",
      start_time: { $gte: new Date() },
    })
      .sort({ start_time: 1 })
      .populate("teams");

    if (!race) {
      return res.json({
        message: "مسابقه ای وجود ندارد",
        race: null,
      });
    }

    res.status(200).json({
      message: "مسابقه بعدی با موفقیت دریافت شد.",
      race,
    });
  } catch (err) {
    res.status(500).json({
      message: `خطا در گرفتن مسابقه بعدی: ${err.message}`,
    });
  }
};

const getAdminsData = async (req, res) => {
  try {
    const admins = await Admin.find().select("-password");
    res.json({
      adminsData: admins,
    });
  } catch (err) {
    res.status(500).json({
      message: `خطا در گرفتن اطلاعات ادمین‌ها: ${err.message}`,
    });
  }
};

const updateTeamData = async (req, res) => {
  try {
    const { teamId, logo, teamName, wallet, coin } = req.body;

    const team = await Team.findByIdAndUpdate(
      teamId,
      {
        team_name: teamName,
        logo,
        wallet: Number(wallet),
        coin: Number(coin),
      },
      { new: true }
    );

    if (!team) {
      return res.json({
        message: "تیمی پیدا نشد!",
      });
    }

    res.json({
      message: "تیم با موفقیت بروز شد.",
      team,
    });
  } catch (err) {
    res.status(500).json({
      message: `خطا در بروزرسانی اطلاعات تیم: ${err.message}`,
    });
  }
};

const deleteTeam = async (req, res) => {
  try {
    const { teamId } = req.body;

    const team = await Team.findByIdAndDelete(teamId);
    if (!team) {
      return res.json({
        message: "تیمی پیدا نشد!",
      });
    }

    res.json({
      message: "تیم با موفقیت حذف شد",
    });
  } catch (err) {
    res.json({
      message: `خطا در حذف تیم: ${err.message}`,
    });
  }
};


const getTracksList = async (req, res) => {
  res.json({
    tracks: FAMOUS_TRACKS,
    total: FAMOUS_TRACKS.length,
  });
};

const getAutoSchedule = async (req, res) => {
  try {
    const status = await getAutoScheduleStatus();
    res.json(status);
  } catch (err) {
    res.status(500).json({ message: `خطا در دریافت وضعیت زمان‌بندی: ${err.message}` });
  }
};

const triggerAutoSchedule = async (req, res) => {
  try {
    const result = await ensureDailyAutoSchedule({ forceCreateOne: Boolean(req.body?.forceCreateOne) });
    const status = await getAutoScheduleStatus();
    res.json({ ...result, status });
  } catch (err) {
    res.status(500).json({ message: `خطا در اجرای زمان‌بندی خودکار: ${err.message}` });
  }
};

module.exports = {
  login,
  addDriver,
  updateDriver,
  deleteDriver,
  addTeam,
  addCar,
  updateCar,
  deleteCar,
  addNews,
  updateNews,
  deleteNews,
  getAdminData,
  getAdminById,
  addAdmin,
  updateAdmin,
  deleteAdmin,
  getTeamsData,
  getDriversData,
  getCarsData,
  getNewsData,
  createRace,
  getRacesData,
  updateRace,
  deleteRace,
  startRace,
  finishRace,
  getNextRace,
  getAdminsData,
  updateTeamData,
  deleteTeam,
  getTracksList,
  getAutoSchedule,
  triggerAutoSchedule,
};
