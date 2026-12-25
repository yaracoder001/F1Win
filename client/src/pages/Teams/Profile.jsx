import React from "react";
import { useState } from "react";
import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { jwtDecode } from "jwt-decode";
import CustomDrawer from "../../components/CustomDrawer";

const Profile = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const teamToken = localStorage.getItem("teamToken");
  const [teamData, setTeamData] = useState(null);
  const [selectedDriverId, setSelectedDriverId] = useState("");
  const [selectedCarId, setSelectedCarId] = useState("");
  const [upgradeDriverValue, setUpgradeDriverValue] = useState(0);
  const [upgradeCarValue, setUpgradeCarValue] = useState(0);
  const [upgradeDriverStata, setUpgradeDriverState] = useState(false);
  const [upgradeCarStata, setUpgradeCarState] = useState(false);
  const [moreOption, setMoreOption] = useState(null);
  const [sellDrawer, setSellDrawer] = useState(false);
  const [sellItem, setSellItem] = useState(null); // { type: 'driver'|'car', id, name, image, defaultPrice }
  const [sellPrice, setSellPrice] = useState("");

  const [notif, setNotif] = useState(null);
  const [notifState, setNotifState] = useState(false);

  useEffect(() => {
    document.title = "پروفایل | فرمول برنده";
    if (!teamToken) {
      navigate("/login");
      return;
    }

    const fetchTeamData = async () => {
      try {
        const decode = jwtDecode(teamToken);
        const teamId = decode.teamId;
        const response = await axios.post("/api/auth/my-team", { teamId });
        if (response.data) {
          setTeamData(response.data.team);
        }
      } catch (err) {
        console.table([err]);
      }
    };

    fetchTeamData();
  }, [teamToken]);

  const upgradeDriver = async () => {
    try {
      const decode = jwtDecode(teamToken);
      const teamId = decode.teamId;
      const response = await axios.post("/api/team/driver-upgrade", {
        driverId: selectedDriverId,
        teamId,
        upgradeValue: upgradeDriverValue,
      });

      if (response.data.message === "راننده با موفقیت ارتقا یافت.") {
        setNotif("راننده با موفقیت ارتقا یافت");
        setNotifState(true);
        setTimeout(() => {
          setNotif("");
          setNotifState(false);
          window.location.reload();
        }, 2900);
      } else {
        setNotif(response.data.message);
        setNotifState(true);
        setTimeout(() => {
          setNotif("");
          setNotifState(false);
        }, 2900);
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message;
      setNotif(msg);
      setNotifState(true);
      setTimeout(() => {
        setNotif("");
        setNotifState(false);
      }, 2900);
    }
  };

  const setFirstDriver = async () => {
    try {
      const decode = jwtDecode(teamToken);
      const teamId = decode.teamId;
      const response = await axios.post("/api/team/first-driver", {
        driverId: selectedDriverId,
        teamId,
      });

      if (response.data.message === "راننده اول با موفقیت انتخاب شد") {
        setNotif("راننده اول با موفقیت انتخاب شد");
        setNotifState(true);
        setTimeout(() => {
          setNotif("");
          setNotifState(false);
          window.location.reload();
        }, 2900);
      } else {
        setNotif(response.data.message);
        setNotifState(true);
        setTimeout(() => {
          setNotif("");
          setNotifState(false);
        }, 2900);
      }
    } catch (err) {
      console.log(err.message);
    }
  };

  const setSecondDriver = async () => {
    try {
      const decode = jwtDecode(teamToken);
      const teamId = decode.teamId;
      const response = await axios.post("/api/team/second-driver", {
        driverId: selectedDriverId,
        teamId,
      });

      if (response.data.message === "راننده دوم با موفقیت انتخاب شد") {
        setNotif("راننده دوم با موفقیت انتخاب شد");
        setNotifState(true);
        setTimeout(() => {
          setNotif("");
          setNotifState(false);
          window.location.reload();
        }, 2900);
      } else {
        setNotif(response.data.message);
        setNotifState(true);
        setTimeout(() => {
          setNotif("");
          setNotifState(false);
        }, 2900);
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message;
      setNotif(msg);
      setNotifState(true);
      setTimeout(() => {
        setNotif("");
        setNotifState(false);
      }, 2900);
    }
  };

  const setCurrentCar = async (carId) => {
    try {
      const decode = jwtDecode(teamToken);
      const teamId = decode.teamId;

      const response = await axios.post("/api/team/current-car", {
        carId,
        teamId,
      });

      if (response.data.message === "ماشین انتخابی با موفقیت ست شد") {
        setNotif("ماشین انتخابی با موفقیت ست شد");
        setNotifState(true);
        setTimeout(() => {
          setNotif("");
          setNotifState(false);
          window.location.reload();
        }, 2900);
      } else {
        setNotif(response.data.message);
        setNotifState(true);
        setTimeout(() => {
          setNotif("");
          setNotifState(false);
        }, 2900);
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message;
      setNotif(msg);
      setNotifState(true);
      setTimeout(() => {
        setNotif("");
        setNotifState(false);
      }, 2900);
    }
  };

  const upgradeCar = async () => {
    try {
      const decode = jwtDecode(teamToken);
      const teamId = decode.teamId;
      const response = await axios.post("/api/team/upgrade-car", {
        teamId,
        carId: selectedCarId,
        upgradeValue: upgradeCarValue,
      });

      if (response.data.message === "ماشین با موفقیت ارتقاء یافت") {
        setNotif("ماشین با موفقیت ارتقاء یافت");
        setNotifState(true);
        setTimeout(() => {
          setNotif("");
          setNotifState(false);
          window.location.reload();
        }, 2900);
      } else {
        setNotif(response.data.message);
        setNotifState(true);
        setTimeout(() => {
          setNotif("");
          setNotifState(false);
        }, 2900);
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message;
      setNotif(msg);
      setNotifState(true);
      setTimeout(() => {
        setNotif("");
        setNotifState(false);
      }, 2900);
    }
  };

  // باز کردن فرم فروش
  const openSellDrawer = (type, item) => {
    setSellItem({
      type,
      id: item._id,
      name: type === "driver" ? item.fullname : item.name,
      image: item.image,
    });

    setSellPrice("");
    setMoreOption(null);
    setSellDrawer(true);
  };

  // ثبت فرم فروش
  const handleSellSubmit = async (e) => {
    e.preventDefault();

    if (!sellItem) return;

    const price = Number(sellPrice);

    if (!Number.isFinite(price) || price <= 0) {
      setNotif("قیمت وارد شده معتبر نیست");
      setNotifState(true);
      return;
    }

    try {
      const decoded = jwtDecode(teamToken);
      const teamId = decoded.teamId;

      const response = await axios.post("/api/market/sell", {
        teamId,
        itemType: sellItem.type,
        itemId: sellItem.id,
        price,
      });

      setNotif(response.data.message || "آیتم با موفقیت برای فروش ثبت شد");
      setNotifState(true);

      setSellDrawer(false);
      setSellItem(null);
      setSellPrice("");
    } catch (error) {
      setNotif(
        error.response?.data?.message ||
          error.message ||
          "خطا در ثبت آیتم برای فروش",
      );
      setNotifState(true);
    }
  };

  return (
    <div className="first-load p-2">
      {notifState && notif !== "" && (
        <section
          className={`notif fixed left-1/2 -translate-x-1/2 w-60 h-12 z-[999] rounded-2xl border border-black/50 flex items-center justify-center overflow-hidden text-black ${notif === "راننده با موفقیت ارتقا یافت" || notif === "ماشین انتخابی با موفقیت ست شد" || notif === "راننده اول با موفقیت انتخاب شد" || notif === "راننده دوم با موفقیت انتخاب شد" || notif === "ماشین با موفقیت ارتقاء یافت" ? "bg-green-400" : "bg-yellow-300"}`}
        >
          <p className="text-[12px]">{notif}</p>
          <section className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-1 bg-white ring ring-black/50">
            <section className="timeline absolute h-full top-1/2 -translate-y-1/2 left-0 origin-left"></section>
          </section>
        </section>
      )}

      {/* کشوی فروش ماشین یا راننده */}
      <CustomDrawer
        open={sellDrawer}
        onClose={() => setSellDrawer(false)}
        title={
          sellItem?.type === "driver"
            ? "فروش راننده در فروشگاه"
            : "فروش ماشین در فروشگاه"
        }
        zIndex="z-[2000]"
      >
        {sellItem && (
          <form onSubmit={handleSellSubmit} className="flex flex-col gap-3">
            <section className="flex items-center gap-3 bg-gray-100 border border-black/30 rounded-2xl p-2">
              <img
                src={sellItem.image}
                alt={sellItem.name}
                className="w-16 h-16 object-cover object-top rounded-xl border border-black/30 bg-white shrink-0"
              />
              <section className="flex flex-col min-w-0">
                <h3 className="text-sm font-bold text-black/80 truncate">
                  {sellItem.name}
                </h3>
                <p className="text-[11px] text-black/55 mt-0.5">
                  پس از تایید، این آیتم با قیمت دلخواه شما در فروشگاه نمایش داده
                  می‌شود.
                </p>
              </section>
            </section>
            <label className="flex flex-col gap-1 text-xs font-bold text-black/75">
              <span>قیمت فروش (کوین):</span>
              <input
                type="number"
                min="1"
                value={sellPrice}
                onChange={(e) => setSellPrice(e.target.value)}
                placeholder="مثلاً 2500"
                className="outline-0 border border-black/50 w-full h-11 bg-gray-100 text-center rounded-xl text-sm"
                required
              />
            </label>
            <section className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSellDrawer(false)}
                className="h-11 border border-black/50 rounded-2xl bg-red-400 text-sm font-bold"
              >
                انصراف
              </button>
              <button
                type="submit"
                className="h-11 border border-black/50 rounded-2xl bg-lime-400 text-sm font-bold"
              >
                ثبت برای فروش
              </button>
            </section>
          </form>
        )}
      </CustomDrawer>

      <section
        className={`w-screen h-screen fixed top-0 left-0 bg-black/25 backdrop-blur-sm z-[1000] ${upgradeDriverStata ? "opacity-100" : "pointer-events-none opacity-0"}`}
      >
        <section
          className={`absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 w-2/3 h-max border border-black/50 rounded-3xl p-2 bg-white text-center flex flex-col gap-3 ${!upgradeDriverStata && "top-full"}`}
        >
          <h2 className="font-bold text-black/75">ارتقاء راننده</h2>
          <p className="text-sm">
            آیا از ارتقاء راننده با ارزش{" "}
            <span className="text-red-600">
              {Number(upgradeDriverValue).toLocaleString("fa-IR")} کوین
            </span>{" "}
            اطمینان دارید؟
          </p>
          <section className="flex items-center gap-1.5">
            <button
              className="bg-red-400 w-full h-11 border border-black/50 rounded-2xl text-sm"
              onClick={() => setUpgradeDriverState(false)}
            >
              خیر - انصراف
            </button>
            <button
              className="bg-green-400 w-full h-11 border border-black/50 rounded-2xl text-sm"
              onClick={() => {
                upgradeDriver();
                setUpgradeDriverState(false);
              }}
            >
              بله - ارتقاء
            </button>
          </section>
        </section>
      </section>
      <section
        className={`w-screen h-screen fixed top-0 left-0 bg-black/25 backdrop-blur-sm z-[1000] ${upgradeCarStata ? "opacity-100" : "pointer-events-none opacity-0"}`}
      >
        <section
          className={`absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 w-2/3 h-max border border-black/50 rounded-3xl p-2 bg-white text-center flex flex-col gap-3 ${!upgradeCarStata && "top-full"}`}
        >
          <h2 className="font-bold text-black/75">ارتقاء ماشین</h2>
          <p className="text-sm">
            آیا از ارتقاء راننده با ارزش{" "}
            <span className="text-red-600">
              {Number(upgradeCarValue).toLocaleString("fa-IR")} کوین
            </span>{" "}
            اطمینان دارید؟
          </p>
          <section className="flex items-center gap-1.5">
            <button
              className="bg-red-400 w-full h-11 border border-black/50 rounded-2xl text-sm"
              onClick={() => setUpgradeCarState(false)}
            >
              خیر - انصراف
            </button>
            <button
              className="bg-green-400 w-full h-11 border border-black/50 rounded-2xl text-sm"
              onClick={() => {
                upgradeCar();
                setUpgradeCarState(false);
              }}
            >
              بله - ارتقاء
            </button>
          </section>
        </section>
      </section>
      {teamData && (
        <section className="border border-black/50 border-dashed p-1 rounded-2xl bg-white overflow-hidden">
          <section className="flex items-center justify-between">
            <section className="w-max">
              <h1 className="flex items-center gap-1 text-lg font-bold text-[#444]">
                {teamData.logo && (
                  <img
                    src={teamData.logo}
                    alt={teamData.team_name}
                    className="w-7 p-0.5 bg-black/50 rounded-full"
                  />
                )}
                {teamData.team_name}
              </h1>
            </section>
            <section className="flex gap-1">
              <section className="text-sm h-8 py-1 flex items-center justify-center gap-1 px-2 border border-black/50 rounded-xl bg-green-600/50 backdrop-blur-sm">
                <img
                  loading="lazy"
                  decoding="async"
                  src="/wallet.png"
                  className="w-5"
                />
                {Number(teamData.wallet).toLocaleString("fa-IR")}{" "}
                <span className="text-[10px]">تومان</span>
              </section>
              <section className="h-8 py-1 text-sm flex items-center justify-center gap-1 px-2 border border-black/50 rounded-xl bg-blue-600/50 backdrop-blur-sm">
                <img
                  loading="lazy"
                  decoding="async"
                  src="/coin.png"
                  className="w-5"
                />
                {Number(teamData.coin).toLocaleString("fa-IR")}
                <span className="text-[10px]">کوین</span>
              </section>
            </section>
          </section>

          <hr className="border-none my-3" />

          <section className="flex items-end justify-between">
            <section className="flex">
              {teamData.first_driver && (
                <section className="relative w-max h-max">
                  <img
                    src={teamData.first_driver.image}
                    alt={teamData.first_driver.fullname}
                    className="w-25 aspect-2/3 object-cover object-top rounded-b-4xl"
                  />
                  <p className="absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 w-6 aspect-square border border-black/50 border-dashed bg-blue-400 rounded-full grid place-items-center text-sm">
                    ۱
                  </p>
                </section>
              )}
              {teamData.second_driver && (
                <section className="relative w-max h-max -mr-12.5">
                  <img
                    src={teamData.second_driver.image}
                    alt={teamData.second_driver.fullname}
                    className="w-25 aspect-2/3 object-cover object-top rounded-b-4xl"
                  />
                  <p className="absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 w-6 aspect-square border border-black/50 border-dashed bg-blue-400 rounded-full grid place-items-center text-sm">
                    ۲
                  </p>
                </section>
              )}
            </section>

            {teamData.current_car && (
              <section className="w-1/2">
                <img
                  src={teamData.current_car.image}
                  alt={teamData.current_car.name}
                  className="w-full object-cover aspect-4/1 object-right rounded-bl-xl"
                />
              </section>
            )}
          </section>
        </section>
      )}

      <hr className="border-none my-3" />

      <section>
        <h2 className="font-bold text-black/75">راننده‌ها</h2>
        {teamData && (
          <section className="grid grid-cols-2 gap-2">
            {teamData.drivers
              .sort((a, b) => b.level - a.level)
              .map((driver) => {
                let levelUpgradeValue;

                switch (driver.level) {
                  case 1:
                    levelUpgradeValue = 1000;
                    break;
                  case 2:
                    levelUpgradeValue = 2000;
                    break;
                  case 3:
                    levelUpgradeValue = 3000;
                    break;
                  case 4:
                    levelUpgradeValue = 5000;
                    break;
                  case 5:
                    levelUpgradeValue = 8000;
                    break;
                  case 6:
                    levelUpgradeValue = 12000;
                    break;
                  case 7:
                    levelUpgradeValue = 18000;
                    break;
                  case 8:
                    levelUpgradeValue = 27000;
                    break;
                  case 9:
                    levelUpgradeValue = 40000;
                    break;
                }
                return (
                  <section className="bg-white p-2 rounded-3xl border border-black/50 overflow-hidden relative">
                    <section
                      className={`absolute border border-black/50 w-20 h-max bg-gray-200 rounded-xl p-1 text-xs right-2 z-10 origin-top-right ${
                        moreOption === driver._id
                          ? "opacity-100 top-11 scale-100"
                          : "opacity-0 pointer-events-none top-0 scale-0"
                      }`}
                    >
                      <p
                        className={`w-full flex items-center justify-between ${teamData.first_driver && teamData.first_driver?._id === driver._id && "text-green-600 pointer-events-none"} ${teamData.second_driver && teamData.second_driver?._id === driver._id && "text-red-600 pointer-events-none"}`}
                        onClick={() => {
                          setFirstDriver();
                        }}
                      >
                        راننده اول
                        {teamData.first_driver &&
                          teamData.first_driver?._id === driver._id && (
                            <img
                              loading="lazy"
                              decoding="async"
                              src="/check.svg"
                              className="size-4"
                            />
                          )}
                      </p>
                      <hr className="border-black/25 my-1" />
                      <p
                        className={`w-full flex items-center justify-between ${teamData.second_driver && teamData.second_driver?._id === driver._id && "text-green-600 pointer-events-none"} ${teamData.first_driver && teamData.first_driver?._id === driver._id && "text-red-600 pointer-events-none"}`}
                        onClick={() => {
                          setSecondDriver();
                        }}
                      >
                        راننده دوم
                        {teamData.second_driver &&
                          teamData.second_driver?._id === driver._id && (
                            <img
                              loading="lazy"
                              decoding="async"
                              src="/check.svg"
                              className="size-4"
                            />
                          )}
                      </p>
                      <hr className="border-black/25 my-1" />
                      <p
                        className="cursor-pointer text-red-600 font-bold"
                        onClick={() => openSellDrawer("driver", driver)}
                      >
                        فروش
                      </p>
                    </section>
                    <section
                      className="absolute top-2 right-2 bg-yellow-400 border border-black/50 rounded-full w-8 aspect-square grid place-items-center z-10"
                      onClick={() => {
                        if (moreOption === driver._id) {
                          setMoreOption(null);
                        } else {
                          setMoreOption(driver._id);
                          setSelectedDriverId(driver._id);
                        }
                      }}
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="#000000"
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
                          {" "}
                          <title></title>{" "}
                          <g id="Complete">
                            {" "}
                            <g id="F-More">
                              {" "}
                              <path
                                d="M8,12a2,2,0,1,1-2-2A2,2,0,0,1,8,12Zm10-2a2,2,0,1,0,2,2A2,2,0,0,0,18,10Zm-6,0a2,2,0,1,0,2,2A2,2,0,0,0,12,10Z"
                                id="Horizontal"
                              ></path>{" "}
                            </g>{" "}
                          </g>{" "}
                        </g>
                      </svg>
                    </section>
                    {driver.level < 10 && (
                      <section
                        className="w-8 aspect-square border border-black/50 rounded-full grid place-items-center bg-green-400 absolute top-2 left-15 z-10"
                        onClick={() => {
                          setSelectedDriverId(driver._id);
                          setUpgradeDriverValue(levelUpgradeValue);
                          setUpgradeDriverState(true);
                        }}
                      >
                        <svg
                          fill="#000000"
                          className="size-5"
                          version="1.1"
                          id="XMLID_122_"
                          xmlns="http://www.w3.org/2000/svg"
                          xmlnsXlink="http://www.w3.org/1999/xlink"
                          viewBox="0 0 24 24"
                          enableBackground="new 0 0 24 24"
                          xmlSpace="preserve"
                        >
                          <g id="SVGRepo_bgCarrier" strokeWidth="0"></g>
                          <g
                            id="SVGRepo_tracerCarrier"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          ></g>
                          <g id="SVGRepo_iconCarrier">
                            {" "}
                            <g id="upgrade">
                              {" "}
                              <g>
                                {" "}
                                <path d="M12,24C5.4,24,0,18.6,0,12S5.4,0,12,0s12,5.4,12,12S18.6,24,12,24z M12,2C6.5,2,2,6.5,2,12s4.5,10,10,10s10-4.5,10-10 S17.5,2,12,2z M13,18h-2V9.4l-3.3,3.3l-1.4-1.4L12,5.6l5.7,5.7l-1.4,1.4L13,9.4V18z"></path>{" "}
                              </g>{" "}
                            </g>{" "}
                          </g>
                        </svg>
                      </section>
                    )}
                    <section
                      dir="ltr"
                      className="text-sm px-2 w-12.5 h-8 border border-black/50 rounded-full flex items-center justify-center gap-1 bg-purple-400 absolute top-2 left-2 z-10"
                    >
                      {Number(driver.level).toLocaleString("fa-IR")}
                      <span className="text-[10px]">LVL</span>
                    </section>
                    <section className="relative">
                      {teamData.second_driver &&
                        teamData.second_driver?._id === driver._id && (
                          <p className="absolute z-50 top-2/5 left-1/2 -translate-x-1/2 w-5 aspect-square rounded-full border border-black/50 text-xs bg-radial from-lime-200 to-lime-400 flex items-center justify-center">
                            ۲
                          </p>
                        )}
                      {teamData.first_driver &&
                        teamData.first_driver?._id === driver._id && (
                          <p className="absolute z-50 top-2/5 left-1/2 -translate-x-1/2 w-5 aspect-square rounded-full border border-black/50 text-xs bg-radial from-lime-200 to-lime-400 flex items-center justify-center">
                            ۱
                          </p>
                        )}
                      <img
                        src={driver.image}
                        alt={driver.fullname}
                        className="w-full aspect-2/3 object-cover object-top rounded-3xl"
                      />
                      <section className="absolute -bottom-0.5 w-[102%] h-2/3 bg-linear-to-b from-white/0 via-white to-white"></section>
                    </section>
                    <section className="absolute bottom-2 w-full left-1/2 -translate-x-1/2 flex flex-col gap-1">
                      <h2 className="text-sm text-center font-bold text-black/75">
                        {driver.fullname}
                      </h2>
                      <section className="text-[12px] text-black/50 grid grid-cols-2 text-center gap-y-1">
                        <p>ملیت: {driver.nationality}</p>
                        <p>سن: {Number(driver.age).toLocaleString("fa-IR")}</p>
                        <p>
                          سرعت: {Number(driver.pace).toLocaleString("fa-IR")}
                        </p>
                        <p>
                          ثبات:{" "}
                          {Number(driver.consistency).toLocaleString("fa-IR")}
                        </p>
                        <p>
                          انفجاری:{" "}
                          {Number(driver.start_skill).toLocaleString("fa-IR")}
                        </p>
                        <p>
                          واکنش:{" "}
                          {Number(driver.reaction).toLocaleString("fa-IR")}
                        </p>
                        <p>
                          مقاومت:{" "}
                          {Number(driver.pressure_resistance).toLocaleString(
                            "fa-IR",
                          )}
                        </p>
                        <p>
                          نرخ‌اشتباه:{" "}
                          {Number(driver.error_rate).toLocaleString("fa-IR")}
                        </p>
                      </section>
                    </section>
                  </section>
                );
              })}
          </section>
        )}
      </section>

      <hr className="border-none my-4" />

      <section>
        <h2 className="font-bold text-black/75">ماشین‌ها</h2>
        {teamData && (
          <section className="grid grid-cols-2">
            {teamData.cars.map((car) => {
              let levelUpgradeValue;

              switch (car.level) {
                case 1:
                  levelUpgradeValue = 1500;
                  break;
                case 2:
                  levelUpgradeValue = 3000;
                  break;
                case 3:
                  levelUpgradeValue = 4500;
                  break;
                case 4:
                  levelUpgradeValue = 7500;
                  break;
                case 5:
                  levelUpgradeValue = 12000;
                  break;
                case 6:
                  levelUpgradeValue = 18000;
                  break;
                case 7:
                  levelUpgradeValue = 27000;
                  break;
                case 8:
                  levelUpgradeValue = 27000;
                  break;
                case 9:
                  levelUpgradeValue = 40500;
                  break;
              }
              return (
                <section className="border border-black/50 rounded-3xl p-2 bg-white relative">
                  <section className="flex justify-end gap-0.5 pb-2">
                    <section
                      className={`absolute  border border-black/50 w-20 h-max bg-gray-200 rounded-xl p-1 text-[12px] text-center right-2 z-10 origin-top-right ${
                        moreOption === car._id
                          ? "opacity-100 top-11 scale-100"
                          : "opacity-0 pointer-events-none top-0 scale-0"
                      }`}
                    >
                      <p
                        onClick={() => {
                          setSelectedCarId(car._id);
                          setCurrentCar(car._id);
                        }}
                      >
                        ماشین اصلی
                      </p>
                      <hr className="border-black/25 my-1" />
                      <p
                        className="cursor-pointer text-red-600 font-bold"
                        onClick={() => openSellDrawer("car", car)}
                      >
                        فروش
                      </p>
                    </section>
                    <section
                      className="absolute top-2 right-2 bg-yellow-400 border border-black/50 rounded-full w-8 aspect-square grid place-items-center z-10"
                      onClick={() => {
                        if (moreOption === car._id) {
                          setMoreOption(null);
                        } else {
                          setMoreOption(car._id);
                        }
                      }}
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="#000000"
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
                          {" "}
                          <title></title>{" "}
                          <g id="Complete">
                            {" "}
                            <g id="F-More">
                              {" "}
                              <path
                                d="M8,12a2,2,0,1,1-2-2A2,2,0,0,1,8,12Zm10-2a2,2,0,1,0,2,2A2,2,0,0,0,18,10Zm-6,0a2,2,0,1,0,2,2A2,2,0,0,0,12,10Z"
                                id="Horizontal"
                              ></path>{" "}
                            </g>{" "}
                          </g>{" "}
                        </g>
                      </svg>
                    </section>
                    <section className="flex items-center gap-1">
                      {car.level < 10 && (
                        <section
                          className="flex items-center justify-center w-8 aspect-square border border-black/50 bg-green-400 rounded-full"
                          onClick={() => {
                            setUpgradeCarValue(levelUpgradeValue);
                            setSelectedCarId(car._id);
                            setUpgradeCarState(true);
                          }}
                        >
                          <svg
                            fill="#000000"
                            className="size-5"
                            version="1.1"
                            id="XMLID_122_"
                            xmlns="http://www.w3.org/2000/svg"
                            xmlnsXlink="http://www.w3.org/1999/xlink"
                            viewBox="0 0 24 24"
                            enableBackground="new 0 0 24 24"
                            xmlSpace="preserve"
                          >
                            <g id="SVGRepo_bgCarrier" strokeWidth="0"></g>
                            <g
                              id="SVGRepo_tracerCarrier"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            ></g>
                            <g id="SVGRepo_iconCarrier">
                              {" "}
                              <g id="upgrade">
                                {" "}
                                <g>
                                  {" "}
                                  <path d="M12,24C5.4,24,0,18.6,0,12S5.4,0,12,0s12,5.4,12,12S18.6,24,12,24z M12,2C6.5,2,2,6.5,2,12s4.5,10,10,10s10-4.5,10-10 S17.5,2,12,2z M13,18h-2V9.4l-3.3,3.3l-1.4-1.4L12,5.6l5.7,5.7l-1.4,1.4L13,9.4V18z"></path>{" "}
                                </g>{" "}
                              </g>{" "}
                            </g>
                          </svg>
                        </section>
                      )}
                      <section
                        className="text-sm w-12.5 border border-black/50 rounded-full h-8 flex items-center justify-center gap-1 bg-purple-400"
                        dir="ltr"
                      >
                        {Number(car.level).toLocaleString("fa-IR")}{" "}
                        <span className="text-[10px]">LVL</span>
                      </section>
                    </section>
                  </section>
                  <img
                    loading="lazy"
                    decoding="async"
                    src={car.image}
                    alt={car.name}
                    className="w-full"
                  />

                  <section>
                    <p className="font-bold text-black/75 text-center py-2">
                      {car.name}
                    </p>
                    <section className="text-[12px] grid grid-cols-2 text-black/50 text-center gap-y-1">
                      <p>موتور: {Number(car.engine).toLocaleString("fa-IR")}</p>
                      <p>
                        گیربکس: {Number(car.gearbox).toLocaleString("fa-IR")}
                      </p>
                      <p>شاسی: {Number(car.chassis).toLocaleString("fa-IR")}</p>
                      <p>ترمز: {Number(car.brakes).toLocaleString("fa-IR")}</p>
                      <p className="col-span-2">
                        خنک کننده: {Number(car.cooling).toLocaleString("fa-IR")}
                      </p>
                    </section>
                  </section>
                </section>
              );
            })}
          </section>
        )}
      </section>

      <hr className="border-none my-4" />

      <section className="flex items-center justify-center">
        <button
          className="text-sm flex items-center justify-center gap-3 w-35 h-12 border border-black/50 bg-linear-to-l from-red-400 to-red-300 rounded-2xl"
          onClick={() => {
            if (confirm("آیا از خروج تیم اطمینان دارید؟")) {
              localStorage.removeItem("teamToken");
              window.location.reload();
            }
          }}
        >
          <img
            loading="lazy"
            decoding="async"
            src="/logout.png"
            className="w-5"
          />{" "}
          خروج
        </button>
      </section>

      <hr className="border-none my-10" />
    </div>
  );
};

export default Profile;
