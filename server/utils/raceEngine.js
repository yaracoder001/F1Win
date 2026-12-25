const Race = require("../models/races");
const RaceResult = require("../models/raceResult");
const Team = require("../models/team");

const F1_POINTS = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1];

function getDurationSeconds(race) {
  if (race.start_time && race.end_time) {
    const diff = Math.round((new Date(race.end_time) - new Date(race.start_time)) / 1000);
    if (diff >= 30) return diff;
  }
  return Math.max(30, Number(race.duration_seconds) || 1800);
}

function simulateRaceTimeline(race) {
  const totalLaps = Math.max(1, race.laps || 20);
  const durationSec = getDurationSeconds(race);
  const teams = race.teams || [];

  const state = teams.map((team, idx) => {
    const car = team.current_car;
    const d1 = team.first_driver;
    const d2 = team.second_driver;

    const carRating = car ? car.overall_rating || 50 : 35;
    const carRel = car ? car.overall_reliability || 50 : 45;
    const d1Pace = d1
      ? ((race.weather === "rain" || race.weather === "storm" ? d1.wet_skill : d1.pace) +
          (d1.consistency || 50)) / 2
      : 30;
    const d2Pace = d2
      ? ((race.weather === "rain" || race.weather === "storm" ? d2.wet_skill : d2.pace) +
          (d2.consistency || 50)) / 2
      : 25;

    const skillScore = carRating * 0.5 + d1Pace * 0.35 + d2Pace * 0.15;
    // Base lap time ~ 82,000ms - 88,000ms depending on skill
    const baseLapMs = 88500 - skillScore * 65;

    return {
      teamId: team._id,
      team_name: team.team_name,
      logo: team.logo || "",
      skillScore,
      carRel,
      errorRate: d1 ? d1.error_rate || 30 : 40,
      baseLapMs,
      total_time_ms: idx * 350, // grid stagger
      last_lap_ms: 0,
      best_lap_ms: Infinity,
      pit_stops: 0,
      dnf: false,
      prevPos: idx + 1,
    };
  });

  const events = [
    {
      lap: 1,
      time_sec: 0,
      type: "start",
      team: null,
      team_name: "",
      message: `چراغ‌های پیست ${race.track} خاموش شد و مسابقه ${race.name} آغاز گردید!`,
    },
  ];

  const snapshots = [];
  let globalBestLapMs = Infinity;
  let globalBestLapTeamId = null;

  const pitLap1 = Math.max(2, Math.floor(totalLaps * 0.35));
  const pitLap2 = totalLaps >= 25 ? Math.floor(totalLaps * 0.72) : -1;

  for (let lap = 1; lap <= totalLaps; lap++) {
    const lapTimeSec = Math.round((lap / totalLaps) * durationSec);

    // Occasional weather / safety car incident
    if (lap === Math.floor(totalLaps * 0.5) && race.rain_probability >= 40) {
      events.push({
        lap,
        time_sec: lapTimeSec,
        type: "weather",
        team: null,
        team_name: "",
        message: `افزایش رطوبت و احتمال بارندگی در پیست ${race.track} گزارش شد.`,
      });
    }

    for (const s of state) {
      if (s.dnf) continue;

      // DNF check (small chance per lap)
      const dnfProb = Math.max(0.001, (100 - s.carRel + s.errorRate * 0.3) / (totalLaps * 180));
      if (lap > 1 && Math.random() < dnfProb) {
        s.dnf = true;
        events.push({
          lap,
          time_sec: lapTimeSec,
          type: "dnf",
          team: s.teamId,
          team_name: s.team_name,
          message: `نقص فنی برای خودروی ${s.team_name} در دور ${lap}؛ خروج از مسابقه (DNF).`,
        });
        continue;
      }

      // Lap time variance
      const variance = (Math.random() - 0.48) * 2200;
      let lapMs = Math.round(s.baseLapMs + variance);

      // Pit stop
      const shouldPit =
        (lap === pitLap1 && Math.random() < 0.75) ||
        (lap === pitLap1 + 1 && s.pit_stops === 0) ||
        (pitLap2 > 0 && lap === pitLap2 && Math.random() < 0.65);

      if (shouldPit) {
        const pitPenalty = 19500 + Math.round(Math.random() * 2500);
        lapMs += pitPenalty;
        s.pit_stops += 1;
        events.push({
          lap,
          time_sec: lapTimeSec,
          type: "pitstop",
          team: s.teamId,
          team_name: s.team_name,
          message: `پیت‌استاپ تیم ${s.team_name} در دور ${lap} (${(pitPenalty / 1000).toFixed(2)} ثانیه).`,
        });
      }

      s.last_lap_ms = lapMs;
      s.total_time_ms += lapMs;
      if (lapMs < s.best_lap_ms) s.best_lap_ms = lapMs;

      if (lapMs < globalBestLapMs && !shouldPit) {
        globalBestLapMs = lapMs;
        if (globalBestLapTeamId !== s.teamId.toString()) {
          globalBestLapTeamId = s.teamId.toString();
          if (lap > 2) {
            events.push({
              lap,
              time_sec: lapTimeSec,
              type: "fastest_lap",
              team: s.teamId,
              team_name: s.team_name,
              message: `سریع‌ترین دور مسابقه توسط ${s.team_name} با زمان ${(lapMs / 1000).toFixed(3)} ثانیه!`,
            });
          }
        }
      }
    }

    // Sort standings: active first by total_time_ms asc, then DNFs
    const sorted = [...state].sort((a, b) => {
      if (a.dnf !== b.dnf) return a.dnf ? 1 : -1;
      return a.total_time_ms - b.total_time_ms;
    });

    const leaderTime = sorted[0]?.total_time_ms || 0;

    sorted.forEach((s, idx) => {
      const newPos = idx + 1;
      if (!s.dnf && s.prevPos > newPos && lap > 1 && newPos <= 5) {
        events.push({
          lap,
          time_sec: lapTimeSec,
          type: "overtake",
          team: s.teamId,
          team_name: s.team_name,
          message: `سبقت عالی ${s.team_name} و صعود به رده ${newPos} در دور ${lap}!`,
        });
      }
      s.prevPos = newPos;
    });

    snapshots.push({
      lap,
      time_sec: lapTimeSec,
      standings: sorted.map((s, idx) => ({
        team: s.teamId,
        team_name: s.team_name,
        logo: s.logo,
        position: idx + 1,
        total_time_ms: s.total_time_ms,
        gap_ms: s.dnf ? 0 : Math.max(0, s.total_time_ms - leaderTime),
        last_lap_ms: s.last_lap_ms,
        best_lap_ms: s.best_lap_ms === Infinity ? 0 : s.best_lap_ms,
        pit_stops: s.pit_stops,
        dnf: s.dnf,
      })),
    });
  }

  const winner = snapshots[snapshots.length - 1]?.standings?.[0];
  if (winner) {
    events.push({
      lap: totalLaps,
      time_sec: durationSec,
      type: "finish",
      team: winner.team,
      team_name: winner.team_name,
      message: `پرچم شطرنجی! تیم ${winner.team_name} فاتح مسابقه ${race.name} شد.`,
    });
  }

  return { durationSec, events, snapshots };
}

