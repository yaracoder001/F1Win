const express = require('express');
const router = express.Router();
const {login, getTeamData} = require('../controllers/authController');

router.post('/login', login);
router.post('/my-team', getTeamData);

module.exports = router;