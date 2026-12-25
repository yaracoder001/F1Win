const Driver = require("../models/drivers");
const Team = require("../models/team");
const Car = require("../models/cars");
const Race = require("../models/races");
const RaceResult = require("../models/raceResult");
const { startRaceEngine, finalizeRaceEngine, getDurationSeconds } = require("../utils/raceEngine");

const upgradeDriver = async (req, res) => {
  try {
    const { driverId, teamId, upgradeValue } = req.body;

    const team = await Team.findById(teamId);

    if (!team) {
      return res.status(404).json({
        message: "تیم پیدا نشد.",
      });
    }

    const driver = await Driver.findById(driverId);

    if (!driver) {
      return res.status(404).json({
        message: "راننده پیدا نشد.",
      });
    }

    if (driver.level >= 10) {
      return res.status(400).json({
        message: "راننده در بالاترین سطح قرار دارد.",
      });
    }

    const teamValue = Number(team.coin);
    const value = Number(upgradeValue);

    if (teamValue < value) {
      return res.status(400).json({
        message: "موجودی تیم کافی نیست.",
      });
    }

    team.coin -= value;
    driver.level = Math.min(10, driver.level + 1);

    driver.pace = Math.min(100, driver.pace + 10);
    driver.consistency = Math.min(100, driver.consistency + 10);
    driver.start_skill = Math.min(100, driver.start_skill + 10);
    driver.wet_skill = Math.min(100, driver.wet_skill + 10);
    driver.tire_management = Math.min(100, driver.tire_management + 10);
    driver.reaction = Math.min(100, driver.reaction + 10);
    driver.pressure_resistance = Math.min(100, driver.pressure_resistance + 10);
    driver.error_rate = Math.max(0, driver.error_rate - 5);
    driver.injury_risk = Math.max(0, driver.injury_risk - 5);

    await driver.save();
    await team.save();

    return res.status(200).json({
      message: "راننده با موفقیت ارتقا یافت.",
    });
  } catch (err) {
    res.status(500).json({
      message: `خطا در ارتقاء راننده: ${err.message}`,
    });
  }
};

const setFirstDriver = async (req, res) => {
  try {
    const { driverId, teamId } = req.body;

    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(404).json({
        message: "تیم پیدا نشد",
      });
    }

    if (team.second_driver?.toString() === driverId.toString()) {
      return res.json({
        message: "این راننده در حال حاضر راننده دوم است.",
      });
    }

    const driverExist = team.drivers.some(
      (id) => id.toString() === driverId.toString(),
    );
    if (!driverExist) {
      return res.json({
        message: "این راننده در این تیم وجود ندارد",
      });
    }

    if (team.first_driver?.toString() === driverId.toString()) {
      return res.json({
        message: "این راننده در حال حاضر راننده اول است.",
      });
    }

    team.first_driver = driverId;

    await team.save();

    return res.status(200).json({
      message: "راننده اول با موفقیت انتخاب شد",
    });
  } catch (err) {
    return res.status(500).json({
      message: `خطا در چیدن اولین راننده: ${err.message}`,
    });
  }
};

const setSecondDriver = async (req, res) => {
  try {
    const { driverId, teamId } = req.body;

    const team = await Team.findById(teamId);
    if (!team) {
      return res.json({
        message: "تیم پیدا نشد",
      });
    }

    if (team.first_driver?.toString() === driverId.toString()) {
      return res.json({
        message: "این راننده در حال حاضر راننده اول است.",
      });
    }

    const driverExist = team.drivers.some(
      (id) => id.toString() === driverId.toString(),
    );

    if (!driverExist) {
      return res.json({
        message: "این راننده در این تیم وجود ندارد",
      });
    }

    if (team.second_driver?.toString() === driverId.toString()) {
      return res.json({
        message: "این راننده در حال حاضر راننده دوم است.",
      });
    }

    team.second_driver = driverId;

    await team.save();

    res.json({
      message: "راننده دوم با موفقیت انتخاب شد",
    });
  } catch (err) {
    res.status(500).json({
      message: `خطا در چیدن دومین راننده: ${err.message}`,
    });
  }
};

const setCurrentCar = async (req, res) => {
  try {
    const { teamId, carId } = req.body;

    const team = await Team.findById(teamId);

    if (!team) {
      return res.json({
        message: "تیمی پیدا نشد",
      });
    }

    const car = await Car.findById(carId);
    if (!car) {
      return res.json({
        message: "ماشین با این شناسه وجود ندارد",
      });
    }

    if (team.current_car?.toString() === carId.toString()) {
      return res.json({
        message: "این ماشین از قبل انتخاب شده",
      });
    }

    team.current_car = carId;

    await team.save();

    res.json({
      message: "ماشین انتخابی با موفقیت ست شد",
    });
  } catch (err) {
    res.status(500).json({
      message: `خطا در ست کردن ماشین انتخابی: ${err.message}`,
    });
  }
};