async function startRaceEngine(raceId, options = {}) {
  const { resetClock = false, durationSeconds } = options;
  const race = await Race.findById(raceId).populate({
    path: "teams",
    populate: [
      { path: "first_driver" },
      { path: "second_driver" },
      { path: "current_car" },
    ],
  });

  if (!race) return null;
  const chosenDuration =
    durationSeconds !== undefined && Number(durationSeconds) >= 30
      ? Number(durationSeconds)
      : Math.max(30, Number(race.duration_seconds) || 1800);

  if (resetClock || !race.start_time) {
    race.start_time = new Date();
    race.end_time = new Date(race.start_time.getTime() + chosenDuration * 1000);
  } else if (!race.end_time || new Date(race.end_time) <= new Date(race.start_time)) {
    race.end_time = new Date(new Date(race.start_time).getTime() + chosenDuration * 1000);
  }
  race.duration_seconds = chosenDuration;

  const { durationSec, events, snapshots } = simulateRaceTimeline(race);
  race.duration_seconds = durationSec;
  race.end_time = new Date(new Date(race.start_time).getTime() + durationSec * 1000);
  race.events = events;
  race.live_snapshots = snapshots;
  race.status = "running";
  await race.save();
  return race;
}

async function finalizeRaceEngine(raceId) {
  const race = await Race.findById(raceId).populate({
    path: "teams",
    populate: [
      { path: "first_driver" },
      { path: "second_driver" },
      { path: "current_car" },
    ],
  });

  if (!race) return null;
  if (race.status === "finished") return race;

  if (!race.live_snapshots || race.live_snapshots.length === 0) {
    const { durationSec, events, snapshots } = simulateRaceTimeline(race);
    race.duration_seconds = durationSec;
    race.events = events;
    race.live_snapshots = snapshots;
  }

  const finalSnapshot = race.live_snapshots[race.live_snapshots.length - 1];
  const standings = finalSnapshot ? finalSnapshot.standings : [];

  await RaceResult.deleteMany({ race: race._id });

  // Find overall fastest lap among finishers
  let fastestTeamId = null;
  let minBestLap = Infinity;
  for (const row of standings) {
    if (!row.dnf && row.best_lap_ms > 0 && row.best_lap_ms < minBestLap) {
      minBestLap = row.best_lap_ms;
      fastestTeamId = row.team.toString();
    }
  }

  const createdResults = [];
  for (let i = 0; i < standings.length; i++) {
    const row = standings[i];
    const isFastest = !row.dnf && fastestTeamId === row.team.toString();
    const basePoints = !row.dnf && i < F1_POINTS.length ? F1_POINTS[i] : 0;
    const points = basePoints + (isFastest && row.position <= 10 ? 1 : 0);
    const coinReward = !row.dnf
      ? Math.max(500, (standings.length - i) * 500 + (row.position === 1 ? 2000 : 0))
      : 200;

    const result = new RaceResult({
      race: race._id,
      team: row.team,
      position: row.position,
      points,
      coin_reward: coinReward,
      fastest_lap: isFastest,
      dnf: row.dnf,
      total_time_ms: row.total_time_ms,
      gap_ms: row.gap_ms,
      best_lap_ms: row.best_lap_ms,
      pit_stops: row.pit_stops,
    });
    await result.save();
    createdResults.push(result);

    await Team.findByIdAndUpdate(row.team, {
      $inc: {
        coin: coinReward,
        "statistics.points": points,
        "statistics.wins": !row.dnf && row.position === 1 ? 1 : 0,
        "statistics.podiums": !row.dnf && row.position <= 3 ? 1 : 0,
        "statistics.races": 1,
        "statistics.dnfs": row.dnf ? 1 : 0,
        "statistics.fastest_laps": isFastest ? 1 : 0,
      },
    });
  }

  race.status = "finished";
  if (!race.end_time) race.end_time = new Date();
  await race.save();

  return { race, results: createdResults };
}

let isTicking = false;
async function tickRaces() {
  if (isTicking) return;
  isTicking = true;
  try {
    const now = new Date();
    const toStart = await Race.find({
      status: "upcoming",
      start_time: { $lte: now },
    }).select("_id");

    for (const r of toStart) {
      await startRaceEngine(r._id);
    }

    const running = await Race.find({ status: "running" }).select(
      "_id start_time end_time duration_seconds"
    );
    for (const r of running) {
      const durMs = getDurationSeconds(r) * 1000;
      const finishAt = r.end_time
        ? new Date(r.end_time).getTime()
        : new Date(r.start_time).getTime() + durMs;
      if (now.getTime() >= finishAt) {
        await finalizeRaceEngine(r._id);
      }
    }

    // اجرای خودکار زمان‌بندی مسابقات روزانه پس از بررسی اتمام مسابقات قبلی
    const { ensureDailyAutoSchedule } = require("./autoScheduler");
    await ensureDailyAutoSchedule();
  } catch (err) {
    console.error("Race engine tick error:", err.message);
  } finally {
    isTicking = false;
  }
}

module.exports = {
  simulateRaceTimeline,
  startRaceEngine,
  finalizeRaceEngine,
  tickRaces,
  getDurationSeconds,
};
