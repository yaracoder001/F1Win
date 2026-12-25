import React, { useState, useEffect } from "react";
import axios from "axios";
import { jwtDecode } from "jwt-decode";
import { useNavigate } from "react-router-dom";

const Home = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem("teamToken");
  const [teamData, setTeamData] = useState(null);
  const [newsData, setNewsData] = useState(null);
  const [nextRaceData, setNextRaceData] = useState(null);
  const [nextRaceTime, setNextRaceTime] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("teamToken");

    if (!token) {
      navigate("/login");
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

    const fetchNewsData = async () => {
      try {
        const response = await axios.get("/api/news");
        if (response && response.data) {
          setNewsData(response.data.news);
        }
      } catch (err) {
        console.table(err.message);
      }
    };

    const getNextRace = async () => {
      try {
        const decode = jwtDecode(token);
        const teamId = decode.teamId;
        const response = await axios.post("/api/team/next-race", {
          teamId,
        });

        if (response.data && response.data.race) {
          setNextRaceData(response.data.race);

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
        console.log(err.message);
      }
    };

    fetchTeamData();
    fetchNewsData();
    getNextRace();
  }, [token, navigate]);
  return (
    <div className="p-3 min-h-screen first-load">
      {teamData && (
        <section className="relative h-60 max-h-60 overflow-hidden outline outline-dashed rounded-2xl bg-white p-2">
          <section className="h-8 py-1 text-sm absolute top-1 left-1 flex items-center justify-center gap-1 px-2 border border-black/50 rounded-xl bg-blue-600/50 backdrop-blur-sm">
            <img
              src="/add.svg"
              className="w-5 opacity-50 active:opacity-100"
              onClick={() => navigate("/shop/#coin")}
            />
            <section className="border-l border-dashed border-black/50 h-full mx-1"></section>
            <img loading="lazy" decoding="async" src="/coin.png" className="w-5" />
            {Number(teamData.coin).toLocaleString("fa-IR")}
          </section>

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
          <hr className="border-none my-1" />
          {teamData.first_driver && teamData.current_car && (
            <section className="relative h-full">
              <section className="relative">
                {teamData.second_driver && (
                  <section className="absolute top-0 right-11 w-max">
                    <img
                      src={teamData.second_driver.image}
                      alt={teamData.second_driver.fullname}
                      className="w-30 aspect-[2/3] object-cover object-top"
                    />
                    <div className="absolute -bottom-0.25 w-full h-1/4 bg-linear-to-b from-transparent to-white"></div>
                  </section>
                )}
                <section className="absolute top-0 ring-0 w-max">
                  <img
                    src={teamData.first_driver.image}
                    alt={teamData.first_driver.fullname}
                    className="w-30 aspect-[2/3] object-cover object-top"
                  />
                  <div className="absolute -bottom-0.25 w-full h-1/4 bg-linear-to-b from-transparent to-white"></div>
                </section>
              </section>
              <img
                className="absolute w-full bottom-6 -left-13 opacity-25"
                src={teamData.current_car.image}
                alt={teamData.current_car.name}
              />
              <img
                className="absolute w-full bottom-6 -left-9 opacity-50"
                src={teamData.current_car.image}
                alt={teamData.current_car.name}
              />
              <img
                className="absolute w-full bottom-6 -left-5"
                src={teamData.current_car.image}
                alt={teamData.current_car.name}
              />
            </section>
          )}
        </section>
      )}
      <hr className="border-none my-2" />
      {nextRaceData && (
        <section
          onClick={() => navigate(`/race/${nextRaceData._id}`)}
          className="w-full min-h-20 outline outline-black outline-dashed rounded-2xl bg-linear-to-b from-white to-blue-50 p-2 cursor-pointer active:scale-[0.99]"
        >
          <section className="flex items-center justify-between">
            <h2 className="text-black/75 font-bold text-sm flex items-center gap-1.5">
              {nextRaceData.status === "running"
                ? "مسابقه زنده"
                : "مسابقه بعدی"}
              {nextRaceData.status === "running" && (
                <span className="px-1.5 py-0.5 text-[10px] rounded-md bg-lime-300 border border-black/50 animate-pulse">
                  در حال برگزاری
                </span>
              )}
            </h2>
            <section className="flex items-center gap-3">
              <p className="text-[12px] flex items-center gap-1 text-nowrap ">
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
                </svg>{" "}
                {nextRaceTime}
              </p>
              <p className="h-full flex items-center justify-center p-0.5 bg-blue-600/50 w-12.5 border border-black/50 rounded-lg text-xs">
                {Number(nextRaceData.teams?.length).toLocaleString("fa-IR")} تیم
              </p>
            </section>
          </section>
          <hr className="border-none my-1"/>
          {nextRaceData && (
            <section className="flex gap-2 h-20">
              <section className="grid grid-cols-10 grid-rows-2 gap-2 place-items-center bg-gray-200 p-2 rounded-xl border border-black/15">
                {nextRaceData.teams.map((team) => (
                  <section className="flex items-center justify-center bg-gray-500 ring-3 ring-lime-500 w-full aspect-square rounded-full overflow-hidden">
                    <img
                      src={team.logo}
                      alt={team.team_name}
                      className="w-full"
                    />
                  </section>
                ))}
              </section>
            </section>
          )}
        </section>
      )}
      <hr className="border-none my-4" />
      {newsData && (
        <section>
          <section className="relative">
            <h3 className="font-bold text-[#444] bg-[#f0efeb] w-max mx-auto px-2">
              آخرین خبر
            </h3>
            <hr className="border-dashed border-black/25 absolute -z-10 top-1/2 -translate-y-1/2 w-9/10 left-1/2 -translate-x-1/2" />
          </section>
          <hr className="border-none my-1" />
          <ul className="grid grid-cols-2 w-full gap-2">
            {newsData.map((item) => (
              <li
                key={item._id}
                className="border border-black/50 bg-white h-max rounded-2xl p-1 flex flex-col justify-between relative"
              >
                <section className="text-sm border absolute top-2 left-2 rounded-lg bg-yellow-300 px-1">
                  {item.event}
                </section>
                <img
                  src={item.image}
                  className="w-full aspect-[1] object-cover rounded-xl border border-black/50"
                />
                <section className="">
                  <h4 className="text-black text-sm font-bold">{item.title}</h4>
                  <hr className="border-none my-0.5" />
                  <p className="text-sm text-[#444] line-clamp-3 pr-3 relative">
                    <section className="w-0.5 h-8/10 rounded-full bg-blue-300/50 absolute right-1 top-1/2 -translate-y-1/2"></section>
                    {item.details}
                  </p>
                </section>
              </li>
            ))}
          </ul>
        </section>
      )}

      <hr className="border-none my-9" />
    </div>
  );
};

export default Home;
