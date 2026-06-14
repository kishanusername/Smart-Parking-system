const express = require('express');
const router = express.Router();
const { getDashboardStats, getAllUsers, getAllBookings, addSlot, updateSlot, deleteSlot, seedSlots } = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly);

router.get('/stats', getDashboardStats);
router.get('/users', getAllUsers);
router.get('/bookings', getAllBookings);
router.post('/slots', addSlot);
router.put('/slots/:id', updateSlot);
router.delete('/slots/:id', deleteSlot);
router.post('/seed-slots', seedSlots);

module.exports = router;