const carUpgrade = async (req, res) => {
  try {
    const { carId, teamId, upgradeValue } = req.body;

    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(400).json({
        message: "تیمی پیدا نشد",
      });
    }

    const car = await Car.findById(carId);
    if (!car) {
      return res.status(404).json({
        message: "ماشین پیدا نشد",
      });
    }

    const existCar = team.cars.some((id) => id.toString() === carId.toString());
    if (!existCar) {
      return res.status(400).json({
        message: "ماشینی با این شناسه در تیم شما وجود ندارد",
      });
    }

    const teamValue = Number(team.coin);
    const value = Number(upgradeValue);

    if (teamValue < value) {
      return res.status(400).json({
        message: "موجودی شما کافی نمیباشد",
      });
    }

    team.coin -= value;

    car.level += 1;
    car.engine = Math.min(100, car.engine + 10);
    car.gearbox = Math.min(100, car.gearbox + 10);
    car.chassis = Math.min(100, car.chassis + 10);
    car.front_wing = Math.min(100, car.front_wing + 10);
    car.rear_wing = Math.min(100, car.rear_wing + 10);
    car.brakes = Math.min(100, car.brakes + 10);
    car.cooling = Math.min(100, car.cooling + 10);
    car.overall_rating = Math.min(100, car.overall_rating + 5);
    car.overall_reliability = Math.min(100, car.overall_reliability + 5);

    await team.save();
    await car.save();

    return res.status(200).json({
      message: "ماشین با موفقیت ارتقاء یافت",
    });
  } catch (err) {
    res.status(500).json({
      message: `خطا در ارتقاء ماشین: ${err.message}`,
    });
  }
};

const getLatestRace = async (req, res) => {
  try {
    const { teamId } = req.body;

    let race = await Race.findOne({
      teams: teamId,
      status: "running",
    }).populate("teams");

    if (!race) {
      race = await Race.findOne({
        teams: teamId,
        status: "upcoming",
        start_time: { $gte: new Date() },
      })
        .sort({ start_time: 1 })
        .populate("teams");
    }

    if (!race) {
      return res.json({
        message: "مسابقه ای پیدا نشد.",
      });
    }

    res.json({
      message: "مسابقه بعدی با موفقیت پیدا شد",
      race,
    });
  } catch (err) {
    res.status(500).json({
      message: `خطا در گرفتن آخرین مسابقه: ${err.message}`,
    });
  }
};

const getLeagueData = async (req, res) => {
  try {
    const races = await Race.find()
      .sort({ week: 1, start_time: 1 })
      .populate("teams");

    const results = await RaceResult.find()
      .sort({ position: 1 })
      .populate("race")
      .populate("team");

    const standings = await Team.find({ status: "active" })
      .sort({ "statistics.points": -1, "statistics.wins": -1, "statistics.podiums": -1 })
      .populate("first_driver")
      .populate("second_driver")
      .populate("current_car");

    res.json({
      races,
      results,
      standings,
    });
  } catch (err) {
    res.status(500).json({
      message: `خطا در دریافت اطلاعات لیگ: ${err.message}`,
    });
  }
};


const getLiveRace = async (req, res) => {
  try {
    const { raceId } = req.params;
    let race = await Race.findById(raceId).populate("teams");
    if (!race) {
      return res.status(404).json({ message: "مسابقه پیدا نشد" });
    }

    const now = new Date();
    const durationSec = getDurationSeconds(race);

    // Auto-start if start_time has passed
    if (race.status === "upcoming" && race.start_time && new Date(race.start_time) <= now) {
      race = await startRaceEngine(race._id);
      race = await Race.findById(raceId).populate("teams");
    }

    if (race.status === "upcoming") {
      return res.json({
        race,
        elapsed_sec: 0,
        duration_seconds: durationSec,
        current_lap: 0,
        progress_percent: 0,
        leaderboard: (race.teams || []).map((t, idx) => ({
          team: t._id,
          team_name: t.team_name,
          logo: t.logo || "",
          position: idx + 1,
          total_time_ms: 0,
          gap_ms: 0,
          last_lap_ms: 0,
          best_lap_ms: 0,
          pit_stops: 0,
          dnf: false,
        })),
        events: [],
        snapshots: [],
      });
    }

    const startMs = race.start_time ? new Date(race.start_time).getTime() : now.getTime();
    let elapsedSec = Math.max(0, Math.floor((now.getTime() - startMs) / 1000));

    if (race.status === "running" && elapsedSec >= durationSec) {
      await finalizeRaceEngine(race._id);
      race = await Race.findById(raceId).populate("teams");
    }

    if (race.status === "finished") {
      elapsedSec = durationSec;
    }

    const snapshots = race.live_snapshots || [];
    let currentSnap = snapshots[0] || { lap: 1, time_sec: 0, standings: [] };
    for (const snap of snapshots) {
      if (snap.time_sec <= elapsedSec) {
        currentSnap = snap;
      }
    }

    const visibleEvents = (race.events || []).filter((ev) => ev.time_sec <= elapsedSec);

    res.json({
      race: {
        _id: race._id,
        week: race.week,
        name: race.name,
        track: race.track,
        laps: race.laps,
        weather: race.weather,
        temperature: race.temperature,
        track_temperature: race.track_temperature,
        rain_probability: race.rain_probability,
        start_time: race.start_time,
        end_time: race.end_time,
        status: race.status,
      },
      elapsed_sec: elapsedSec,
      duration_seconds: durationSec,
      current_lap: currentSnap.lap || 1,
      progress_percent: Math.min(100, Math.round((elapsedSec / durationSec) * 100)),
      leaderboard: currentSnap.standings || [],
      events: visibleEvents,
      snapshots,
    });
  } catch (err) {
    res.status(500).json({
      message: `خطا در دریافت اطلاعات زنده مسابقه: ${err.message}`,
    });
  }
};

module.exports = {
  upgradeDriver,
  setFirstDriver,
  setSecondDriver,
  carUpgrade,
  setCurrentCar,
  getLatestRace,
  getLeagueData,
  getLiveRace,
};
