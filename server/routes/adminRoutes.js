const express = require("express");
const router = express.Router();

const {
  addDriver,
  updateDriver,
  deleteDriver,
  addTeam,
  addCar,
  updateCar,
  deleteCar,
  addNews,
  updateNews,
  deleteNews,
  login,
  getAdminData,
  getAdminById,
  addAdmin,
  updateAdmin,
  deleteAdmin,
  getTeamsData,
  getDriversData,
  getCarsData,
  getNewsData,
  createRace,
  getRacesData,
  updateRace,
  deleteRace,
  startRace,
  finishRace,
  getNextRace,
  getAdminsData,
  updateTeamData,
  deleteTeam,
  getTracksList,
  getAutoSchedule,
  triggerAutoSchedule,
} = require("../controllers/adminController");

router.post("/login", login);
router.post("/add-driver", addDriver);
router.post("/update-driver", updateDriver);
router.post("/delete-driver", deleteDriver);
router.post("/add-team", addTeam);
router.post("/add-car", addCar);
router.post("/update-car", updateCar);
router.post("/delete-car", deleteCar);
router.post("/add-news", addNews);
router.post("/update-news", updateNews);
router.post("/delete-news", deleteNews);
router.post("/me", getAdminData);
router.get("/admin-user/:adminId", getAdminById);
router.post("/add-admin", addAdmin);
router.post("/update-admin", updateAdmin);
router.post("/delete-admin", deleteAdmin);
router.post("/create-race", createRace);
router.get("/races", getRacesData);
router.post("/update-race", updateRace);
router.post("/delete-race", deleteRace);
router.post("/start-race", startRace);
router.post("/finish-race", finishRace);
router.get("/teams", getTeamsData);
router.get("/drivers", getDriversData);
router.get("/cars", getCarsData);
router.post("/update-team", updateTeamData);
router.post("/delete-team", deleteTeam);
router.get("/news", getNewsData);
router.get("/get-next-race", getNextRace);
router.get("/admins", getAdminsData);
router.get("/tracks", getTracksList);
router.get("/auto-schedule-status", getAutoSchedule);
router.post("/run-auto-schedule", triggerAutoSchedule);

module.exports = router;
