import axios from "axios";
import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import CustomDrawer from "../../components/CustomDrawer";
import CustomSelect from "../../components/CustomSelect";

const STATUS_LABELS = {
  all: "همه راننده‌ها",
  available: "آزاد | فروشی",
  contracted: "داخل تیم",
  inactive: "غیرفعال | حذف شده",
};

const STATUS_FILTER_OPTIONS = [
  { value: "all", label: "همه راننده‌ها" },
  { value: "available", label: "آزاد | فروشی" },
  { value: "contracted", label: "داخل تیم" },
  { value: "inactive", label: "غیرفعال | حذف شده" },
];

const DRIVER_STATUS_OPTIONS = [
  { value: "available", label: "آزاد | فروشی" },
  { value: "contracted", label: "داخل تیم" },
  { value: "inactive", label: "غیرفعال | حذف شده" },
];

const Drivers = () => {
  const fileInputRef = useRef(null);
  const createFileInputRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const adminToken = localStorage.getItem("adminToken");
  const [menuState, setMenuState] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [notif, setNotif] = useState("");
  const [notifState, setNotifState] = useState(false);

  const [driversData, setDriversData] = useState([]);
  const [searchValue, setSearchValue] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);

  // Create form states
  const [createDrawer, setCreateDrawer] = useState(false);
  const [newFullname, setNewFullname] = useState("");
  const [newNationality, setNewNationality] = useState("");
  const [newAge, setNewAge] = useState(20);
  const [newLevel, setNewLevel] = useState(1);
  const [newImage, setNewImage] = useState("");
  const [newValue, setNewValue] = useState(1000);
  const [newStatus, setNewStatus] = useState("available");

  // Edit form states
  const [selectedDriver, setSelectedDriver] = useState(null);
  const [editDrawer, setEditDrawer] = useState(false);
  const [deleteDrawer, setDeleteDrawer] = useState(false);
  const [imgSource, setImgSource] = useState("");

  const [editFullname, setEditFullname] = useState("");
  const [editNationality, setEditNationality] = useState("");
  const [editAge, setEditAge] = useState(18);
  const [editLevel, setEditLevel] = useState(1);
  const [editImage, setEditImage] = useState("");
  const [editValue, setEditValue] = useState(1000);
  const [editStatus, setEditStatus] = useState("available");
  const [editPace, setEditPace] = useState(50);
  const [editConsistency, setEditConsistency] = useState(50);
  const [editStartSkill, setEditStartSkill] = useState(50);
  const [editReaction, setEditReaction] = useState(50);
  const [editPressure, setEditPressure] = useState(50);
  const [editErrorRate, setEditErrorRate] = useState(5);
  const [editInjuryRisk, setEditInjuryRisk] = useState(5);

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
    document.title = "پنل ادمین | راننده‌ها";
    if (!adminToken) {
      navigate("/login");
      return;
    }

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    const fetchDriversData = async () => {
      try {
        const response = await axios.get("/api/admin/drivers");
        if (response.data) {
          setDriversData(response.data.driversData || []);
        }
      } catch (err) {
        console.table([err.message]);
      }
    };

    if (location.pathname === "/admin/drivers" && location.hash === "#create") {
      setCreateDrawer(true);
    }

    fetchDriversData();
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [adminToken, location.pathname, location.hash, navigate]);

  const handleFileRead = (file, setter, markSystem = false) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setter(reader.result);
      if (markSystem) setImgSource("system");
    };
    reader.readAsDataURL(file);
  };

  const openEditDrawer = (driver) => {
    setSelectedDriver(driver);
    setEditFullname(driver.fullname || "");
    setEditNationality(driver.nationality || "");
    setEditAge(driver.age ?? 18);
    setEditLevel(driver.level ?? 1);
    setEditImage(driver.image || "");
    setEditValue(driver.value ?? 1000);
    setEditStatus(driver.status || "available");
    setEditPace(driver.pace ?? 50);
    setEditConsistency(driver.consistency ?? 50);
    setEditStartSkill(driver.start_skill ?? 50);
    setEditReaction(driver.reaction ?? 50);
    setEditPressure(driver.pressure_resistance ?? 50);
    setEditErrorRate(driver.error_rate ?? 5);
    setEditInjuryRisk(driver.injury_risk ?? 5);
    setImgSource("");
    setEditDrawer(true);
  };

  const handleCreateDriver = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post("/api/admin/add-driver", {
        fullname: newFullname,
        age: Number(newAge),
        nationality: newNationality,
        image: newImage,
        level: Number(newLevel),
        value: Number(newValue),
        status: newStatus,
      });
      if (response.data.message === "راننده با موفقیت ساخته شد") {
        setCreateDrawer(false);
        showToast("راننده با موفقیت ساخته شد", true);
      } else {
        showToast(response.data.message || "خطا در ساخت راننده");
      }
    } catch (err) {
      showToast(err.response?.data?.message || err.message);
    }
  };

  const handleUpdateDriver = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post("/api/admin/update-driver", {
        driverId: selectedDriver._id,
        fullname: editFullname,
        nationality: editNationality,
        age: Number(editAge),
        image: editImage,
        level: Number(editLevel),
        value: Number(editValue),
        status: editStatus,
        pace: Number(editPace),
        consistency: Number(editConsistency),
        start_skill: Number(editStartSkill),
        reaction: Number(editReaction),
        pressure_resistance: Number(editPressure),
        error_rate: Number(editErrorRate),
        injury_risk: Number(editInjuryRisk),
      });
      if (response.data.message === "راننده با موفقیت بروزرسانی شد") {
        setEditDrawer(false);
        showToast("راننده با موفقیت بروزرسانی شد", true);
      } else {
        showToast(response.data.message || "خطا در بروزرسانی راننده");
      }
    } catch (err) {
      showToast(err.response?.data?.message || err.message);
    }
  };

  const handleDeleteDriver = async () => {
    try {
      const response = await axios.post("/api/admin/delete-driver", {
        driverId: selectedDriver._id,
      });
      if (response.data.message === "راننده با موفقیت حذف شد") {
        setDeleteDrawer(false);
        showToast("راننده با موفقیت حذف شد", true);
      } else {
        showToast(response.data.message || "خطا در حذف راننده");
      }
    } catch (err) {
      showToast(err.response?.data?.message || err.message);
    }
  };

  const filteredDrivers = driversData.filter((driver) => {
    const matchStatus = statusFilter === "all" || driver.status === statusFilter;
    const matchSearch =
      !searchValue.trim() ||
      (driver.fullname || "").toLowerCase().includes(searchValue.toLowerCase()) ||
      (driver.nationality || "").toLowerCase().includes(searchValue.toLowerCase());
    return matchStatus && matchSearch;
  });

  return (
    <div className="w-screen h-[100dvh] overflow-hidden first-load">
      {notifState && notif !== "" && (
        <section className="notif fixed left-1/2 -translate-x-1/2 w-60 h-12 z-[1200] rounded-2xl border border-black/50 flex items-center justify-center overflow-hidden text-black bg-green-300">
          <p className="text-[12px]">{notif}</p>
          <section className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-1 bg-white ring ring-black/50">
            <section className="timeline absolute h-full top-1/2 -translate-y-1/2 left-0 origin-left"></section>
          </section>
        </section>
      )}

      {/* کشوی فیلتر وضعیت راننده‌ها (دقیقاً مشابه Cars.jsx) */}
      <CustomDrawer
        open={filterDrawerOpen}
        onClose={() => setFilterDrawerOpen(false)}
        title="فیلتر وضعیت راننده‌ها"
      >
        <section className="flex flex-col gap-1.5">
          {STATUS_FILTER_OPTIONS.map((opt) => {
            const active = statusFilter === opt.value;
            return (
              <button
                type="button"
                key={opt.value}
                onClick={() => {
                  setStatusFilter(opt.value);
                  setFilterDrawerOpen(false);
                }}
                className={`h-12 border flex items-center justify-between px-3 rounded-xl text-sm ${
                  active
                    ? "bg-lime-300 border-black/50 font-bold"
                    : "bg-gray-100 border-black/25 text-black/80"
                }`}
              >
                <span>{opt.label}</span>
                {active && <img loading="lazy" decoding="async" src="/check.svg" alt="active" className="size-4" />}
              </button>
            );
          })}
        </section>
      </CustomDrawer>

      {/* کشوی ایجاد راننده */}
      <CustomDrawer
        open={createDrawer}
        onClose={() => setCreateDrawer(false)}
        title="ایجاد راننده جدید"
      >
        <form onSubmit={handleCreateDriver} className="flex flex-col gap-2.5">
          <input
            type="text"
            placeholder="نام کامل راننده"
            value={newFullname}
            onChange={(e) => setNewFullname(e.target.value)}
            className="outline-0 border border-black/50 w-full h-11 bg-gray-100 text-center rounded-xl text-sm px-3"
            required
          />
          <section className="grid grid-cols-2 gap-2">
            <input
              type="text"
              placeholder="ملیت"
              value={newNationality}
              onChange={(e) => setNewNationality(e.target.value)}
              className="outline-0 border border-black/50 w-full h-11 bg-gray-100 text-center rounded-xl text-sm px-3"
              required
            />
            <input
              type="number"
              min="18"
              max="60"
              placeholder="سن"
              value={newAge}
              onChange={(e) => setNewAge(e.target.value)}
              className="outline-0 border border-black/50 w-full h-11 bg-gray-100 text-center rounded-xl text-sm px-3"
              required
            />
          </section>
          <section className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min="1"
              max="10"
              placeholder="سطح (۱ تا ۱۰)"
              value={newLevel}
              onChange={(e) => setNewLevel(e.target.value)}
              className="outline-0 border border-black/50 w-full h-11 bg-gray-100 text-center rounded-xl text-sm px-3"
            />
            <input
              type="number"
              min="0"
              placeholder="ارزش (سکه)"
              value={newValue}
              onChange={(e) => setNewValue(e.target.value)}
              className="outline-0 border border-black/50 w-full h-11 bg-gray-100 text-center rounded-xl text-sm px-3"
            />
          </section>
          <CustomSelect
            label="وضعیت راننده"
            options={DRIVER_STATUS_OPTIONS}
            value={newStatus}
            onChange={setNewStatus}
          />
          <section className="grid grid-cols-2 gap-2 items-center">
            <input
              type="file"
              accept="image/*"
              ref={createFileInputRef}
              style={{ display: "none" }}
              onChange={(e) => handleFileRead(e.target.files?.[0], setNewImage)}
            />
            <button
              type="button"
              onClick={() => createFileInputRef.current?.click()}
              className="bg-blue-400 w-full h-11 border border-black/50 rounded-xl text-sm font-bold"
            >
              آپلود تصویر
            </button>
            <input
              type="text"
              placeholder="لینک تصویر"
              value={newImage}
              onChange={(e) => setNewImage(e.target.value)}
              className="outline-0 border border-black/50 w-full h-11 bg-gray-100 text-center rounded-xl text-xs px-2"
            />
          </section>
          <section className="grid grid-cols-2 gap-2 mt-1">
            <button
              type="button"
              onClick={() => setCreateDrawer(false)}
              className="h-11 border border-black/50 bg-red-400 rounded-xl text-sm font-bold"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="h-11 border border-black/50 bg-green-400 rounded-xl text-sm font-bold"
            >
              ایجاد راننده
            </button>
          </section>
        </form>
      </CustomDrawer>

      {/* کشوی ویرایش راننده */}
      <CustomDrawer
        open={editDrawer}
        onClose={() => setEditDrawer(false)}
        title={`ویرایش راننده ${selectedDriver?.fullname || ""}`}
      >
        <form onSubmit={handleUpdateDriver} className="flex flex-col gap-2.5">
          {editImage && (
            <section className="relative w-full h-40 rounded-2xl overflow-hidden border border-black/40 bg-gray-100">
              <img
                src={editImage}
                alt={editFullname}
                className="w-full h-full object-cover object-top"
              />
              <section className="absolute top-2 left-2 px-2 h-8 border bg-purple-400 border-black/50 rounded-full flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditLevel((l) => Math.max(1, Number(l) - 1))}
                  className="font-bold text-sm px-1"
                >
                  -
                </button>
                <span className="text-xs font-bold" dir="ltr">
                  {Number(editLevel).toLocaleString("fa-IR")} LVL
                </span>
                <button
                  type="button"
                  onClick={() => setEditLevel((l) => Math.min(10, Number(l) + 1))}
                  className="font-bold text-sm px-1"
                >
                  +
                </button>
              </section>
            </section>
          )}
          <section className="grid grid-cols-2 gap-2">
            <input
              type="text"
              placeholder="نام کامل"
              value={editFullname}
              onChange={(e) => setEditFullname(e.target.value)}
              className="outline-0 border border-black/50 w-full h-11 bg-gray-100 text-center rounded-xl text-sm px-2"
              required
            />
            <input
              type="text"
              placeholder="ملیت"
              value={editNationality}
              onChange={(e) => setEditNationality(e.target.value)}
              className="outline-0 border border-black/50 w-full h-11 bg-gray-100 text-center rounded-xl text-sm px-2"
              required
            />
            <input
              type="number"
              min="18"
              max="60"
              placeholder="سن"
              value={editAge}
              onChange={(e) => setEditAge(e.target.value)}
              className="outline-0 border border-black/50 w-full h-11 bg-gray-100 text-center rounded-xl text-sm"
            />
            <input
              type="number"
              min="0"
              placeholder="ارزش (سکه)"
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              className="outline-0 border border-black/50 w-full h-11 bg-gray-100 text-center rounded-xl text-sm"
            />
          </section>
          <CustomSelect
            label="وضعیت راننده"
            options={DRIVER_STATUS_OPTIONS}
            value={editStatus}
            onChange={setEditStatus}
          />
          <section className="grid grid-cols-2 gap-2 text-xs bg-blue-50 border border-dashed border-black/35 rounded-2xl p-2.5">
            <label className="flex flex-col items-center gap-1">
              <span>سرعت (Pace)</span>
              <input
                type="number"
                value={editPace}
                onChange={(e) => setEditPace(e.target.value)}
                className="outline-0 border border-black/40 w-full h-9 bg-white text-center rounded-xl"
              />
            </label>
            <label className="flex flex-col items-center gap-1">
              <span>ثبات (Consistency)</span>
              <input
                type="number"
                value={editConsistency}
                onChange={(e) => setEditConsistency(e.target.value)}
                className="outline-0 border border-black/40 w-full h-9 bg-white text-center rounded-xl"
              />
            </label>
            <label className="flex flex-col items-center gap-1">
              <span>شروع (Start)</span>
              <input
                type="number"
                value={editStartSkill}
                onChange={(e) => setEditStartSkill(e.target.value)}
                className="outline-0 border border-black/40 w-full h-9 bg-white text-center rounded-xl"
              />
            </label>
            <label className="flex flex-col items-center gap-1">
              <span>واکنش (Reaction)</span>
              <input
                type="number"
                value={editReaction}
                onChange={(e) => setEditReaction(e.target.value)}
                className="outline-0 border border-black/40 w-full h-9 bg-white text-center rounded-xl"
              />
            </label>
            <label className="flex flex-col items-center gap-1">
              <span>مقاومت فشار</span>
              <input
                type="number"
                value={editPressure}
                onChange={(e) => setEditPressure(e.target.value)}
                className="outline-0 border border-black/40 w-full h-9 bg-white text-center rounded-xl"
              />
            </label>
            <label className="flex flex-col items-center gap-1">
              <span>نرخ اشتباه</span>
              <input
                type="number"
                value={editErrorRate}
                onChange={(e) => setEditErrorRate(e.target.value)}
                className="outline-0 border border-black/40 w-full h-9 bg-white text-center rounded-xl"
              />
            </label>
            <label className="flex flex-col items-center gap-1 col-span-2">
              <span>ریسک مصدومیت</span>
              <input
                type="number"
                value={editInjuryRisk}
                onChange={(e) => setEditInjuryRisk(e.target.value)}
                className="outline-0 border border-black/40 w-full h-9 bg-white text-center rounded-xl"
              />
            </label>
          </section>
          <section className="grid grid-cols-2 gap-2 items-center">
            <input
              type="file"
              accept="image/*"
              ref={fileInputRef}
              style={{ display: "none" }}
              onChange={(e) =>
                handleFileRead(e.target.files?.[0], setEditImage, true)
              }
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="bg-blue-400 w-full h-11 border border-black/50 rounded-xl text-xs font-bold"
            >
              {imgSource === "system" ? "فایل انتخاب شد" : "انتخاب فایل تصویر"}
            </button>
            <input
              type="text"
              placeholder="لینک تصویر"
              value={editImage}
              onChange={(e) => setEditImage(e.target.value)}
              className="outline-0 border border-black/50 w-full h-11 bg-gray-100 text-center rounded-xl text-xs px-2"
            />
          </section>
          <section className="grid grid-cols-2 gap-2 mt-1">
            <button
              type="button"
              onClick={() => setEditDrawer(false)}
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

      {/* کشوی حذف راننده */}
      <CustomDrawer
        open={deleteDrawer}
        onClose={() => setDeleteDrawer(false)}
        title="آیا از حذف این راننده اطمینان دارید؟"
      >
        <p className="text-sm text-black/60 text-center leading-6">
          راننده <span className="font-bold text-black/80">{selectedDriver?.fullname}</span> پس از حذف قابل بازگشت نیست.
        </p>
        <section className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setDeleteDrawer(false)}
            className="h-11 border border-black/50 rounded-2xl bg-red-400 text-sm font-bold"
          >
            خیر - انصراف
          </button>
          <button
            type="button"
            onClick={handleDeleteDriver}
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
              <h2>راننده‌ها</h2>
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
      <header className="fixed top-0 left-1/2 -translate-x-1/2 w-full z-10 bg-black/10 backdrop-blur-sm h-14 flex items-center justify-between px-2 border-b border-b-black/50 overflow-hidden">
        <section className="flex items-center gap-2 w-full overflow-x-scroll no-scrollbar">
          <section
            className={`w-3 aspect-square rounded-full border border-black/50 ${isOnline ? "bg-green-500" : "bg-red-500"}`}
          ></section>
          <h3 className="font-bold text-black/75">راننده‌ها</h3>
        </section>
        <section className="flex items-center gap-1">
          <button
            className="grid place-items-center h-10 aspect-square bg-linear-to-b from-blue-600 to-blue-400 rounded-xl border border-black/50"
            onClick={() => setMenuState(true)}
          >
            <svg viewBox="0 0 24 24" fill="none" className="size-5" xmlns="http://www.w3.org/2000/svg">
              <path d="M5 17H13M5 12H19M5 7H13" stroke="#000000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button
            className="grid place-items-center h-10 aspect-square bg-linear-to-b from-yellow-600 to-yellow-400 rounded-xl border border-black/50"
            onClick={() => navigate(-1)}
          >
            <svg viewBox="0 0 24 24" fill="none" className="size-5" xmlns="http://www.w3.org/2000/svg">
              <path d="M15 19l-7-7 7-7" stroke="#000000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </section>
      </header>

      <section className="w-[95%] mx-auto h-[89dvh] p-2 border border-black/50 rounded-3xl fixed bottom-3 left-1/2 -translate-x-1/2 flex flex-col gap-2 bg-white/50">
        {/* کادر جستجو و فیلتر دقیقاً مشابه صفحه ماشین‌ها */}
        <section className="flex items-center gap-2 shrink-0">
          <input
            type="text"
            placeholder="جستجو بر اساس نام یا ملیت راننده..."
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            className="flex-1 h-11 bg-white border border-black/50 rounded-2xl px-3 text-xs outline-0"
          />
          <button
            type="button"
            onClick={() => setFilterDrawerOpen(true)}
            className="h-11 px-3 bg-white border border-black/50 rounded-2xl text-xs flex items-center gap-1.5 shrink-0"
          >
            <span className="truncate">{STATUS_LABELS[statusFilter]}</span>
            <img loading="lazy" decoding="async" src="/next.svg" alt="filter" className="size-4 -rotate-90" />
          </button>
        </section>

        <section className="grid grid-cols-2 gap-2 p-2 border border-black/50 rounded-3xl bg-gray-200 h-full overflow-y-scroll no-scrollbar">
          {filteredDrivers.map((driver) => (
            <section
              key={driver._id}
              className="card-enter relative w-full h-max p-[8px] border border-black/50 rounded-[24px] bg-white overflow-hidden"
            >
              <section className="absolute top-2 right-2 flex z-40 h-8 aspect-2/1 rounded-full overflow-hidden border border-black/50">
                <button
                  type="button"
                  className="w-full h-full bg-red-400 flex items-center justify-center cursor-pointer"
                  onClick={() => {
                    setSelectedDriver(driver);
                    setDeleteDrawer(true);
                  }}
                >
                  <svg viewBox="0 0 24 24" fill="none" className="size-4" xmlns="http://www.w3.org/2000/svg">
                    <path d="M10 12V17M14 12V17M4 7H20M6 10V18C6 19.6569 7.34315 21 9 21H15C16.6569 21 18 19.6569 18 18V10M9 5C9 3.89543 9.89543 3 11 3H13C14.1046 3 15 3.89543 15 5V7H9V5Z" stroke="#000000" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <section className="h-full border-l border-black/50"></section>
                <button
                  type="button"
                  className="w-full h-full bg-yellow-400 flex items-center justify-center cursor-pointer"
                  onClick={() => openEditDrawer(driver)}
                >
                  <svg viewBox="0 0 24 24" fill="none" className="size-4" xmlns="http://www.w3.org/2000/svg">
                    <path d="M18.9445 9.1875L14.9445 5.1875M18.9445 9.1875L13.946 14.1859C13.2873 14.8446 12.4878 15.3646 11.5699 15.5229C10.6431 15.6828 9.49294 15.736 8.94444 15.1875C8.39595 14.639 8.44915 13.4888 8.609 12.562C8.76731 11.6441 9.28735 10.8446 9.946 10.1859L14.9445 5.1875M20.5 12C20.5 18.5 18.5 20.5 12 20.5C5.5 20.5 3.5 18.5 3.5 12C3.5 5.5 5.5 3.5 12 3.5" stroke="#000000" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </section>
              <section className="absolute top-2 left-2 w-max px-2 h-8 border bg-purple-400 z-40 border-black/50 rounded-full text-xs flex justify-center items-center gap-1">
                {Number(driver.level || 1).toLocaleString("fa-IR")} <span className="text-[10px]">LVL</span>
              </section>
              <section className="relative">
                <img
                  src={driver.image}
                  alt={driver.fullname}
                  className="w-full aspect-2/3 object-cover object-top rounded-[16px] bg-gray-100"
                />
                <div className="absolute w-full h-3/4 -bottom-1 left-1/2 -translate-x-1/2 bg-linear-to-b from-white/0 via-white to-white"></div>
              </section>
              <section className="absolute bottom-2 left-1/2 -translate-x-1/2 w-full px-1.5 z-40">
                <h2 className="text-xs font-bold text-center text-black/80 truncate">
                  {driver.fullname}
                </h2>
                <section className="text-[11px] text-black/60 w-full grid grid-cols-2 text-center mt-1 gap-y-0.5">
                  <p className="truncate">ملیت: {driver.nationality}</p>
                  <p>سن: {Number(driver.age || 0).toLocaleString("fa-IR")}</p>
                  <p>سرعت: {Number(driver.pace || 0).toLocaleString("fa-IR")}</p>
                  <p>ثبات: {Number(driver.consistency || 0).toLocaleString("fa-IR")}</p>
                  <p>انفجاری: {Number(driver.start_skill || 0).toLocaleString("fa-IR")}</p>
                  <p>واکنش: {Number(driver.reaction || 0).toLocaleString("fa-IR")}</p>
                </section>
              </section>
            </section>
          ))}
        </section>

        <section className="w-full flex justify-end">
          <button
            type="button"
            onClick={() => setCreateDrawer(true)}
            className="w-full h-11 flex items-center justify-center gap-1 border border-black/50 rounded-2xl bg-green-400 text-sm font-bold"
          >
            ایجاد راننده جدید
          </button>
        </section>
      </section>
    </div>
  );
};

export default Drivers;
