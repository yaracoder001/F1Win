import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import axios from "axios";

const AdminPanel = () => {
  const navigate = useNavigate();
  const adminToken = localStorage.getItem("adminToken");
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [adminData, setAdminData] = useState(null);

  const [teamsData, setTeamsData] = useState(null);
  const [driversData, setDriversData] = useState(null);
  const [carsData, setCarsData] = useState(null);
  const [racesData, setRacesData] = useState(null);
  const [newsData, setNewsData] = useState(null);

  const [nextRace, setNextRace] = useState(null);
  const [nextRaceTime, setNextRaceTime] = useState();

  const [adminsData, setAdminsData] = useState(null);

  const [menuState, setMenuState] = useState(false);

  const adminLinks = [
    {
      title: "خانه",
      rel: "/",
    },
    {
      title: "تیم‌ها",
      rel: "/teams",
    },
    {
      title: "راننده‌ها",
      rel: "/drivers",
    },
    {
      title: "ماشین‌ها",
      rel: "/cars",
    },
    {
      title: "مسابقات",
      rel: "/races",
    },
    {
      title: "فروشگاه",
      rel: "/shop",
    },
  ];

  useEffect(() => {
    document.title = "پنل ادمین | فرمول برنده";

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    const fetchAdminData = async () => {
      if (!adminToken) {
        navigate("/login");
      } else {
        try {
          const decode = await jwtDecode(adminToken);
          const adminId = decode.adminId;
          const response = await axios.post("/api/admin/me", { adminId });

          if (response.data) {
            setAdminData(response.data.adminData);
          }
        } catch (err) {
          console.log(err.message);
        }
      }
    };

    const fetchTeamsData = async () => {
      if (adminToken) {
        try {
          const response = await axios.get("/api/admin/teams");
          if (response.data) {
            setTeamsData(response.data.teamsData);
          }
        } catch (err) {
          console.table(err.message);
        }
      }
    };

    const fetchDriversData = async () => {
      if (adminToken) {
        try {
          const response = await axios.get("/api/admin/drivers");
          if (response.data) {
            setDriversData(response.data.driversData);
          }
        } catch (err) {
          console.table(err.message);
        }
      }
    };

    const fetchCarsData = async () => {
      if (adminToken) {
        try {
          const response = await axios.get("/api/admin/cars");
          if (response.data) {
            setCarsData(response.data.carsData);
          }
        } catch (err) {
          console.table(err.message);
        }
      }
    };

    const fetchNewsData = async () => {
      if (adminToken) {
        try {
          const response = await axios.get("/api/admin/news");
          if (response.data) {
            setNewsData(response.data.newsData);
          }
        } catch (err) {
          console.table(err.message);
        }
      }
    };

    const fetchNextRace = async () => {
      if (adminToken) {
        try {
          const response = await axios.get("/api/admin/get-next-race");

          if (response.data && response.data.race) {
            setNextRace(response.data.race);

            const raceTime = new Date(
              response.data.race.start_time,
            ).toLocaleTimeString("fa-IR", {
              timeZone: "Asia/Tehran",
              weekday: "short",
              hour: "2-digit",
              minute: "2-digit",
            });

            setNextRaceTime(raceTime);
          }
        } catch (err) {
          console.table(err.message);
        }
      }
    };

    const fetchAdminsData = async () => {
      try {
        const response = await axios.get("/api/admin/admins");

        if (response.data) {
          setAdminsData(response.data.adminsData);
        }
      } catch (err) {
        console.table(err.message);
      }
    };

    fetchAdminData();
    fetchTeamsData();
    fetchDriversData();
    fetchCarsData();
    fetchNewsData();
    fetchNextRace();
    fetchAdminsData();
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [adminToken]);

  const handleMenu = () => {
    setMenuState(!menuState);
  };

  return (
    <div className="first-load">
      {/* سایدبار کناری */}
      <div
        className={`fixed top-0 right-0 h-[100dvh] w-screen ${menuState ? "z-50 opacity-100" : "pointer-events-none -z-10 opacity-0"} bg-black/50 backdrop-blur-[5px]`}
      >
        <nav
          className={`w-1/2 h-full bg-white border-l border-l-black flex flex-col justify-between p-2 relative ${menuState ? "right-0" : "-right-1/2"}`}
        >
          <button
            className="absolute top-1/2 -translate-x-1/2 left-0 w-8 aspect-square border bg-blue-100 grid place-items-center rounded-full"
            onClick={handleMenu}
          >
            <img loading="lazy" decoding="async" src="/close.svg" className="w-6" />
          </button>
          <section>
            <section className="flex items-center gap-3">
              <section
                className={`w-3 aspect-square rounded-full border border-black/50 ${isOnline ? "bg-green-500" : "bg-red-500"}`}
              ></section>
              {adminData && (
                <section>
                  <h3 className="font-bold text-black/75">
                    {adminData.fullname}
                  </h3>
                  <p className="text-[11px] text-black/50">{adminData.type}</p>
                </section>
              )}
            </section>
            <hr className="border-dashed border-black/25 my-1" />
            <ul className="flex flex-col gap-2 bg-blue-100 border border-dashed border-black/50 rounded-2xl mt-3 p-2">
              {adminLinks.map((link) => (
                <li
                  key={link.title}
                  className="p-1 text-center text-black/75"
                  onClick={() => {
                    navigate(`/admin${link.rel}`);
                  }}
                >
                  <p className="text-sm">{link.title}</p>
                </li>
              ))}
            </ul>
          </section>
          <section className="">
            <button
              className="w-full h-12 border border-black/50 bg-linear-to-l from-red-400 to-red-200 rounded-2xl text-sm"
              onClick={() => {
                localStorage.removeItem("adminToken");
                window.location.reload();
              }}
            >
              خروج{" "}
            </button>
          </section>
        </nav>
      </div>

      {/* هدر صفحه */}
      <header className="fixed top-0 left-1/2 -translate-x-1/2 w-full z-10 bg-black/10 backdrop-blur-sm h-14 flex items-center justify-between px-2 border-b border-b-black/50">
        <section className="flex items-center gap-2">
          <section
            className={`w-3 aspect-square rounded-full border border-black/50 ${isOnline ? "bg-green-500" : "bg-red-500"}`}
          ></section>
          {adminData && (
            <section>
              <h3 className="font-bold text-black/75">{adminData.fullname}</h3>
              <p className="text-[11px] text-black/50">{adminData.type}</p>
            </section>
          )}
        </section>
        <section className="flex items-center gap-1">
          <button
            className="grid place-items-center h-10 aspect-square bg-linear-to-b from-blue-600 to-blue-400 rounded-xl border border-black/50"
            onClick={handleMenu}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="size-5"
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
                <g id="Menu / Menu_Alt_03">
                  {" "}
                  <path
                    id="Vector"
                    d="M5 17H13M5 12H19M5 7H13"
                    stroke="#000000"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  ></path>{" "}
                </g>{" "}
              </g>
            </svg>
          </button>
          <button
            className="grid place-items-center h-10 aspect-square bg-linear-to-b from-yellow-600 to-yellow-400 rounded-xl border border-black/50"
            onClick={() => {
              navigate(-1);
            }}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="size-5"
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
                  d="M9.66088 8.53078C9.95402 8.23813 9.95442 7.76326 9.66178 7.47012C9.36913 7.17698 8.89426 7.17658 8.60112 7.46922L9.66088 8.53078ZM4.47012 11.5932C4.17698 11.8859 4.17658 12.3607 4.46922 12.6539C4.76187 12.947 5.23674 12.9474 5.52988 12.6548L4.47012 11.5932ZM5.51318 11.5771C5.21111 11.2936 4.73648 11.3088 4.45306 11.6108C4.16964 11.9129 4.18475 12.3875 4.48682 12.6709L5.51318 11.5771ZM8.61782 16.5469C8.91989 16.8304 9.39452 16.8152 9.67794 16.5132C9.96136 16.2111 9.94625 15.7365 9.64418 15.4531L8.61782 16.5469ZM5 11.374C4.58579 11.374 4.25 11.7098 4.25 12.124C4.25 12.5382 4.58579 12.874 5 12.874V11.374ZM15.37 12.124V12.874L15.3723 12.874L15.37 12.124ZM17.9326 13.1766L18.4614 12.6447V12.6447L17.9326 13.1766ZM18.25 15.7351C18.2511 16.1493 18.5879 16.4841 19.0021 16.483C19.4163 16.4819 19.7511 16.1451 19.75 15.7309L18.25 15.7351ZM8.60112 7.46922L4.47012 11.5932L5.52988 12.6548L9.66088 8.53078L8.60112 7.46922ZM4.48682 12.6709L8.61782 16.5469L9.64418 15.4531L5.51318 11.5771L4.48682 12.6709ZM5 12.874H15.37V11.374H5V12.874ZM15.3723 12.874C16.1333 12.8717 16.8641 13.1718 17.4038 13.7084L18.4614 12.6447C17.6395 11.8276 16.5267 11.3705 15.3677 11.374L15.3723 12.874ZM17.4038 13.7084C17.9435 14.245 18.2479 14.974 18.25 15.7351L19.75 15.7309C19.7468 14.572 19.2833 13.4618 18.4614 12.6447L17.4038 13.7084Z"
                  fill="#000000"
                ></path>{" "}
              </g>
            </svg>
          </button>
        </section>
      </header>

      {/* لاین بدون وضووح برای زیر هدر */}
      <hr className="border-none my-9" />

      {/* آمار کلی سایت */}
      <section className="grid grid-cols-2 gap-2.5 w-9/10 mx-auto">
        <section className="bg-linear-to-b from-sky-200 to-white border border-black/50 rounded-2xl p-2 flex flex-col items-center">
          <p className="text-sm font-bold text-black/75">تیم‌های حاضر</p>
          <hr className="w-full border-black/30 border-dashed my-2" />
          {teamsData ? (
            <section className="text-sm">
              {Number(teamsData.length).toLocaleString("fa-IR")} تیم
            </section>
          ) : (
            <section className="text-sm">۰ تیم</section>
          )}
          <hr className="border-none my-2" />
          <section className="flex w-full h-10 gap-x-1">
            <button
              className="col-span-1 h-full aspect-square border border-black/50 rounded-xl grid place-items-center bg-yellow-300"
              onClick={() => navigate("/admin/teams")}
            >
              <svg
                viewBox="0 -0.5 25 25"
                className="size-6"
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
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M7.30524 15.7137C6.4404 14.8306 5.85381 13.7131 5.61824 12.4997C5.38072 11.2829 5.50269 10.0233 5.96924 8.87469C6.43181 7.73253 7.22153 6.75251 8.23924 6.05769C10.3041 4.64744 13.0224 4.64744 15.0872 6.05769C16.105 6.75251 16.8947 7.73253 17.3572 8.87469C17.8238 10.0233 17.9458 11.2829 17.7082 12.4997C17.4727 13.7131 16.8861 14.8306 16.0212 15.7137C14.8759 16.889 13.3044 17.5519 11.6632 17.5519C10.0221 17.5519 8.45059 16.889 7.30524 15.7137V15.7137Z"
                    stroke="#000000"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  ></path>{" "}
                  <path
                    d="M11.6702 7.20292C11.2583 7.24656 10.9598 7.61586 11.0034 8.02777C11.0471 8.43968 11.4164 8.73821 11.8283 8.69457L11.6702 7.20292ZM13.5216 9.69213C13.6831 10.0736 14.1232 10.2519 14.5047 10.0904C14.8861 9.92892 15.0644 9.4888 14.9029 9.10736L13.5216 9.69213ZM16.6421 15.0869C16.349 14.7943 15.8741 14.7947 15.5815 15.0879C15.2888 15.381 15.2893 15.8559 15.5824 16.1485L16.6421 15.0869ZM18.9704 19.5305C19.2636 19.8232 19.7384 19.8228 20.0311 19.5296C20.3237 19.2364 20.3233 18.7616 20.0301 18.4689L18.9704 19.5305ZM11.8283 8.69457C12.5508 8.61801 13.2384 9.02306 13.5216 9.69213L14.9029 9.10736C14.3622 7.83005 13.0496 7.05676 11.6702 7.20292L11.8283 8.69457ZM15.5824 16.1485L18.9704 19.5305L20.0301 18.4689L16.6421 15.0869L15.5824 16.1485Z"
                    fill="#000000"
                  ></path>{" "}
                </g>
              </svg>
            </button>
            <button
              className="flex items-center w-full justify-center gap-1 border border-black/50 bg-green-400 rounded-xl text-sm"
              onClick={() => {
                navigate("/admin/teams#create");
              }}
            >
              ایجاد تیم
              <svg
                viewBox="0 0 24 24"
                className="size-5"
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
                    d="M15 12L12 12M12 12L9 12M12 12L12 9M12 12L12 15"
                    stroke="#000000"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  ></path>{" "}
                  <path
                    d="M22 12C22 16.714 22 19.0711 20.5355 20.5355C19.0711 22 16.714 22 12 22C7.28595 22 4.92893 22 3.46447 20.5355C2 19.0711 2 16.714 2 12C2 7.28595 2 4.92893 3.46447 3.46447C4.92893 2 7.28595 2 12 2C16.714 2 19.0711 2 20.5355 3.46447C21.5093 4.43821 21.8356 5.80655 21.9449 8"
                    stroke="#000000"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  ></path>{" "}
                </g>
              </svg>
            </button>
          </section>
        </section>
        <section className="bg-linear-to-b from-sky-200 to-white border border-black/50 rounded-2xl p-2 flex flex-col items-center">
          <p className="text-sm font-bold text-black/75">راننده‌های موجود</p>
          <hr className="w-full border-black/30 border-dashed my-2" />
          {driversData ? (
            <section className="text-sm">
              {Number(driversData.length).toLocaleString("fa-IR")} راننده
            </section>
          ) : (
            <section className="text-sm">۰ راننده</section>
          )}
          <hr className="border-none my-2" />
          <section className="flex w-full h-10 gap-x-1">
            <button
              className="col-span-1 h-full aspect-square border border-black/50 rounded-xl grid place-items-center bg-yellow-300"
              onClick={() => {
                navigate("/admin/drivers");
              }}
            >
              <svg
                viewBox="0 -0.5 25 25"
                className="size-6"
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
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M7.30524 15.7137C6.4404 14.8306 5.85381 13.7131 5.61824 12.4997C5.38072 11.2829 5.50269 10.0233 5.96924 8.87469C6.43181 7.73253 7.22153 6.75251 8.23924 6.05769C10.3041 4.64744 13.0224 4.64744 15.0872 6.05769C16.105 6.75251 16.8947 7.73253 17.3572 8.87469C17.8238 10.0233 17.9458 11.2829 17.7082 12.4997C17.4727 13.7131 16.8861 14.8306 16.0212 15.7137C14.8759 16.889 13.3044 17.5519 11.6632 17.5519C10.0221 17.5519 8.45059 16.889 7.30524 15.7137V15.7137Z"
                    stroke="#000000"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  ></path>{" "}
                  <path
                    d="M11.6702 7.20292C11.2583 7.24656 10.9598 7.61586 11.0034 8.02777C11.0471 8.43968 11.4164 8.73821 11.8283 8.69457L11.6702 7.20292ZM13.5216 9.69213C13.6831 10.0736 14.1232 10.2519 14.5047 10.0904C14.8861 9.92892 15.0644 9.4888 14.9029 9.10736L13.5216 9.69213ZM16.6421 15.0869C16.349 14.7943 15.8741 14.7947 15.5815 15.0879C15.2888 15.381 15.2893 15.8559 15.5824 16.1485L16.6421 15.0869ZM18.9704 19.5305C19.2636 19.8232 19.7384 19.8228 20.0311 19.5296C20.3237 19.2364 20.3233 18.7616 20.0301 18.4689L18.9704 19.5305ZM11.8283 8.69457C12.5508 8.61801 13.2384 9.02306 13.5216 9.69213L14.9029 9.10736C14.3622 7.83005 13.0496 7.05676 11.6702 7.20292L11.8283 8.69457ZM15.5824 16.1485L18.9704 19.5305L20.0301 18.4689L16.6421 15.0869L15.5824 16.1485Z"
                    fill="#000000"
                  ></path>{" "}
                </g>
              </svg>
            </button>
            <button
              className="flex items-center w-full justify-center gap-1 border border-black/50 bg-green-400 rounded-xl text-sm"
              onClick={() => {
                navigate("/admin/drivers#create");
              }}
            >
              ایجاد راننده
              <svg
                viewBox="0 0 24 24"
                className="size-5"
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
                    d="M15 12L12 12M12 12L9 12M12 12L12 9M12 12L12 15"
                    stroke="#000000"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  ></path>{" "}
                  <path
                    d="M22 12C22 16.714 22 19.0711 20.5355 20.5355C19.0711 22 16.714 22 12 22C7.28595 22 4.92893 22 3.46447 20.5355C2 19.0711 2 16.714 2 12C2 7.28595 2 4.92893 3.46447 3.46447C4.92893 2 7.28595 2 12 2C16.714 2 19.0711 2 20.5355 3.46447C21.5093 4.43821 21.8356 5.80655 21.9449 8"
                    stroke="#000000"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  ></path>{" "}
                </g>
              </svg>
            </button>
          </section>
        </section>
        <section className="bg-linear-to-b from-sky-200 to-white border border-black/50 rounded-2xl p-2 flex flex-col items-center">
          <p className="text-sm font-bold text-black/75">ماشین‌های موجود</p>
          <hr className="w-full border-black/30 border-dashed my-2" />
          {carsData ? (
            <section className="text-sm">
              {Number(carsData.length).toLocaleString("fa-IR")} ماشین
            </section>
          ) : (
            <section className="text-sm">۰ ماشین</section>
          )}
          <hr className="border-none my-2" />
          <section className="flex w-full h-10 gap-x-1">
            <button
              className="col-span-1 h-full aspect-square border border-black/50 rounded-xl grid place-items-center bg-yellow-300"
              onClick={() => {
                navigate("/admin/cars");
              }}
            >
              <svg
                viewBox="0 -0.5 25 25"
                className="size-6"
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
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M7.30524 15.7137C6.4404 14.8306 5.85381 13.7131 5.61824 12.4997C5.38072 11.2829 5.50269 10.0233 5.96924 8.87469C6.43181 7.73253 7.22153 6.75251 8.23924 6.05769C10.3041 4.64744 13.0224 4.64744 15.0872 6.05769C16.105 6.75251 16.8947 7.73253 17.3572 8.87469C17.8238 10.0233 17.9458 11.2829 17.7082 12.4997C17.4727 13.7131 16.8861 14.8306 16.0212 15.7137C14.8759 16.889 13.3044 17.5519 11.6632 17.5519C10.0221 17.5519 8.45059 16.889 7.30524 15.7137V15.7137Z"
                    stroke="#000000"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  ></path>{" "}
                  <path
                    d="M11.6702 7.20292C11.2583 7.24656 10.9598 7.61586 11.0034 8.02777C11.0471 8.43968 11.4164 8.73821 11.8283 8.69457L11.6702 7.20292ZM13.5216 9.69213C13.6831 10.0736 14.1232 10.2519 14.5047 10.0904C14.8861 9.92892 15.0644 9.4888 14.9029 9.10736L13.5216 9.69213ZM16.6421 15.0869C16.349 14.7943 15.8741 14.7947 15.5815 15.0879C15.2888 15.381 15.2893 15.8559 15.5824 16.1485L16.6421 15.0869ZM18.9704 19.5305C19.2636 19.8232 19.7384 19.8228 20.0311 19.5296C20.3237 19.2364 20.3233 18.7616 20.0301 18.4689L18.9704 19.5305ZM11.8283 8.69457C12.5508 8.61801 13.2384 9.02306 13.5216 9.69213L14.9029 9.10736C14.3622 7.83005 13.0496 7.05676 11.6702 7.20292L11.8283 8.69457ZM15.5824 16.1485L18.9704 19.5305L20.0301 18.4689L16.6421 15.0869L15.5824 16.1485Z"
                    fill="#000000"
                  ></path>{" "}
                </g>
              </svg>
            </button>
            <button
              className="flex items-center w-full justify-center gap-1 border border-black/50 bg-green-400 rounded-xl text-sm"
              onClick={() => {
                navigate("/admin/cars#create");
              }}
            >
              ایجاد ماشین
              <svg
                viewBox="0 0 24 24"
                className="size-5"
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
                    d="M15 12L12 12M12 12L9 12M12 12L12 9M12 12L12 15"
                    stroke="#000000"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  ></path>{" "}
                  <path
                    d="M22 12C22 16.714 22 19.0711 20.5355 20.5355C19.0711 22 16.714 22 12 22C7.28595 22 4.92893 22 3.46447 20.5355C2 19.0711 2 16.714 2 12C2 7.28595 2 4.92893 3.46447 3.46447C4.92893 2 7.28595 2 12 2C16.714 2 19.0711 2 20.5355 3.46447C21.5093 4.43821 21.8356 5.80655 21.9449 8"
                    stroke="#000000"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  ></path>{" "}
                </g>
              </svg>
            </button>
          </section>
        </section>
        <section className="bg-linear-to-b from-sky-200 to-white border border-black/50 rounded-2xl p-2 flex flex-col items-center">
          <p className="text-sm font-bold text-black/75">اخبار</p>
          <hr className="w-full border-black/30 border-dashed my-2" />
          {newsData ? (
            <section className="text-sm">
              {Number(newsData.length).toLocaleString("fa-IR")} خبر
            </section>
          ) : (
            <section className="text-sm">۰ خبر</section>
          )}
          <hr className="border-none my-2" />
          <section className="flex w-full h-10 gap-x-1">
            <button
              className="col-span-1 h-full aspect-square border border-black/50 rounded-xl grid place-items-center bg-yellow-300"
              onClick={() => {
                navigate("/admin/news");
              }}
            >
              <svg
                viewBox="0 -0.5 25 25"
                className="size-6"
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
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M7.30524 15.7137C6.4404 14.8306 5.85381 13.7131 5.61824 12.4997C5.38072 11.2829 5.50269 10.0233 5.96924 8.87469C6.43181 7.73253 7.22153 6.75251 8.23924 6.05769C10.3041 4.64744 13.0224 4.64744 15.0872 6.05769C16.105 6.75251 16.8947 7.73253 17.3572 8.87469C17.8238 10.0233 17.9458 11.2829 17.7082 12.4997C17.4727 13.7131 16.8861 14.8306 16.0212 15.7137C14.8759 16.889 13.3044 17.5519 11.6632 17.5519C10.0221 17.5519 8.45059 16.889 7.30524 15.7137V15.7137Z"
                    stroke="#000000"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  ></path>{" "}
                  <path
                    d="M11.6702 7.20292C11.2583 7.24656 10.9598 7.61586 11.0034 8.02777C11.0471 8.43968 11.4164 8.73821 11.8283 8.69457L11.6702 7.20292ZM13.5216 9.69213C13.6831 10.0736 14.1232 10.2519 14.5047 10.0904C14.8861 9.92892 15.0644 9.4888 14.9029 9.10736L13.5216 9.69213ZM16.6421 15.0869C16.349 14.7943 15.8741 14.7947 15.5815 15.0879C15.2888 15.381 15.2893 15.8559 15.5824 16.1485L16.6421 15.0869ZM18.9704 19.5305C19.2636 19.8232 19.7384 19.8228 20.0311 19.5296C20.3237 19.2364 20.3233 18.7616 20.0301 18.4689L18.9704 19.5305ZM11.8283 8.69457C12.5508 8.61801 13.2384 9.02306 13.5216 9.69213L14.9029 9.10736C14.3622 7.83005 13.0496 7.05676 11.6702 7.20292L11.8283 8.69457ZM15.5824 16.1485L18.9704 19.5305L20.0301 18.4689L16.6421 15.0869L15.5824 16.1485Z"
                    fill="#000000"
                  ></path>{" "}
                </g>
              </svg>
            </button>
            <button
              className="flex items-center w-full justify-center gap-1 border border-black/50 bg-green-400 rounded-xl text-sm"
              onClick={() => {
                navigate("/admin/news#create");
              }}
            >
              ایجاد خبر
              <svg
                viewBox="0 0 24 24"
                className="size-5"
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
                    d="M15 12L12 12M12 12L9 12M12 12L12 9M12 12L12 15"
                    stroke="#000000"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  ></path>{" "}
                  <path
                    d="M22 12C22 16.714 22 19.0711 20.5355 20.5355C19.0711 22 16.714 22 12 22C7.28595 22 4.92893 22 3.46447 20.5355C2 19.0711 2 16.714 2 12C2 7.28595 2 4.92893 3.46447 3.46447C4.92893 2 7.28595 2 12 2C16.714 2 19.0711 2 20.5355 3.46447C21.5093 4.43821 21.8356 5.80655 21.9449 8"
                    stroke="#000000"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  ></path>{" "}
                </g>
              </svg>
            </button>
          </section>
        </section>
        {nextRace && (
          <section className="col-span-2 h-max border border-black/50 bg-linear-to-b from-sky-200 to-white rounded-2xl p-2">
            <section className="flex items-center justify-between w-full">
              <p className="text-black/75 font-bold text-center">
                مسابقه بعدی{" "}
              </p>
              <section className="flex gap-1.5">
                <p className="flex items-center gap-2 bg-white border border-black/50 rounded-xl w-max px-2 h-10 text-sm">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="size-5"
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
                        d="M12 8V12L14.5 14.5"
                        stroke="#000000"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      ></path>{" "}
                      <path
                        d="M7 3.33782C8.47087 2.48697 10.1786 2 12 2C17.5228 2 22 6.47715 22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 10.1786 2.48697 8.47087 3.33782 7"
                        stroke="#000000"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      ></path>{" "}
                    </g>
                  </svg>
                  {nextRaceTime}
                </p>
                <section
                  className="h-10 aspect-square border border-black/50 rounded-xl grid place-items-center bg-green-400"
                  onClick={() => {
                    navigate("/admin/races#create");
                  }}
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="size-5"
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
                      <g id="Edit / Add_Plus">
                        {" "}
                        <path
                          id="Vector"
                          d="M6 12H12M12 12H18M12 12V18M12 12V6"
                          stroke="#000000"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        ></path>{" "}
                      </g>{" "}
                    </g>
                  </svg>
                </section>
              </section>
            </section>
            <hr className="border-dashed border-black/30 mt-1 mb-2" />
            <section className="flex justify-between items-center gap-1">
              <p className="text-sm w-1/5 text-center">
                {Number(nextRace.teams.length).toLocaleString("fa-IR")} تیم
              </p>
              <section className="grid grid-cols-10 grid-rows-2 w-4/5  p-1 rounded-xl border border-dashed border-black/50">
                {nextRace.teams.map((team) => (
                  <img
                    src={team.logo}
                    alt={team.name}
                    className="w-full bg-black/50 rounded-full"
                  />
                ))}
              </section>
            </section>
          </section>
        )}
      </section>

      <hr className="border-none my-5" />

      <section className="w-9/10 border border-black/50 bg-white h-max mx-auto rounded-2xl p-2">
        <h2 className="font-bold text-black/75">ادمین ها</h2>
        <hr className="border-none my-1" />
        {adminsData && (
          <section className="border border-dashed border-black/50 p-2 rounded-xl bg-blue-100">
            <section className="grid grid-cols-4 text-sm text-center font-bold text-black/75">
              <p className="truncate">نام کامل</p>
              <p className="truncate">نام کاربری</p>
              <p className="truncate">نوع</p>
              <p className="truncate">مدیریت</p>
            </section>
            <hr className="border-dashed border-black/30 my-2" />
            <section className="">
              {adminsData.map((admin) => (
                <section
                  key={admin._id}
                  className="grid grid-cols-4 text-[12px] text-center items-center"
                >
                  <p className="truncate">{admin.fullname}</p>
                  <p className="truncate">{admin.username}</p>
                  <p className="truncate">{admin.type}</p>
                  <button
                    className="h-5 aspect-square border border-black/50 bg-yellow-200 rounded-lg grid place-items-center mx-auto"
                    onClick={() => {
                      navigate(`/admin/admin-user/${admin._id}`);
                    }}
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
                        {" "}
                        <path
                          d="M18.9445 9.1875L14.9445 5.1875M18.9445 9.1875L13.946 14.1859C13.2873 14.8446 12.4878 15.3646 11.5699 15.5229C10.6431 15.6828 9.49294 15.736 8.94444 15.1875C8.39595 14.639 8.44915 13.4888 8.609 12.562C8.76731 11.6441 9.28735 10.8446 9.946 10.1859L14.9445 5.1875M18.9445 9.1875C18.9445 9.1875 21.9444 6.1875 19.9444 4.1875C17.9444 2.1875 14.9445 5.1875 14.9445 5.1875M20.5 12C20.5 18.5 18.5 20.5 12 20.5C5.5 20.5 3.5 18.5 3.5 12C3.5 5.5 5.5 3.5 12 3.5"
                          stroke="#000000"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        ></path>{" "}
                      </g>
                    </svg>
                  </button>
                </section>
              ))}
            </section>
          </section>
        )}
      </section>
    </div>
  );
};

export default AdminPanel;
