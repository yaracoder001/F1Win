const Race = require("../models/races");
const Team = require("../models/team");
const { FAMOUS_TRACKS } = require("./tracks");

// برنامه روزانه مسابقات خودکار: ۴ بازی در روز در ساعت‌های ۲، ۴، ۶، ۸ (پایان هر بازی ۳۰ دقیقه، کل بازه ۲ تا ۱۰)
const AUTO_RACE_HOURS = (process.env.AUTO_RACE_HOURS || "2,4,6,8")
  .split(",")
  .map((h) => Number(h.trim()))
  .filter((h) => Number.isFinite(h) && h >= 0 && h <= 23)
  .sort((a, b) => a - b);

const DEFAULT_DURATION_SECONDS = Math.max(
  30,
  Number(process.env.AUTO_RACE_DURATION_SECONDS) || 1800 // پیش‌فرض ۳۰ دقیقه واقعی
);
const MAX_RACES_PER_DAY = AUTO_RACE_HOURS.length; // 4 بازی در روز
const MS_PER_HOUR = 60 * 60 * 1000;

function pickWeather(rainProb) {
  const roll = Math.random() * 100;
  if (roll < rainProb * 0.3) return "storm";
  if (roll < rainProb) return "rain";
  if (roll < rainProb + 25) return "cloudy";
  return "dry";
}

function getTodayBounds(now = new Date()) {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);
  return { start, end };
}

function getSlotDate(baseDate, hour) {
  const d = new Date(baseDate);
  d.setHours(hour, 0, 0, 0);
  return d;
}

async function getEligibleTeams() {
  return Team.find({
    first_driver: { $ne: null },
    second_driver: { $ne: null },
    current_car: { $ne: null },
  }).select("_id team_name");
}

async function computeNextWeekNumber(targetStartTime) {
  const firstRace = await Race.findOne().sort({ start_time: 1, createdAt: 1 }).select("start_time week");
  const latestRace = await Race.findOne().sort({ week: -1 }).select("week start_time");

  if (!firstRace || !firstRace.start_time) {
    return 1;
  }

  // هر ساعت واقعی = ۱ هفته بازی
  const hoursElapsed = Math.floor(
    (new Date(targetStartTime).getTime() - new Date(firstRace.start_time).getTime()) / MS_PER_HOUR
  );
  const computedByClock = Math.max(1, hoursElapsed + 1);
  const nextSequential = (latestRace?.week || 0) + 1;
  return Math.max(computedByClock, nextSequential);
}

