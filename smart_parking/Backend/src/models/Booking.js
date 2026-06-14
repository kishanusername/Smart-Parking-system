const mongoose = require('mongoose');

const BookingSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  slot: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ParkingSlot',
    required: true,
  },
  vehiclePlate: {
    type: String,
    required: true,
    uppercase: true,
    trim: true,
  },
  vehicleType: {
    type: String,
    enum: ['car', 'bike', 'truck'],
    default: 'car',
  },
  checkIn: {
    type: Date,
    default: Date.now,
  },
  checkOut: {
    type: Date,
    default: null,
  },
  duration: {
    type: Number, // in minutes
    default: null,
  },
  status: {
    type: String,
    enum: ['active', 'completed', 'cancelled'],
    default: 'active',
  },
  fee: {
    type: Number, // in INR
    default: 0,
  },
  paymentStatus: {
    type: String,
    enum: ['unpaid', 'paid'],
    default: 'unpaid',
  },
  ratePerHour: {
    type: Number,
    default: 30,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Calculate fee on checkout
BookingSchema.methods.calculateFee = function () {
  if (!this.checkOut) return 0;
  const durationMs = this.checkOut - this.checkIn;
  const hours = durationMs / (1000 * 60 * 60);
  return Math.ceil(hours * this.ratePerHour);
};

module.exports = mongoose.model('Booking', BookingSchema);