const mongoose = require('mongoose');

const ParkingSlotSchema = new mongoose.Schema({
  slotNumber: {
    type: String,
    required: true,
    unique: true,
  },
  zone: {
    type: String,
    required: true,
    enum: ['A', 'B', 'C', 'D'],
  },
  floor: {
    type: Number,
    default: 1,
  },
  type: {
    type: String,
    enum: ['regular', 'handicapped', 'ev', 'vip'],
    default: 'regular',
  },
  isAvailable: {
    type: Boolean,
    default: true,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  currentBooking: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    default: null,
  },
});

module.exports = mongoose.model('ParkingSlot', ParkingSlotSchema);