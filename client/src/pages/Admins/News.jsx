import axios from "axios";
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import CustomSelect from "../../components/CustomSelect";
import CustomDrawer from "../../components/CustomDrawer";
import CustomRadioGroup from "../../components/CustomRadioGroup";

const NEWS_EVENTS = ["رسمی", "گیم پلی", "تغییرات فروشگاه", "سیستمی", "داستانی"];
const EVENT_OPTIONS = NEWS_EVENTS.map((ev) => ({ value: ev, label: ev }));
const FILTER_OPTIONS = [
  { value: "all", label: "همه" },
  ...NEWS_EVENTS.map((ev) => ({ value: ev, label: ev })),
];

const News = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const adminToken = localStorage.getItem("adminToken");
  const [menuState, setMenuState] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [notif, setNotif] = useState("");
  const [notifState, setNotifState] = useState(false);

  const [newsData, setNewsData] = useState([]);
  const [eventFilter, setEventFilter] = useState("all");

  const [createModal, setCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newImage, setNewImage] = useState("");
  const [newDetails, setNewDetails] = useState("");
  const [newEvent, setNewEvent] = useState("رسمی");

  const [selectedNews, setSelectedNews] = useState(null);
  const [editModal, setEditModal] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editImage, setEditImage] = useState("");
  const [editDetails, setEditDetails] = useState("");
  const [editEvent, setEditEvent] = useState("رسمی");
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
    document.title = "پنل ادمین | اخبار";
    if (!adminToken) {
      navigate("/login");
      return;
    }

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    const fetchNews = async () => {
      try {
        const res = await axios.get("/api/admin/news");
        if (res.data) setNewsData(res.data.newsData || []);
      } catch (err) {
        console.table(err.message);
      }
    };

    if (location.pathname === "/admin/news" && location.hash === "#create") {
      setCreateModal(true);
    }

    fetchNews();
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [adminToken, location.pathname, location.hash, navigate]);

  const handleCreateNews = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("/api/admin/add-news", {
        title: newTitle,
        image: newImage,
        details: newDetails,
        event: newEvent,
      });
      if (res.data.message === "خبر با موفقیت ثبت شد.") {
        setCreateModal(false);
        showToast("خبر با موفقیت ثبت شد.", true);
      } else {
        showToast(res.data.message || "خطا در ثبت خبر");
      }
    } catch (err) {
      showToast(err.response?.data?.message || err.message);
    }
  };

  const handleUpdateNews = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("/api/admin/update-news", {
        newsId: selectedNews._id,
        title: editTitle,
        image: editImage,
        details: editDetails,
        event: editEvent,
      });
      if (res.data.message === "خبر با موفقیت بروزرسانی شد") {
        setEditModal(false);
        showToast("خبر با موفقیت بروزرسانی شد", true);
      } else {
        showToast(res.data.message || "خطا در بروزرسانی خبر");
      }
    } catch (err) {
      showToast(err.response?.data?.message || err.message);
    }
  };

  const handleDeleteNews = async () => {
    try {
      const res = await axios.post("/api/admin/delete-news", {
        newsId: selectedNews._id,
      });
      if (res.data.message === "خبر با موفقیت حذف شد") {
        setDeleteModal(false);
        showToast("خبر با موفقیت حذف شد", true);
      } else {
        showToast(res.data.message || "خطا در حذف خبر");
      }
    } catch (err) {
      showToast(err.response?.data?.message || err.message);
    }
  };

  const filteredNews = newsData.filter(
    (item) => eventFilter === "all" || item.event === eventFilter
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

      {/* کشوی ایجاد خبر */}
      <CustomDrawer open={createModal} onClose={() => setCreateModal(false)} title="ایجاد خبر جدید">
        <form onSubmit={handleCreateNews} className="flex flex-col gap-3">
          <input
            type="text"
            placeholder="عنوان خبر"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className="outline-0 border border-black/50 w-full h-11 bg-gray-100 text-center rounded-xl text-sm px-3"
            required
          />
          <input
            type="text"
            placeholder="لینک تصویر خبر"
            value={newImage}
            onChange={(e) => setNewImage(e.target.value)}
            className="outline-0 border border-black/50 w-full h-11 bg-gray-100 text-center rounded-xl text-sm px-3"
            required
          />
          <CustomSelect
            label="دسته‌بندی خبر"
            options={EVENT_OPTIONS}
            value={newEvent}
            onChange={setNewEvent}
          />
          <textarea
            rows={4}
            placeholder="متن کامل خبر..."
            value={newDetails}
            onChange={(e) => setNewDetails(e.target.value)}
            className="outline-0 border border-black/50 w-full bg-gray-100 rounded-xl text-sm p-3"
            required
          />
          <section className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setCreateModal(false)}
              className="h-11 border border-black/50 bg-red-400 rounded-xl text-sm"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="h-11 border border-black/50 bg-green-400 rounded-xl text-sm font-bold"
            >
              ثبت خبر
            </button>
          </section>
        </form>
      </CustomDrawer>

      {/* کشوی ویرایش خبر */}
      <CustomDrawer open={editModal} onClose={() => setEditModal(false)} title="ویرایش خبر">
        <form onSubmit={handleUpdateNews} className="flex flex-col gap-3">
          {editImage && (
            <img
              src={editImage}
              alt={editTitle}
              className="w-full h-32 object-cover rounded-2xl border border-black/30"
            />
          )}
          <input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            className="outline-0 border border-black/50 w-full h-11 bg-gray-100 text-center rounded-xl text-sm px-3"
            required
          />
          <input
            type="text"
            value={editImage}
            onChange={(e) => setEditImage(e.target.value)}
            className="outline-0 border border-black/50 w-full h-11 bg-gray-100 text-center rounded-xl text-sm px-3"
          />
          <CustomSelect
            label="دسته‌بندی خبر"
            options={EVENT_OPTIONS}
            value={editEvent}
            onChange={setEditEvent}
          />
          <textarea
            rows={4}
            value={editDetails}
            onChange={(e) => setEditDetails(e.target.value)}
            className="outline-0 border border-black/50 w-full bg-gray-100 rounded-xl text-sm p-3"
            required
          />
          <section className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setEditModal(false)}
              className="h-11 border border-black/50 bg-red-400 rounded-xl text-sm"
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

      {/* کشوی حذف خبر */}
      <CustomDrawer open={deleteModal} onClose={() => setDeleteModal(false)} title="آیا از حذف این خبر اطمینان دارید؟">
        <p className="text-sm text-black/60 text-center">{selectedNews?.title}</p>
        <section className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setDeleteModal(false)}
            className="h-11 border border-black/50 rounded-2xl bg-red-400 text-sm"
          >
            خیر - انصراف
          </button>
          <button
            type="button"
            onClick={handleDeleteNews}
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
        <nav className={`w-1/2 h-full bg-white border-l border-l-black flex flex-col justify-between p-2 relative ${menuState ? "right-0" : "-right-1/2"}`}>
          <button
            className="absolute top-1/2 -translate-x-1/2 left-0 w-8 aspect-square border bg-blue-100 grid place-items-center rounded-full"
            onClick={() => setMenuState(false)}
          >
            <img loading="lazy" decoding="async" src="/close.svg" className="w-6" />
          </button>
          <section>
            <section className="flex items-center gap-3">
              <section className={`w-3 aspect-square rounded-full border border-black/50 ${isOnline ? "bg-green-500" : "bg-red-500"}`}></section>
              <h2>اخبار</h2>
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
          <section className={`w-3 aspect-square rounded-full border border-black/50 ${isOnline ? "bg-green-500" : "bg-red-500"}`}></section>
          <h3 className="font-bold text-black/75">اخبار</h3>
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
        <CustomRadioGroup
          options={FILTER_OPTIONS}
          value={eventFilter}
          onChange={setEventFilter}
          className="h-10 shrink-0"
        />

        <section className="flex flex-col gap-2.5 p-2 border border-black/50 rounded-3xl bg-gray-200 h-full overflow-y-scroll no-scrollbar">
          {filteredNews.map((item) => (
            <section
              key={item._id}
              className="card-enter border border-black/50 bg-white h-max rounded-[24px] p-[8px] flex flex-col gap-2"
            >
              <section className="flex justify-between items-center gap-2">
                <section className="flex h-8 rounded-full overflow-hidden border border-black/50 text-xs shrink-0">
                  <button
                    onClick={() => {
                      setSelectedNews(item);
                      setDeleteModal(true);
                    }}
                    className="px-3 bg-red-400 font-bold"
                  >
                    حذف
                  </button>
                  <button
                    onClick={() => {
                      setSelectedNews(item);
                      setEditTitle(item.title);
                      setEditImage(item.image);
                      setEditDetails(item.details);
                      setEditEvent(item.event);
                      setEditModal(true);
                    }}
                    className="px-3 bg-yellow-300 border-r border-black/50 font-bold"
                  >
                    ویرایش
                  </button>
                </section>
                <span className="text-[11px] border border-black/40 rounded-lg bg-yellow-300 px-2 py-0.5 truncate">
                  {item.event}
                </span>
              </section>
              <section className="flex gap-2.5 items-center">
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-20 h-20 object-cover rounded-[16px] border border-black/50 shrink-0"
                />
                <section className="flex-1 min-w-0">
                  <h4 className="text-black text-sm font-bold truncate">{item.title}</h4>
                  <p className="text-xs text-[#444] line-clamp-3 mt-1">{item.details}</p>
                </section>
              </section>
            </section>
          ))}
        </section>

        <section className="w-full flex justify-end">
          <button
            onClick={() => setCreateModal(true)}
            className="w-full h-11 flex items-center justify-center gap-1 border border-black/50 rounded-2xl bg-green-400 text-sm font-bold"
          >
            ایجاد خبر جدید
          </button>
        </section>
      </section>
    </div>
  );
};

export default News;
