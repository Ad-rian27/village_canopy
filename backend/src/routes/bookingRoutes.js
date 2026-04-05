const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/bookingController');
const auth = require('../middleware/authMiddleware');

router.get('/estimate', ctrl.getPriceEstimate);
router.use(auth);
router.get('/', ctrl.getMyBookings);
router.post('/', ctrl.createBooking);
router.get('/:id', ctrl.getBookingById);
router.patch('/:id/cancel', ctrl.cancelBooking);

module.exports = router;
