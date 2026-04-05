const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/travelController');

router.get('/options', ctrl.getTravelOptions);
router.get('/hubs', ctrl.getHubs);

module.exports = router;
