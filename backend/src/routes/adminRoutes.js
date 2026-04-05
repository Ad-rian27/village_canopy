const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/adminController');
const auth = require('../middleware/authMiddleware');
const admin = require('../middleware/adminMiddleware');

router.use(auth, admin);

router.get('/stats', ctrl.getDashboardStats);
router.get('/bookings', ctrl.getAllBookings);
router.patch('/bookings/:id', ctrl.updateBookingStatus);
router.post('/rooms', ctrl.createRoom);
router.put('/rooms/:id', ctrl.updateRoom);
router.post('/experiences', ctrl.createExperience);
router.post('/slots', ctrl.createSlot);
router.patch('/slots/:id/guide', ctrl.assignGuide);
router.get('/meals', ctrl.getUpcomingMeals);

module.exports = router;
