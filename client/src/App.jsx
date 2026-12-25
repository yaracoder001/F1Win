import React, { useEffect, useState } from "react";
import { Routes, Route, useNavigate, useLocation } from "react-router-dom";
import FirstPage from "./pages/FirstPage";
import Home from "./pages/Teams/Home";
import Navbar from "./components/Navbar";
import Shop from "./pages/Teams/Shop";
import Profile from "./pages/Teams/Profile";
import League from "./pages/Teams/League";
import LiveRace from "./pages/Teams/LiveRace";
import AdminPanel from "./pages/Admins/AdminPanel";
import Teams from "./pages/Admins/Teams";
import MobileOnly from "./pages/MobileOnly";
import Drivers from "./pages/Admins/Drivers";
import Cars from "./pages/Admins/Cars";
import Races from "./pages/Admins/Races";
import News from "./pages/Admins/News";
import AdminShop from "./pages/Admins/Shop";
import AdminUser from "./pages/Admins/AdminUser";

const isMobileOSDevice = () => {
  const ua = navigator.userAgent || "";
  const platform = navigator.platform || "";
  const maxTouchPoints = navigator.maxTouchPoints || 0;
  const uaDataMobile = Boolean(navigator.userAgentData?.mobile);
  const uaDataPlatform = String(navigator.userAgentData?.platform || "").toLowerCase();

  // Explicit desktop OS rejection unless spoofed mobile UA/platform
  const mobileUARegex =
    /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|webOS|Silk|Kindle|Mobile|HarmonyOS|Symbian|KaiOS|Windows Phone/i;
  const mobileModelRegex =
    /SM-|Pixel|Redmi|POCO|Mi\s|M2\d|RMX|CPH|V2\d|MOTO|XT\d|HUAWEI|HONOR|ELE-|LRA-|YAL-|ONEPLUS|GM19|IN20|LE21|CPH|iPhone|iPad|iPod/i;

  const isMobilePlatform =
    /android|ios|iphone|ipad|ipod|harmonyos|blackberry|windows phone/i.test(platform) ||
    /android|ios|iphone|ipad|ipod|harmonyos/i.test(uaDataPlatform);

  // iPadOS 13+ reports MacIntel with multi-touch points > 1
  const isIPadOS = platform === "MacIntel" && maxTouchPoints > 1;

  return (
    uaDataMobile ||
    isMobilePlatform ||
    isIPadOS ||
    mobileUARegex.test(ua) ||
    mobileModelRegex.test(ua)
  );
};

const App = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [authToken, setAuthToken] = useState(localStorage.getItem("teamToken"));
  const [adminToken, setAdminToken] = useState(localStorage.getItem("adminToken"));

  const updateAuthStatus = () => {
    setAuthToken(localStorage.getItem("teamToken"));
    setAdminToken(localStorage.getItem("adminToken"));
  };

  useEffect(() => {
    window.updateAuthStatus = updateAuthStatus;
  }, []);

  useEffect(() => {
    const mobileDevice = isMobileOSDevice();

    // if (!mobileDevice && location.pathname !== "/mobile-only") {
    //   navigate("/mobile-only");
    //   return;
    // }

    if (mobileDevice && location.pathname === "/mobile-only") {
      navigate(adminToken ? "/admin" : authToken ? "/" : "/login");
    }
  }, [authToken, adminToken, location.pathname, navigate]);

  useEffect(() => {
    if (location.pathname === "/mobile-only") return;
    if (adminToken && !location.pathname.startsWith("/admin")) {
      navigate("/admin");
    } else if (
      !authToken &&
      !adminToken &&
      location.pathname !== "/login"
    ) {
      navigate("/login");
    } else if (authToken && location.pathname === "/login") {
      navigate("/");
    }
  }, [authToken, adminToken, location.pathname, navigate]);

  const unVisableNav = ["/login", "/mobile-only"];
  const hiddenAdminPage = location.pathname.startsWith("/admin");
  const showNavbar = unVisableNav.includes(location.pathname);

  return (
    <div className="w-full min-h-[100dvh] relative overflow-x-hidden">
      <Routes>
        <Route path="/login" element={<FirstPage />} />
        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/league" element={<League />} />
        <Route path="/race/:id" element={<LiveRace />} />
        <Route path="/garage" element={<Profile />} />
        <Route path="/admin" element={<AdminPanel />} />
        <Route path="/admin/teams" element={<Teams />} />
        <Route path="/admin/drivers" element={<Drivers />} />
        <Route path="/admin/cars" element={<Cars />} />
        <Route path="/admin/races" element={<Races />} />
        <Route path="/admin/news" element={<News />} />
        <Route path="/admin/shop" element={<AdminShop />} />
        <Route path="/admin/admin-user/:id" element={<AdminUser />} />
        <Route path="/mobile-only" element={<MobileOnly />} />
      </Routes>
      {!showNavbar && !hiddenAdminPage && <Navbar />}
    </div>
  );
};

export default App;
