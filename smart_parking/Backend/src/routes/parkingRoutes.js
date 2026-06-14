const express = require('express');
const router = express.Router();
const { getSlots, bookSlot, checkOut, getMyBookings, getActiveBooking , getFee} = require('../controllers/parkingController');
const { protect } = require('../middleware/auth');

router.get('/slots', protect, getSlots);
router.post('/book', protect, bookSlot);
router.put('/checkout/:bookingId', protect, checkOut);
router.get('/my-bookings', protect, getMyBookings);
router.get('/active', protect, getActiveBooking);
router.get('/fee/:bookingId', protect, getFee);

module.exports = router;