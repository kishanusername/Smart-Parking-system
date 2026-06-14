const ParkingSlot = require('../models/ParkingSlot');
const Booking = require('../models/Booking');

// @route  GET /api/parking/slots
// @desc   Get all parking slots with availability
// @access Private
const getSlots = async (req, res) => {
  try {
    const { zone, type, available } = req.query;
    const filter = { isActive: true };
    if (zone) filter.zone = zone.toUpperCase();
    if (type) filter.type = type;
    if (available === 'true') filter.isAvailable = true;

    const slots = await ParkingSlot.find(filter).populate('currentBooking', 'vehiclePlate checkIn');
    res.json({ success: true, count: slots.length, slots });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route  POST /api/parking/book
// @desc   Book a parking slot
// @access Private
const bookSlot = async (req, res) => {
  try {
    const { slotId, vehiclePlate, vehicleType } = req.body;

    if (!slotId || !vehiclePlate) {
      return res.status(400).json({ success: false, message: 'slotId and vehiclePlate are required' });
    }

    const slot = await ParkingSlot.findById(slotId);
    if (!slot) return res.status(404).json({ success: false, message: 'Slot not found' });
    if (!slot.isAvailable) return res.status(400).json({ success: false, message: 'Slot is already occupied' });

    // Check user doesn't already have an active booking
    const existingBooking = await Booking.findOne({ user: req.user._id, status: 'active' });
    if (existingBooking) {
      return res.status(400).json({ success: false, message: 'You already have an active parking session' });
    }

    const booking = await Booking.create({
      user: req.user._id,
      slot: slotId,
      vehiclePlate: vehiclePlate.toUpperCase(),
      vehicleType: vehicleType || 'car',
      ratePerHour: slot.type === 'vip' ? 60 : slot.type === 'ev' ? 40 : 30,
    });

    // Mark slot as occupied in DB
    slot.isAvailable = false;
    slot.currentBooking = booking._id;
    await slot.save();

    await booking.populate('slot', 'slotNumber zone floor type');

    res.status(201).json({ success: true, message: 'Slot booked successfully', booking });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route  PUT /api/parking/checkout/:bookingId
// @desc   Check out from a parking slot (REQUIRES payment to be paid first)
// @access Private
const checkOut = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.bookingId).populate('slot');
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    // Only the booking owner or admin can check out
    if (booking.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorised' });
    }

    if (booking.paymentStatus !== 'paid') {
      return res.status(400).json({ success: false, message: 'Payment required before exit' });
    }

    // Free up the slot (booking already completed by verifyPayment)
    const slotId = booking.slot?._id || booking.slot;
    const slot = await ParkingSlot.findById(slotId);
    if (slot) {
      slot.isAvailable = true;
      slot.currentBooking = null;
      await slot.save();
    }

    // Mark booking as completed on exit
    const checkOutTime = new Date();
    const durationMs = checkOutTime - booking.checkIn;
    const durationMins = Math.ceil(durationMs / 60000);
    const fee = booking.fee > 0 ? booking.fee : Math.ceil((durationMs / 3600000) * booking.ratePerHour);
    await booking.updateOne({ status: 'completed', checkOut: checkOutTime, duration: durationMins, fee });

    res.json({
      success: true,
      message: 'Checked out successfully',
      booking,
      summary: {
        duration: `${Math.floor(booking.duration / 60)}h ${booking.duration % 60}m`,
        fee: `₹${booking.fee}`,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route  GET /api/parking/my-bookings
// @desc   Get current user's booking history
// @access Private
const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('slot', 'slotNumber zone floor type')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: bookings.length, bookings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route  GET /api/parking/active
// @desc   Get current user's active booking
// @access Private
const getActiveBooking = async (req, res) => {
  try {
    const booking = await Booking.findOne({ user: req.user._id, status: 'active' })
      .populate('slot', 'slotNumber zone floor type');

    res.json({ success: true, booking: booking || null });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
const getFee = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.bookingId);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    if (booking.user.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Not authorised' });
    const durationMs = new Date() - booking.checkIn;
    const fee = Math.ceil((durationMs / 3600000) * booking.ratePerHour);
    res.json({ success: true, fee, durationMinutes: Math.ceil(durationMs / 60000) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getSlots, bookSlot, checkOut, getMyBookings, getActiveBooking ,getFee  };