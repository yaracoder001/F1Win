import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";

const WEATHER_LABELS = {
  dry: "آفتابی",
  cloudy: "ابری",
  rain: "بارانی",
  storm: "طوفانی",
};

const EVENT_META = {
  start: { label: "شروع", bg: "bg-lime-300" },
  overtake: { label: "سبقت", bg: "bg-blue-200" },
  pitstop: { label: "پیت‌استاپ", bg: "bg-yellow-200" },
  fastest_lap: { label: "سریع‌ترین دور", bg: "bg-purple-300" },
  weather: { label: "آب‌وهوا", bg: "bg-cyan-200" },
  safety_car: { label: "خودرو ایمنی", bg: "bg-orange-300" },
  incident: { label: "حادثه", bg: "bg-amber-200" },
  dnf: { label: "خروج (DNF)", bg: "bg-red-300" },
  finish: { label: "پایان", bg: "bg-green-400" },
};

const formatRaceMs = (ms) => {
  if (!ms || ms <= 0) return "00:00.000";
  const totalSec = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSec / 60);
  const seconds = totalSec % 60;
  const millis = ms % 1000;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}.${String(millis).padStart(3, "0")}`;
};

const formatClockSec = (sec) => {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
};

const LiveRace = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const token = localStorage.getItem("teamToken");

  const [data, setData] = useState(null);
  const [activeTab, setActiveTab] = useState("leaderboard");
  const [scrubLap, setScrubLap] = useState(null);
  const [countdown, setCountdown] = useState("");

  useEffect(() => {
    document.title = "پخش زنده مسابقه | فرمول برنده";
    if (!token) {
      navigate("/login");
      return;
    }

    let isMounted = true;
    const fetchLive = async () => {
      try {
        const res = await axios.get(`/api/team/race/${id}/live`);
        if (isMounted && res.data) {
          setData(res.data);
        }
      } catch (err) {
        console.table(err.message);
      }
    };

    fetchLive();
    const interval = setInterval(fetchLive, 3000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [id, token, navigate]);

  // Live 1-second countdown for upcoming races
  useEffect(() => {
    if (!data?.race?.start_time || data.race.status !== "upcoming") return;

    const updateTimer = () => {
      const diff = new Date(data.race.start_time).getTime() - Date.now();
      if (diff <= 0) {
        setCountdown("در حال شروع...");
        return;
      }
      const hrs = Math.floor(diff / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      const secs = Math.floor((diff % 60000) / 1000);
      setCountdown(
        `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
      );
    };

    updateTimer();
    const t = setInterval(updateTimer, 1000);
    return () => clearInterval(t);
  }, [data?.race?.start_time, data?.race?.status]);

  if (!data) {
    return (
      <div className="p-4 min-h-screen flex items-center justify-center text-sm text-black/60">
        در حال بارگذاری اطلاعات مسابقه...
      </div>
    );
  }

  const { race, elapsed_sec, duration_seconds, current_lap, progress_percent, snapshots = [] } = data;

  // Allow user to scrub through laps/times if snapshots exist
  const activeSnapshot =
    scrubLap !== null && snapshots.length > 0
      ? snapshots.find((s) => s.lap === scrubLap) || snapshots[snapshots.length - 1]
      : null;

  const displayedLap = activeSnapshot ? activeSnapshot.lap : current_lap;
  const displayedTimeSec = activeSnapshot ? activeSnapshot.time_sec : elapsed_sec;
  const displayedBoard = activeSnapshot ? activeSnapshot.standings : data.leaderboard || [];
  const displayedEvents = (data.events || []).filter((ev) => ev.time_sec <= displayedTimeSec);

  return (
    <div className="p-3 min-h-screen pb-24 first-load flex flex-col gap-3">
      {/* هدر مسابقه */}
      <section className="outline outline-black outline-dashed rounded-2xl bg-linear-to-b from-white to-blue-50 p-3 flex flex-col gap-2">
        <section className="flex items-center justify-between gap-2">
          <button
            onClick={() => navigate(-1)}
            className="h-9 px-3 rounded-xl border border-black/50 bg-yellow-300 text-xs font-bold"
          >
            بازگشت
          </button>
          <section className="text-center flex-1">
            <h1 className="text-sm font-bold text-black/85 truncate">{race.name}</h1>
            <p className="text-[11px] text-black/55">
              پیست {race.track} • {WEATHER_LABELS[race.weather] || race.weather}
            </p>
          </section>
          <span
            className={`px-2.5 py-1 rounded-xl border border-black/50 text-[11px] font-bold ${
              race.status === "running"
                ? "bg-lime-300 animate-pulse"
                : race.status === "finished"
                  ? "bg-green-300"
                  : "bg-blue-200"
            }`}
          >
            {race.status === "running"
              ? "زنده"
              : race.status === "finished"
                ? "پایان"
                : "پیش‌رو"}
          </span>
        </section>

        {race.status === "upcoming" ? (
          <section className="bg-white border border-black/30 rounded-xl p-3 text-center">
            <p className="text-xs text-black/60 mb-1">زمان باقی‌مانده تا شروع مسابقه</p>
            <p className="text-xl font-bold text-black" dir="ltr">
              {countdown}
            </p>
          </section>
        ) : (
          <section className="bg-white border border-black/30 rounded-xl p-2.5 flex flex-col gap-2">
            <section className="flex items-center justify-between text-xs font-bold">
              <span>
                دور {Number(displayedLap).toLocaleString("fa-IR")} از{" "}
                {Number(race.laps).toLocaleString("fa-IR")}
              </span>
              <span dir="ltr">
                {formatClockSec(displayedTimeSec)} / {formatClockSec(duration_seconds)}
              </span>
            </section>
            <section className="w-full h-2.5 bg-gray-200 rounded-full overflow-hidden border border-black/30">
              <div
                className="h-full bg-lime-400 transition-all duration-500"
                style={{
                  width: `${
                    activeSnapshot
                      ? Math.round((activeSnapshot.lap / race.laps) * 100)
                      : progress_percent
                  }%`,
                }}
              />
            </section>

            {snapshots.length > 1 && (
              <section className="flex flex-col gap-1 pt-1">
                <section className="flex items-center justify-between text-[11px] text-black/60">
                  <span>کنترل زمان و دور مسابقه</span>
                  {scrubLap !== null && (
                    <button
                      onClick={() => setScrubLap(null)}
                      className="px-2 py-0.5 bg-blue-200 border border-black/40 rounded-lg text-[10px] text-black"
                    >
                      بازگشت به لحظه فعلی
                    </button>
                  )}
                </section>
                <input
                  type="range"
                  min={snapshots[0].lap}
                  max={snapshots[snapshots.length - 1].lap}
                  value={displayedLap}
                  onChange={(e) => setScrubLap(Number(e.target.value))}
                  className="w-full accent-black"
                />
              </section>
            )}
          </section>
        )}
      </section>

      {/* تب‌های لیدربرد و حوادث مهم */}
      <section className="grid grid-cols-2 gap-2">
        <button
          onClick={() => setActiveTab("leaderboard")}
          className={`h-11 rounded-xl border border-black/50 text-xs font-bold ${
            activeTab === "leaderboard" ? "bg-lime-300 text-black" : "bg-white text-black/60"
          }`}
        >
          لیدربرد و زمان‌ها
        </button>
        <button
          onClick={() => setActiveTab("events")}
          className={`h-11 rounded-xl border border-black/50 text-xs font-bold flex items-center justify-center gap-1.5 ${
            activeTab === "events" ? "bg-lime-300 text-black" : "bg-white text-black/60"
          }`}
        >
          حوادث مهم
          <span className="px-1.5 py-0.5 rounded-full bg-white border border-black/40 text-[10px]">
            {Number(displayedEvents.length).toLocaleString("fa-IR")}
          </span>
        </button>
      </section>

      {/* تب اول: لیدربرد زنده با زمان و اختلاف */}
      {activeTab === "leaderboard" && (
        <section className="border border-black/50 rounded-2xl bg-white p-2 flex flex-col gap-1.5">
          <section className="grid grid-cols-12 text-[11px] font-bold text-black/70 text-center pb-2 border-b border-dashed border-black/25">
            <p className="col-span-1">#</p>
            <p className="col-span-4 text-right pr-1">تیم</p>
            <p className="col-span-4">زمان رسیدن</p>
            <p className="col-span-3">اختلاف</p>
          </section>

          {displayedBoard.length === 0 ? (
            <p className="text-center text-xs text-black/50 py-6">
              اطلاعاتی برای نمایش وجود ندارد.
            </p>
          ) : (
            displayedBoard.map((row) => (
              <section
                key={row.team || row.position}
                className={`grid grid-cols-12 items-center text-center text-xs p-2 rounded-xl border ${
                  row.dnf
                    ? "bg-red-50 border-red-300 opacity-75"
                    : row.position === 1
                      ? "bg-yellow-100 border-black/50 font-bold"
                      : "bg-blue-50/40 border-black/20"
                }`}
              >
                <p className="col-span-1 font-bold">
                  {row.dnf ? "×" : Number(row.position).toLocaleString("fa-IR")}
                </p>
                <section className="col-span-4 flex items-center gap-1.5 text-right truncate">
                  {row.logo && (
                    <img
                      src={row.logo}
                      alt={row.team_name}
                      className="w-6 h-6 rounded-full bg-black/50 object-cover shrink-0"
                    />
                  )}
                  <span className="truncate">{row.team_name}</span>
                </section>
                <p className="col-span-4 text-[11px]" dir="ltr">
                  {row.dnf ? "DNF" : formatRaceMs(row.total_time_ms)}
                </p>
                <p className="col-span-3 text-[11px]" dir="ltr">
                  {row.dnf
                    ? "خروج"
                    : row.position === 1
                      ? "لیدر"
                      : `+${(row.gap_ms / 1000).toFixed(3)}s`}
                </p>
              </section>
            ))
          )}
        </section>
      )}

      {/* تب دوم: حوادث مهم مسابقه */}
      {activeTab === "events" && (
        <section className="border border-black/50 rounded-2xl bg-white p-2 flex flex-col gap-2">
          {displayedEvents.length === 0 ? (
            <p className="text-center text-xs text-black/50 py-6">
              هنوز حادثه یا رویدادی ثبت نشده است.
            </p>
          ) : (
            [...displayedEvents].reverse().map((ev, idx) => {
              const meta = EVENT_META[ev.type] || EVENT_META.incident;
              return (
                <section
                  key={`${ev.lap}-${ev.time_sec}-${idx}`}
                  className="border border-dashed border-black/35 rounded-xl p-2.5 bg-blue-50/40 flex flex-col gap-1"
                >
                  <section className="flex items-center justify-between text-[11px]">
                    <span className={`px-2 py-0.5 rounded-lg border border-black/40 font-bold ${meta.bg}`}>
                      {meta.label}
                    </span>
                    <span className="text-black/60 font-bold" dir="ltr">
                      دور {Number(ev.lap).toLocaleString("fa-IR")} • {formatClockSec(ev.time_sec)}
                    </span>
                  </section>
                  <p className="text-xs text-black/80 leading-5">{ev.message}</p>
                </section>
              );
            })
          )}
        </section>
      )}
    </div>
  );
};

export default LiveRace;
