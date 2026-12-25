import axios from "axios";
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import CustomSelect from "../../components/CustomSelect";
import CustomDrawer from "../../components/CustomDrawer";
import CustomDateTimePicker from "../../components/CustomDateTimePicker";
import CustomCheckbox from "../../components/CustomCheckbox";
import CustomRadioGroup from "../../components/CustomRadioGroup";

const WEATHER_LABELS = {
  dry: "آفتابی",
  cloudy: "ابری",
  rain: "بارانی",
  storm: "طوفانی",
};

const WEATHER_OPTIONS = [
  { value: "dry", label: "آفتابی" },
  { value: "cloudy", label: "ابری" },
  { value: "rain", label: "بارانی" },
  { value: "storm", label: "طوفانی" },
];

const STATUS_LABELS = {
  upcoming: "پیش‌رو",
  running: "در حال برگزاری",
  finished: "برگزار شده",
};

const STATUS_OPTIONS = [
  { value: "upcoming", label: "پیش‌رو" },
  { value: "running", label: "در حال برگزاری" },
  { value: "finished", label: "برگزار شده" },
];

const DURATION_PRESETS = [
  { label: "۵ دقیقه", seconds: 300 },
  { label: "۱۵ دقیقه", seconds: 900 },
  { label: "۳۰ دقیقه", seconds: 1800 },
  { label: "۶۰ دقیقه", seconds: 3600 },
];

const STATUS_FILTER_OPTIONS = [
  { value: "all", label: "همه" },
  { value: "upcoming", label: "پیش‌رو" },
  { value: "running", label: "در حال برگزاری" },
  { value: "finished", label: "برگزار شده" },
];

const formatFaDate = (iso) => {
  if (!iso) return "تعیین نشده";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "تعیین نشده";
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(d);
  } catch {
    return d.toLocaleString("fa-IR");
  }
};

