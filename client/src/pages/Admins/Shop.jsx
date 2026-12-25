import axios from "axios";
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import CustomSelect from "../../components/CustomSelect";
import CustomDrawer from "../../components/CustomDrawer";
import CustomCheckbox from "../../components/CustomCheckbox";
import CustomRadioGroup from "../../components/CustomRadioGroup";

const CATEGORY_OPTIONS = [
  { value: "driver", label: "راننده" },
  { value: "car", label: "ماشین" },
  { value: "coin", label: "بسته سکه" },
];

const CATEGORY_FILTER_OPTIONS = [
  { value: "all", label: "همه" },
  { value: "driver", label: "راننده" },
  { value: "car", label: "ماشین" },
  { value: "coin", label: "سکه" },
];

const STATUS_OPTIONS = [
  { value: "sell", label: "در حال فروش" },
  { value: "sold", label: "فروخته شده" },
  { value: "unavailable", label: "ناموجود" },
];

const STATUS_LABELS = {
  sell: "فروشی",
  buyed: "فروخته شده",
};

const CATEGORY_LABELS = {
  driver: "راننده",
  car: "ماشین",
  coin: "بسته سکه",
};

const AdminShop = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const adminToken = localStorage.getItem("adminToken");
  const [menuState, setMenuState] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [notif, setNotif] = useState("");
  const [notifState, setNotifState] = useState(false);

  const [productsData, setProductsData] = useState([]);
  const [driversData, setDriversData] = useState([]);
  const [carsData, setCarsData] = useState([]);
  const [catFilter, setCatFilter] = useState("all");
  const [searchValue, setSearchValue] = useState("");

  // Create form state
  const [createModal, setCreateModal] = useState(false);
  const [title, setTitle] = useState("");
  const [image, setImage] = useState("");
  const [category, setCategory] = useState("driver");
  const [driverId, setDriverId] = useState("");
  const [carId, setCarId] = useState("");
  const [vipState, setVipState] = useState(false);
  const [vipValue, setVipValue] = useState(15000);
  const [coin, setCoin] = useState(1000);

  // Edit form state
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [editModal, setEditModal] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editImage, setEditImage] = useState("");
  const [editCategory, setEditCategory] = useState("driver");
  const [editDriverId, setEditDriverId] = useState("");
  const [editCarId, setEditCarId] = useState("");
  const [editVipState, setEditVipState] = useState(false);
  const [editVipValue, setEditVipValue] = useState(0);
  const [editCoin, setEditCoin] = useState(0);
  const [editStatus, setEditStatus] = useState("sell");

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
    document.title = "پنل ادمین | فروشگاه";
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
        const [prodRes, drvRes, carRes] = await Promise.all([
          axios.get("/api/products"),
          axios.get("/api/admin/drivers"),
          axios.get("/api/admin/cars"),
        ]);
        if (prodRes.data) setProductsData(prodRes.data.products || []);
        if (drvRes.data) setDriversData(drvRes.data.driversData || []);
        if (carRes.data) setCarsData(carRes.data.carsData || []);
      } catch (err) {
        console.table(err.message);
      }
    };

    if (location.pathname === "/admin/shop" && location.hash === "#create") {
      setCreateModal(true);
    }

    fetchAll();

    // اتصال زنده SSE برای بروزرسانی لحظه‌ای محصولات بدون رفرش
    let es;
    try {
      es = new EventSource("/api/products/stream");
      es.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (Array.isArray(data?.products)) {
            setProductsData(data.products);
          }
        } catch {}
      };
    } catch {}

    return () => {
      if (es) es.close();
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [adminToken, location.pathname, location.hash, navigate]);

  const openEditProduct = (product) => {
    setSelectedProduct(product);
    setEditTitle(product.title || "");
    setEditImage(product.image || "");
    setEditCategory(product.category || "driver");
    setEditDriverId(
      typeof product.driver_id === "object"
        ? product.driver_id?._id
        : product.driver_id || "",
    );
    setEditCarId(
      typeof product.car_id === "object"
        ? product.car_id?._id
        : product.car_id || "",
    );
    setEditVipState(Boolean(product.vip_state));
    setEditVipValue(product.vip_value ?? 0);
    setEditCoin(product.coin ?? 0);
    setEditStatus(product.status || "sell");
    setEditModal(true);
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    if (category === "driver" && !driverId) {
      showToast("لطفاً راننده را انتخاب کنید");
      return;
    }
    if (category === "car" && !carId) {
      showToast("لطفاً ماشین را انتخاب کنید");
      return;
    }
    try {
      const decode = jwtDecode(adminToken);
      const res = await axios.post("/api/products/new-product", {
        adminId: decode.adminId,
        title,
        image,
        category,
        driverId: category === "driver" ? driverId : undefined,
        carId: category === "car" ? carId : undefined,
        vipState,
        vipValue: Number(vipValue),
        coin: Number(coin),
      });
      if (res.data.message === "محصول ساخته شد") {
        setCreateModal(false);
        showToast("محصول با موفقیت ساخته شد", false);
        setTitle(""); setImage(""); setCoin(1000);
      } else {
        showToast(res.data.message || "خطا در ساخت محصول");
      }
    } catch (err) {
      showToast(err.response?.data?.message || err.message);
    }
  };

  const handleUpdateProduct = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("/api/products/update-product", {
        productId: selectedProduct._id,
        title: editTitle,
        image: editImage,
        category: editCategory,
        driverId: editCategory === "driver" ? editDriverId : undefined,
        carId: editCategory === "car" ? editCarId : undefined,
        vipState: editVipState,
        vipValue: Number(editVipValue),
        coin: Number(editCoin),
        status: editStatus,
      });
      if (res.data.message === "محصول با موفقیت بروزرسانی شد") {
        setEditModal(false);
        showToast("محصول با موفقیت بروزرسانی شد", false);
      } else {
        showToast(res.data.message || "خطا در بروزرسانی محصول");
      }
    } catch (err) {
      showToast(err.response?.data?.message || err.message);
    }
  };

  const handleDeleteProduct = async () => {
    try {
      const res = await axios.post("/api/products/delete-product", {
        productId: selectedProduct._id,
      });
      if (res.data.message === "محصول با موفقیت حذف شد") {
        setDeleteModal(false);
        showToast("محصول با موفقیت حذف شد", false);
      } else {
        showToast(res.data.message || "خطا در حذف محصول");
      }
    } catch (err) {
      showToast(err.response?.data?.message || err.message);
    }
  };

  const filteredProducts = productsData.filter((p) => {
    const matchCat = catFilter === "all" || p.category === catFilter;
    const matchSearch =
      !searchValue.trim() ||
      (p.title || "").toLowerCase().includes(searchValue.toLowerCase()) ||
      (p.seller_team?.team_name || "")
        .toLowerCase()
        .includes(searchValue.toLowerCase());
    return matchCat && matchSearch;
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

      {/* کشوی ایجاد محصول */}
      <CustomDrawer
        open={createModal}
        onClose={() => setCreateModal(false)}
        title="افزودن محصول جدید"
      >
        <form onSubmit={handleCreateProduct} className="flex flex-col gap-2.5">
          <input
            type="text"
            placeholder="عنوان محصول"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="outline-0 border border-black/50 w-full h-11 bg-gray-100 text-center rounded-xl text-sm px-3"
            required
          />
          <input
            type="text"
            placeholder="لینک تصویر محصول"
            value={image}
            onChange={(e) => setImage(e.target.value)}
            className="outline-0 border border-black/50 w-full h-11 bg-gray-100 text-center rounded-xl text-sm px-3"
            required
          />
          <CustomSelect
            label="دسته‌بندی محصول"
            options={CATEGORY_OPTIONS}
            value={category}
            onChange={setCategory}
          />
          {category === "driver" && (
            <CustomSelect
              label="انتخاب راننده"
              placeholder="انتخاب راننده..."
              options={driversData.map((d) => ({
                value: d._id,
                label: d.fullname,
              }))}
              value={driverId}
              onChange={setDriverId}
            />
          )}
          {category === "car" && (
            <CustomSelect
              label="انتخاب ماشین"
              placeholder="انتخاب ماشین..."
              options={carsData.map((c) => ({ value: c._id, label: c.name }))}
              value={carId}
              onChange={setCarId}
            />
          )}
          <CustomCheckbox
            checked={vipState}
            onChange={setVipState}
            label="محصول ویژه (VIP)"
            description="خرید با موجودی کیف پول تومانی"
          />
          <section className="grid grid-cols-2 gap-2 text-xs">
            <label className="flex flex-col items-center gap-1">
              <span>مبلغ کیف پول (تومان)</span>
              <input
                type="number"
                min="0"
                value={vipValue}
                onChange={(e) => setVipValue(e.target.value)}
                className="outline-0 border border-black/50 w-full h-11 bg-gray-100 text-center rounded-xl"
              />
            </label>
            <label className="flex flex-col items-center gap-1">
              <span>مقدار سکه</span>
              <input
                type="number"
                min="0"
                value={coin}
                onChange={(e) => setCoin(e.target.value)}
                className="outline-0 border border-black/50 w-full h-11 bg-gray-100 text-center rounded-xl"
              />
            </label>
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
              ثبت محصول
            </button>
          </section>
        </form>
      </CustomDrawer>

      {/* کشوی ویرایش محصول */}
      <CustomDrawer
        open={editModal}
        onClose={() => setEditModal(false)}
        title="ویرایش محصول"
      >
        <form onSubmit={handleUpdateProduct} className="flex flex-col gap-2.5">
          {editImage && (
            <img
              src={editImage}
              alt={editTitle}
              className="w-full h-36 object-cover rounded-2xl border border-black/30 bg-gray-100"
            />
          )}
          <input
            type="text"
            placeholder="عنوان محصول"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            className="outline-0 border border-black/50 w-full h-11 bg-gray-100 text-center rounded-xl text-sm px-3"
            required
          />
          <input
            type="text"
            placeholder="لینک تصویر محصول"
            value={editImage}
            onChange={(e) => setEditImage(e.target.value)}
            className="outline-0 border border-black/50 w-full h-11 bg-gray-100 text-center rounded-xl text-sm px-3"
            required
          />
          <section className="grid grid-cols-2 gap-2">
            <CustomSelect
              label="دسته‌بندی محصول"
              options={CATEGORY_OPTIONS}
              value={editCategory}
              onChange={setEditCategory}
            />
            <CustomSelect
              label="وضعیت محصول"
              options={STATUS_OPTIONS}
              value={editStatus}
              onChange={setEditStatus}
            />
          </section>
          {editCategory === "driver" && (
            <CustomSelect
              label="انتخاب راننده"
              placeholder="انتخاب راننده..."
              options={driversData.map((d) => ({
                value: d._id,
                label: d.fullname,
              }))}
              value={editDriverId}
              onChange={setEditDriverId}
            />
          )}
          {editCategory === "car" && (
            <CustomSelect
              label="انتخاب ماشین"
              placeholder="انتخاب ماشین..."
              options={carsData.map((c) => ({ value: c._id, label: c.name }))}
              value={editCarId}
              onChange={setEditCarId}
            />
          )}
          <CustomCheckbox
            checked={editVipState}
            onChange={setEditVipState}
            label="محصول ویژه (VIP)"
            description="خرید با موجودی کیف پول تومانی"
          />
          <section className="grid grid-cols-2 gap-2 text-xs">
            <label className="flex flex-col items-center gap-1">
              <span>مبلغ کیف پول (تومان)</span>
              <input
                type="number"
                min="0"
                value={editVipValue}
                onChange={(e) => setEditVipValue(e.target.value)}
                className="outline-0 border border-black/50 w-full h-11 bg-gray-100 text-center rounded-xl"
              />
            </label>
            <label className="flex flex-col items-center gap-1">
              <span>مقدار سکه</span>
              <input
                type="number"
                min="0"
                value={editCoin}
                onChange={(e) => setEditCoin(e.target.value)}
                className="outline-0 border border-black/50 w-full h-11 bg-gray-100 text-center rounded-xl"
              />
            </label>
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

      {/* کشوی حذف محصول */}
      <CustomDrawer
        open={deleteModal}
        onClose={() => setDeleteModal(false)}
        title="آیا از حذف این محصول اطمینان دارید؟"
      >
        <p className="text-sm text-black/60 text-center">
          {selectedProduct?.title}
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
            onClick={handleDeleteProduct}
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
              <h2>فروشگاه</h2>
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
          <h3 className="font-bold text-black/75">فروشگاه</h3>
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
        <input
          type="text"
          placeholder="جستجو در محصولات یا نام تیم فروشنده..."
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          className="w-full h-11 bg-white border border-black/50 rounded-2xl px-3 text-xs outline-0 shrink-0"
        />

        <CustomRadioGroup
          options={CATEGORY_FILTER_OPTIONS}
          value={catFilter}
          onChange={setCatFilter}
          className="h-10 shrink-0"
        />

        <section className="grid grid-cols-2 gap-2 p-2 border border-black/50 rounded-4xl bg-gray-200 h-full overflow-y-scroll no-scrollbar">
          {filteredProducts.map((product) => (
            <section
              key={product._id}
              className="relative border border-black/50 bg-white h-max rounded-3xl p-2 flex flex-col gap-1.5"
            >
              <section className="flex justify-between items-center gap-1">
                <section className="absolute top-2 right-2 flex z-40 h-8 aspect-2/1 rounded-full overflow-hidden border border-black/50">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedProduct(product);
                      setDeleteModal(true);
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
                    type="button"
                    onClick={() => openEditProduct(product)}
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
                <span
                  className={`text-xs absolute top-2 left-2 w-12.5 h-8 rounded-full border border-black/50 truncate flex items-center justify-center text-black/75 backdrop-blur-[2px] ${
                    product.vip_state ? "bg-purple-300/50" : "bg-yellow-200/50"
                  }`}
                >
                  {product.vip_state
                    ? "VIP"
                    : CATEGORY_LABELS[product.category] || product.category}
                </span>
              </section>
              <img
                src={product.image}
                alt={product.title}
                className="w-full aspect-square object-cover rounded-[16px] border border-black/25 bg-gray-100"
              />
              <h4 className="text-xs font-bold text-center truncate">
                {product.title}
              </h4>
              {product.seller_team?.team_name && (
                <span className="text-[10px] text-center bg-blue-100 border border-black/25 rounded-lg py-0.5 px-1 truncate">
                  فروش تیم: {product.seller_team.team_name}
                </span>
              )}
              <section className="flex items-center justify-between gap-1 text-[11px]">
                <span className="text-black/65 font-bold truncate">
                  {product.vip_state ? (
                    <section className="flex items-center gap-1">
                      {Number(product.vip_value || 0).toLocaleString("fa-IR")}{" "}
                      <img loading="lazy" decoding="async" src="/toman.svg" className="size-3 opacity-65" />
                    </section>
                  ) : (
                    `${Number(product.coin || 0).toLocaleString("fa-IR")} سکه`
                  )}
                </span>
                <span className="text-[10px] rounded-2xl bg-gray-100 border border-black/25 shrink-0 w-max px-2 h-8 flex items-center justify-center">
                  {STATUS_LABELS[product.status]}
                </span>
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
            افزودن محصول
          </button>
        </section>
      </section>
    </div>
  );
};

export default AdminShop;
