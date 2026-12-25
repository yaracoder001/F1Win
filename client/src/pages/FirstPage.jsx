import React, { useEffect, useRef, useState } from "react";
import { useDrag } from "@use-gesture/react";
import { useSpring, animated } from "@react-spring/web";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const FirstPage = () => {
  const adminToken = localStorage.getItem("adminToken");
  const teamToken = localStorage.getItem("teamToken");
  const navigate = useNavigate();
  const [loginSecState, setLoginSecState] = useState(false);
  const [teamName, setTeamName] = useState("");
  const [teamCode, setTeamCode] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [notif, setNotif] = useState("");
  const [notifState, setNotifState] = useState(false);

  const [authState, setAuthState] = useState("team");

  const sheetRef = useRef(null);

  const [{ y, opacity }, api] = useSpring(() => ({
    y: 0,
    opacity: 0,
    config: {
      tension: 150,
      friction: 10,
    },
  }));

  const getSheetHeight = () => {
    return sheetRef.current?.offsetHeight || window.innerHeight * 0.3;
  };

  const openSheet = () => {
    setLoginSecState(true);

    api.start({
      y: 0,
      opacity: 1,
      config: {
        tension: 150,
        friction: 10,
      },
    });
  };

  const closeSheet = () => {
    api.start({
      y: 200,
      opacity: 0,
      config: {
        tension: 150,
        friction: 10,
      },
      onRest: () => {
        setLoginSecState(false);
      },
    });
  };

  const bind = useDrag(
    ({
      movement: [, my],
      velocity: [, vy],
      direction: [, dy],
      last,
      cancel,
    }) => {
      if (my < 0) {
        api.start({
          y: 0,
          immediate: true,
        });

        return;
      }

      const sheetHeight = getSheetHeight();

      const clampedY = Math.min(my, sheetHeight);

      if (!last) {
        api.start({
          y: clampedY,
          immediate: true,
        });

        return;
      }

      const shouldClose = clampedY > sheetHeight * 0.3 || (vy > 0.5 && dy > 0);

      if (shouldClose) {
        cancel?.();

        api.start({
          y: sheetHeight,
          opacity: 0,
          config: {
            tension: 150,
            friction: 10,
          },
          onRest: () => {
            setLoginSecState(false);
          },
        });
      } else {
        api.start({
          y: 0,
          config: {
            tension: 150,
            friction: 10,
          },
        });
      }
    },
    {
      axis: "y",
      filterTaps: true,
      rubberband: 0.08,
    },
  );

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      let response;
      if (authState === "team") {
        response = await axios.post("/api/auth/login", {
          teamName,
          teamCode,
        });
      } else {
        response = await axios.post("/api/admin/login", {
          username,
          password,
        });
      }

      if (authState === "team" && response.data.message === "Success Login") {
        const token = response.data.token;
        localStorage.setItem("teamToken", token);
        setNotif("ورود به تیم موفق بود.");
        setNotifState(true);
        setTimeout(() => {
          setNotif("");
          setNotifState(false);
          window.updateAuthStatus();
          navigate("/");
        }, 2900);
      }

      if (authState === "admin" && response.data.message === "ورود موفق") {
        const adminToken = response.data.adminToken;
        localStorage.setItem("adminToken", adminToken);
        setNotif("ورود به پنل مدیریت موفق بود");
        setNotifState(true);
        setTimeout(() => {
          setNotif("");
          setNotifState(false);
          window.updateAuthStatus();
          navigate("/admin");
        }, 2900);
      } else if (
        !(authState === "team" && response.data.message === "Success Login")
      ) {
        setNotif(response.data.message || "اطلاعات ورود نادرست است");
        setNotifState(true);
        setTimeout(() => {
          setNotif("");
          setNotifState(false);
        }, 2900);
      }
    } catch (err) {
      console.table(err.message);
    }
  };

  return (
    <div className="w-screen h-screen flex items-center justify-center relative overflow-hidden">
      {notifState && notif !== "" && (
        <section
          className={`notif fixed left-1/2 -translate-x-1/2 w-60 h-12 z-[1000] rounded-2xl border border-black/50 flex items-center justify-center overflow-hidden text-black ${notif === "ورود به تیم موفق بود." || notif === "ورود به پنل مدیریت موفق بود" ? "bg-green-400" : "bg-red-300"}`}
        >
          <p className="text-[12px]">{notif}</p>
          <section className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-1 bg-white ring ring-black/50">
            <section className="timeline absolute h-full top-1/2 -translate-y-1/2 left-0 origin-left"></section>
          </section>
        </section>
      )}
      <section className="w-2/3 flex flex-col gap-8 items-center">
        <img loading="lazy" decoding="async" src="/notlogin.png" className="w-40" alt="not login" />

        <section className="text-center">
          <h2 className="text-lg font-bold">هنوز وارد تیم نشده‌اید</h2>

          <p className="text-sm text-nowrap">
            لطفا ابتدا وارد تیم خود شوید تا تیم خود را مدیریت کنید.
          </p>
        </section>

        <button
          className="text-sm flex items-center justify-center gap-2 w-35 h-12 bg-linear-to-l from-lime-300 to-lime-200 border border-black/50 rounded-xl"
          onClick={openSheet}
        >
          ورود به تیم
          <img loading="lazy" decoding="async" src="/login.png" className="w-5" alt="login" />
        </button>
      </section>

      <animated.div
        className="fixed inset-0 bg-black/30 backdrop-blur-sm"
        style={{
          opacity,
          pointerEvents: loginSecState ? "auto" : "none",
        }}
        onClick={closeSheet}
      >
        <animated.div
          ref={sheetRef}
          className="fixed bottom-0 left-0 w-full h-max py-4 bg-white rounded-t-4xl p-5 touch-none border-t border-black"
          style={{
            transform: y.to((value) => `translate3d(0, ${value}px, 0)`),
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div
            {...bind()}
            className="w-14 h-1 bg-black/75 rounded-full mx-auto mb-5 cursor-grab active:cursor-grabbing"
          />

          <h2 className="text-xl font-bold text-center">
            {authState === "team" ? "ورود به تیم" : "ورود به مدیریت"}
          </h2>

          <hr className="border-none my-3" />

          <form onSubmit={handleLogin} className="w-8/10 mx-auto">
            <section className="flex flex-col gap-2.5 ">
              <section className="relative">
                <label className="text-sm absolute -top-2 bg-white px-2 left-1/2 -translate-x-1/2">
                  {authState === "team" ? "نام تیم" : "نام کاربری"}
                </label>
                <input
                  type="text"
                  placeholder=" "
                  value={authState === "team" ? teamName : username}
                  onChange={(e) => {
                    authState === "team"
                      ? setTeamName(e.target.value)
                      : setUsername(e.target.value);
                  }}
                  className="text-sm w-full border border-black/50 h-12 rounded-xl outline-none px-3 text-center focus:border-black bg-white"
                  required
                />
              </section>

              <hr className="border-none my-0.25" />

              <section className="relative">
                <label className="text-sm absolute -top-2 bg-white px-2 left-1/2 -translate-x-1/2">
                  {authState === "team" ? "کد تیم" : "رمز عبور"}
                </label>
                <input
                  type="text"
                  placeholder=" "
                  value={authState === "team" ? teamCode : password}
                  onChange={(e) => {
                    authState === "team"
                      ? setTeamCode(e.target.value)
                      : setPassword(e.target.value);
                  }}
                  className="text-sm w-full border border-black/50 h-12 rounded-xl outline-none px-3 text-center focus:border-black bg-white"
                  required
                />
              </section>
            </section>

            <hr className="border-none my-4" />

            <section className="grid grid-cols-6 gap-1.5">
              <button
                type="submit"
                className="flex items-center justify-center gap-3 col-span-4 h-12 bg-lime-300 text-sm border border-black/50 rounded-xl outline-none"
              >
                ورود <img loading="lazy" decoding="async" src="../../public/check.svg" className="w-5 -ml-2" />
              </button>
              <section
                className="grid place-items-center col-span-2 h-12 bg-yellow-200 text-sm border border-black/50 rounded-xl outline-none"
                onClick={() => {
                  if (authState === "team") {
                    setAuthState("admin");
                  } else if (authState === "admin") {
                    setAuthState("team");
                  }
                }}
              >
                {authState === "team" ? "مدیریت" : "تیم"}
              </section>
            </section>
          </form>
        </animated.div>
      </animated.div>
    </div>
  );
};

export default FirstPage;
