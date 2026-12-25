import React, { useEffect, useState } from "react";
import axios from "axios";
import { jwtDecode } from "jwt-decode";
import { useNavigate } from "react-router-dom";

const WEATHER_LABELS = {
  dry: "آفتابی",
  cloudy: "ابری",
  rain: "بارانی",
  storm: "طوفانی",
};

const STATUS_LABELS = {
  upcoming: "پیش‌رو",
  running: "در حال برگزاری",
  finished: "برگزار شده",
};

const League = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem("teamToken");
  const [teamData, setTeamData] = useState(null);
  const [races, setRaces] = useState([]);
  const [results, setResults] = useState([]);
  const [standings, setStandings] = useState([]);
  const [activeTab, setActiveTab] = useState("races");
  const [selectedRaceId, setSelectedRaceId] = useState(null);

  const [navItemIndex, setNavItemIndex] = useState(0);

  useEffect(() => {
    document.title = "مسابقات | فرمول برنده";
    if (!token) {
      navigate("/login");
      return;
    }

    const fetchData = async () => {
      try {
        const decode = jwtDecode(token);
        const [teamRes, leagueRes] = await Promise.all([
          axios.post("/api/auth/my-team", { teamId: decode.teamId }),
          axios.get("/api/team/league"),
        ]);

        if (teamRes.data?.team) setTeamData(teamRes.data.team);
        if (leagueRes.data) {
          setRaces(leagueRes.data.races || []);
          setResults(leagueRes.data.results || []);
          setStandings(leagueRes.data.standings || []);
        }
      } catch (err) {
        console.table(err.message);
      }
    };

    fetchData();
  }, [token, navigate]);

  const formatTime = (dateStr) => {
    if (!dateStr) return "تعیین نشده";
    return new Date(dateStr).toLocaleString("fa-IR", {
      timeZone: "Asia/Tehran",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const finishedRaces = races.filter((r) => r.status === "finished");
  const activeResultsRaceId = selectedRaceId || finishedRaces[0]?._id || null;
  const raceResults = results.filter(
    (res) => (res.race?._id || res.race) === activeResultsRaceId,
  );

  return (
    <div className="p-3 min-h-screen pb-24 first-load">
      {teamData && (
        <section className="flex items-center justify-between border border-black/50 rounded-2xl bg-white p-2 mb-3">
          <section className="flex items-center gap-2">
            {teamData.logo && (
              <img
                src={teamData.logo}
                alt={teamData.team_name}
                className="w-8 h-8 rounded-full bg-black/50 p-0.5 object-cover"
              />
            )}
            <section>
              <h1 className="text-sm font-bold text-[#444]">
                {teamData.team_name}
              </h1>
              <p className="text-[11px] text-black/50">
                امتیاز فصل:{" "}
                {Number(teamData.statistics?.points || 0).toLocaleString(
                  "fa-IR",
                )}
              </p>
            </section>
          </section>
          <section className="flex items-center gap-1 px-2 py-1 text-xs">
            <img loading="lazy" decoding="async" src="/coin.png" className="w-4" alt="coin" />
            {Number(teamData.coin || 0).toLocaleString("fa-IR")}
          </section>
        </section>
      )}

      {/* تب‌ها */}
      <section className={`grid grid-cols-3 gap-1.5 -mb-0.5`}>
        {[
          { id: "races", label: "مسابقات" },
          { id: "standings", label: "جدول رده‌بندی" },
          { id: "results", label: "نتایج" },
        ].map((tab, index) => (
          <button
            key={tab.id}
            onClick={() => {
              setActiveTab(tab.id);
              setNavItemIndex(index);
            }}
            className={`h-10 rounded-t-3xl text-xs font-bold border ${
              activeTab === tab.id
                ? "bg-blue-200 text-black border-t-gray-500 border-r-gray-500 border-l-gray-500 border-b-transparent relative"
                : "text-black/60 border-transparent bg-transparent"
            }`}
          >
            <section
              className={`reverse_rounded rounded-tl-[19px] outline ${activeTab === tab.id ? "w-5 h-5 absolute -left-[18.5px] -bottom-[1px] bg-blue-200 rounded-tl-[19px] outline-blue-200 z-50 after:content-[''] after:w-5 after:h-5 after:absolute after:border-t after:border-t-gray-500 after:border-l after:border-gray-500 after:rounded-tl-[19px] after:-left-[1.5px] after:bottom-[1px]" : "outline-transparent"} ${navItemIndex === 2 && "hidden"}`}
            ></section>
            <section
              className={`reverse_rounded rounded-tr-[19px] outline ${activeTab === tab.id ? "w-5 h-5 absolute -right-[18.5px] -bottom-[1px] bg-blue-200 rounded-tr-[19px] outline-blue-200 z-50 after:content-[''] after:w-5 after:h-5 after:absolute after:border-t after:border-t-gray-500 after:border-r after:border-gray-500 after:rounded-tr-[19px] after:-right-[1.5px] after:bottom-[1px]" : "outline-transparent"} ${navItemIndex === 0 && "hidden"}`}
            ></section>
            {tab.label}
          </button>
        ))}
      </section>
      <section
        className={`h-[75dvh] w-full bg-blue-200 rounded-b-3xl p-2 border border-gray-500 outline-none ${navItemIndex === 0 && "rounded-tl-3xl"} ${navItemIndex === 2 && "rounded-tr-3xl"} ${navItemIndex === 1 && "rounded-t-3xl"}`}
      >
        {/* تب مسابقات */}
        {activeTab === "races" && (
          <section className="flex flex-col gap-2.5">
            {races.length === 0 ? (
              <section className="border border-dashed border-black/50 rounded-2xl bg-white p-6 text-center text-sm text-black/50">
                مسابقه‌ای ثبت نشده است.
              </section>
            ) : (
              races.map((race) => {
                const isJoined =
                  teamData &&
                  race.teams?.some((t) => (t._id || t) === teamData._id);

                return (
                  <section
                    key={race._id}
                    className="w-full outline outline-black outline-dashed rounded-2xl bg-linear-to-b from-white to-blue-50 p-3 flex flex-col gap-2"
                  >
                    <section className="flex items-center justify-between">
                      <section className="flex items-center gap-1.5">
                        <span className="text-[11px] px-2 py-0.5 rounded-lg border border-black/50 bg-lime-300 font-bold">
                          هفته {Number(race.week).toLocaleString("fa-IR")}
                        </span>
                        <h2 className="text-sm font-bold text-black/80">
                          {race.name}
                        </h2>
                      </section>
                      <span className="flex items-center gap-0.5 text-xs">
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
                              d="M12 7V12L14.5 10.5M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z"
                              stroke="#000000"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            ></path>{" "}
                          </g>
                        </svg>
                        {formatTime(race.start_time)}
                      </span>
                    </section>

                    <section className="grid grid-cols-3 gap-1.5 text-center text-xs bg-gray-200 border border-gray-400 rounded-xl p-2">
                      <p className="truncate">پیست: {race.track}</p>
                      <p>دور: {Number(race.laps).toLocaleString("fa-IR")}</p>
                      <p>هوا: {WEATHER_LABELS[race.weather] || race.weather}</p>
                      <p>
                        دما: {Number(race.temperature).toLocaleString("fa-IR")}°
                      </p>
                      <p>
                        پیست:{" "}
                        {Number(race.track_temperature).toLocaleString("fa-IR")}
                        °
                      </p>
                      <p>
                        باران:{" "}
                        {Number(race.rain_probability).toLocaleString("fa-IR")}٪
                      </p>
                    </section>

                    {race.teams?.length > 0 && (
                      <section className="flex items-center gap-1 flex-wrap pt-1 border-t border-dashed border-black/20">
                        {race.teams.map((t) => (
                          <section
                            key={t._id}
                            className="w-7 h-7 rounded-full bg-gray-500 border border-black/50 relative"
                            title={t.team_name}
                          >
                            {t.logo && (
                              <section className="relative z-50">
                                <img
                                  src={t.logo}
                                  alt={t.team_name}
                                  className="w-full h-full object-cover"
                                />
                              </section>
                            )}
                            <section
                              className={`${isJoined && "w-2 h-2 border border-black/25 absolute bg-lime-400 rounded-full right-0 top-0 z-50"}`}
                            ></section>
                          </section>
                        ))}
                      </section>
                    )}
                    <section className="flex justify-end">
                      <button
                        className="text-xs flex items-center justify-center gap-2 w-25 h-10 border border-black/50 rounded-xl bg-lime-300"
                        onClick={() => navigate(`/race/${race._id}`)}
                      >
                        مشاهده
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
                            <path
                              fillRule="evenodd"
                              clipRule="evenodd"
                              d="M12 8.25C9.92893 8.25 8.25 9.92893 8.25 12C8.25 14.0711 9.92893 15.75 12 15.75C14.0711 15.75 15.75 14.0711 15.75 12C15.75 9.92893 14.0711 8.25 12 8.25ZM9.75 12C9.75 10.7574 10.7574 9.75 12 9.75C13.2426 9.75 14.25 10.7574 14.25 12C14.25 13.2426 13.2426 14.25 12 14.25C10.7574 14.25 9.75 13.2426 9.75 12Z"
                              fill="#000000"
                            ></path>{" "}
                            <path
                              fillRule="evenodd"
                              clipRule="evenodd"
                              d="M12 3.25C7.48587 3.25 4.44529 5.9542 2.68057 8.24686L2.64874 8.2882C2.24964 8.80653 1.88206 9.28392 1.63269 9.8484C1.36564 10.4529 1.25 11.1117 1.25 12C1.25 12.8883 1.36564 13.5471 1.63269 14.1516C1.88206 14.7161 2.24964 15.1935 2.64875 15.7118L2.68057 15.7531C4.44529 18.0458 7.48587 20.75 12 20.75C16.5141 20.75 19.5547 18.0458 21.3194 15.7531L21.3512 15.7118C21.7504 15.1935 22.1179 14.7161 22.3673 14.1516C22.6344 13.5471 22.75 12.8883 22.75 12C22.75 11.1117 22.6344 10.4529 22.3673 9.8484C22.1179 9.28391 21.7504 8.80652 21.3512 8.28818L21.3194 8.24686C19.5547 5.9542 16.5141 3.25 12 3.25ZM3.86922 9.1618C5.49864 7.04492 8.15036 4.75 12 4.75C15.8496 4.75 18.5014 7.04492 20.1308 9.1618C20.5694 9.73159 20.8263 10.0721 20.9952 10.4545C21.1532 10.812 21.25 11.2489 21.25 12C21.25 12.7511 21.1532 13.188 20.9952 13.5455C20.8263 13.9279 20.5694 14.2684 20.1308 14.8382C18.5014 16.9551 15.8496 19.25 12 19.25C8.15036 19.25 5.49864 16.9551 3.86922 14.8382C3.43064 14.2684 3.17374 13.9279 3.00476 13.5455C2.84684 13.188 2.75 12.7511 2.75 12C2.75 11.2489 2.84684 10.812 3.00476 10.4545C3.17374 10.0721 3.43063 9.73159 3.86922 9.1618Z"
                              fill="#000000"
                            ></path>{" "}
                          </g>
                        </svg>
                      </button>
                    </section>
                  </section>
                );
              })
            )}
          </section>
        )}

        {/* تب جدول رده‌بندی */}
        {activeTab === "standings" && (
          <section className="border border-black/50 rounded-2xl bg-white p-2">
            <section className="grid grid-cols-6 text-xs font-bold text-black/75 text-center pb-2 border-b border-dashed border-black/25">
              <p>رتبه</p>
              <p className="col-span-2 text-right pr-1">تیم</p>
              <p>مسابقه</p>
              <p>برد</p>
              <p>امتیاز</p>
            </section>
            <section className="flex flex-col gap-1.5 mt-2">
              {standings.length === 0 ? (
                <p className="text-center text-sm text-black/50 py-4">
                  تیمی یافت نشد.
                </p>
              ) : (
                standings.map((team, idx) => {
                  const isMine = teamData && team._id === teamData._id;
                  return (
                    <section
                      key={team._id}
                      className={`grid grid-cols-6 items-center text-center text-xs p-2 rounded-xl border ${
                        isMine
                          ? "bg-lime-100 border-black font-bold"
                          : "bg-blue-50/50 border-black/25"
                      }`}
                    >
                      <p>{Number(idx + 1).toLocaleString("fa-IR")}</p>
                      <section className="col-span-2 flex items-center gap-1.5 text-right truncate">
                        {team.logo && (
                          <img
                            src={team.logo}
                            alt={team.team_name}
                            className="w-6 h-6 rounded-full bg-black/50 object-cover shrink-0"
                          />
                        )}
                        <span className="truncate">{team.team_name}</span>
                      </section>
                      <p>
                        {Number(team.statistics?.races || 0).toLocaleString(
                          "fa-IR",
                        )}
                      </p>
                      <p>
                        {Number(team.statistics?.wins || 0).toLocaleString(
                          "fa-IR",
                        )}
                      </p>
                      <p className="font-bold">
                        {Number(team.statistics?.points || 0).toLocaleString(
                          "fa-IR",
                        )}
                      </p>
                    </section>
                  );
                })
              )}
            </section>
          </section>
        )}

        {/* تب نتایج */}
        {activeTab === "results" && (
          <section className="flex flex-col gap-2.5">
            {finishedRaces.length === 0 ? (
              <section className="border border-dashed border-black/50 rounded-2xl bg-white p-6 text-center text-sm text-black/50">
                هنوز مسابقه‌ای به پایان نرسیده است.
              </section>
            ) : (
              <>
                <section className="flex gap-1.5 overflow-x-scroll no-scrollbar">
                  {finishedRaces.map((r) => (
                    <button
                      key={r._id}
                      onClick={() => setSelectedRaceId(r._id)}
                      className={`px-3 py-1.5 rounded-xl border border-black/50 text-xs text-nowrap ${
                        activeResultsRaceId === r._id
                          ? "bg-yellow-300 font-bold"
                          : "bg-white"
                      }`}
                    >
                      هفته {Number(r.week).toLocaleString("fa-IR")} - {r.name}
                    </button>
                  ))}
                </section>

                <section className="border border-black/50 rounded-2xl bg-white p-2">
                  <section className="grid grid-cols-5 text-xs font-bold text-black/75 text-center pb-2 border-b border-dashed border-black/25">
                    <p>جایگاه</p>
                    <p className="col-span-2 text-right pr-1">تیم</p>
                    <p>امتیاز</p>
                    <p>جایزه</p>
                  </section>
                  <section className="flex flex-col gap-1.5 mt-2">
                    {raceResults.map((res) => (
                      <section
                        key={res._id}
                        className="grid grid-cols-5 items-center text-center text-xs p-2 rounded-xl border border-black/25 bg-blue-50/40"
                      >
                        <p className="font-bold">
                          {res.dnf
                            ? "DNF"
                            : Number(res.position).toLocaleString("fa-IR")}
                        </p>
                        <section className="col-span-2 flex items-center gap-1.5 text-right truncate">
                          {res.team?.logo && (
                            <img
                              src={res.team.logo}
                              alt={res.team.team_name}
                              className="w-6 h-6 rounded-full bg-black/50 object-cover shrink-0"
                            />
                          )}
                          <span className="truncate">
                            {res.team?.team_name || "تیم"}
                          </span>
                          {res.fastest_lap && (
                            <span className="text-[10px] px-1 rounded bg-purple-300 border border-black/40">
                              سریع‌ترین
                            </span>
                          )}
                        </section>
                        <p>{Number(res.points || 0).toLocaleString("fa-IR")}</p>
                        <p>
                          {Number(res.coin_reward || 0).toLocaleString("fa-IR")}
                        </p>
                      </section>
                    ))}
                  </section>
                </section>
              </>
            )}
          </section>
        )}
      </section>
    </div>
  );
};

export default League;
