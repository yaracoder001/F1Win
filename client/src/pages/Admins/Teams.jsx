import axios from "axios";
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const Teams = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const adminToken = localStorage.getItem("adminToken");
  const [menuState, setMenuState] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [notif, setNotif] = useState("");
  const [notifState, setNotifState] = useState(false);

  const [searchValue, setSearchValue] = useState("");

  const [deleteTeamId, setDeleteTeamId] = useState("");

  const [alertState, setAlertState] = useState(false);

  const [teamsData, setTeamsData] = useState(null);
  const [teamsFormState, setTeamsFormState] = useState(false);

  const [teamName, setTeamName] = useState("");
  const [teamLogo, setTeamLogo] = useState("");

  const [editSecState, setEditSecState] = useState(false);

  const [editTeamName, setEditTeamName] = useState("");
  const [editTeamLogo, setEditTeamLogo] = useState("");
  const [editTeamWallet, setEditTeamWallet] = useState(0);
  const [editTeamCoin, setEditTeamCoin] = useState(0);
  const [editTeamId, setEditTeamId] = useState("");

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

  const handleMenu = () => {
    setMenuState(!menuState);
  };

  const handleTeamsForm = () => {
    setTeamsFormState(!teamsFormState);
  };

  useEffect(() => {
    document.title = "پنل ادمین | فرمول برنده";

    if (!adminToken) {
      navigate("/login");
      return;
    }

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    const fetchTeamsData = async () => {
      try {
        const response = await axios.get("/api/admin/teams");
        if (response.data) {
          setTeamsData(response.data.teamsData);
        }
      } catch (err) {
        console.table(err.message);
      }
    };

    const handleCreateTeamLink = () => {
      if (location.pathname === "/admin/teams" && location.hash === "#create") {
        setTeamsFormState(!teamsFormState);
      }
    };

    fetchTeamsData();
    handleCreateTeamLink();
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [location.pathname, adminToken]);

  const createTeam = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post("/api/admin/add-team", {
        teamName,
        teamLogo,
      });
      if (response.data.message === "تیم با موفقیت ساخته شد") {
        setNotif("تیم با موفقیت ساخته شد");
        setNotifState(true);
        setTimeout(() => {
          setNotif("");
          setNotifState(false);
          window.location.reload();
        }, 2900);
      }
    } catch (err) {
      console.table([err.message]);
    }
  };

  const updateTeamData = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post("/api/admin/update-team", {
        teamId: editTeamId,
        teamName: editTeamName,
        logo: editTeamLogo,
        wallet: editTeamWallet,
        coin: editTeamCoin,
      });
      if (response.data.message === "تیم با موفقیت بروز شد.") {
        (setNotif("تیم با موفقیت بروز شد."), setNotifState(true));
        setTimeout(() => {
          (setNotif(""), setNotifState(false));
          window.location.reload();
        }, 2900);
      }
    } catch (err) {
      console.table([err.message]);
    }
  };

  const handleDeleteTeam = async () => {
    try {
      const response = await axios.post("/api/admin/delete-team", {
        teamId: deleteTeamId,
      });

      if (response.data.message === "تیم با موفقیت حذف شد") {
        window.location.reload();
      }
    } catch (err) {
      console.table([err]);
    }
  };

  const searchResults = teamsData?.filter((team) =>
    team.team_name
      .toLocaleLowerCase()
      .includes(searchValue.toLocaleLowerCase()),
  );

  return (
    <div className="w-screen h-[100dvh] overflow-hidden first-load">
      {notifState && notif !== "" && (
        <section
          className={`notif fixed left-1/2 -translate-x-1/2 w-60 h-12 z-[1000] rounded-2xl border border-black/50 flex items-center justify-center overflow-hidden text-black bg-green-300`}
        >
          <p className="text-[12px]">{notif}</p>
          <section className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-1 bg-white ring ring-black/50">
            <section className="timeline absolute h-full top-1/2 -translate-y-1/2 left-0 origin-left"></section>
          </section>
        </section>
      )}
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
            <img
              loading="lazy"
              decoding="async"
              src="/close.svg"
              className="w-6"
            />
          </button>
          <section>
            <section className="flex items-center gap-3">
              <section
                className={`w-3 aspect-square rounded-full border border-black/50 ${isOnline ? "bg-green-500" : "bg-red-500"}`}
              ></section>
              <section>
                <h2>تیم‌ها</h2>
              </section>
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

      <header className="fixed top-0 left-1/2 -translate-x-1/2 w-full z-10 bg-black/10 backdrop-blur-sm h-14 flex items-center justify-between px-2 border-b border-b-black/50">
        <section className="flex items-center gap-2">
          <section
            className={`w-3 aspect-square rounded-full border border-black/50 ${isOnline ? "bg-green-500" : "bg-red-500"}`}
          ></section>
          <section>
            <h3 className="font-bold text-black/75">تیم ها</h3>
          </section>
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

      <hr className="border-none my-8" />

      <section className="bg-white border border-black/50 rounded-3xl w-19/20 h-9/10 absolute bottom-2 left-1/2 -translate-x-1/2 p-2 flex flex-col">
        <section className="flex items-center justify-between relative">
          <h2 className="font-bold text-black/75">تیم‌های موجود</h2>
          <section className="flex gap-2 justify-end items-center">
            <p className="text-black/75 text-sm">
              {teamsData
                ? `${Number(teamsData.length).toLocaleString("fa-IR")} تیم`
                : `۰ تیم`}
            </p>
            <input
              type="text"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="نام تیم"
              className="border border-black/25 w-30 h-12 focus:border-black/50 outline-none text-center text-sm rounded-2xl bg-gray-200"
            />
          </section>
        </section>
        <hr className="border-dashed border-black/30 my-2 w-19/20 mx-auto" />
        {teamsData && (
          <section className="p-1 border border-black/25 h-full overflow-x-scroll rounded-2xl bg-gray-100 flex flex-col gap-1 no-scrollbar">
            {searchValue?.length === 0 ? (
              teamsData.map((team) => (
                <section
                  className="text-sm grid grid-cols-4 text-center p-1 gap-1 bg-white border border-black/25 rounded-xl"
                  key={team._id}
                >
                  <p
                    className="truncate"
                    onClick={() => {
                      navigator.clipboard.writeText(team.team_name);
                      if (notif !== "" && notifState) {
                        setNotif("");
                        setNotifState(false);
                      }

                      setNotif("نام تیم کپی شد.");
                      setNotifState(true);
                      setTimeout(() => {
                        setNotif("");
                        setNotifState(false);
                      }, 2900);
                    }}
                  >
                    {team.team_name}
                  </p>
                  <p
                    className="truncate"
                    onClick={() => {
                      navigator.clipboard.writeText(team.team_code);
                      if (notif !== "" && notifState) {
                        setNotif("");
                        setNotifState(false);
                      }

                      setNotif("کد تیم کپی شد.");
                      setNotifState(true);
                      setTimeout(() => {
                        setNotif("");
                        setNotifState(false);
                      }, 2900);
                    }}
                  >
                    #{Number(team.team_code).toLocaleString("fa-IR")}
                  </p>
                  <p className="truncate">
                    {Number(team.wallet).toLocaleString("fa-IR")} ت
                  </p>
                  <p className="truncate">
                    {Number(team.coin).toLocaleString("fa-IR")} س
                  </p>
                  <p className="truncate">
                    {Number(team.cars.length).toLocaleString("fa-IR")} ماشین
                  </p>
                  <p className="truncate">
                    {Number(team.drivers.length).toLocaleString("fa-IR")} راننده
                  </p>
                  <section className="col-start-4 flex items-center justify-end gap-1">
                    <button
                      className="p-1 border border-black/25 rounded-lg bg-red-300 flex items-center justify-center gap-1 text-[12px]"
                      onClick={() => {
                        setAlertState(!alertState);
                        setDeleteTeamId(team._id);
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
                            d="M10 12V17"
                            stroke="#000000"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          ></path>{" "}
                          <path
                            d="M14 12V17"
                            stroke="#000000"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          ></path>{" "}
                          <path
                            d="M4 7H20"
                            stroke="#000000"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          ></path>{" "}
                          <path
                            d="M6 10V18C6 19.6569 7.34315 21 9 21H15C16.6569 21 18 19.6569 18 18V10"
                            stroke="#000000"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          ></path>{" "}
                          <path
                            d="M9 5C9 3.89543 9.89543 3 11 3H13C14.1046 3 15 3.89543 15 5V7H9V5Z"
                            stroke="#000000"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          ></path>{" "}
                        </g>
                      </svg>
                    </button>
                    <button
                      className="p-1 border border-black/25 rounded-lg bg-yellow-300 flex items-center justify-center gap-1 text-[12px]"
                      onClick={() => {
                        setEditTeamName(team.team_name);
                        setEditTeamLogo(team.logo);
                        setEditTeamWallet(team.wallet);
                        setEditTeamCoin(team.coin);
                        setEditTeamId(team._id);

                        setEditSecState(true);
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
                </section>
              ))
            ) : (
              <section>
                {searchResults?.length > 0 ? (
                  <section className="flex flex-col gap-1">
                    {searchResults.map((team) => (
                      <section
                        className="text-sm grid grid-cols-4 text-center p-1 gap-1 bg-white border border-black/25 rounded-xl"
                        key={team._id}
                      >
                        <p
                          className="truncate"
                          onClick={() => {
                            navigator.clipboard.writeText(team.team_name);
                            if (notif !== "" && notifState) {
                              setNotif("");
                              setNotifState(false);
                            }

                            setNotif("نام تیم کپی شد.");
                            setNotifState(true);
                            setTimeout(() => {
                              setNotif("");
                              setNotifState(false);
                            }, 2900);
                          }}
                        >
                          {team.team_name}
                        </p>
                        <p
                          className="truncate"
                          onClick={() => {
                            navigator.clipboard.writeText(team.team_code);
                            if (notif !== "" && notifState) {
                              setNotif("");
                              setNotifState(false);
                            }

                            setNotif("کد تیم کپی شد.");
                            setNotifState(true);
                            setTimeout(() => {
                              setNotif("");
                              setNotifState(false);
                            }, 2900);
                          }}
                        >
                          #{Number(team.team_code).toLocaleString("fa-IR")}
                        </p>
                        <p className="truncate">
                          {Number(team.wallet).toLocaleString("fa-IR")} ت
                        </p>
                        <p className="truncate">
                          {Number(team.coin).toLocaleString("fa-IR")} س
                        </p>
                        <p className="truncate">
                          {Number(team.cars.length).toLocaleString("fa-IR")}{" "}
                          ماشین
                        </p>
                        <p className="truncate">
                          {Number(team.drivers.length).toLocaleString("fa-IR")}{" "}
                          راننده
                        </p>
                        <section className="col-start-4 flex items-center justify-end gap-1">
                          <button
                            className="p-1 border border-black/25 rounded-lg bg-red-300 flex items-center justify-center gap-1 text-[12px]"
                            onClick={() => {
                              setAlertState(!alertState);
                              setDeleteTeamId(team._id);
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
                                  d="M10 12V17"
                                  stroke="#000000"
                                  strokeWidth="1.5"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                ></path>{" "}
                                <path
                                  d="M14 12V17"
                                  stroke="#000000"
                                  strokeWidth="1.5"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                ></path>{" "}
                                <path
                                  d="M4 7H20"
                                  stroke="#000000"
                                  strokeWidth="1.5"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                ></path>{" "}
                                <path
                                  d="M6 10V18C6 19.6569 7.34315 21 9 21H15C16.6569 21 18 19.6569 18 18V10"
                                  stroke="#000000"
                                  strokeWidth="1.5"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                ></path>{" "}
                                <path
                                  d="M9 5C9 3.89543 9.89543 3 11 3H13C14.1046 3 15 3.89543 15 5V7H9V5Z"
                                  stroke="#000000"
                                  strokeWidth="1.5"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                ></path>{" "}
                              </g>
                            </svg>
                          </button>
                          <button
                            className="p-1 border border-black/25 rounded-lg bg-yellow-300 flex items-center justify-center gap-1 text-[12px]"
                            onClick={() => {
                              setEditTeamName(team.team_name);
                              setEditTeamLogo(team.logo);
                              setEditTeamWallet(team.wallet);
                              setEditTeamCoin(team.coin);
                              setEditTeamId(team._id);

                              setEditSecState(true);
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
                      </section>
                    ))}
                  </section>
                ) : (
                  <section className="w-full h-100 flex items-center justify-center flex-col">
                    <img src="/empty.png" className="w-30" />
                    <h2>هیچ تیمی با این نام پیدا نشد.</h2>
                    <hr className="border-none my-2" />
                    <button
                      className="text-xs border border-black/50 h-11 px-4 rounded-2xl bg-blue-400 outline-none"
                      onClick={() => {
                        setSearchValue("");
                      }}
                    >
                      پاک کردن جستجو
                    </button>
                  </section>
                )}
              </section>
            )}
          </section>
        )}
        <hr className="border-none my-1" />
        <section className="flex items-center justify-end">
          <button
            className="text-sm border border-black/50 bg-green-400 w-30 h-11 rounded-2xl flex items-center justify-center gap-2"
            onClick={handleTeamsForm}
          >
            افزودن تیم{" "}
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
      <section
        className={`fixed top-0 left-0 bg-black/20 backdrop-blur-md z-40 ${teamsFormState ? "opacity-100" : "opacity-0 pointer-events-none"} w-screen h-[100dvh]`}
        onClick={() => setTeamsFormState(!teamsFormState)}
      ></section>
      <formform
        className={`w-screen h-max border border-black/50 fixed rounded-t-4xl bg-white p-4 flex flex-col gap-3 z-50 ${teamsFormState ? "bottom-0" : "-bottom-[100%]"}`}
        onSubmit={createTeam}
      >
        <section className="w-20 h-1 bg-black/50 rounded-full mx-auto"></section>
        <h2 className="text-sm font-bold mx-auto">ایجاد تیم</h2>
        <section className="grid grid-cols-2 gap-2">
          <section>
            <label className="text-xs">نام تیم</label>
            <input
              type="text"
              placeholder="نام نمایشی تیم"
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              className="px-2 w-full h-11 border border-black/50 bg-gray-100 rounded-2xl text-xs outline-none"
              required
            />
          </section>
          <section>
            <label className="text-xs">لوگو تیم</label>
            <input
              type="text"
              placeholder="لینک عکس"
              value={teamLogo}
              onChange={(e) => setTeamLogo(e.target.value)}
              className="px-2 w-full h-11 border border-black/50 bg-gray-100 rounded-2xl text-xs outline-none"
              required
            />
          </section>
        </section>
        <hr className="border-none" />
        <section className="grid grid-cols-2 gap-2">
          <button
            className="w-full h-12 border border-black/50 bg-red-300 rounded-2xl text-sm"
            onClick={() => setTeamsFormState(!teamsFormState)}
          >
            انصراف
          </button>
          <button className="w-full h-12 border border-black/50 bg-green-400 rounded-2xl text-sm">
            تایید، ذخیره
          </button>
        </section>
      </formform>

      <section
        className={`w-screen h-screen fixed inset-0 bg-black/20 ${editSecState ? "opacity-100 z-10 backdrop-blur-sm" : "opacity-0 pointer-events-none"}`}
        onClick={() => setEditSecState(!editSecState)}
      ></section>
      <section
        className={`w-screen h-max border border-black/50 bg-white fixed left-1/2 -translate-x-1/2 z-50 ${editSecState ? "bottom-0" : "-bottom-full"} rounded-t-4xl p-4`}
      >
        <form onSubmit={updateTeamData} className="flex flex-col gap-2">
          <section className="w-15 h-1 mx-auto rounded-full bg-black/50 "></section>
          <h2 className="text-sm font-bold mx-auto">ویرایش اطلاعات تیم</h2>
          <section></section>
          <section className="grid grid-cols-2 gap-2 gap-y-3">
            <section className="flex flex-col gap-1">
              <label className="text-xs text-black/75">نام تیم</label>
              <input
                type="text"
                value={editTeamName}
                onChange={(e) => setEditTeamName(e.target.value)}
                className="bg-gray-200 border border-black/50 outline-0 outline-transparent w-full h-11 rounded-xl text-center focus:border-blue-400 focus:outline-2 focus:outline-blue-200 text-xs"
              />
            </section>
            <section className="flex flex-col gap-1">
              <label className="text-xs text-black/75">لوگو تیم</label>
              <input
                type="text"
                value={editTeamLogo}
                onChange={(e) => setEditTeamLogo(e.target.value)}
                className="bg-gray-200 border border-black/50 outline-0 outline-transparent w-full h-11 rounded-xl text-center focus:border-blue-400 focus:outline-2 focus:outline-blue-200 text-xs"
              />
            </section>
            <section className="flex flex-col gap-1">
              <label className="text-xs text-black/75">کیف پول</label>
              <input
                type="Number"
                value={editTeamWallet}
                onChange={(e) => setEditTeamWallet(e.target.value)}
                className="bg-gray-200 border border-black/50 outline-0 outline-transparent w-full h-11 rounded-xl text-center focus:border-blue-400 focus:outline-2 focus:outline-blue-200 text-xs"
              />
            </section>
            <section className="flex flex-col gap-1">
              <label className="text-xs text-black/75">سکه ها</label>
              <input
                type="Number"
                value={editTeamCoin}
                onChange={(e) => setEditTeamCoin(e.target.value)}
                className="bg-gray-200 border border-black/50 outline-0 outline-transparent w-full h-11 rounded-xl text-center focus:border-blue-400 focus:outline-2 focus:outline-blue-200 text-xs"
              />
            </section>
          </section>
          <hr className="border-none my-1" />
          <section className="flex gap-2">
            <button
              className="aspect-square h-12 border border-black/50 rounded-2xl text-sm bg-rose-400 flex items-center justify-center"
              onClick={() => setEditSecState(!editSecState)}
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
                  <path
                    d="M6.75827 17.2426L12.0009 12M17.2435 6.75736L12.0009 12M12.0009 12L6.75827 6.75736M12.0009 12L17.2435 17.2426"
                    stroke="#000000"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  ></path>{" "}
                </g>
              </svg>
            </button>
            <button className="w-full h-12 border border-black/50 rounded-2xl text-sm bg-green-400">
              ذخیره
            </button>
          </section>
        </form>

        <section></section>
      </section>
    </div>
  );
};

export default Teams;