async function pickNextTrack() {
  const recentRaces = await Race.find()
    .sort({ createdAt: -1 })
    .limit(12)
    .select("track");
  const recentNames = new Set(recentRaces.map((r) => r.track));
  const pool = FAMOUS_TRACKS.filter((t) => !recentNames.has(t.name));
  const candidates = pool.length > 0 ? pool : FAMOUS_TRACKS;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

async function getAutoScheduleStatus() {
  const now = new Date();
  const { start, end } = getTodayBounds(now);

  const [todayRaces, runningRace, eligibleTeams] = await Promise.all([
    Race.find({
      start_time: { $gte: start, $lte: end },
    }).sort({ start_time: 1 }).select("name track week start_time end_time status duration_seconds"),
    Race.findOne({ status: "running" }).select("name track start_time end_time duration_seconds week"),
    getEligibleTeams(),
  ]);

  const remainingSlots = AUTO_RACE_HOURS.filter((hour) => {
    const slotTime = getSlotDate(now, hour);
    const hasRaceInSlot = todayRaces.some((r) => {
      if (!r.start_time) return false;
      const rh = new Date(r.start_time).getHours();
      return rh === hour;
    });
    return !hasRaceInSlot && slotTime.getTime() > now.getTime() - 10 * 60 * 1000;
  });

  const nextHour = remainingSlots[0] ?? null;
  const nextSlotTime = nextHour !== null ? getSlotDate(now, nextHour) : getSlotDate(new Date(now.getTime() + 24 * MS_PER_HOUR), AUTO_RACE_HOURS[0]);

  return {
    autoRaceHours: AUTO_RACE_HOURS,
    maxRacesPerDay: MAX_RACES_PER_DAY,
    defaultDurationSeconds: DEFAULT_DURATION_SECONDS,
    totalTracks: FAMOUS_TRACKS.length,
    todayCount: todayRaces.length,
    todayCompleted: todayRaces.filter((r) => r.status === "finished").length,
    todayLimitReached: todayRaces.length >= MAX_RACES_PER_DAY,
    nextSlotTime,
    hasRunningRace: Boolean(runningRace),
    runningRace,
    eligibleTeamsCount: eligibleTeams.length,
    todayRaces,
  };
}

let isScheduling = false;

async function ensureDailyAutoSchedule({ forceCreateOne = false } = {}) {
  if (isScheduling) return { created: [], skippedReason: "busy" };
  isScheduling = true;

  try {
    const now = new Date();
    const { start, end } = getTodayBounds(now);

    // شرط اصلی: هیچ مسابقه در حال اجرایی نباشد تا تیم‌ها بازی قبلی را کامل کرده باشند
    const runningRace = await Race.findOne({ status: "running" }).select("_id name");
    if (runningRace) {
      return {
        created: [],
        skippedReason: "running_race",
        message: `مسابقه «${runningRace.name}» هنوز در حال اجرا است`,
      };
    }

    const eligibleTeams = await getEligibleTeams();
    if (eligibleTeams.length < 2) {
      return {
        created: [],
        skippedReason: "not_enough_teams",
        message: "برای ایجاد خودکار مسابقه حداقل ۲ تیم کامل (راننده اول، دوم و ماشین اصلی) لازم است",
      };
    }

    const todayRaces = await Race.find({
      start_time: { $gte: start, $lte: end },
    }).select("start_time");

    if (todayRaces.length >= MAX_RACES_PER_DAY) {
      return {
        created: [],
        skippedReason: "daily_limit",
        message: `سقف ${MAX_RACES_PER_DAY} مسابقه امروز تکمیل شده است`,
      };
    }

    const occupiedHours = new Set(
      todayRaces
        .filter((r) => r.start_time)
        .map((r) => new Date(r.start_time).getHours())
    );

    const created = [];
    for (const hour of AUTO_RACE_HOURS) {
      if (occupiedHours.has(hour)) continue;
      if (todayRaces.length + created.length >= MAX_RACES_PER_DAY) break;

      const slotStart = getSlotDate(now, hour);
      // در حالت خودکار فقط اسلات‌های باقی‌مانده یا در حال رسیدن را می‌سازیم؛ در حالت دستی اولین اسلات آزاد را می‌سازیم
      if (!forceCreateOne && slotStart.getTime() < now.getTime() - 10 * 60 * 1000) {
        continue;
      }

      const startTime =
        forceCreateOne && slotStart.getTime() < now.getTime()
          ? new Date(now.getTime() + 60 * 1000)
          : slotStart;
      const endTime = new Date(startTime.getTime() + DEFAULT_DURATION_SECONDS * 1000);

      const track = await pickNextTrack();
      const weather = pickWeather(track.rain_probability);
      const week = await computeNextWeekNumber(startTime);

      const race = new Race({
        week,
        name: track.race_name,
        track: track.name,
        laps: track.laps,
        weather,
        temperature: Math.max(10, track.temperature + Math.round((Math.random() - 0.5) * 6)),
        track_temperature: Math.max(12, track.temperature + 7 + Math.round((Math.random() - 0.5) * 6)),
        rain_probability: track.rain_probability,
        start_time: startTime,
        end_time: endTime,
        duration_seconds: DEFAULT_DURATION_SECONDS,
        status: "upcoming",
        teams: eligibleTeams.map((t) => t._id),
      });

      await race.save();
      created.push(race);
      occupiedHours.add(hour);

      if (forceCreateOne) break;
    }

    return {
      created,
      message:
        created.length > 0
          ? `${created.length} مسابقه خودکار برای برنامه امروز ثبت شد`
          : "مسابقه جدیدی برای امروز در انتظار ایجاد نیست",
    };
  } catch (err) {
    console.error("Auto scheduler error:", err.message);
    return { created: [], skippedReason: "error", message: err.message };
  } finally {
    isScheduling = false;
  }
}

module.exports = {
  AUTO_RACE_HOURS,
  DEFAULT_DURATION_SECONDS,
  MAX_RACES_PER_DAY,
  getAutoScheduleStatus,
  ensureDailyAutoSchedule,
  getEligibleTeams,
};
