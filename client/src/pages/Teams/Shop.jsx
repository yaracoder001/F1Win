import React, { useState, useEffect } from "react";
import axios from "axios";
import { jwtDecode } from "jwt-decode";
import { useLocation, useNavigate } from "react-router-dom";

import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";

const Shop = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const token = localStorage.getItem("teamToken");
  const [teamData, setTeamData] = useState(null);
  const [productsData, setProductsData] = useState(null);
  const [alertBox, setAlertBox] = useState(false);
  const [selectedItem, setSelectedItem] = useState("");
  const [notif, setNotif] = useState(null);
  const [notifState, setNotifState] = useState(false);

  const [vipState, setVipState] = useState(false);
  const [vipInputValue, setVipInputValue] = useState("");
  const [driverState, setDriverState] = useState(false);
  const [driverInputValue, setDriverInputValue] = useState("");
  const [carState, setCarState] = useState(false);
  const [carInputValue, setCarInputValue] = useState("");

  useEffect(() => {
    document.title = "فروشگاه | فرمول برنده";
    if (!token) {
      navigate("/login");
      return;
    }

    if (location.hash === "#coin") {
      setTimeout(() => {
        document.getElementById("coin")?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 100);
    }

    const fetchTeamData = async () => {
      try {
        const decode = jwtDecode(token);
        const teamId = decode.teamId;
        const response = await axios.post("/api/auth/my-team", { teamId });

        if (response && response.data) {
          setTeamData(response.data.team);
        }
      } catch (err) {
        console.table(err.message);
      }
    };

    const fetchProductsData = async () => {
      try {
        const response = await axios.get("/api/products");
        if (response.data) {
          setProductsData(response.data.products);
        }
      } catch (err) {
        console.table(err.message);
      }
    };

    fetchTeamData();
    fetchProductsData();

    // بروزرسانی لحظه‌ای فروشگاه بدون نیاز به رفرش صفحه (SSE)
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
    };
  }, [token, location]);

  const handleBuyItem = async () => {
    try {
      const decode = jwtDecode(token);
      const teamId = decode.teamId;
      const response = await axios.post("/api/products/buy-product", {
        teamId,
        selectedItem,
      });
      if (response.data.message === "محصول با موفقیت خریداری شد") {
        console.log(response.data.message);
        setNotif(response.data.message);
        setNotifState(true);
        setTimeout(() => {
          setNotif(null);
          setNotifState(false);
          window.location.reload();
        }, 2900);
      } else {
        console.log(response.data.message);
        setNotif(response.data.message);
        setNotifState(true);
        setTimeout(() => {
          setNotif(null);
          setNotifState(false);
        }, 2900);
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message;
      setNotif(msg);
      setNotifState(true);
      setTimeout(() => {
        setNotif(null);
        setNotifState(false);
      }, 2900);
    }
  };

  const handleCancelSale = async (productId) => {
    try {
      const decode = jwtDecode(token);
      const teamId = decode.teamId;
      const response = await axios.post("/api/products/cancel-sale", {
        teamId,
        productId,
      });
      setNotif(response.data?.message || "آگهی فروش لغو شد");
      setNotifState(true);
      setTimeout(() => {
        setNotif(null);
        setNotifState(false);
      }, 2500);
    } catch (err) {
      const msg = err.response?.data?.message || err.message;
      setNotif(msg);
      setNotifState(true);
      setTimeout(() => {
        setNotif(null);
        setNotifState(false);
      }, 2900);
    }
  };

  const teamListings = (productsData || []).filter(
    (product) => product.status === "sell" && product.seller_team
  );

  const filteredVipProducts = (productsData || []).filter(
    (product) =>
      product.vip_state === true &&
      product.category !== "coin" &&
      product.title.toLowerCase().includes(vipInputValue.toLocaleLowerCase()),
  );

  const filteredDriverProducts = (productsData || []).filter(
    (product) =>
      product.vip_state === false &&
      product.category === "driver" &&
      product.title.toLowerCase().includes(driverInputValue.toLocaleLowerCase()),
  );

  const filteredCarProducts = (productsData || []).filter(
    (product) =>
      product.vip_state === false &&
      product.category === "car" &&
      product.title.toLowerCase().includes(carInputValue.toLocaleLowerCase()),
  );

  return (
    <div className="first-load w-screen min-h-screen p-2 no-scrollbar">
      {productsData && (
        <section
          className={`fixed top-0 w-screen h-screen bg-linear-to-b from-white to-gray-200 flex flex-col gap-2 p-2 px-3 z-[1000] ${carState ? "opacity-100 right-0" : "opacity-0 pointer-events-none -right-full"}`}
        >
          <section className="p-2 pl-0 flex items-center justify-between">
            <h1 className="text-black/75 font-bold">راننده‌ها</h1>
            <button
              className="text-sm h-8 rounded-full aspect-square flex items-center justify-cente"
              onClick={() => {
                setCarState(!carState);
                setCarInputValue("");
              }}
            >
              <img loading="lazy" decoding="async" src="/close.svg" className="size-6 rotate-y-180" />
            </button>
          </section>
          <section className="w-full h-13 rounded-xl bg-black/15 border border-black/10 flex gap-2 items-center px-2">
            <img loading="lazy" decoding="async" src="/search.svg" className="size-5 opacity-50" />
            <input
              type="text"
              placeholder="جستجوی در راننده‌ها"
              value={carInputValue}
              onChange={(e) => setCarInputValue(e.target.value)}
              className="text-sm outline-none w-full h-full rounded-xl"
            />
          </section>
          <section className="h-full w-full p-1">
            <hr className="border-none my-1" />
            {carInputValue === "" ? (
              <section className="first-load grid grid-cols-2 gap-2 no-scrollbar">
                {productsData
                  .filter(
                    (product) =>
                      product.vip_state === false &&
                      product.category === "car",
                  )
                  .map((product) => {
                    let isPurchased = false;

                    if (teamData) {
                      switch (product.category) {
                        case "driver":
                          isPurchased = teamData.drivers.some(
                            (driver) =>
                              driver._id.toString() ===
                              product.driver.toString(),
                          );
                          break;

                        case "car":
                          isPurchased = teamData.cars.some(
                            (car) =>
                              car._id.toString() === product.car.toString(),
                          );
                          break;

                        default:
                          isPurchased = false;
                      }
                    }

                    return (
                      <section
                        key={product._id}
                        className="relative w-full h-max rounded-2xl overflow-hidden p-1 bg-white border border-black/50"
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: "2px",
                        }}
                      >
                        <section className="absolute top-2 left-2 flex items-center gap-1">
                          {product.status === "buyed" && (
                            <p className="text-[11px] w-max px-2 h-6 grid place-items-center bg-red-400 rounded-lg z-50 border border-black/50">
                              ناموجود
                            </p>
                          )}
                        </section>

                        <img
                          src={product.image}
                          alt={product.title}
                          className="w-full aspect-square object-center object-cover rounded-xl border border-black/50"
                        />

                        <hr className="border-none my-1" />

                        <section className="w-full h-max flex flex-col gap-1">
                          <h5 className="text-black text-sm truncate font-bold text-center">
                            {product.title}
                          </h5>

                          <hr className="border-dashed border-black/25 my-1" />

                          <section className="flex items-center justify-between">
                            <p className="text-sm text-black/75">
                              {Number(product.coin).toLocaleString("fa-IR")}{" "}
                              کوین
                            </p>

                            <button
                              className={`text-sm border border-black/50 aspect-square h-10 rounded-xl text-black/75 flex items-center justify-center ${
                                product.status === "buyed"
                                  ? "pointer-events-none bg-gray-400"
                                  : "bg-green-400"
                              }`}
                              onClick={() => {
                                setSelectedItem(product._id);
                                setAlertBox(true);
                              }}
                            >
                              <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                className="size-6"
                                xmlns="http://www.w3.org/2000/svg"
                              >
                                <g id="SVGRepo_bgCarrier" strokeWidth="0"></g>
                                <g
                                  id="SVGRepo_tracerCarrier"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                ></g>
                                <g id="SVGRepo_iconCarrier">
                                  {" "}
                                  <path
                                    d="M19.5 9.5L18.7896 6.89465C18.5157 5.89005 18.3787 5.38775 18.0978 5.00946C17.818 4.63273 17.4378 4.34234 17.0008 4.17152C16.5619 4 16.0413 4 15 4M4.5 9.5L5.2104 6.89465C5.48432 5.89005 5.62128 5.38775 5.90221 5.00946C6.18199 4.63273 6.56216 4.34234 6.99922 4.17152C7.43808 4 7.95872 4 9 4"
                                    stroke="#000000"
                                    strokeWidth="1.5"
                                  ></path>{" "}
                                  <path
                                    d="M9 4C9 3.44772 9.44772 3 10 3H14C14.5523 3 15 3.44772 15 4C15 4.55228 14.5523 5 14 5H10C9.44772 5 9 4.55228 9 4Z"
                                    stroke="#000000"
                                    strokeWidth="1.5"
                                  ></path>{" "}
                                  <path
                                    d="M8 13V17"
                                    stroke="#000000"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  ></path>{" "}
                                  <path
                                    d="M16 13V17"
                                    stroke="#000000"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  ></path>{" "}
                                  <path
                                    d="M12 13V17"
                                    stroke="#000000"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  ></path>{" "}
                                  <path
                                    d="M3.864 16.4552C4.40967 18.6379 4.68251 19.7292 5.49629 20.3646C6.31008 21 7.435 21 9.68486 21H14.3155C16.5654 21 17.6903 21 18.5041 20.3646C19.3179 19.7292 19.5907 18.6379 20.1364 16.4552C20.9943 13.0234 21.4233 11.3075 20.5225 10.1538C19.6217 9 17.853 9 14.3155 9H9.68486C6.14745 9 4.37875 9 3.47791 10.1538C2.94912 10.831 2.87855 11.702 3.08398 13"
                                    stroke="#000000"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                  ></path>{" "}
                                </g>
                              </svg>
                            </button>
                          </section>
                        </section>
                      </section>
                    );
                  })}
              </section>
            ) : (
              <section className="h-full w-full">
                {filteredCarProducts.length > 0 ? (
                  <section className="grid grid-cols-2 gap-2 no-scrollbar">
                    {filteredCarProducts.map((product) => {
                      let isPurchased = false;

                      if (teamData) {
                        switch (product.category) {
                          case "driver":
                            isPurchased = teamData.drivers.some(
                              (driver) =>
                                driver._id.toString() ===
                                product.driver.toString(),
                            );
                            break;

                          case "car":
                            isPurchased = teamData.cars.some(
                              (car) =>
                                car._id.toString() === product.car.toString(),
                            );
                            break;

                          default:
                            isPurchased = false;
                        }
                      }

                      return (
                        <section
                          key={product._id}
                          className="relative w-full h-max rounded-2xl overflow-hidden p-1 bg-white border border-black/50"
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: "2px",
                          }}
                        >
                          <section className="absolute top-2 left-2 flex items-center gap-1">

                            {product.status === "buyed" && (
                              <p className="text-[11px] w-max px-2 h-6 grid place-items-center bg-red-400 rounded-lg z-50 border border-black/50">
                                ناموجود
                              </p>
                            )}
                          </section>

                          <img
                            src={product.image}
                            alt={product.title}
                            className="w-full aspect-square object-center object-cover rounded-xl border border-black/50"
                          />

                          <hr className="border-none my-1" />

                          <section className="w-full h-max flex flex-col gap-1">
                            <h5 className="text-black text-sm truncate font-bold text-center">
                              {product.title}
                            </h5>

                            <hr className="border-dashed border-black/25 my-1" />

                            <section className="flex items-center justify-between">
                              <p className="text-sm text-black/75">
                                {Number(product.coin).toLocaleString(
                                  "fa-IR",
                                )}{" "}
                                کوین
                              </p>

                              <button
                                className={`text-sm border border-black/50 aspect-square h-10 rounded-xl text-black/75 flex items-center justify-center ${
                                  product.status === "buyed"
                                    ? "pointer-events-none bg-gray-400"
                                    : "bg-green-400"
                                }`}
                                onClick={() => {
                                  setSelectedItem(product._id);
                                  setAlertBox(true);
                                }}
                              >
                                <svg
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  className="size-6"
                                  xmlns="http://www.w3.org/2000/svg"
                                >
                                  <g
                                    id="SVGRepo_bgCarrier"
                                    strokeWidth="0"
                                  ></g>
                                  <g
                                    id="SVGRepo_tracerCarrier"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  ></g>
                                  <g id="SVGRepo_iconCarrier">
                                    {" "}
                                    <path
                                      d="M19.5 9.5L18.7896 6.89465C18.5157 5.89005 18.3787 5.38775 18.0978 5.00946C17.818 4.63273 17.4378 4.34234 17.0008 4.17152C16.5619 4 16.0413 4 15 4M4.5 9.5L5.2104 6.89465C5.48432 5.89005 5.62128 5.38775 5.90221 5.00946C6.18199 4.63273 6.56216 4.34234 6.99922 4.17152C7.43808 4 7.95872 4 9 4"
                                      stroke="#000000"
                                      strokeWidth="1.5"
                                    ></path>{" "}
                                    <path
                                      d="M9 4C9 3.44772 9.44772 3 10 3H14C14.5523 3 15 3.44772 15 4C15 4.55228 14.5523 5 14 5H10C9.44772 5 9 4.55228 9 4Z"
                                      stroke="#000000"
                                      strokeWidth="1.5"
                                    ></path>{" "}
                                    <path
                                      d="M8 13V17"
                                      stroke="#000000"
                                      strokeWidth="1.5"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    ></path>{" "}
                                    <path
                                      d="M16 13V17"
                                      stroke="#000000"
                                      strokeWidth="1.5"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    ></path>{" "}
                                    <path
                                      d="M12 13V17"
                                      stroke="#000000"
                                      strokeWidth="1.5"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    ></path>{" "}
                                    <path
                                      d="M3.864 16.4552C4.40967 18.6379 4.68251 19.7292 5.49629 20.3646C6.31008 21 7.435 21 9.68486 21H14.3155C16.5654 21 17.6903 21 18.5041 20.3646C19.3179 19.7292 19.5907 18.6379 20.1364 16.4552C20.9943 13.0234 21.4233 11.3075 20.5225 10.1538C19.6217 9 17.853 9 14.3155 9H9.68486C6.14745 9 4.37875 9 3.47791 10.1538C2.94912 10.831 2.87855 11.702 3.08398 13"
                                      stroke="#000000"
                                      strokeWidth="1.5"
                                      strokeLinecap="round"
                                    ></path>{" "}
                                  </g>
                                </svg>
                              </button>
                            </section>
                          </section>
                        </section>
                      );
                    })}
                  </section>
                ) : (
                  <section className="h-1/2 flex flex-col items-center justify-center gap-3">
                    <img loading="lazy" decoding="async" src="/noresult.png" className="w-4/5" />
                    <h3 className="text-black/70 font-bold text-lg">
                      محصولی پیدا نشد
                    </h3>

                    <p className="text-black/50 text-sm">
                      برای «{driverInputValue}» محصول ویژه‌ای پیدا نشد.
                    </p>

                    <button
                      onClick={() => setDriverInputValue("")}
                      className="px-5 h-10 rounded-xl bg-blue-400 border border-black/50 text-sm"
                    >
                      پاک کردن جستجو
                    </button>
                  </section>
                )}
              </section>
            )}
          </section>
        </section>
      )}
      {productsData && (
        <section
          className={`fixed top-0 w-screen h-screen bg-linear-to-b from-white to-gray-200 flex flex-col gap-2 p-2 px-3 z-[1000] ${driverState ? "opacity-100 right-0" : "opacity-0 pointer-events-none -right-full"}`}
        >
          <section className="p-2 pl-0 flex items-center justify-between">
            <h1 className="text-black/75 font-bold">راننده‌ها</h1>
            <button
              className="text-sm h-8 rounded-full aspect-square flex items-center justify-cente"
              onClick={() => {
                setDriverState(!driverState);
                setDriverInputValue("");
              }}
            >
              <img loading="lazy" decoding="async" src="/close.svg" className="size-6 rotate-y-180" />
            </button>
          </section>
          <section className="w-full h-13 rounded-xl bg-black/15 border border-black/10 flex gap-2 items-center px-2">
            <img loading="lazy" decoding="async" src="/search.svg" className="size-5 opacity-50" />
            <input
              type="text"
              placeholder="جستجوی در راننده‌ها"
              value={driverInputValue}
              onChange={(e) => setDriverInputValue(e.target.value)}
              className="text-sm outline-none w-full h-full rounded-xl"
            />
          </section>
          <section className="h-full w-full p-1">
            <hr className="border-none my-1" />
            {driverInputValue === "" ? (
              <section className="first-load grid grid-cols-2 gap-2 no-scrollbar">
                {productsData
                  .filter(
                    (product) =>
                      product.vip_state === false &&
                      product.category === "driver",
                  )
                  .map((product) => {
                    let isPurchased = false;

                    if (teamData) {
                      switch (product.category) {
                        case "driver":
                          isPurchased = teamData.drivers.some(
                            (driver) =>
                              driver._id.toString() ===
                              product.driver.toString(),
                          );
                          break;

                        case "car":
                          isPurchased = teamData.cars.some(
                            (car) =>
                              car._id.toString() === product.car.toString(),
                          );
                          break;

                        default:
                          isPurchased = false;
                      }
                    }

                    return (
                      <section
                        key={product._id}
                        className="relative w-full h-max rounded-2xl overflow-hidden p-1 bg-white border border-black/50"
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: "2px",
                        }}
                      >
                        <section className="absolute top-2 left-2 flex items-center gap-1">
                          {product.status === "buyed" && (
                            <p className="text-[11px] w-max px-2 h-6 grid place-items-center bg-red-400 rounded-lg z-50 border border-black/50">
                              ناموجود
                            </p>
                          )}
                        </section>

                        <img
                          src={product.image}
                          alt={product.title}
                          className="w-full aspect-square object-center object-cover rounded-xl border border-black/50"
                        />

                        <hr className="border-none my-1" />

                        <section className="w-full h-max flex flex-col gap-1">
                          <h5 className="text-black text-sm truncate font-bold text-center">
                            {product.title}
                          </h5>

                          <hr className="border-dashed border-black/25 my-1" />

                          <section className="flex items-center justify-between">
                            <p className="text-sm text-black/75">
                              {Number(product.coin).toLocaleString("fa-IR")}{" "}
                              کوین
                            </p>

                            <button
                              className={`text-sm border border-black/50 aspect-square h-10 rounded-xl text-black/75 flex items-center justify-center ${
                                product.status === "buyed"
                                  ? "pointer-events-none bg-gray-400"
                                  : "bg-green-400"
                              }`}
                              onClick={() => {
                                setSelectedItem(product._id);
                                setAlertBox(true);
                              }}
                            >
                              <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                className="size-6"
                                xmlns="http://www.w3.org/2000/svg"
                              >
                                <g id="SVGRepo_bgCarrier" strokeWidth="0"></g>
                                <g
                                  id="SVGRepo_tracerCarrier"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                ></g>
                                <g id="SVGRepo_iconCarrier">
                                  {" "}
                                  <path
                                    d="M19.5 9.5L18.7896 6.89465C18.5157 5.89005 18.3787 5.38775 18.0978 5.00946C17.818 4.63273 17.4378 4.34234 17.0008 4.17152C16.5619 4 16.0413 4 15 4M4.5 9.5L5.2104 6.89465C5.48432 5.89005 5.62128 5.38775 5.90221 5.00946C6.18199 4.63273 6.56216 4.34234 6.99922 4.17152C7.43808 4 7.95872 4 9 4"
                                    stroke="#000000"
                                    strokeWidth="1.5"
                                  ></path>{" "}
                                  <path
                                    d="M9 4C9 3.44772 9.44772 3 10 3H14C14.5523 3 15 3.44772 15 4C15 4.55228 14.5523 5 14 5H10C9.44772 5 9 4.55228 9 4Z"
                                    stroke="#000000"
                                    strokeWidth="1.5"
                                  ></path>{" "}
                                  <path
                                    d="M8 13V17"
                                    stroke="#000000"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  ></path>{" "}
                                  <path
                                    d="M16 13V17"
                                    stroke="#000000"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  ></path>{" "}
                                  <path
                                    d="M12 13V17"
                                    stroke="#000000"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  ></path>{" "}
                                  <path
                                    d="M3.864 16.4552C4.40967 18.6379 4.68251 19.7292 5.49629 20.3646C6.31008 21 7.435 21 9.68486 21H14.3155C16.5654 21 17.6903 21 18.5041 20.3646C19.3179 19.7292 19.5907 18.6379 20.1364 16.4552C20.9943 13.0234 21.4233 11.3075 20.5225 10.1538C19.6217 9 17.853 9 14.3155 9H9.68486C6.14745 9 4.37875 9 3.47791 10.1538C2.94912 10.831 2.87855 11.702 3.08398 13"
                                    stroke="#000000"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                  ></path>{" "}
                                </g>
                              </svg>
                            </button>
                          </section>
                        </section>
                      </section>
                    );
                  })}
              </section>
            ) : (
              <section className="h-full w-full">
                {filteredDriverProducts.length > 0 ? (
                  <section className="grid grid-cols-2 gap-2 no-scrollbar">
                    {filteredDriverProducts.map((product) => {
                      let isPurchased = false;

                      if (teamData) {
                        switch (product.category) {
                          case "driver":
                            isPurchased = teamData.drivers.some(
                              (driver) =>
                                driver._id.toString() ===
                                product.driver.toString(),
                            );
                            break;

                          case "car":
                            isPurchased = teamData.cars.some(
                              (car) =>
                                car._id.toString() === product.car.toString(),
                            );
                            break;

                          default:
                            isPurchased = false;
                        }
                      }

                      return (
                        <section
                          key={product._id}
                          className="relative w-full h-max rounded-2xl overflow-hidden p-1 bg-white border border-black/50"
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: "2px",
                          }}
                        >
                          <section className="absolute top-2 left-2 flex items-center gap-1">

                            {product.status === "buyed" && (
                              <p className="text-[11px] w-max px-2 h-6 grid place-items-center bg-red-400 rounded-lg z-50 border border-black/50">
                                ناموجود
                              </p>
                            )}
                          </section>

                          <img
                            src={product.image}
                            alt={product.title}
                            className="w-full aspect-square object-center object-cover rounded-xl border border-black/50"
                          />

                          <hr className="border-none my-1" />

                          <section className="w-full h-max flex flex-col gap-1">
                            <h5 className="text-black text-sm truncate font-bold text-center">
                              {product.title}
                            </h5>

                            <hr className="border-dashed border-black/25 my-1" />

                            <section className="flex items-center justify-between">
                              <p className="text-sm text-black/75">
                                {Number(product.coin).toLocaleString(
                                  "fa-IR",
                                )}{" "}
                                کوین
                              </p>

                              <button
                                className={`text-sm border border-black/50 aspect-square h-10 rounded-xl text-black/75 flex items-center justify-center ${
                                  product.status === "buyed"
                                    ? "pointer-events-none bg-gray-400"
                                    : "bg-green-400"
                                }`}
                                onClick={() => {
                                  setSelectedItem(product._id);
                                  setAlertBox(true);
                                }}
                              >
                                <svg
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  className="size-6"
                                  xmlns="http://www.w3.org/2000/svg"
                                >
                                  <g
                                    id="SVGRepo_bgCarrier"
                                    strokeWidth="0"
                                  ></g>
                                  <g
                                    id="SVGRepo_tracerCarrier"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  ></g>
                                  <g id="SVGRepo_iconCarrier">
                                    {" "}
                                    <path
                                      d="M19.5 9.5L18.7896 6.89465C18.5157 5.89005 18.3787 5.38775 18.0978 5.00946C17.818 4.63273 17.4378 4.34234 17.0008 4.17152C16.5619 4 16.0413 4 15 4M4.5 9.5L5.2104 6.89465C5.48432 5.89005 5.62128 5.38775 5.90221 5.00946C6.18199 4.63273 6.56216 4.34234 6.99922 4.17152C7.43808 4 7.95872 4 9 4"
                                      stroke="#000000"
                                      strokeWidth="1.5"
                                    ></path>{" "}
                                    <path
                                      d="M9 4C9 3.44772 9.44772 3 10 3H14C14.5523 3 15 3.44772 15 4C15 4.55228 14.5523 5 14 5H10C9.44772 5 9 4.55228 9 4Z"
                                      stroke="#000000"
                                      strokeWidth="1.5"
                                    ></path>{" "}
                                    <path
                                      d="M8 13V17"
                                      stroke="#000000"
                                      strokeWidth="1.5"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    ></path>{" "}
                                    <path
                                      d="M16 13V17"
                                      stroke="#000000"
                                      strokeWidth="1.5"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    ></path>{" "}
                                    <path
                                      d="M12 13V17"
                                      stroke="#000000"
                                      strokeWidth="1.5"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    ></path>{" "}
                                    <path
                                      d="M3.864 16.4552C4.40967 18.6379 4.68251 19.7292 5.49629 20.3646C6.31008 21 7.435 21 9.68486 21H14.3155C16.5654 21 17.6903 21 18.5041 20.3646C19.3179 19.7292 19.5907 18.6379 20.1364 16.4552C20.9943 13.0234 21.4233 11.3075 20.5225 10.1538C19.6217 9 17.853 9 14.3155 9H9.68486C6.14745 9 4.37875 9 3.47791 10.1538C2.94912 10.831 2.87855 11.702 3.08398 13"
                                      stroke="#000000"
                                      strokeWidth="1.5"
                                      strokeLinecap="round"
                                    ></path>{" "}
                                  </g>
                                </svg>
                              </button>
                            </section>
                          </section>
                        </section>
                      );
                    })}
                  </section>
                ) : (
                  <section className="h-1/2 flex flex-col items-center justify-center gap-3">
                    <img loading="lazy" decoding="async" src="/noresult.png" className="w-4/5" />
                    <h3 className="text-black/70 font-bold text-lg">
                      محصولی پیدا نشد
                    </h3>

                    <p className="text-black/50 text-sm">
                      برای «{driverInputValue}» محصول ویژه‌ای پیدا نشد.
                    </p>

                    <button
                      onClick={() => setDriverInputValue("")}
                      className="px-5 h-10 rounded-xl bg-blue-400 border border-black/50 text-sm"
                    >
                      پاک کردن جستجو
                    </button>
                  </section>
                )}
              </section>
            )}
          </section>
        </section>
      )}
      {productsData && (
        <section
          className={`fixed top-0 w-screen h-screen bg-linear-to-b from-white to-gray-200 flex flex-col gap-2 p-2 px-3 z-[1000] ${vipState ? "opacity-100 right-0" : "opacity-0 pointer-events-none -right-full"}`}
        >
          <section className="p-2 pl-0 flex items-center justify-between">
            <h1 className="text-black/75 font-bold">محصولات ویژه</h1>
            <button
              className="text-sm h-8 rounded-full aspect-square flex items-center justify-cente"
              onClick={() => {
                setVipState(!vipState);
                setVipInputValue("");
              }}
            >
              <img loading="lazy" decoding="async" src="/close.svg" className="size-6 rotate-y-180" />
            </button>
          </section>
          <section className="w-full h-13 rounded-xl bg-black/15 border border-black/10 flex gap-2 items-center px-2">
            <img loading="lazy" decoding="async" src="/search.svg" className="size-5 opacity-50" />
            <input
              type="text"
              placeholder="جستجوی برای محصول ویژه"
              value={vipInputValue}
              onChange={(e) => setVipInputValue(e.target.value)}
              className="text-sm outline-none w-full h-full rounded-xl"
            />
          </section>
          <section className="h-full w-full p-1">
            <hr className="border-none my-1" />
            {vipInputValue === "" ? (
              <section className="first-load grid grid-cols-2 gap-2 no-scrollbar">
                {productsData
                  .filter(
                    (product) =>
                      product.vip_state === true && product.category !== "coin",
                  )
                  .map((product) => {
                    let isPurchased = false;

                    if (teamData) {
                      switch (product.category) {
                        case "driver":
                          isPurchased = teamData.drivers.some(
                            (driver) =>
                              driver._id.toString() ===
                              product.driver.toString(),
                          );
                          break;

                        case "car":
                          isPurchased = teamData.cars.some(
                            (car) =>
                              car._id.toString() === product.car.toString(),
                          );
                          break;

                        default:
                          isPurchased = false;
                      }
                    }

                    return (
                      <section
                        key={product._id}
                        className="relative w-full h-max rounded-2xl overflow-hidden p-1 bg-white border border-black/50"
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: "2px",
                        }}
                      >
                        <section className="absolute top-2 left-2 flex items-center gap-1">
                          {!isPurchased && (
                            <p className="text-[10px] w-10 h-6 grid place-items-center bg-blue-400 rounded-lg z-50 border border-black/50">
                              ویژه
                            </p>
                          )}

                          {product.status === "buyed" && (
                            <p className="text-[11px] w-max px-2 h-6 grid place-items-center bg-red-400 rounded-lg z-50 border border-black/50">
                              ناموجود
                            </p>
                          )}
                        </section>

                        <img
                          src={product.image}
                          alt={product.title}
                          className="w-full aspect-square object-center object-cover rounded-xl border border-black/50"
                        />

                        <hr className="border-none my-1" />

                        <section className="w-full h-max flex flex-col gap-1">
                          <h5 className="text-black text-sm truncate font-bold text-center">
                            {product.title}
                          </h5>

                          <hr className="border-dashed border-black/25 my-1" />

                          <section className="flex items-center justify-between">
                            <p className="text-sm text-black/75">
                              {Number(product.vip_value).toLocaleString(
                                "fa-IR",
                              )}{" "}
                              تومان
                            </p>

                            <button
                              className={`text-sm border border-black/50 aspect-square h-10 rounded-xl text-black/75 flex items-center justify-center ${
                                product.status === "buyed"
                                  ? "pointer-events-none bg-gray-400"
                                  : "bg-green-400"
                              }`}
                              onClick={() => {
                                setSelectedItem(product._id);
                                setAlertBox(true);
                              }}
                            >
                              <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                className="size-6"
                                xmlns="http://www.w3.org/2000/svg"
                              >
                                <g id="SVGRepo_bgCarrier" strokeWidth="0"></g>
                                <g
                                  id="SVGRepo_tracerCarrier"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                ></g>
                                <g id="SVGRepo_iconCarrier">
                                  {" "}
                                  <path
                                    d="M19.5 9.5L18.7896 6.89465C18.5157 5.89005 18.3787 5.38775 18.0978 5.00946C17.818 4.63273 17.4378 4.34234 17.0008 4.17152C16.5619 4 16.0413 4 15 4M4.5 9.5L5.2104 6.89465C5.48432 5.89005 5.62128 5.38775 5.90221 5.00946C6.18199 4.63273 6.56216 4.34234 6.99922 4.17152C7.43808 4 7.95872 4 9 4"
                                    stroke="#000000"
                                    strokeWidth="1.5"
                                  ></path>{" "}
                                  <path
                                    d="M9 4C9 3.44772 9.44772 3 10 3H14C14.5523 3 15 3.44772 15 4C15 4.55228 14.5523 5 14 5H10C9.44772 5 9 4.55228 9 4Z"
                                    stroke="#000000"
                                    strokeWidth="1.5"
                                  ></path>{" "}
                                  <path
                                    d="M8 13V17"
                                    stroke="#000000"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  ></path>{" "}
                                  <path
                                    d="M16 13V17"
                                    stroke="#000000"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  ></path>{" "}
                                  <path
                                    d="M12 13V17"
                                    stroke="#000000"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  ></path>{" "}
                                  <path
                                    d="M3.864 16.4552C4.40967 18.6379 4.68251 19.7292 5.49629 20.3646C6.31008 21 7.435 21 9.68486 21H14.3155C16.5654 21 17.6903 21 18.5041 20.3646C19.3179 19.7292 19.5907 18.6379 20.1364 16.4552C20.9943 13.0234 21.4233 11.3075 20.5225 10.1538C19.6217 9 17.853 9 14.3155 9H9.68486C6.14745 9 4.37875 9 3.47791 10.1538C2.94912 10.831 2.87855 11.702 3.08398 13"
                                    stroke="#000000"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                  ></path>{" "}
                                </g>
                              </svg>
                            </button>
                          </section>
                        </section>
                      </section>
                    );
                  })}
              </section>
            ) : (
              <section className="h-full w-full">
                {filteredVipProducts.length > 0 ? (
                  <section className="grid grid-cols-2 gap-2 no-scrollbar">
                    {filteredVipProducts.map((product) => {
                      let isPurchased = false;

                      if (teamData) {
                        switch (product.category) {
                          case "driver":
                            isPurchased = teamData.drivers.some(
                              (driver) =>
                                driver._id.toString() ===
                                product.driver.toString(),
                            );
                            break;

                          case "car":
                            isPurchased = teamData.cars.some(
                              (car) =>
                                car._id.toString() === product.car.toString(),
                            );
                            break;

                          default:
                            isPurchased = false;
                        }
                      }

                      return (
                        <section
                          key={product._id}
                          className="relative w-full h-max rounded-2xl overflow-hidden p-1 bg-white border border-black/50"
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: "2px",
                          }}
                        >
                          <section className="absolute top-2 left-2 flex items-center gap-1">
                            {!isPurchased && (
                              <p className="text-[10px] w-10 h-6 grid place-items-center bg-blue-400 rounded-lg z-50 border border-black/50">
                                ویژه
                              </p>
                            )}

                            {product.status === "buyed" && (
                              <p className="text-[11px] w-max px-2 h-6 grid place-items-center bg-red-400 rounded-lg z-50 border border-black/50">
                                ناموجود
                              </p>
                            )}
                          </section>

                          <img
                            src={product.image}
                            alt={product.title}
                            className="w-full aspect-square object-center object-cover rounded-xl border border-black/50"
                          />

                          <hr className="border-none my-1" />

                          <section className="w-full h-max flex flex-col gap-1">
                            <h5 className="text-black text-sm truncate font-bold text-center">
                              {product.title}
                            </h5>

                            <hr className="border-dashed border-black/25 my-1" />

                            <section className="flex items-center justify-between">
                              <p className="text-sm text-black/75">
                                {Number(product.vip_value).toLocaleString(
                                  "fa-IR",
                                )}{" "}
                                تومان
                              </p>

                              <button
                                className={`text-sm border border-black/50 aspect-square h-10 rounded-xl text-black/75 flex items-center justify-center ${
                                  product.status === "buyed"
                                    ? "pointer-events-none bg-gray-400"
                                    : "bg-green-400"
                                }`}
                                onClick={() => {
                                  setSelectedItem(product._id);
                                  setAlertBox(true);
                                }}
                              >
                                <svg
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  className="size-6"
                                  xmlns="http://www.w3.org/2000/svg"
                                >
                                  <g
                                    id="SVGRepo_bgCarrier"
                                    strokeWidth="0"
                                  ></g>
                                  <g
                                    id="SVGRepo_tracerCarrier"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  ></g>
                                  <g id="SVGRepo_iconCarrier">
                                    {" "}
                                    <path
                                      d="M19.5 9.5L18.7896 6.89465C18.5157 5.89005 18.3787 5.38775 18.0978 5.00946C17.818 4.63273 17.4378 4.34234 17.0008 4.17152C16.5619 4 16.0413 4 15 4M4.5 9.5L5.2104 6.89465C5.48432 5.89005 5.62128 5.38775 5.90221 5.00946C6.18199 4.63273 6.56216 4.34234 6.99922 4.17152C7.43808 4 7.95872 4 9 4"
                                      stroke="#000000"
                                      strokeWidth="1.5"
                                    ></path>{" "}
                                    <path
                                      d="M9 4C9 3.44772 9.44772 3 10 3H14C14.5523 3 15 3.44772 15 4C15 4.55228 14.5523 5 14 5H10C9.44772 5 9 4.55228 9 4Z"
                                      stroke="#000000"
                                      strokeWidth="1.5"
                                    ></path>{" "}
                                    <path
                                      d="M8 13V17"
                                      stroke="#000000"
                                      strokeWidth="1.5"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    ></path>{" "}
                                    <path
                                      d="M16 13V17"
                                      stroke="#000000"
                                      strokeWidth="1.5"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    ></path>{" "}
                                    <path
                                      d="M12 13V17"
                                      stroke="#000000"
                                      strokeWidth="1.5"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    ></path>{" "}
                                    <path
                                      d="M3.864 16.4552C4.40967 18.6379 4.68251 19.7292 5.49629 20.3646C6.31008 21 7.435 21 9.68486 21H14.3155C16.5654 21 17.6903 21 18.5041 20.3646C19.3179 19.7292 19.5907 18.6379 20.1364 16.4552C20.9943 13.0234 21.4233 11.3075 20.5225 10.1538C19.6217 9 17.853 9 14.3155 9H9.68486C6.14745 9 4.37875 9 3.47791 10.1538C2.94912 10.831 2.87855 11.702 3.08398 13"
                                      stroke="#000000"
                                      strokeWidth="1.5"
                                      strokeLinecap="round"
                                    ></path>{" "}
                                  </g>
                                </svg>
                              </button>
                            </section>
                          </section>
                        </section>
                      );
                    })}
                  </section>
                ) : (
                  <section className="h-1/2 flex flex-col items-center justify-center gap-3">
                    <img loading="lazy" decoding="async" src="/noresult.png" className="w-4/5" />
                    <h3 className="text-black/70 font-bold text-lg">
                      محصولی پیدا نشد
                    </h3>

                    <p className="text-black/50 text-sm">
                      برای «{vipInputValue}» محصول ویژه‌ای پیدا نشد.
                    </p>

                    <button
                      onClick={() => setVipInputValue("")}
                      className="px-5 h-10 rounded-xl bg-blue-400 border border-black/50 text-sm"
                    >
                      پاک کردن جستجو
                    </button>
                  </section>
                )}
              </section>
            )}
          </section>
        </section>
      )}
      {notifState && notif !== "" && (
        <section
          className={`notif fixed left-1/2 -translate-x-1/2 w-60 h-12 z-[1002] rounded-2xl border border-black/50 flex items-center justify-center overflow-hidden text-black ${notif === "محصول با موفقیت خریداری شد" ? "bg-green-400" : "bg-red-300"}`}
        >
          <p className="text-[12px]">{notif}</p>
          <section className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-1 bg-white ring ring-black/50">
            <section className="timeline absolute h-full top-1/2 -translate-y-1/2 left-0 origin-left"></section>
          </section>
        </section>
      )}
      <section
        className={`w-screen h-screen bg-black/10 backdrop-blur-sm fixed top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 grid place-items-center z-[1001] ${alertBox ? "opacity-100" : "opacity-0 pointer-events-none"}`}
      >
        <section className="w-2/3 aspect-3/2 bg-white border border-black/50 rounded-2xl p-2 flex flex-col justify-between items-center">
          <svg
            viewBox="0 0 24 24"
            className="size-10"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <g id="SVGRepo_bgCarrier" strokeWidth="0"></g>
            <g
              id="SVGRepo_tracerCarrier"
              strokeLinecap="round"
              strokeLinejoin="round"
            ></g>
            <g id="SVGRepo_iconCarrier">
              {" "}
              <path
                d="M12 8L12 13"
                stroke="#a8ab17"
                strokeWidth="2"
                strokeLinecap="round"
              ></path>{" "}
              <path
                d="M12 16V15.9888"
                stroke="#a8ab17"
                strokeWidth="2"
                strokeLinecap="round"
              ></path>{" "}
              <path
                d="M3 12C3 4.5885 4.5885 3 12 3C19.4115 3 21 4.5885 21 12C21 19.4115 19.4115 21 12 21C4.5885 21 3 19.4115 3 12Z"
                stroke="#a8ab17"
                strokeWidth="2"
              ></path>{" "}
            </g>
          </svg>
          <h5 className="font-bold text-center">
            آیا از خرید این آیتم اطمینان دارید؟
          </h5>
          <section className="w-full h-12 grid grid-cols-2 gap-2">
            <button
              className="text-sm bg-green-400 border border-black/50 rounded-xl"
              onClick={() => {
                if (selectedItem) {
                  setAlertBox(false);
                  handleBuyItem();
                }
              }}
            >
              بله، خرید
            </button>
            <button
              className="text-sm bg-red-300 border border-black/50 rounded-xl"
              onClick={() => {
                setSelectedItem("");
                setAlertBox(false);
              }}
            >
              خیر، بستن
            </button>
          </section>
        </section>
      </section>

      {teamData && (
        <section className="flex items-center justify-end gap-1">
          <section className="text-sm h-8 py-1 flex items-center justify-center gap-1 py-0.5 px-2 border border-black/50 rounded-xl bg-green-600/50 backdrop-blur-sm">
            <img loading="lazy" decoding="async" src="/wallet.png" className="w-5" />
            {Number(teamData.wallet).toLocaleString("fa-IR")}{" "}
            <span className="text-[10px]">تومان</span>
          </section>
          <section
            className="text-sm h-8 py-1 flex items-center justify-center gap-1 py-0.5 px-2 border border-black/50 rounded-xl bg-blue-600/50 backdrop-blur-sm"
            onClick={() => {
              document.getElementById("coin")?.scrollIntoView({
                behavior: "smooth",
                block: "start",
              });
            }}
          >
            <img loading="lazy" decoding="async" src="/coin.png" className="w-5" />
            {Number(teamData.coin).toLocaleString("fa-IR")}{" "}
            <span className="text-[10px]">کوین</span>
          </section>
        </section>
      )}

      <hr className="border-none my-3" />

      {teamListings.length > 0 && (
        <section id="team-market" className="w-full h-max p-2 mb-2">
          <section className="flex items-center justify-between mb-2">
            <h1 className="text-nowrap font-bold text-black/75">
              بازار فروش تیم‌ها
            </h1>
            <span className="text-[11px] px-2 py-0.5 rounded-full border border-black/40 bg-blue-100 font-bold">
              {Number(teamListings.length).toLocaleString("fa-IR")} آگهی فعال
            </span>
          </section>
          <section className="flex gap-2 overflow-x-scroll no-scrollbar pb-1">
            {teamListings.map((product) => {
              const sellerId = product.seller_team?._id || product.seller_team;
              const isMine = teamData && String(sellerId) === String(teamData._id);
              return (
                <section
                  key={`market-${product._id}`}
                  className="card-enter min-w-44 w-44 shrink-0 border border-black/50 bg-white rounded-[24px] p-[8px] flex flex-col gap-1.5"
                >
                  <section className="flex items-center justify-between gap-1">
                    <span className="text-[10px] px-2 py-0.5 rounded-lg border border-black/40 bg-yellow-200 font-bold">
                      {product.category === "driver" ? "راننده" : "ماشین"}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded-lg border border-black/30 bg-blue-100 truncate">
                      {isMine ? "آگهی شما" : product.seller_team?.team_name || "تیم"}
                    </span>
                  </section>
                  <img
                    src={product.image}
                    alt={product.title}
                    className="w-full h-28 object-cover object-top rounded-[16px] border border-black/25 bg-gray-100"
                  />
                  <h4 className="text-xs font-bold text-center truncate text-black/80">
                    {product.title}
                  </h4>
                  <p className="text-xs text-center text-black/65 font-bold">
                    {Number(product.coin || 0).toLocaleString("fa-IR")} کوین
                  </p>
                  {isMine ? (
                    <button
                      type="button"
                      onClick={() => handleCancelSale(product._id)}
                      className="w-full h-9 rounded-xl border border-black/50 bg-red-400 text-xs font-bold"
                    >
                      لغو فروش
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedItem(product._id);
                        setAlertBox(true);
                      }}
                      className="w-full h-9 rounded-xl border border-black/50 bg-lime-400 text-xs font-bold"
                    >
                      خرید
                    </button>
                  )}
                </section>
              );
            })}
          </section>
        </section>
      )}

      {productsData && (
        <section>
          <section id="vip" className="w-full h-max p-2">
            <section className="flex items-center justify-between">
              <h1 className="text-nowrap font-bold text-black/75">
                محصولات ویژه
              </h1>
              <p
                className="text-[12px] text-blue-500"
                onClick={() => setVipState(!vipState)}
              >
                مشاهده همه
              </p>
            </section>
            <hr className="border-none my-1" />
            <Swiper className="" slidesPerView={2} spaceBetween={10}>
              {productsData?.filter(
                (product) =>
                  product.vip_state === true &&
                  product.category !== "coin" &&
                  product.status === "sell",
              ).length === 0 ? (
                <section className="w-full h-37.5 flex items-center justify-center flex-col gap-3">
                  <img loading="lazy" decoding="async" src="/empty.png" className="w-17.5" />
                  <p className="text-sm text-black/50">
                    در حال حاضر محصول ویژه‌ای موجود نیست.
                  </p>
                  <button
                    className="text-sm w-23 h-10 bg-blue-400 text-black/75 rounded-xl border border-black/50"
                    onClick={() => setVipState(!vipState)}
                  >
                    مشاهده همه
                  </button>
                </section>
              ) : (
                <Swiper className="" slidesPerView={2} spaceBetween={10}>
                  {productsData
                    ?.filter(
                      (product) =>
                        product.vip_state === true &&
                        product.category !== "coin" &&
                        product.status === "sell",
                    )
                    .map((product) => {
                      let isPurchased = false;

                      if (teamData) {
                        switch (product.category) {
                          case "driver":
                            isPurchased = teamData.drivers.some(
                              (driver) =>
                                driver._id.toString() ===
                                product.driver.toString(),
                            );
                            break;
                          case "car":
                            isPurchased = teamData.cars.some(
                              (car) =>
                                car._id.toString() === product.car.toString(),
                            );
                            break;
                          default:
                            isPurchased = false;
                        }
                      }

                      return (
                        <SwiperSlide
                          className="relative w-1/2 h-max rounded-2xl overflow-hidden p-1 bg-white border border-black/50"
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: "2px",
                          }}
                        >
                          <section className="absolute top-2 left-2 flex items-center gap-1">
                            {!isPurchased && (
                              <p className="text-[10px] w-10 h-6 grid place-items-center bg-blue-400 rounded-lg z-50 border border-black/50">
                                ویژه
                              </p>
                            )}
                            {isPurchased === true && (
                              <p className="text-[10px] w-max px-2 h-6 grid place-items-center bg-green-400 rounded-lg z-50 border border-black/50">
                                خریداری شده
                              </p>
                            )}
                          </section>
                          <img
                            src={product.image}
                            className="w-full aspect-square object-center object-cover rounded-xl border border-black/50"
                          />
                          <hr className="border-none my-1" />
                          <section className="w-full h-max flex flex-col gap-1">
                            <h5 className="text-black text-sm truncate font-bold text-center">
                              {product.title}
                            </h5>
                            <hr className="border-dashed border-black/25 my-1" />
                            <section className="flex items-center justify-between">
                              {product.vip_state === true && (
                                <p className="text-sm text-black/75">
                                  {Number(product.vip_value).toLocaleString(
                                    "fa-IR",
                                  )}{" "}
                                  تومان
                                </p>
                              )}
                              {product.vip_state === false && (
                                <p className="text-sm text-black/75">
                                  {Number(product.coin).toLocaleString("fa-IR")}{" "}
                                  کوین
                                </p>
                              )}
                              <button
                                className={`text-sm border border-black/50 aspect-square h-10 rounded-xl text-black/75 flex items-center justify-center ${
                                  isPurchased
                                    ? "pointer-events-none bg-gray-400"
                                    : "bg-green-400"
                                }`}
                                onClick={() => {
                                  setSelectedItem(product._id);
                                  setAlertBox(true);
                                }}
                              >
                                <svg
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  className="size-6"
                                  xmlns="http://www.w3.org/2000/svg"
                                >
                                  <g
                                    id="SVGRepo_bgCarrier"
                                    strokeWidth="0"
                                  ></g>
                                  <g
                                    id="SVGRepo_tracerCarrier"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  ></g>
                                  <g id="SVGRepo_iconCarrier">
                                    {" "}
                                    <path
                                      d="M19.5 9.5L18.7896 6.89465C18.5157 5.89005 18.3787 5.38775 18.0978 5.00946C17.818 4.63273 17.4378 4.34234 17.0008 4.17152C16.5619 4 16.0413 4 15 4M4.5 9.5L5.2104 6.89465C5.48432 5.89005 5.62128 5.38775 5.90221 5.00946C6.18199 4.63273 6.56216 4.34234 6.99922 4.17152C7.43808 4 7.95872 4 9 4"
                                      stroke="#000000"
                                      strokeWidth="1.5"
                                    ></path>{" "}
                                    <path
                                      d="M9 4C9 3.44772 9.44772 3 10 3H14C14.5523 3 15 3.44772 15 4C15 4.55228 14.5523 5 14 5H10C9.44772 5 9 4.55228 9 4Z"
                                      stroke="#000000"
                                      strokeWidth="1.5"
                                    ></path>{" "}
                                    <path
                                      d="M8 13V17"
                                      stroke="#000000"
                                      strokeWidth="1.5"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    ></path>{" "}
                                    <path
                                      d="M16 13V17"
                                      stroke="#000000"
                                      strokeWidth="1.5"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    ></path>{" "}
                                    <path
                                      d="M12 13V17"
                                      stroke="#000000"
                                      strokeWidth="1.5"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    ></path>{" "}
                                    <path
                                      d="M3.864 16.4552C4.40967 18.6379 4.68251 19.7292 5.49629 20.3646C6.31008 21 7.435 21 9.68486 21H14.3155C16.5654 21 17.6903 21 18.5041 20.3646C19.3179 19.7292 19.5907 18.6379 20.1364 16.4552C20.9943 13.0234 21.4233 11.3075 20.5225 10.1538C19.6217 9 17.853 9 14.3155 9H9.68486C6.14745 9 4.37875 9 3.47791 10.1538C2.94912 10.831 2.87855 11.702 3.08398 13"
                                      stroke="#000000"
                                      strokeWidth="1.5"
                                      strokeLinecap="round"
                                    ></path>{" "}
                                  </g>
                                </svg>
                              </button>
                            </section>
                          </section>
                        </SwiperSlide>
                      );
                    })}
                </Swiper>
              )}
            </Swiper>
          </section>
          <hr className="border-none my-4" />
          <section id="drivers" className="w-full h-max p-2">
            <section className="flex items-center justify-between">
              <h1 className="text-nowrap font-bold text-black/75">راننده‌ها</h1>
              <p
                className="text-[12px] text-blue-500"
                onClick={() => setDriverState(!driverState)}
              >
                مشاهده همه
              </p>
            </section>
            <hr className="border-none my-1" />
            <Swiper className="" slidesPerView={2} spaceBetween={10}>
              {productsData?.filter(
                (product) =>
                  product.vip_state === false &&
                  product.category === "driver" &&
                  product.status === "sell",
              ).length === 0 ? (
                <section className="w-full h-37.5 flex items-center justify-center flex-col gap-3">
                  <img loading="lazy" decoding="async" src="/empty.png" className="w-17.5" />
                  <p className="text-sm text-black/50">
                    در حال حاضر راننده‌ای موجود نیست.{" "}
                  </p>
                  <button
                    className="text-sm w-23 h-10 bg-blue-400 text-black/75 rounded-xl border border-black/50"
                    onClick={() => setDriverState(!driverState)}
                  >
                    مشاهده همه
                  </button>
                </section>
              ) : (
                <Swiper className="" slidesPerView={2} spaceBetween={10}>
                  {productsData
                    ?.filter(
                      (product) =>
                        product.vip_state === false &&
                        product.category === "driver" &&
                        product.status === "sell",
                    )
                    .map((product) => {
                      let isPurchased = false;

                      if (teamData) {
                        switch (product.category) {
                          case "driver":
                            isPurchased = teamData.drivers.some(
                              (driver) =>
                                driver._id.toString() ===
                                product.driver.toString(),
                            );
                            break;
                          case "car":
                            isPurchased = teamData.cars.some(
                              (car) =>
                                car._id.toString() === product.car.toString(),
                            );
                            break;
                          default:
                            isPurchased = false;
                        }
                      }

                      return (
                        <SwiperSlide
                          className="relative w-1/2 h-max rounded-2xl overflow-hidden p-1 bg-white border border-black/50"
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: "2px",
                          }}
                        >
                          <section className="absolute top-2 left-2 flex items-center gap-1">
                            {!isPurchased && (
                              <p className="text-[10px] w-10 h-6 grid place-items-center bg-blue-400 rounded-lg z-50 border border-black/50">
                                ویژه
                              </p>
                            )}
                            {isPurchased === true && (
                              <p className="text-[10px] w-max px-2 h-6 grid place-items-center bg-green-400 rounded-lg z-50 border border-black/50">
                                خریداری شده
                              </p>
                            )}
                          </section>
                          <img
                            src={product.image}
                            className="w-full aspect-square object-center object-cover rounded-xl border border-black/50"
                          />
                          <hr className="border-none my-1" />
                          <section className="w-full h-max flex flex-col gap-1">
                            <h5 className="text-black text-sm truncate font-bold text-center">
                              {product.title}
                            </h5>
                            <hr className="border-dashed border-black/25 my-1" />
                            <section className="flex items-center justify-between">
                              {product.vip_state === true && (
                                <p className="text-sm text-black/75">
                                  {Number(product.vip_value).toLocaleString(
                                    "fa-IR",
                                  )}{" "}
                                  تومان
                                </p>
                              )}
                              {product.vip_state === false && (
                                <p className="text-sm text-black/75">
                                  {Number(product.coin).toLocaleString("fa-IR")}{" "}
                                  کوین
                                </p>
                              )}
                              <button
                                className={`text-sm border border-black/50 aspect-square h-10 rounded-xl text-black/75 flex items-center justify-center ${
                                  isPurchased
                                    ? "pointer-events-none bg-gray-400"
                                    : "bg-green-400"
                                }`}
                                onClick={() => {
                                  setSelectedItem(product._id);
                                  setAlertBox(true);
                                }}
                              >
                                <svg
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  className="size-6"
                                  xmlns="http://www.w3.org/2000/svg"
                                >
                                  <g
                                    id="SVGRepo_bgCarrier"
                                    strokeWidth="0"
                                  ></g>
                                  <g
                                    id="SVGRepo_tracerCarrier"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  ></g>
                                  <g id="SVGRepo_iconCarrier">
                                    {" "}
                                    <path
                                      d="M19.5 9.5L18.7896 6.89465C18.5157 5.89005 18.3787 5.38775 18.0978 5.00946C17.818 4.63273 17.4378 4.34234 17.0008 4.17152C16.5619 4 16.0413 4 15 4M4.5 9.5L5.2104 6.89465C5.48432 5.89005 5.62128 5.38775 5.90221 5.00946C6.18199 4.63273 6.56216 4.34234 6.99922 4.17152C7.43808 4 7.95872 4 9 4"
                                      stroke="#000000"
                                      strokeWidth="1.5"
                                    ></path>{" "}
                                    <path
                                      d="M9 4C9 3.44772 9.44772 3 10 3H14C14.5523 3 15 3.44772 15 4C15 4.55228 14.5523 5 14 5H10C9.44772 5 9 4.55228 9 4Z"
                                      stroke="#000000"
                                      strokeWidth="1.5"
                                    ></path>{" "}
                                    <path
                                      d="M8 13V17"
                                      stroke="#000000"
                                      strokeWidth="1.5"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    ></path>{" "}
                                    <path
                                      d="M16 13V17"
                                      stroke="#000000"
                                      strokeWidth="1.5"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    ></path>{" "}
                                    <path
                                      d="M12 13V17"
                                      stroke="#000000"
                                      strokeWidth="1.5"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    ></path>{" "}
                                    <path
                                      d="M3.864 16.4552C4.40967 18.6379 4.68251 19.7292 5.49629 20.3646C6.31008 21 7.435 21 9.68486 21H14.3155C16.5654 21 17.6903 21 18.5041 20.3646C19.3179 19.7292 19.5907 18.6379 20.1364 16.4552C20.9943 13.0234 21.4233 11.3075 20.5225 10.1538C19.6217 9 17.853 9 14.3155 9H9.68486C6.14745 9 4.37875 9 3.47791 10.1538C2.94912 10.831 2.87855 11.702 3.08398 13"
                                      stroke="#000000"
                                      strokeWidth="1.5"
                                      strokeLinecap="round"
                                    ></path>{" "}
                                  </g>
                                </svg>
                              </button>
                            </section>
                          </section>
                        </SwiperSlide>
                      );
                    })}
                </Swiper>
              )}
            </Swiper>
          </section>
          <hr className="border-none my-4" />
          <section id="cars" className="w-full h-max p-2">
            <section className="flex items-center justify-between">
              <h1 className="text-nowrap font-bold text-black/75">ماشین‌ها</h1>
              <p className="text-[12px] text-blue-500" onClick={() => setCarState(!carState)}>مشاهده همه</p>
            </section>
            <hr className="border-none my-1" />
            <Swiper className="" slidesPerView={2} spaceBetween={10}>
              {productsData?.filter(
                (product) =>
                  product.vip_state === false &&
                  product.category === "car" &&
                  product.status === "sell",
              ).length === 0 ? (
                <section className="w-full h-37.5 flex items-center justify-center flex-col gap-3">
                  <img loading="lazy" decoding="async" src="/empty.png" className="w-17.5" />
                  <p className="text-sm text-black/50">
                    در حال حاضر ماشینی موجود نیست.
                  </p>
                  <button
                    className="text-sm w-23 h-10 bg-blue-400 text-black/75 rounded-xl border border-black/50"
                    onClick={() => setCarState(!carState)}
                  >
                    مشاهده همه
                  </button>
                </section>
              ) : (
                <Swiper className="" slidesPerView={2} spaceBetween={10}>
                  {productsData
                    ?.filter(
                      (product) =>
                        product.vip_state === false &&
                        product.category === "car" &&
                        product.status === "sell",
                    )
                    .map((product) => {
                      let isPurchased = false;

                      if (teamData) {
                        switch (product.category) {
                          case "driver":
                            isPurchased = teamData.drivers.some(
                              (driver) =>
                                driver._id.toString() ===
                                product.driver.toString(),
                            );
                            break;
                          case "car":
                            isPurchased = teamData.cars.some(
                              (car) =>
                                car._id.toString() === product.car.toString(),
                            );
                            break;
                          default:
                            isPurchased = false;
                        }
                      }

                      return (
                        <SwiperSlide
                          className="relative w-1/2 h-max rounded-2xl overflow-hidden p-1 bg-white border border-black/50"
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: "2px",
                          }}
                        >
                          <section className="absolute top-2 left-2 flex items-center gap-1">
                            {!isPurchased && (
                              <p className="text-[10px] w-10 h-6 grid place-items-center bg-blue-400 rounded-lg z-50 border border-black/50">
                                ویژه
                              </p>
                            )}
                            {isPurchased === true && (
                              <p className="text-[10px] w-max px-2 h-6 grid place-items-center bg-green-400 rounded-lg z-50 border border-black/50">
                                خریداری شده
                              </p>
                            )}
                          </section>
                          <img
                            src={product.image}
                            className="w-full aspect-square object-center object-cover rounded-xl border border-black/50"
                          />
                          <hr className="border-none my-1" />
                          <section className="w-full h-max flex flex-col gap-1">
                            <h5 className="text-black text-sm truncate font-bold text-center">
                              {product.title}
                            </h5>
                            <hr className="border-dashed border-black/25 my-1" />
                            <section className="flex items-center justify-between">
                              {product.vip_state === true && (
                                <p className="text-sm text-black/75">
                                  {Number(product.vip_value).toLocaleString(
                                    "fa-IR",
                                  )}{" "}
                                  تومان
                                </p>
                              )}
                              {product.vip_state === false && (
                                <p className="text-sm text-black/75">
                                  {Number(product.coin).toLocaleString("fa-IR")}{" "}
                                  کوین
                                </p>
                              )}
                              <button
                                className={`text-sm border border-black/50 aspect-square h-10 rounded-xl text-black/75 flex items-center justify-center ${
                                  isPurchased
                                    ? "pointer-events-none bg-gray-400"
                                    : "bg-green-400"
                                }`}
                                onClick={() => {
                                  setSelectedItem(product._id);
                                  setAlertBox(true);
                                }}
                              >
                                <svg
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  className="size-6"
                                  xmlns="http://www.w3.org/2000/svg"
                                >
                                  <g
                                    id="SVGRepo_bgCarrier"
                                    strokeWidth="0"
                                  ></g>
                                  <g
                                    id="SVGRepo_tracerCarrier"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  ></g>
                                  <g id="SVGRepo_iconCarrier">
                                    {" "}
                                    <path
                                      d="M19.5 9.5L18.7896 6.89465C18.5157 5.89005 18.3787 5.38775 18.0978 5.00946C17.818 4.63273 17.4378 4.34234 17.0008 4.17152C16.5619 4 16.0413 4 15 4M4.5 9.5L5.2104 6.89465C5.48432 5.89005 5.62128 5.38775 5.90221 5.00946C6.18199 4.63273 6.56216 4.34234 6.99922 4.17152C7.43808 4 7.95872 4 9 4"
                                      stroke="#000000"
                                      strokeWidth="1.5"
                                    ></path>{" "}
                                    <path
                                      d="M9 4C9 3.44772 9.44772 3 10 3H14C14.5523 3 15 3.44772 15 4C15 4.55228 14.5523 5 14 5H10C9.44772 5 9 4.55228 9 4Z"
                                      stroke="#000000"
                                      strokeWidth="1.5"
                                    ></path>{" "}
                                    <path
                                      d="M8 13V17"
                                      stroke="#000000"
                                      strokeWidth="1.5"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    ></path>{" "}
                                    <path
                                      d="M16 13V17"
                                      stroke="#000000"
                                      strokeWidth="1.5"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    ></path>{" "}
                                    <path
                                      d="M12 13V17"
                                      stroke="#000000"
                                      strokeWidth="1.5"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    ></path>{" "}
                                    <path
                                      d="M3.864 16.4552C4.40967 18.6379 4.68251 19.7292 5.49629 20.3646C6.31008 21 7.435 21 9.68486 21H14.3155C16.5654 21 17.6903 21 18.5041 20.3646C19.3179 19.7292 19.5907 18.6379 20.1364 16.4552C20.9943 13.0234 21.4233 11.3075 20.5225 10.1538C19.6217 9 17.853 9 14.3155 9H9.68486C6.14745 9 4.37875 9 3.47791 10.1538C2.94912 10.831 2.87855 11.702 3.08398 13"
                                      stroke="#000000"
                                      strokeWidth="1.5"
                                      strokeLinecap="round"
                                    ></path>{" "}
                                  </g>
                                </svg>
                              </button>
                            </section>
                          </section>
                        </SwiperSlide>
                      );
                    })}
                </Swiper>
              )}
            </Swiper>
          </section>
          <hr className="border-none my-4" />
          <section id="coin" className="w-full h-max p-2 relative">
            <h1 className="text-nowrap font-bold text-black/75">سکه</h1>
            <hr className="border-none my-1" />
            <Swiper className="relative" slidesPerView={2} spaceBetween={10}>
              {productsData
                .filter(
                  (product) =>
                    product.category === "coin" && product.vip_state === true,
                )
                .map((product) => {
                  let isPurchased = false;

                  if (teamData) {
                    switch (product.category) {
                      case "driver":
                        isPurchased = teamData.drivers.some(
                          (driver) =>
                            driver._id.toString() === product.driver.toString(),
                        );
                        break;
                      case "car":
                        isPurchased = teamData.cars.some(
                          (car) =>
                            car._id.toString() === product.car.toString(),
                        );
                        break;
                      default:
                        isPurchased = false;
                    }
                  }
                  return (
                    <SwiperSlide
                      className="relative w-1/2 h-max rounded-2xl overflow-hidden p-1 bg-white border border-black/50"
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "2px",
                      }}
                    >
                      <img
                        src={product.image}
                        className="w-full aspect-square object-center object-cover rounded-xl border border-black/50"
                      />
                      <hr className="border-none my-1" />
                      <section className="w-full h-max flex flex-col gap-1">
                        <h5 className="text-black text-sm truncate flex object-center justify-between">
                          <p className="font-bold">{product.title}</p>
                          <p>
                            {Number(product.coin).toLocaleString("fa-IR")} کوین
                          </p>
                        </h5>
                        <hr className="border-dashed border-black/25 my-1" />
                        <section className="flex items-center justify-between">
                          {product.vip_state === true && (
                            <p className="text-sm text-black/75">
                              {Number(product.vip_value).toLocaleString(
                                "fa-IR",
                              )}{" "}
                              تومان
                            </p>
                          )}
                          <button
                            className={`text-sm border border-black/50 aspect-square h-10 rounded-xl text-black/75 flex items-center justify-center ${
                              isPurchased
                                ? "pointer-events-none bg-gray-400"
                                : "bg-green-400"
                            }`}
                            onClick={() => {
                              setSelectedItem(product._id);
                              setAlertBox(true);
                            }}
                          >
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              className="size-6"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <g id="SVGRepo_bgCarrier" strokeWidth="0"></g>
                              <g
                                id="SVGRepo_tracerCarrier"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              ></g>
                              <g id="SVGRepo_iconCarrier">
                                {" "}
                                <path
                                  d="M19.5 9.5L18.7896 6.89465C18.5157 5.89005 18.3787 5.38775 18.0978 5.00946C17.818 4.63273 17.4378 4.34234 17.0008 4.17152C16.5619 4 16.0413 4 15 4M4.5 9.5L5.2104 6.89465C5.48432 5.89005 5.62128 5.38775 5.90221 5.00946C6.18199 4.63273 6.56216 4.34234 6.99922 4.17152C7.43808 4 7.95872 4 9 4"
                                  stroke="#000000"
                                  strokeWidth="1.5"
                                ></path>{" "}
                                <path
                                  d="M9 4C9 3.44772 9.44772 3 10 3H14C14.5523 3 15 3.44772 15 4C15 4.55228 14.5523 5 14 5H10C9.44772 5 9 4.55228 9 4Z"
                                  stroke="#000000"
                                  strokeWidth="1.5"
                                ></path>{" "}
                                <path
                                  d="M8 13V17"
                                  stroke="#000000"
                                  strokeWidth="1.5"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                ></path>{" "}
                                <path
                                  d="M16 13V17"
                                  stroke="#000000"
                                  strokeWidth="1.5"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                ></path>{" "}
                                <path
                                  d="M12 13V17"
                                  stroke="#000000"
                                  strokeWidth="1.5"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                ></path>{" "}
                                <path
                                  d="M3.864 16.4552C4.40967 18.6379 4.68251 19.7292 5.49629 20.3646C6.31008 21 7.435 21 9.68486 21H14.3155C16.5654 21 17.6903 21 18.5041 20.3646C19.3179 19.7292 19.5907 18.6379 20.1364 16.4552C20.9943 13.0234 21.4233 11.3075 20.5225 10.1538C19.6217 9 17.853 9 14.3155 9H9.68486C6.14745 9 4.37875 9 3.47791 10.1538C2.94912 10.831 2.87855 11.702 3.08398 13"
                                  stroke="#000000"
                                  strokeWidth="1.5"
                                  strokeLinecap="round"
                                ></path>{" "}
                              </g>
                            </svg>
                          </button>
                        </section>
                      </section>
                    </SwiperSlide>
                  );
                })}
            </Swiper>
          </section>
        </section>
      )}
      <hr className="border-none my-8.5" />
    </div>
  );
};

export default Shop;
