const express = require('express');
const router = express.Router();
const {
  upgradeDriver,
  setFirstDriver,
  setSecondDriver,
  carUpgrade,
  setCurrentCar,
  getLatestRace,
  getLeagueData,
  getLiveRace
} = require('../controllers/teamController');

router.post('/driver-upgrade', upgradeDriver);
router.post('/first-driver', setFirstDriver);
router.post('/second-driver', setSecondDriver);
router.post('/upgrade-car', carUpgrade);
router.post('/current-car', setCurrentCar);
router.post('/next-race', getLatestRace);
router.get('/league', getLeagueData);
router.get('/race/:raceId/live', getLiveRace);

module.exports = router;
