import axios from "axios";
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import CustomSelect from "../../components/CustomSelect";

const STATUS_OPTIONS = [
  { value: "all", label: "همه وضعیت‌ها" },
  { value: "active", label: "فعال" },
  { value: "inactive", label: "غیرفعال" },
  { value: "destroyed", label: "آسیب‌دیده" },
];

const EDIT_STATUS_OPTIONS = [
  { value: "active", label: "فعال" },
  { value: "inactive", label: "غیرفعال" },
  { value: "destroyed", label: "آسیب‌دیده" },
];

const Cars = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const adminToken = localStorage.getItem("adminToken");
  const [menuState, setMenuState] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [notif, setNotif] = useState("");
  const [notifState, setNotifState] = useState(false);

  const [carsData, setCarsData] = useState(null);
  const [searchValue, setSearchValue] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [carFormState, setCarFormState] = useState(false);
  const [newName, setNewName] = useState("");
  const [newImage, setNewImage] = useState("");
  const [newLevel, setNewLevel] = useState(1);

  const [selectedCar, setSelectedCar] = useState(null);
  const [editCarState, setEditCarState] = useState(false);
  const [deleteCarState, setDeleteCarState] = useState(false);

  const [editName, setEditName] = useState("");
  const [editImage, setEditImage] = useState("");
  const [editLevel, setEditLevel] = useState(1);
  const [editRating, setEditRating] = useState(50);
  const [editReliability, setEditReliability] = useState(50);
  const [editStatus, setEditStatus] = useState();
  const [filterValue, setFilterValue] = useState("همه وضعیت‌ها");
  const [filterBoxStatus, setFilterBoxStatus] = useState(false);

  const [boxStateStatus, setBoxStateStatus] = useState(false);

  const adminLinks = [
    { title: "خانه", rel: "/" },
    { title: "تیم‌ها", rel: "/teams" },
    { title: "راننده‌ها", rel: "/drivers" },
    { title: "ماشین‌ها", rel: "/cars" },
    { title: "مسابقات", rel: "/races" },
    { title: "فروشگاه", rel: "/shop" },
  ];

  const getPersianStatus = (status) => {
    switch (status) {
      case "active":
        return "فعال";
      case "inactive":
        return "غیرفعال";
      case "destroyed":
        return "آسیب‌دیده";
      default:
        return "نامشخص";
    }
  };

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
    document.title = "پنل ادمین | ماشین‌ها";
    if (!adminToken) {
      navigate("/login");
      return;
    }

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    const fetchCars = async () => {
      try {
        const res = await axios.get("/api/admin/cars");
        if (res.data) setCarsData(res.data.carsData);
      } catch (err) {
        console.table(err.message);
      }
    };

    if (location.pathname === "/admin/cars" && location.hash === "#create") {
      setCarFormState(true);
    }

    fetchCars();
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [adminToken, location.pathname, location.hash, navigate]);

  const handleCreateCar = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("/api/admin/add-car", {
        name: newName,
        image: newImage,
        level: Number(newLevel),
      });
      if (res.data.message === "ماشین با موفقیت ساخته شد") {
        setCarFormState(false);
        showToast("ماشین با موفقیت ساخته شد", true);
      } else {
        showToast(res.data.message || "خطا در ساخت ماشین");
      }
    } catch (err) {
      showToast(err.response?.data?.message || err.message);
    }
  };

  const handleUpdateCar = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("/api/admin/update-car", {
        carId: selectedCar._id,
        name: editName,
        image: editImage,
        level: Number(editLevel),
        overall_rating: Number(editRating),
        overall_reliability: Number(editReliability),
        status: editStatus,
      });
      if (res.data.message === "ماشین با موفقیت بروزرسانی شد") {
        setEditCarState(false);
        showToast("ماشین با موفقیت بروزرسانی شد", true);
      } else {
        showToast(res.data.message || "خطا در بروزرسانی ماشین");
      }
    } catch (err) {
      showToast(err.response?.data?.message || err.message);
    }
  };

  const handleDeleteCar = async () => {
    try {
      const res = await axios.post("/api/admin/delete-car", {
        carId: selectedCar._id,
      });
      if (res.data.message === "ماشین با موفقیت حذف شد") {
        setDeleteCarState(false);
        showToast("ماشین با موفقیت حذف شد", true);
      } else {
        showToast(res.data.message || "خطا در حذف ماشین");
      }
    } catch (err) {
      showToast(err.response?.data?.message || err.message);
    }
  };

  const filteredCars = (carsData || []).filter((car) => {
    const matchStatus = statusFilter === "all" || car.status === statusFilter;
    const matchSearch = car.name
      .toLowerCase()
      .includes(searchValue.toLowerCase());
    return matchStatus && matchSearch;
  });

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

      {/* کشوی فیلتر وضعیت */}
      <section
        className={`bg-black/20 fixed top-0 left-0 w-screen h-[100dvh] z-50 backdrop-blur-sm ${filterBoxStatus ? "opacity-100" : "opacity-0 pointer-events-none"}`}
        onClick={() => setFilterBoxStatus(!filterBoxStatus)}
      ></section>
      <section
        className={`fixed w-screen h-max ring ring-black/50 rounded-t-4xl bg-white z-50 p-6 flex flex-col gap-2 text-center left-1/2 -translate-x-1/2
          ${filterBoxStatus ? "opacity-100 bottom-0" : "opacity-0 -bottom-full"}`}
      >
        <section className="w-15 h-1 rounded-full bg-gray-500 mx-auto"></section>
        <h2 className="my-1 text-sm font-bold">فیلتر وضعیت</h2>
        {STATUS_OPTIONS.map((item) => (
          <p
            className={`h-12 border border-black/25 flex items-center justify-between px-3 rounded-xl text-sm bg-gray-100 ${item.label === filterValue && "bg-lime-300 border-black/50"}`}
            onClick={() => {
              setStatusFilter(item.value);
              setFilterBoxStatus(!filterBoxStatus);
              setFilterValue(item.label);
            }}
          >
            {item.label}{" "}
            <img
              src="/check.svg"
              className={`size-4 ${item.label !== filterValue && "hidden"}`}
            />
          </p>
        ))}
      </section>

      {/* کشوی تغییر وضعیت ماشین */}
      <section
        className={`bg-black/20 fixed top-0 left-0 w-screen h-[100dvh] z-50 backdrop-blur-sm ${boxStateStatus ? "opacity-100" : "opacity-0 pointer-events-none"}`}
        onClick={() => {
          setBoxStateStatus(!boxStateStatus);
          setEditCarState(!editCarState);
        }}
      ></section>
      <section
        className={`fixed w-screen h-max ring ring-black/50 rounded-t-4xl bg-white z-50 p-6 flex flex-col gap-2 text-center left-1/2 -translate-x-1/2
          ${boxStateStatus ? "opacity-100 bottom-0" : "opacity-0 -bottom-[100%]"}`}
      >
        <section className="w-15 h-1 rounded-full bg-gray-500 mx-auto"></section>
        <h2 className="my-1 text-sm font-bold">تغییر وضعیت ماشین</h2>
        {EDIT_STATUS_OPTIONS.map((item) => (
          <p
            className={`h-12 border border-black/25 flex items-center justify-between px-3 rounded-xl text-sm bg-gray-100 ${item.label === getPersianStatus(editStatus) && "bg-lime-300 border-black/50"}`}
            onClick={() => {
              setEditStatus(item.value);
              setBoxStateStatus(!boxStateStatus);
              setEditCarState(!editCarState);
            }}
          >
            {item.label}{" "}
            <img
              src="/check.svg"
              className={`size-4 ${item.label !== getPersianStatus(editStatus) && "hidden"}`}
            />
          </p>
        ))}
      </section>

      {/* کشوی ایجاد ماشین */}
      <section
        className={`fixed inset-0 bg-black/30 backdrop-blur-sm z-[1000] flex items-end justify-center ${carFormState ? "opacity-100" : "opacity-0 pointer-events-none"}`}
        onClick={() => setCarFormState(false)}
      >
        <form
          onSubmit={handleCreateCar}
          onClick={(e) => e.stopPropagation()}
          className={`w-full bg-white border-t border-black rounded-t-4xl p-4 pb-6 flex flex-col gap-3 max-h-[85dvh] overflow-y-auto no-scrollbar transition-transform duration-300 ${carFormState ? "translate-y-0" : "translate-y-full"}`}
        >
          <div className="w-14 h-1 bg-black/60 rounded-full mx-auto" />
          <h2 className="font-bold text-black/80 text-center">ایجاد ماشین</h2>
          <input
            type="text"
            placeholder="نام ماشین"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="outline-0 border border-black/50 w-full h-11 bg-gray-100 text-center rounded-xl text-sm px-3"
            required
          />
          <input
            type="text"
            placeholder="لینک تصویر ماشین"
            value={newImage}
            onChange={(e) => setNewImage(e.target.value)}
            className="outline-0 border border-black/50 w-full h-11 bg-gray-100 text-center rounded-xl text-sm px-3"
            required
          />
          <input
            type="number"
            min="1"
            placeholder="سطح اولیه"
            value={newLevel}
            onChange={(e) => setNewLevel(e.target.value)}
            className="outline-0 border border-black/50 w-full h-11 bg-gray-100 text-center rounded-xl text-sm px-3"
          />
          <section className="grid grid-cols-2 gap-2 mt-1">
            <button
              type="button"
              onClick={() => setCarFormState(false)}
              className="h-11 border border-black/50 bg-red-400 rounded-xl text-sm"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="h-11 border border-black/50 bg-green-400 rounded-xl text-sm font-bold"
            >
              ایجاد
            </button>
          </section>
        </form>
      </section>

      {/* کشوی ویرایش ماشین */}
      <section
        className={`fixed inset-0 bg-black/30 backdrop-blur-sm z-[1000] flex items-end justify-center ${editCarState ? "opacity-100" : "opacity-0 pointer-events-none"}`}
        onClick={() => setEditCarState(false)}
      >
        <form
          onSubmit={handleUpdateCar}
          onClick={(e) => e.stopPropagation()}
          className={`w-screen bg-white border-t border-black rounded-t-4xl p-4 pb-6 flex flex-col gap-3 max-h-[85dvh] overflow-y-auto no-scrollbar transition-transform duration-300 ${editCarState ? "translate-y-0" : "translate-y-full"}`}
        >
          <div className="w-14 h-1 bg-black/60 rounded-full mx-auto" />
          <h2 className="font-bold text-black/80 text-center">ویرایش ماشین</h2>
          {editImage && (
            <img
              src={editImage}
              alt={editName}
              className="w-full h-28 object-contain rounded-2xl bg-gray-100 border border-black/25 p-2"
            />
          )}
          <input
            type="text"
            placeholder="نام ماشین"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            className="outline-0 border border-black/50 w-full h-11 bg-gray-100 text-center rounded-xl text-sm px-3"
            required
          />
          <input
            type="text"
            placeholder="لینک تصویر"
            value={editImage}
            onChange={(e) => setEditImage(e.target.value)}
            className="outline-0 border border-black/50 w-full h-11 bg-gray-100 text-center rounded-xl text-sm px-3"
          />
          <section className="grid grid-cols-3 gap-2 text-xs">
            <section className="flex flex-col items-center gap-1">
              <label>سطح</label>
              <input
                type="number"
                min="1"
                value={editLevel}
                onChange={(e) => setEditLevel(e.target.value)}
                className="outline-0 border border-black/50 w-full h-11 bg-gray-100 text-center rounded-xl"
              />
            </section>
            <section className="flex flex-col items-center gap-1">
              <label>قدرت کلی</label>
              <input
                type="number"
                min="0"
                max="100"
                value={editRating}
                onChange={(e) => setEditRating(e.target.value)}
                className="outline-0 border border-black/50 w-full h-11 bg-gray-100 text-center rounded-xl"
              />
            </section>
            <section className="flex flex-col items-center gap-1">
              <label>پایداری</label>
              <input
                type="number"
                min="0"
                max="100"
                value={editReliability}
                onChange={(e) => setEditReliability(e.target.value)}
                className="outline-0 border border-black/50 w-full h-11 bg-gray-100 text-center rounded-xl"
              />
            </section>
          </section>
          <section
            className="bg-gray-100 border border-black/50 rounded-xl h-11 flex items-center justify-between px-3 text-sm"
            onClick={() => {
              setBoxStateStatus(!boxStateStatus);
              setEditCarState(!editCarState);
            }}
          >
            {getPersianStatus(editStatus)}
            <img loading="lazy" decoding="async" src="/next.svg" className={`-rotate-90 size-4`} />
          </section>
          <section className="grid grid-cols-2 gap-2 mt-1">
            <button
              type="button"
              onClick={() => setEditCarState(false)}
              className="h-12 border border-black/50 bg-red-400 rounded-xl text-sm"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="h-12 border border-black/50 bg-green-400 rounded-xl text-sm font-bold"
            >
              ذخیره تغییرات
            </button>
          </section>
        </form>
      </section>

      {/* کشوی حذف ماشین */}
      <section
        className={`fixed inset-0 bg-black/30 backdrop-blur-sm z-[1000] flex items-end justify-center ${deleteCarState ? "opacity-100" : "opacity-0 pointer-events-none"}`}
        onClick={() => setDeleteCarState(false)}
      >
        <section
          onClick={(e) => e.stopPropagation()}
          className={`w-screen flex flex-col gap-4 bg-white border-t border-black rounded-t-4xl p-5 pb-6 transition-transform duration-300 ${deleteCarState ? "translate-y-0" : "translate-y-full"}`}
        >
          <div className="w-14 h-1 bg-black/60 rounded-full mx-auto" />
          <h2 className="font-bold text-black/80 text-center">
            آیا از حذف این ماشین اطمینان دارید؟
          </h2>
          <p className="text-sm text-black/60 text-center">
            ماشین{" "}
            <span className="font-bold text-black">{selectedCar?.name}</span>{" "}
            برای همیشه حذف خواهد شد.
          </p>
          <hr className="border-none" />
          <section className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setDeleteCarState(false)}
              className="h-12 border border-black/50 rounded-2xl bg-red-400 text-sm"
            >
              خیر - انصراف
            </button>
            <button
              onClick={handleDeleteCar}
              className="h-12 border border-black/50 rounded-2xl bg-lime-400 text-sm font-bold"
            >
              بله - حذف
            </button>
          </section>
        </section>
      </section>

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
            <img loading="lazy" decoding="async" src="/close.svg" className="w-6" />
          </button>
          <section>
            <section className="flex items-center gap-3">
              <section
                className={`w-3 aspect-square rounded-full border border-black/50 ${isOnline ? "bg-green-500" : "bg-red-500"}`}
              ></section>
              <h2>ماشین‌ها</h2>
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
          <h3 className="font-bold text-black/75">ماشین‌ها</h3>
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
        <section className="grid grid-cols-5 gap-1.5">
          <input
            type="text"
            placeholder="جستجوی ماشین..."
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            className="col-span-3 h-11 px-3 bg-white border border-black/50 rounded-2xl text-sm outline-none"
          />
          <button
            className="text-xs text-nowrap col-span-2 h-11 border border-black/50 bg-white rounded-2xl flex items-center gap-2 justify-between px-3"
            onClick={() => {
              setFilterBoxStatus(!filterBoxStatus);
            }}
          >
            {filterValue}
            <img loading="lazy" decoding="async" src="/next.svg" className="size-4 -rotate-90" />
          </button>
        </section>

        <section className="flex flex-col gap-2 p-2 border border-black/50 rounded-4xl bg-gray-200 h-full overflow-y-scroll no-scrollbar">
          {filteredCars.map((car) => (
            <section
              key={car._id}
              className="relative w-full h-max p-2 border border-black/50 rounded-3xl bg-white overflow-hidden flex flex-col gap-2"
            >
              <section className="flex justify-between items-center gap-1">
                <section className="absolute top-2 right-2 flex z-40 h-8 aspect-2/1 rounded-full overflow-hidden border border-black/50">
                  <button
                    onClick={() => {
                      setSelectedCar(car);
                      setDeleteCarState(true);
                    }}
                    className="w-full h-full bg-red-400 flex items-center justify-center cursor-pointer"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      className="size-5"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M10 12V17"
                        stroke="#000000"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M14 12V17"
                        stroke="#000000"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M4 7H20"
                        stroke="#000000"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M6 10V18C6 19.6569 7.34315 21 9 21H15C16.6569 21 18 19.6569 18 18V10"
                        stroke="#000000"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M9 5C9 3.89543 9.89543 3 11 3H13C14.1046 3 15 3.89543 15 5V7H9V5Z"
                        stroke="#000000"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                  <button
                    onClick={() => {
                      setEditStatus(car.status);
                      setSelectedCar(car);
                      setEditName(car.name);
                      setEditImage(car.image);
                      setEditLevel(car.level);
                      setEditRating(car.overall_rating);
                      setEditReliability(car.overall_reliability);
                      setEditCarState(true);
                    }}
                    className="w-full h-full bg-yellow-400 flex items-center justify-center cursor-pointer"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      className="size-5"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M18.9445 9.1875L14.9445 5.1875M18.9445 9.1875L13.946 14.1859C13.2873 14.8446 12.4878 15.3646 11.5699 15.5229C10.6431 15.6828 9.49294 15.736 8.94444 15.1875C8.39595 14.639 8.44915 13.4888 8.609 12.562C8.76731 11.6441 9.28735 10.8446 9.946 10.1859L14.9445 5.1875M18.9445 9.1875C18.9445 9.1875 21.9444 6.1875 19.9444 4.1875C17.9444 2.1875 14.9445 5.1875 14.9445 5.1875M20.5 12C20.5 18.5 18.5 20.5 12 20.5C5.5 20.5 3.5 18.5 3.5 12C3.5 5.5 5.5 3.5 12 3.5"
                        stroke="#000000"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                </section>
                <span className="text-sm absolute top-2 left-2 w-max px-2 h-8 border bg-purple-400 z-40 border-black/50 rounded-full flex justify-center items-center gap-1">
                  {Number(car.level).toLocaleString("fa-IR")} LVL
                </span>
              </section>

              <img
                src={car.image}
                alt={car.name}
                className="w-full h-28 object-contain"
              />

              <h3 className="text-sm font-bold text-center text-black/80 truncate">
                {car.name}
              </h3>
              <section className="grid grid-cols-2 text-center text-xs p-1.5">
                <p>
                  قدرت: {Number(car.overall_rating).toLocaleString("fa-IR")}
                </p>
                <p>
                  پایداری:{" "}
                  {Number(car.overall_reliability).toLocaleString("fa-IR")}
                </p>
                <p>موتور: {Number(car.engine).toLocaleString("fa-IR")}</p>
                <p>ترمز: {Number(car.brakes).toLocaleString("fa-IR")}</p>
              </section>
            </section>
          ))}
        </section>

        <section className="w-full flex justify-end">
          <button
            onClick={() => setCarFormState(true)}
            className="w-full h-12 flex items-center justify-center gap-1 border border-black/50 rounded-2xl bg-green-400 text-sm"
          >
            ایجاد ماشین
            <svg
              viewBox="0 0 24 24"
              className="size-5"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M15 12L12 12M12 12L9 12M12 12L12 9M12 12L12 15"
                stroke="#000000"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <path
                d="M22 12C22 16.714 22 19.0711 20.5355 20.5355C19.0711 22 16.714 22 12 22C7.28595 22 4.92893 22 3.46447 20.5355C2 19.0711 2 16.714 2 12C2 7.28595 2 4.92893 3.46447 3.46447C4.92893 2 7.28595 2 12 2C16.714 2 19.0711 2 20.5355 3.46447C21.5093 4.43821 21.8356 5.80655 21.9449 8"
                stroke="#000000"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </section>
      </section>
    </div>
  );
};

export default Cars;