const Races = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const adminToken = localStorage.getItem("adminToken");
  const [menuState, setMenuState] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [notif, setNotif] = useState("");
  const [notifState, setNotifState] = useState(false);

  const [racesData, setRacesData] = useState([]);
  const [tracksList, setTracksList] = useState([]);
  const [autoStatus, setAutoStatus] = useState(null);
  const [teamsData, setTeamsData] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");

  // Create form state
  const [createModal, setCreateModal] = useState(false);
  const [week, setWeek] = useState(1);
  const [name, setName] = useState("");
  const [track, setTrack] = useState("");
  const [laps, setLaps] = useState(50);
  const [weather, setWeather] = useState("dry");
  const [temperature, setTemperature] = useState(25);
  const [trackTemperature, setTrackTemperature] = useState(30);
  const [rainProbability, setRainProbability] = useState(0);
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [durationSeconds, setDurationSeconds] = useState(1800);
  const [selectedTeams, setSelectedTeams] = useState([]);

  // Edit form state
  const [selectedRace, setSelectedRace] = useState(null);
  const [editModal, setEditModal] = useState(false);
  const [editWeek, setEditWeek] = useState(1);
  const [editName, setEditName] = useState("");
  const [editTrack, setEditTrack] = useState("");
  const [editLaps, setEditLaps] = useState(50);
  const [editWeather, setEditWeather] = useState("dry");
  const [editStatus, setEditStatus] = useState("upcoming");
  const [editTemperature, setEditTemperature] = useState(25);
  const [editTrackTemperature, setEditTrackTemperature] = useState(30);
  const [editRainProbability, setEditRainProbability] = useState(0);
  const [editStartTime, setEditStartTime] = useState("");
  const [editEndTime, setEditEndTime] = useState("");
  const [editDurationSeconds, setEditDurationSeconds] = useState(1800);
  const [editTeams, setEditTeams] = useState([]);

  const [deleteModal, setDeleteModal] = useState(false);

  const adminLinks = [
    { title: "خانه", rel: "/" },
    { title: "تیم‌ها", rel: "/teams" },
    { title: "راننده‌ها", rel: "/drivers" },
    { title: "ماشین‌ها", rel: "/cars" },
    { title: "مسابقات", rel: "/races" },
    { title: "فروشگاه", rel: "/shop" },
  ];

  const showToast = (msg, reload = false) => {
    setNotif(msg);
    setNotifState(true);
    setTimeout(() => {
      setNotif("");
      setNotifState(false);
      if (reload) window.location.reload();
    }, 2900);
  };

  useEffect(() => {
    document.title = "پنل ادمین | مسابقات";
    if (!adminToken) {
      navigate("/login");
      return;
    }

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    const fetchAll = async () => {
      try {
        const [racesRes, teamsRes, tracksRes, autoRes] = await Promise.all([
          axios.get("/api/admin/races"),
          axios.get("/api/admin/teams"),
          axios.get("/api/admin/tracks"),
          axios.get("/api/admin/auto-schedule-status"),
        ]);
        if (racesRes.data) setRacesData(racesRes.data.racesData || []);
        if (teamsRes.data) setTeamsData(teamsRes.data.teamsData || []);
        if (tracksRes.data?.tracks) setTracksList(tracksRes.data.tracks);
        if (autoRes.data) setAutoStatus(autoRes.data);
      } catch (err) {
        console.table(err.message);
      }
    };

    if (location.pathname === "/admin/races" && location.hash === "#create") {
      setCreateModal(true);
    }

    fetchAll();
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [adminToken, location.pathname, location.hash, navigate]);

  const toggleTeam = (setter, teamId) => {
    setter((prev) =>
      prev.includes(teamId)
        ? prev.filter((id) => id !== teamId)
        : [...prev, teamId],
    );
  };

  const openEditRace = (race) => {
    setSelectedRace(race);
    setEditWeek(race.week ?? 1);
    setEditName(race.name || "");
    setEditTrack(race.track || "");
    setEditLaps(race.laps ?? 50);
    setEditWeather(race.weather || "dry");
    setEditStatus(race.status || "upcoming");
    setEditTemperature(race.temperature ?? 25);
    setEditTrackTemperature(race.track_temperature ?? 30);
    setEditRainProbability(race.rain_probability ?? 0);
    setEditStartTime(race.start_time || "");
    setEditEndTime(race.end_time || "");
    setEditDurationSeconds(race.duration_seconds ?? 1800);
    const teamIds = (race.teams || []).map((t) =>
      typeof t === "object" ? t._id : t,
    );
    setEditTeams(teamIds);
    setEditModal(true);
  };

  const handleCreateRace = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("/api/admin/create-race", {
        week: Number(week),
        name,
        track,
        laps: Number(laps),
        weather,
        temperature: Number(temperature),
        trackTemperature: Number(trackTemperature),
        rainProbability: Number(rainProbability),
        startTime: startTime || new Date().toISOString(),
        endTime: endTime || undefined,
        durationSeconds: Math.max(30, Number(durationSeconds) || 1800),
        teams: selectedTeams,
      });
      if (res.data.race) {
        setCreateModal(false);
        showToast("مسابقه با موفقیت ایجاد شد", true);
      } else {
        showToast(res.data.message || "خطا در ایجاد مسابقه");
      }
    } catch (err) {
      showToast(err.response?.data?.message || err.message);
    }
  };

  const handleUpdateRace = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("/api/admin/update-race", {
        raceId: selectedRace._id,
        week: Number(editWeek),
        name: editName,
        track: editTrack,
        laps: Number(editLaps),
        weather: editWeather,
        status: editStatus,
        temperature: Number(editTemperature),
        trackTemperature: Number(editTrackTemperature),
        rainProbability: Number(editRainProbability),
        startTime: editStartTime || undefined,
        endTime: editEndTime || undefined,
        durationSeconds: Math.max(30, Number(editDurationSeconds) || 1800),
        teams: editTeams,
      });
      if (res.data.message === "مسابقه با موفقیت بروزرسانی شد") {
        setEditModal(false);
        showToast("مسابقه با موفقیت بروزرسانی شد", true);
      } else {
        showToast(res.data.message || "خطا در بروزرسانی مسابقه");
      }
    } catch (err) {
      showToast(err.response?.data?.message || err.message);
    }
  };

  const handleStartRace = async (race) => {
    try {
      const res = await axios.post("/api/admin/start-race", {
        raceId: race._id,
        durationSeconds: Math.max(30, Number(race.duration_seconds) || 1800),
      });
      showToast(res.data.message || "مسابقه زنده آغاز شد", true);
    } catch (err) {
      showToast(err.response?.data?.message || err.message);
    }
  };

  const handleRunAutoSchedule = async () => {
    try {
      const res = await axios.post("/api/admin/run-auto-schedule", {
        forceCreateOne: true,
      });
      if (res.data?.status) setAutoStatus(res.data.status);
      showToast(
        res.data?.message || "زمان‌بندی خودکار بررسی شد",
        Boolean(res.data?.created?.length),
      );
    } catch (err) {
      showToast(err.response?.data?.message || err.message);
    }
  };

  const handleSelectTrackPreset = (trackName, mode = "create") => {
    const found = tracksList.find((t) => t.name === trackName);
    if (!found) return;
    if (mode === "create") {
      setTrack(found.name);
      if (!name) setName(found.race_name);
      setLaps(found.laps);
      setTemperature(found.temperature);
      setTrackTemperature(found.temperature + 7);
      setRainProbability(found.rain_probability);
    } else {
      setEditTrack(found.name);
      setEditLaps(found.laps);
      setEditTemperature(found.temperature);
      setEditTrackTemperature(found.temperature + 7);
      setEditRainProbability(found.rain_probability);
    }
  };

  const handleFinishRace = async (raceId) => {
    try {
      const res = await axios.post("/api/admin/finish-race", { raceId });
      showToast(res.data.message || "مسابقه برگزار شد", true);
    } catch (err) {
      showToast(err.response?.data?.message || err.message);
    }
  };

  const handleDeleteRace = async () => {
    try {
      const res = await axios.post("/api/admin/delete-race", {
        raceId: selectedRace._id,
      });
      if (res.data.message === "مسابقه با موفقیت حذف شد") {
        setDeleteModal(false);
        showToast("مسابقه با موفقیت حذف شد", true);
      } else {
        showToast(res.data.message || "خطا در حذف مسابقه");
      }
    } catch (err) {
      showToast(err.response?.data?.message || err.message);
    }
  };

  const filteredRaces = racesData.filter(
    (r) => statusFilter === "all" || r.status === statusFilter,
  );

  return (
    <div className="w-full h-[100dvh] overflow-hidden first-load">
      {notifState && notif !== "" && (
        <section className="notif fixed left-1/2 -translate-x-1/2 w-60 h-12 z-[1200] rounded-2xl border border-black/50 flex items-center justify-center overflow-hidden text-black bg-green-300">
          <p className="text-[12px]">{notif}</p>
          <section className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-1 bg-white ring ring-black/50">
            <section className="timeline absolute h-full top-1/2 -translate-y-1/2 left-0 origin-left"></section>
          </section>
        </section>
      )}

      {/* کشوی ایجاد مسابقه */}
      <CustomDrawer
        open={createModal}
        onClose={() => setCreateModal(false)}
        title="ایجاد مسابقه جدید"
      >
        <form onSubmit={handleCreateRace} className="flex flex-col gap-2.5">
          <section className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min="1"
              placeholder="هفته"
              value={week}
              onChange={(e) => setWeek(e.target.value)}
              className="outline-0 border border-black/50 w-full h-11 bg-gray-100 text-center rounded-xl text-sm"
              required
            />
            <input
              type="number"
              min="1"
              placeholder="تعداد دور"
              value={laps}
              onChange={(e) => setLaps(e.target.value)}
              className="outline-0 border border-black/50 w-full h-11 bg-gray-100 text-center rounded-xl text-sm"
              required
            />
          </section>
          <input
            type="text"
            placeholder="نام مسابقه (مثلاً گرندپری مونزا)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="outline-0 border border-black/50 w-full h-11 bg-gray-100 text-center rounded-xl text-sm px-3"
            required
          />
          {tracksList.length > 0 && (
            <CustomSelect
              label="انتخاب سریع از ۵۰ پیست معروف"
              placeholder="انتخاب از ۵۰ پیست معروف..."
              options={tracksList.map((t) => ({
                value: t.name,
                label: `${t.name} (${t.country})`,
              }))}
              value={track}
              onChange={(val) => handleSelectTrackPreset(val, "create")}
            />
          )}
          <input
            type="text"
            placeholder="نام پیست"
            value={track}
            onChange={(e) => setTrack(e.target.value)}
            className="outline-0 border border-black/50 w-full h-11 bg-gray-100 text-center rounded-xl text-sm px-3"
            required
          />
          <section className="grid grid-cols-4 gap-1">
            {DURATION_PRESETS.map((p) => (
              <button
                type="button"
                key={p.seconds}
                onClick={() => setDurationSeconds(p.seconds)}
                className={`h-8 rounded-xl border border-black/40 text-[10px] font-bold ${
                  Number(durationSeconds) === p.seconds
                    ? "bg-lime-300"
                    : "bg-gray-100"
                }`}
              >
                {p.label}
              </button>
            ))}
          </section>
          <section className="grid grid-cols-2 gap-2 text-xs">
            <CustomSelect
              label="شرایط آب‌وهوایی"
              options={WEATHER_OPTIONS}
              value={weather}
              onChange={setWeather}
            />
            <input
              type="number"
              min="0"
              max="100"
              placeholder="احتمال باران (%)"
              value={rainProbability}
              onChange={(e) => setRainProbability(e.target.value)}
              className="outline-0 border border-black/50 w-full h-11 bg-gray-100 text-center rounded-xl"
            />
          </section>
          <section className="grid grid-cols-3 gap-2 text-xs">
            <input
              type="number"
              placeholder="دمای هوا"
              value={temperature}
              onChange={(e) => setTemperature(e.target.value)}
              className="outline-0 border border-black/50 w-full h-11 bg-gray-100 text-center rounded-xl"
            />
            <input
              type="number"
              placeholder="دمای پیست"
              value={trackTemperature}
              onChange={(e) => setTrackTemperature(e.target.value)}
              className="outline-0 border border-black/50 w-full h-11 bg-gray-100 text-center rounded-xl"
            />
            <input
              type="number"
              min="30"
              placeholder="مدت (ثانیه)"
              value={durationSeconds}
              onChange={(e) => setDurationSeconds(e.target.value)}
              className="outline-0 border border-black/50 w-full h-11 bg-gray-100 text-center rounded-xl"
            />
          </section>
          <CustomDateTimePicker
            label="زمان شروع مسابقه"
            placeholder="انتخاب تاریخ و ساعت شروع..."
            value={startTime}
            onChange={setStartTime}
          />
          <CustomDateTimePicker
            label="زمان پایان مسابقه (اختیاری)"
            placeholder="انتخاب تاریخ و ساعت پایان..."
            value={endTime}
            onChange={setEndTime}
          />
          <section className="border border-dashed border-black/40 rounded-2xl p-2 bg-blue-50 flex flex-col gap-1.5">
            <section className="flex justify-between items-center">
              <span className="text-xs font-bold text-black/75">
                انتخاب تیم‌های شرکت‌کننده
              </span>
              <button
                type="button"
                onClick={() => setSelectedTeams(teamsData.map((t) => t._id))}
                className="text-[11px] px-2.5 py-1 bg-yellow-300 border border-black/50 rounded-lg font-bold"
              >
                انتخاب همه
              </button>
            </section>
            <section className="grid grid-cols-2 gap-1.5 max-h-36 overflow-y-auto no-scrollbar">
              {teamsData.map((t) => (
                <CustomCheckbox
                  key={t._id}
                  checked={selectedTeams.includes(t._id)}
                  onChange={() => toggleTeam(setSelectedTeams, t._id)}
                  label={t.team_name}
                />
              ))}
            </section>
          </section>
          <section className="grid grid-cols-2 gap-2 mt-1">
            <button
              type="button"
              onClick={() => setCreateModal(false)}
              className="h-11 border border-black/50 bg-red-400 rounded-xl text-sm font-bold"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="h-11 border border-black/50 bg-green-400 rounded-xl text-sm font-bold"
            >
              ایجاد مسابقه
            </button>
          </section>
        </form>
      </CustomDrawer>

      {/* کشوی ویرایش کامل مسابقه */}
      <CustomDrawer
        open={editModal}
        onClose={() => setEditModal(false)}
        title="ویرایش کامل مسابقه"
      >
        <form onSubmit={handleUpdateRace} className="flex flex-col gap-2.5">
          <section className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min="1"
              placeholder="هفته"
              value={editWeek}
              onChange={(e) => setEditWeek(e.target.value)}
              className="outline-0 border border-black/50 w-full h-11 bg-gray-100 text-center rounded-xl text-sm"
              required
            />
            <input
              type="number"
              min="1"
              placeholder="تعداد دور"
              value={editLaps}
              onChange={(e) => setEditLaps(e.target.value)}
              className="outline-0 border border-black/50 w-full h-11 bg-gray-100 text-center rounded-xl text-sm"
              required
            />
          </section>
          <input
            type="text"
            placeholder="نام مسابقه"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            className="outline-0 border border-black/50 w-full h-11 bg-gray-100 text-center rounded-xl text-sm px-3"
            required
          />
          {tracksList.length > 0 && (
            <CustomSelect
              label="تغییر پیست از ۵۰ پیست معروف"
              placeholder="انتخاب از ۵۰ پیست معروف..."
              options={tracksList.map((t) => ({
                value: t.name,
                label: `${t.name} (${t.country})`,
              }))}
              value={editTrack}
              onChange={(val) => handleSelectTrackPreset(val, "edit")}
            />
          )}
          <input
            type="text"
            placeholder="نام پیست"
            value={editTrack}
            onChange={(e) => setEditTrack(e.target.value)}
            className="outline-0 border border-black/50 w-full h-11 bg-gray-100 text-center rounded-xl text-sm px-3"
            required
          />
          <section className="grid grid-cols-4 gap-1">
            {DURATION_PRESETS.map((p) => (
              <button
                type="button"
                key={p.seconds}
                onClick={() => setEditDurationSeconds(p.seconds)}
                className={`h-8 rounded-xl border border-black/40 text-[10px] font-bold ${
                  Number(editDurationSeconds) === p.seconds
                    ? "bg-lime-300"
                    : "bg-gray-100"
                }`}
              >
                {p.label}
              </button>
            ))}
          </section>
          <section className="grid grid-cols-2 gap-2">
            <CustomSelect
              label="وضعیت مسابقه"
              options={STATUS_OPTIONS}
              value={editStatus}
              onChange={setEditStatus}
            />
            <CustomSelect
              label="شرایط آب‌وهوایی"
              options={WEATHER_OPTIONS}
              value={editWeather}
              onChange={setEditWeather}
            />
          </section>
          <section className="grid grid-cols-2 gap-2 text-xs">
            <input
              type="number"
              min="0"
              max="100"
              placeholder="احتمال باران (%)"
              value={editRainProbability}
              onChange={(e) => setEditRainProbability(e.target.value)}
              className="outline-0 border border-black/50 w-full h-11 bg-gray-100 text-center rounded-xl"
            />
            <input
              type="number"
              min="30"
              placeholder="مدت اجرا (ثانیه)"
              value={editDurationSeconds}
              onChange={(e) => setEditDurationSeconds(e.target.value)}
              className="outline-0 border border-black/50 w-full h-11 bg-gray-100 text-center rounded-xl"
            />
            <input
              type="number"
              placeholder="دمای هوا"
              value={editTemperature}
              onChange={(e) => setEditTemperature(e.target.value)}
              className="outline-0 border border-black/50 w-full h-11 bg-gray-100 text-center rounded-xl"
            />
            <input
              type="number"
              placeholder="دمای پیست"
              value={editTrackTemperature}
              onChange={(e) => setEditTrackTemperature(e.target.value)}
              className="outline-0 border border-black/50 w-full h-11 bg-gray-100 text-center rounded-xl"
            />
          </section>
          <CustomDateTimePicker
            label="زمان شروع مسابقه"
            placeholder="انتخاب تاریخ و ساعت شروع..."
            value={editStartTime}
            onChange={setEditStartTime}
          />
          <CustomDateTimePicker
            label="زمان پایان مسابقه (اختیاری)"
            placeholder="انتخاب تاریخ و ساعت پایان..."
            value={editEndTime}
            onChange={setEditEndTime}
          />
          <section className="border border-dashed border-black/40 rounded-2xl p-2 bg-blue-50 flex flex-col gap-1.5">
            <section className="flex justify-between items-center">
              <span className="text-xs font-bold text-black/75">
                تیم‌های شرکت‌کننده
              </span>
              <button
                type="button"
                onClick={() => setEditTeams(teamsData.map((t) => t._id))}
                className="text-[11px] px-2.5 py-1 bg-yellow-300 border border-black/50 rounded-lg font-bold"
              >
                انتخاب همه
              </button>
            </section>
            <section className="grid grid-cols-2 gap-1.5 max-h-36 overflow-y-auto no-scrollbar">
              {teamsData.map((t) => (
                <CustomCheckbox
                  key={t._id}
                  checked={editTeams.includes(t._id)}
                  onChange={() => toggleTeam(setEditTeams, t._id)}
                  label={t.team_name}
                />
              ))}
            </section>
          </section>
          <section className="grid grid-cols-2 gap-2 mt-1">
            <button
              type="button"
              onClick={() => setEditModal(false)}
              className="h-11 border border-black/50 bg-red-400 rounded-xl text-sm font-bold"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="h-11 border border-black/50 bg-green-400 rounded-xl text-sm font-bold"
            >
              ذخیره تغییرات
            </button>
          </section>
        </form>
      </CustomDrawer>

      {/* کشوی حذف مسابقه */}
      <CustomDrawer
        open={deleteModal}
        onClose={() => setDeleteModal(false)}
        title="آیا از حذف این مسابقه اطمینان دارید؟"
      >
        <p className="text-sm text-black/60 text-center">
          {selectedRace?.name}
        </p>
        <section className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setDeleteModal(false)}
            className="h-11 border border-black/50 rounded-2xl bg-red-400 text-sm font-bold"
          >
            خیر - انصراف
          </button>
          <button
            type="button"
            onClick={handleDeleteRace}
            className="h-11 border border-black/50 rounded-2xl bg-lime-400 text-sm font-bold"
          >
            بله - حذف
          </button>
        </section>
      </CustomDrawer>

      {/* سایدبار */}
      <div
        className={`fixed top-0 right-0 h-[100dvh] w-screen z-[1000] ${menuState ? "opacity-100" : "pointer-events-none opacity-0"} bg-black/50 backdrop-blur-[5px]`}
      >
        <nav
          className={`w-1/2 h-full bg-white border-l border-l-black flex flex-col justify-between p-2 relative ${menuState ? "right-0" : "-right-1/2"}`}
        >
          <button
            className="absolute top-1/2 -translate-x-1/2 left-0 w-8 aspect-square border bg-blue-100 grid place-items-center rounded-full"
            onClick={() => setMenuState(false)}
          >
            <img loading="lazy" decoding="async" src="/close.svg" className="w-6" alt="close" />
          </button>
          <section>
            <section className="flex items-center gap-3">
              <section
                className={`w-3 aspect-square rounded-full border border-black/50 ${isOnline ? "bg-green-500" : "bg-red-500"}`}
              ></section>
              <h2>مسابقات</h2>
            </section>
            <hr className="border-dashed border-black/25 my-1" />
            <ul className="flex flex-col gap-2 bg-blue-100 border border-dashed border-black/50 rounded-2xl mt-3 p-2">
              {adminLinks.map((link) => (
                <li
                  key={link.title}
                  className="p-1 text-center text-black/75 cursor-pointer"
                  onClick={() => navigate(`/admin${link.rel}`)}
                >
                  <p className="text-sm">{link.title}</p>
                </li>
              ))}
            </ul>
          </section>
          <button
            className="w-full h-12 border border-black/50 bg-linear-to-l from-red-400 to-red-200 rounded-2xl text-sm"
            onClick={() => {
              localStorage.removeItem("adminToken");
              window.location.reload();
            }}
          >
            خروج
          </button>
        </nav>
      </div>

      {/* هدر */}
      <header className="fixed top-0 left-1/2 -translate-x-1/2 w-full z-10 bg-black/10 backdrop-blur-sm h-14 flex items-center justify-between px-2 border-b border-b-black/50">
        <section className="flex items-center gap-2">
          <section
            className={`w-3 aspect-square rounded-full border border-black/50 ${isOnline ? "bg-green-500" : "bg-red-500"}`}
          ></section>
          <h3 className="font-bold text-black/75">مسابقات</h3>
        </section>
        <section className="flex items-center gap-1">
          <button
            className="grid place-items-center h-10 aspect-square bg-linear-to-b from-blue-600 to-blue-400 rounded-xl border border-black/50"
            onClick={() => setMenuState(true)}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="size-5"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M5 17H13M5 12H19M5 7H13"
                stroke="#000000"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <button
            className="grid place-items-center h-10 aspect-square bg-linear-to-b from-yellow-600 to-yellow-400 rounded-xl border border-black/50"
            onClick={() => navigate(-1)}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="size-5"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M15 19l-7-7 7-7"
                stroke="#000000"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </section>
      </header>

      <section className="w-[95%] mx-auto h-[89dvh] p-2 border border-black/50 rounded-3xl fixed bottom-3 left-1/2 -translate-x-1/2 flex flex-col gap-2 bg-white/50">
        <CustomRadioGroup
          options={STATUS_FILTER_OPTIONS}
          value={statusFilter}
          onChange={setStatusFilter}
          className="h-10 shrink-0"
        />

        {autoStatus && (
          <section className="bg-blue-50 border border-dashed border-black/45 rounded-2xl p-2 flex flex-col gap-1.5 shrink-0 text-[11px]">
            <section className="flex items-center justify-between gap-2">
              <span className="font-bold text-black/80">
                برنامه خودکار روزانه: ساعت‌های{" "}
                {autoStatus.autoRaceHours
                  ?.map((h) => Number(h).toLocaleString("fa-IR"))
                  .join("، ")}
              </span>
              <span className="px-2 py-0.5 rounded-lg bg-yellow-300 border border-black/40 font-bold">
                {Number(autoStatus.todayCount).toLocaleString("fa-IR")} از{" "}
                {Number(autoStatus.maxRacesPerDay).toLocaleString("fa-IR")}
              </span>
            </section>
            <section className="flex items-center justify-between gap-2 text-black/65">
              <span>
                {Number(autoStatus.totalTracks).toLocaleString("fa-IR")} پیست |{" "}
                {Number(autoStatus.eligibleTeamsCount).toLocaleString("fa-IR")}{" "}
                تیم آماده | زمان واقعی:{" "}
                {Number(
                  Math.round((autoStatus.defaultDurationSeconds || 1800) / 60),
                ).toLocaleString("fa-IR")}{" "}
                دقیقه
              </span>
              <button
                type="button"
                onClick={handleRunAutoSchedule}
                className="px-2.5 py-1 rounded-xl bg-lime-300 border border-black/50 font-bold text-black shrink-0"
              >
                زمان‌بندی خودکار
              </button>
            </section>
          </section>
        )}

        <section className="flex flex-col gap-2.5 p-2 border border-black/50 rounded-3xl bg-gray-200 h-full overflow-y-scroll no-scrollbar">
          {filteredRaces.map((race) => (
            <section
              key={race._id}
              className="card-enter border border-black/50 bg-white rounded-[24px] p-[10px] flex flex-col gap-2"
            >
              <section className="flex items-center justify-between gap-2">
                <section className="flex items-center gap-1.5 min-w-0">
                  <span className="text-xs px-2 py-0.5 rounded-lg border border-black/50 bg-yellow-300 font-bold shrink-0">
                    هفته {Number(race.week).toLocaleString("fa-IR")}
                  </span>
                  <h3 className="text-sm font-bold text-black/80 truncate">
                    {race.name}
                  </h3>
                </section>
                <span
                  className={`text-xs px-2 py-0.5 rounded-lg border border-black/50 shrink-0 ${
                    race.status === "running"
                      ? "bg-lime-300 font-bold"
                      : race.status === "finished"
                        ? "bg-gray-200"
                        : "bg-blue-100"
                  }`}
                >
                  {STATUS_LABELS[race.status] || race.status}
                </span>
              </section>

              <section className="grid grid-cols-2 gap-x-2 gap-y-1.5 text-xs text-center text-black/65 bg-gray-100 rounded-[14px] p-2 border border-black/25">
                <p className="truncate col-span-2">پیست: {race.track}</p>
                <p>دور: {Number(race.laps).toLocaleString("fa-IR")}</p>
                <p>هوا: {WEATHER_LABELS[race.weather] || race.weather}</p>
                <p className="col-span-2 text-[11px] text-black/55">
                  شروع: {formatFaDate(race.start_time)} | مدت:{" "}
                  {Number(
                    Math.round((race.duration_seconds || 1800) / 60),
                  ).toLocaleString("fa-IR")}{" "}
                  دقیقه
                </p>
              </section>

              <section className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-black/60">
                  {Number(race.teams?.length || 0).toLocaleString("fa-IR")} تیم
                  شرکت‌کننده
                </span>
                <section className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEditRace(race)}
                    className="h-8 aspect-square flex items-center justify-center border border-black/50 rounded-xl bg-yellow-300 text-xs font-bold"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      className="size-4"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <g id="SVGRepo_bgCarrier" strokeWidth="0"></g>
                      <g
                        id="SVGRepo_tracerCarrier"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      ></g>
                      <g id="SVGRepo_iconCarrier">
                        <path
                          d="M4 22H20"
                          stroke="#000000"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                        ></path>{" "}
                        <path
                          d="M13.8881 3.66293L14.6296 2.92142C15.8581 1.69286 17.85 1.69286 19.0786 2.92142C20.3071 4.14999 20.3071 6.14188 19.0786 7.37044L18.3371 8.11195M13.8881 3.66293C13.8881 3.66293 13.9807 5.23862 15.3711 6.62894C16.7614 8.01926 18.3371 8.11195 18.3371 8.11195M13.8881 3.66293L7.07106 10.4799C6.60933 10.9416 6.37846 11.1725 6.17992 11.4271C5.94571 11.7273 5.74491 12.0522 5.58107 12.396C5.44219 12.6874 5.33894 12.9972 5.13245 13.6167L4.25745 16.2417M18.3371 8.11195L11.5201 14.9289C11.0584 15.3907 10.8275 15.6215 10.5729 15.8201C10.2727 16.0543 9.94775 16.2551 9.60398 16.4189C9.31256 16.5578 9.00282 16.6611 8.38334 16.8675L5.75834 17.7426M5.75834 17.7426L5.11667 17.9564C4.81182 18.0581 4.47573 17.9787 4.2485 17.7515C4.02128 17.5243 3.94194 17.1882 4.04356 16.8833L4.25745 16.2417M5.75834 17.7426L4.25745 16.2417"
                          stroke="#000000"
                          strokeWidth="1.5"
                        ></path>{" "}
                      </g>
                    </svg>
                  </button>
                  {race.status === "upcoming" && (
                    <button
                      type="button"
                      onClick={() => handleStartRace(race)}
                      className="h-8 aspect-square flex items-center justify-center border border-black/50 rounded-xl bg-blue-300 text-xs font-bold"
                    >
                      <svg
                        viewBox="-0.5 0 25 25"
                        fill="none"
                        className="size-4"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <g id="SVGRepo_bgCarrier" strokeWidth="0"></g>
                        <g
                          id="SVGRepo_tracerCarrier"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        ></g>
                        <g id="SVGRepo_iconCarrier">
                          <path
                            d="M7.98047 3.51001C5.43047 4.39001 4.98047 9.09992 4.98047 12.4099C4.98047 15.7199 5.41047 20.4099 7.98047 21.3199C10.6905 22.2499 18.9805 16.1599 18.9805 12.4099C18.9805 8.65991 10.6905 2.58001 7.98047 3.51001Z"
                            stroke="#000000"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          ></path>{" "}
                        </g>
                      </svg>
                    </button>
                  )}
                  {race.status !== "finished" && (
                    <button
                      type="button"
                      onClick={() => handleFinishRace(race._id)}
                      className="h-8 aspect-square flex items-center justify-center border border-black/50 rounded-xl bg-lime-400 text-xs font-bold"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        className="size-4 rotate-10"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <g id="SVGRepo_bgCarrier" strokeWidth="0"></g>
                        <g
                          id="SVGRepo_tracerCarrier"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        ></g>
                        <g id="SVGRepo_iconCarrier">
                          <path
                            fillRule="evenodd"
                            clipRule="evenodd"
                            d="M5 1.25C5.41421 1.25 5.75 1.58579 5.75 2V3.08515L7.32358 2.77043C9.11678 2.41179 10.9756 2.58245 12.6735 3.26161L13.0868 3.42693C14.3652 3.93832 15.7724 4.03382 17.1082 3.69986C18.3875 3.38005 19.4147 4.76652 18.7363 5.89719L17.4578 8.02808C17.0814 8.65542 17.021 8.78483 17.0056 8.90275C16.9972 8.96731 16.9972 9.03269 17.0056 9.09725C17.021 9.21517 17.0814 9.34458 17.4578 9.97192L19.0184 12.573C19.5884 13.5229 19.0787 14.7534 18.004 15.0221L17.9039 15.0471C15.9814 15.5277 13.9563 15.3903 12.1164 14.6543C10.6886 14.0832 9.12562 13.9397 7.61776 14.2413L5.75 14.6149V22C5.75 22.4142 5.41421 22.75 5 22.75C4.58579 22.75 4.25 22.4142 4.25 22V2C4.25 1.58579 4.58579 1.25 5 1.25ZM5.75 13.0851L7.32358 12.7704C9.11678 12.4118 10.9756 12.5825 12.6735 13.2616C14.2206 13.8805 15.9235 13.996 17.5401 13.5919L17.6402 13.5669C17.7377 13.5425 17.7839 13.4309 17.7322 13.3447L16.1716 10.7437C16.1517 10.7106 16.132 10.6779 16.1125 10.6455C15.8295 10.1756 15.5796 9.76055 15.5183 9.29176C15.493 9.09808 15.493 8.90192 15.5183 8.70824C15.5796 8.23946 15.8295 7.82441 16.1125 7.35454C16.132 7.32208 16.1517 7.28936 16.1716 7.25634L17.4254 5.16658C15.7976 5.56324 14.0861 5.4422 12.5297 4.81964L12.1164 4.65433C10.6886 4.08323 9.12562 3.93973 7.61776 4.2413L5.75 4.61485V13.0851Z"
                            fill="#000000"
                          ></path>{" "}
                        </g>
                      </svg>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedRace(race);
                      setDeleteModal(true);
                    }}
                    className="h-8 aspect-square flex items-center justify-center border border-black/50 rounded-xl bg-red-400 text-xs font-bold"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      className="size-4"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <g id="SVGRepo_bgCarrier" strokeWidth="0"></g>
                      <g
                        id="SVGRepo_tracerCarrier"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      ></g>
                      <g id="SVGRepo_iconCarrier">
                        <path
                          fillRule="evenodd"
                          clipRule="evenodd"
                          d="M10.3094 2.25002H13.6908C13.9072 2.24988 14.0957 2.24976 14.2737 2.27819C14.977 2.39049 15.5856 2.82915 15.9146 3.46084C15.9978 3.62073 16.0573 3.79961 16.1256 4.00494L16.2373 4.33984C16.2562 4.39653 16.2616 4.41258 16.2661 4.42522C16.4413 4.90933 16.8953 5.23659 17.4099 5.24964C17.4235 5.24998 17.44 5.25004 17.5001 5.25004H20.5001C20.9143 5.25004 21.2501 5.58582 21.2501 6.00004C21.2501 6.41425 20.9143 6.75004 20.5001 6.75004H3.5C3.08579 6.75004 2.75 6.41425 2.75 6.00004C2.75 5.58582 3.08579 5.25004 3.5 5.25004H6.50008C6.56013 5.25004 6.5767 5.24998 6.59023 5.24964C7.10488 5.23659 7.55891 4.90936 7.73402 4.42524C7.73863 4.41251 7.74392 4.39681 7.76291 4.33984L7.87452 4.00496C7.94281 3.79964 8.00233 3.62073 8.08559 3.46084C8.41453 2.82915 9.02313 2.39049 9.72643 2.27819C9.90445 2.24976 10.093 2.24988 10.3094 2.25002ZM9.00815 5.25004C9.05966 5.14902 9.10531 5.04404 9.14458 4.93548C9.1565 4.90251 9.1682 4.86742 9.18322 4.82234L9.28302 4.52292C9.37419 4.24941 9.39519 4.19363 9.41601 4.15364C9.52566 3.94307 9.72853 3.79686 9.96296 3.75942C10.0075 3.75231 10.067 3.75004 10.3553 3.75004H13.6448C13.9331 3.75004 13.9927 3.75231 14.0372 3.75942C14.2716 3.79686 14.4745 3.94307 14.5842 4.15364C14.605 4.19363 14.626 4.2494 14.7171 4.52292L14.8169 4.82216L14.8556 4.9355C14.8949 5.04405 14.9405 5.14902 14.992 5.25004H9.00815Z"
                          fill="#000000"
                        ></path>{" "}
                        <path
                          d="M5.91509 8.45015C5.88754 8.03685 5.53016 7.72415 5.11686 7.7517C4.70357 7.77925 4.39086 8.13663 4.41841 8.54993L4.88186 15.5017C4.96736 16.7844 5.03642 17.8205 5.19839 18.6336C5.36679 19.4789 5.65321 20.185 6.2448 20.7385C6.8364 21.2919 7.55995 21.5308 8.4146 21.6425C9.23662 21.7501 10.275 21.7501 11.5606 21.75H12.4395C13.7251 21.7501 14.7635 21.7501 15.5856 21.6425C16.4402 21.5308 17.1638 21.2919 17.7554 20.7385C18.347 20.185 18.6334 19.4789 18.8018 18.6336C18.9638 17.8206 19.0328 16.7844 19.1183 15.5017L19.5818 8.54993C19.6093 8.13663 19.2966 7.77925 18.8833 7.7517C18.47 7.72415 18.1126 8.03685 18.0851 8.45015L17.6251 15.3493C17.5353 16.6971 17.4713 17.6349 17.3307 18.3406C17.1943 19.025 17.004 19.3873 16.7306 19.6431C16.4572 19.8989 16.083 20.0647 15.391 20.1552C14.6776 20.2485 13.7376 20.25 12.3868 20.25H11.6134C10.2626 20.25 9.32255 20.2485 8.60915 20.1552C7.91715 20.0647 7.54299 19.8989 7.26958 19.6431C6.99617 19.3873 6.80583 19.025 6.66948 18.3406C6.52892 17.6349 6.46489 16.6971 6.37503 15.3493L5.91509 8.45015Z"
                          fill="#000000"
                        ></path>{" "}
                        <path
                          d="M9.42546 10.2538C9.83762 10.2125 10.2052 10.5133 10.2464 10.9254L10.7464 15.9254C10.7876 16.3376 10.4869 16.7051 10.0747 16.7463C9.66256 16.7875 9.29503 16.4868 9.25381 16.0747L8.75381 11.0747C8.7126 10.6625 9.01331 10.295 9.42546 10.2538Z"
                          fill="#000000"
                        ></path>{" "}
                        <path
                          d="M14.5747 10.2538C14.9869 10.295 15.2876 10.6625 15.2464 11.0747L14.7464 16.0747C14.7052 16.4868 14.3376 16.7875 13.9255 16.7463C13.5133 16.7051 13.2126 16.3376 13.2538 15.9254L13.7538 10.9254C13.795 10.5133 14.1626 10.2125 14.5747 10.2538Z"
                          fill="#000000"
                        ></path>{" "}
                      </g>
                    </svg>
                  </button>
                </section>
              </section>
            </section>
          ))}
        </section>

        <section className="w-full flex justify-end">
          <button
            type="button"
            onClick={() => setCreateModal(true)}
            className="w-full h-11 flex items-center justify-center gap-1 border border-black/50 rounded-2xl bg-green-400 text-sm font-bold"
          >
            ایجاد مسابقه جدید
          </button>
        </section>
      </section>
    </div>
  );
};

export default Races;
