import axios from "axios";
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import CustomSelect from "../../components/CustomSelect";
import CustomDrawer from "../../components/CustomDrawer";

const ADMIN_OPTIONS = [
  { value: "مدیریت", label: "مدیریت" },
  { value: "ادمین", label: "ادمین" },
  { value: "دارنده | صاحب", label: "دارنده | صاحب" },
];

const AdminUser = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const adminToken = localStorage.getItem("adminToken");
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [notif, setNotif] = useState("");
  const [notifState, setNotifState] = useState(false);

  const [fullname, setFullname] = useState("");
  const [username, setUsername] = useState("");
  const [type, setType] = useState("ادمین");
  const [password, setPassword] = useState("");
  const [deleteModal, setDeleteModal] = useState(false);

  const showToast = (msg, redirect = false) => {
    setNotif(msg);
    setNotifState(true);
    setTimeout(() => {
      setNotif("");
      setNotifState(false);
      if (redirect) navigate("/admin");
    }, 2900);
  };

  useEffect(() => {
    document.title = "پنل ادمین | مدیریت ادمین";
    if (!adminToken) {
      navigate("/login");
      return;
    }

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    const fetchAdmin = async () => {
      try {
        const res = await axios.get(`/api/admin/admin-user/${id}`);
        if (res.data?.admin) {
          setFullname(res.data.admin.fullname || "");
          setUsername(res.data.admin.username || "");
          setType(res.data.admin.type || "ادمین");
        }
      } catch (err) {
        console.table(err.message);
      }
    };

    if (id && id !== "new") fetchAdmin();
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [adminToken, id, navigate]);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (id === "new") {
        const res = await axios.post("/api/admin/add-admin", {
          fullname,
          username,
          type,
          password,
        });
        if (res.data.message === "ادمین با موفقیت ساخته شد") {
          showToast(res.data.message, true);
        } else {
          showToast(res.data.message || "خطا در ساخت ادمین");
        }
      } else {
        const res = await axios.post("/api/admin/update-admin", {
          adminId: id,
          fullname,
          username,
          type,
          password,
        });
        if (res.data.message === "ادمین با موفقیت بروزرسانی شد") {
          showToast(res.data.message, true);
        } else {
          showToast(res.data.message || "خطا در بروزرسانی ادمین");
        }
      }
    } catch (err) {
      showToast(err.response?.data?.message || err.message);
    }
  };

  const handleDelete = async () => {
    try {
      const res = await axios.post("/api/admin/delete-admin", { adminId: id });
      if (res.data.message === "ادمین با موفقیت حذف شد") {
        setDeleteModal(false);
        showToast(res.data.message, true);
      } else {
        showToast(res.data.message || "خطا در حذف ادمین");
      }
    } catch (err) {
      showToast(err.response?.data?.message || err.message);
    }
  };

  return (
    <div className="w-full min-h-[100dvh] first-load p-3">
      {notifState && notif !== "" && (
        <section className="notif fixed left-1/2 -translate-x-1/2 w-60 h-12 z-[1200] rounded-2xl border border-black/50 flex items-center justify-center overflow-hidden text-black bg-green-300">
          <p className="text-[12px]">{notif}</p>
          <section className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-1 bg-white ring ring-black/50">
            <section className="timeline absolute h-full top-1/2 -translate-y-1/2 left-0 origin-left"></section>
          </section>
        </section>
      )}

      <CustomDrawer open={deleteModal} onClose={() => setDeleteModal(false)} title="آیا از حذف این ادمین اطمینان دارید؟">
        <p className="text-sm text-black/60 text-center">{fullname} ({username})</p>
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
            onClick={handleDelete}
            className="h-11 border border-black/50 rounded-2xl bg-lime-400 text-sm font-bold"
          >
            بله - حذف
          </button>
        </section>
      </CustomDrawer>

      <header className="fixed top-0 left-1/2 -translate-x-1/2 w-full z-10 bg-black/10 backdrop-blur-sm h-14 flex items-center justify-between px-2 border-b border-b-black/50">
        <section className="flex items-center gap-2">
          <section className={`w-3 aspect-square rounded-full border border-black/50 ${isOnline ? "bg-green-500" : "bg-red-500"}`}></section>
          <h3 className="font-bold text-black/75">
            {id === "new" ? "افزودن ادمین جدید" : "مدیریت ادمین"}
          </h3>
        </section>
        <button
          className="grid place-items-center h-10 aspect-square bg-linear-to-b from-yellow-600 to-yellow-400 rounded-xl border border-black/50"
          onClick={() => navigate(-1)}
        >
          <svg viewBox="0 0 24 24" fill="none" className="size-5" xmlns="http://www.w3.org/2000/svg">
            <path d="M15 19l-7-7 7-7" stroke="#000000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </header>

      <hr className="border-none my-10" />

      <form
        onSubmit={handleSave}
        className="w-full bg-white border border-black/50 rounded-3xl p-4 flex flex-col gap-3"
      >
        <h2 className="font-bold text-black/75 text-center">
          {id === "new" ? "اطلاعات ادمین جدید" : `ویرایش ${fullname}`}
        </h2>
        <hr className="border-dashed border-black/25" />

        <input
          type="text"
          placeholder="نام کامل"
          value={fullname}
          onChange={(e) => setFullname(e.target.value)}
          className="outline-0 border border-black/50 w-full h-11 bg-gray-100 text-center rounded-xl text-sm px-3"
          required
        />
        <input
          type="text"
          placeholder="نام کاربری"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="outline-0 border border-black/50 w-full h-11 bg-gray-100 text-center rounded-xl text-sm px-3"
          required
        />
        <CustomSelect
          label="سطح دسترسی ادمین"
          options={ADMIN_OPTIONS}
          value={type}
          onChange={setType}
        />
        <input
          type="password"
          placeholder={id === "new" ? "رمز عبور" : "رمز عبور جدید (اختیاری)"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="outline-0 border border-black/50 w-full h-11 bg-gray-100 text-center rounded-xl text-sm px-3"
          required={id === "new"}
        />

        <section className="flex justify-between gap-2 mt-2">
          {id !== "new" && (
            <button
              type="button"
              onClick={() => setDeleteModal(true)}
              className="w-28 h-11 border border-black/50 bg-red-400 rounded-xl text-sm"
            >
              حذف ادمین
            </button>
          )}
          <button
            type="submit"
            className="flex-1 h-11 border border-black/50 bg-green-400 rounded-xl text-sm font-bold"
          >
            {id === "new" ? "ایجاد ادمین" : "ذخیره تغییرات"}
          </button>
        </section>
      </form>
    </div>
  );
};

export default AdminUser;
