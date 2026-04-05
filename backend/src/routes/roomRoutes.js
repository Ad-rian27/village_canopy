const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/roomController');

router.get('/', ctrl.getRooms);
router.get('/availability', ctrl.checkAvailability);
router.get('/recommendations', ctrl.getRecommendedRooms);
router.get('/:id', ctrl.getRoomById);

module.exports = router;
