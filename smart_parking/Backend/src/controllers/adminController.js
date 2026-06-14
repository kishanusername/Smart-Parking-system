const User = require('../models/User');
const Booking = require('../models/Booking');
const ParkingSlot = require('../models/ParkingSlot');
const Payment = require('../models/Payment');
// @route  GET /api/admin/stats
// @desc   Get dashboard stats
// @access Admin
const getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'user' });
    const totalSlots = await ParkingSlot.countDocuments();
    const occupiedSlots = await ParkingSlot.countDocuments({ isAvailable: false });
    const availableSlots = totalSlots - occupiedSlots;
    const activeBookings = await Booking.countDocuments({ status: 'active' });
    const totalBookings = await Booking.countDocuments();
    const completedBookings = await Booking.countDocuments({ status: 'completed' });

    // Total revenue from completed bookings
     const revenueData = await Payment.aggregate([
      { $match: { status: 'paid' } },
      { $group: { _id: null, totalRevenue: { $sum: '$amount' } } },
    ]);
    const totalRevenue = revenueData[0]?.totalRevenue || 0;

    // Today's bookings
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todaysBookings = await Booking.countDocuments({ createdAt: { $gte: todayStart } });

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalSlots,
        occupiedSlots,
        availableSlots,
        activeBookings,
        totalBookings,
        completedBookings,
        totalRevenue,
        todaysBookings,
        occupancyRate: totalSlots > 0 ? Math.round((occupiedSlots / totalSlots) * 100) : 0,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route  GET /api/admin/users
// @desc   Get all users
// @access Admin
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({ role: 'user' }).sort({ createdAt: -1 });
    res.json({ success: true, count: users.length, users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route  GET /api/admin/bookings
// @desc   Get all bookings
// @access Admin
const getAllBookings = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};

    const bookings = await Booking.find(filter)
      .populate('user', 'name nickname email')
      .populate('slot', 'slotNumber zone floor type')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: bookings.length, bookings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route  POST /api/admin/slots
// @desc   Add a new parking slot
// @access Admin
const addSlot = async (req, res) => {
  try {
    const { slotNumber, zone, floor, type } = req.body;
    if (!slotNumber || !zone) {
      return res.status(400).json({ success: false, message: 'slotNumber and zone are required' });
    }

    const exists = await ParkingSlot.findOne({ slotNumber });
    if (exists) {
      return res.status(400).json({ success: false, message: 'Slot number already exists' });
    }

    const slot = await ParkingSlot.create({ slotNumber, zone, floor: floor || 1, type: type || 'regular' });
    res.status(201).json({ success: true, slot });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route  PUT /api/admin/slots/:id
// @desc   Update slot (toggle active, change type, etc.)
// @access Admin
const updateSlot = async (req, res) => {
  try {
    const slot = await ParkingSlot.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!slot) return res.status(404).json({ success: false, message: 'Slot not found' });
    res.json({ success: true, slot });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route  DELETE /api/admin/slots/:id
// @desc   Delete a slot
// @access Admin
const deleteSlot = async (req, res) => {
  try {
    const slot = await ParkingSlot.findById(req.params.id);
    if (!slot) return res.status(404).json({ success: false, message: 'Slot not found' });
    if (!slot.isAvailable) {
      return res.status(400).json({ success: false, message: 'Cannot delete an occupied slot' });
    }
    await slot.deleteOne();
    res.json({ success: true, message: 'Slot deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route  POST /api/admin/seed-slots
// @desc   Seed default slots (dev helper)
// @access Admin
const seedSlots = async (req, res) => {
  try {
    const existing = await ParkingSlot.countDocuments();
    if (existing > 0) {
      return res.json({ success: false, message: `${existing} slots already exist. Delete them first.` });
    }

    const slots = [];
    const zones = ['A', 'B', 'C', 'D'];
    const types = ['regular', 'regular', 'regular', 'handicapped', 'ev', 'vip'];

    zones.forEach((zone) => {
      for (let i = 1; i <= 10; i++) {
        slots.push({
          slotNumber: `${zone}${String(i).padStart(2, '0')}`,
          zone,
          floor: i <= 5 ? 1 : 2,
          type: types[Math.floor(Math.random() * types.length)],
        });
      }
    });

    await ParkingSlot.insertMany(slots);
    res.json({ success: true, message: `${slots.length} slots created`, count: slots.length });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getDashboardStats, getAllUsers, getAllBookings, addSlot, updateSlot, deleteSlot, seedSlots };