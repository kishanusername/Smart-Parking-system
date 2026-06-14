const Razorpay = require('razorpay');
const crypto = require('crypto');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// POST /api/payment/create-order
// Payment is created while session is still ACTIVE (before checkout)
const createOrder = async (req, res) => {
  try {
    const { bookingId } = req.body;
    if (!bookingId) {
      return res.status(400).json({ success: false, message: 'bookingId is required' });
    }

    const booking = await Booking.findById(bookingId).populate('slot');
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    if (booking.user.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Not authorised' });

    // Allow payment for ACTIVE sessions (before checkout)
    if (booking.status !== 'active') {
      return res.status(400).json({ success: false, message: 'Can only pay for active sessions' });
    }

    if (booking.paymentStatus === 'paid')
      return res.status(400).json({ success: false, message: 'Already paid' });

    // Fee will be calculated below after existingPayment check

    // Check for existing pending payment order
    const existingPayment = await Payment.findOne({ booking: bookingId, status: 'pending' });
    if (existingPayment) {
      return res.json({
        success: true,
        orderId: existingPayment.razorpayOrderId,
        amount: existingPayment.amount * 100,
        currency: 'INR',
        keyId: process.env.RAZORPAY_KEY_ID,
        bookingId,
      });
    }

    // Calculate live fee for active sessions
    const now = new Date();
    const durationMs = now - booking.checkIn;
    const liveFee = booking.fee > 0 ? booking.fee : Math.ceil((durationMs / 3600000) * booking.ratePerHour);

    const razorpayOrder = await razorpay.orders.create({
      amount: liveFee * 100, // paise
      currency: 'INR',
      receipt: `booking_${bookingId}`,
      notes: { bookingId: bookingId.toString(), userId: req.user._id.toString() },
    });

    await Payment.create({
      booking: bookingId,
      user: req.user._id,
      razorpayOrderId: razorpayOrder.id,
      amount: liveFee,
      status: 'pending',
    });

    res.json({
      success: true,
      orderId: razorpayOrder.id,
      amount: liveFee * 100,
      currency: 'INR',
      keyId: process.env.RAZORPAY_KEY_ID,
      bookingId,
      fee,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/payment/verify
// After Razorpay payment, mark booking paymentStatus = paid so exit is enabled
const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, bookingId } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !bookingId) {
      return res.status(400).json({ success: false, message: 'All payment fields required' });
    }

    const expected = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expected !== razorpay_signature)
      return res.status(400).json({ success: false, message: 'Invalid payment signature' });

    const payment = await Payment.findOneAndUpdate(
      { razorpayOrderId: razorpay_order_id },
      {
        razorpayPaymentId: razorpay_payment_id,
        razorpaySignature: razorpay_signature,
        status: 'paid',
        paidAt: new Date(),
      },
      { new: true }
    );

    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment record not found' });
    }

    // Mark booking as paid — this ENABLES the exit button
   const booking = await Booking.findById(bookingId);
    const checkOutTime = new Date();
    const durationMs = checkOutTime - booking.checkIn;
    const durationMins = Math.ceil(durationMs / 60000);
    const fee = Math.ceil((durationMs / 3600000) * booking.ratePerHour);

    // Keep status 'active' so the exit button remains visible in the dashboard;
    // the slot is freed and status set to 'completed' only when user clicks Exit.
    await Booking.findByIdAndUpdate(bookingId, {
      paymentStatus: 'paid',
      fee: fee,
    });

    res.json({ success: true, message: 'Payment verified successfully', payment });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/payment/history
const getPaymentHistory = async (req, res) => {
  try {
    const payments = await Payment.find({ user: req.user._id })
      .populate('booking', 'vehiclePlate checkIn checkOut fee duration')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: payments.length, payments });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/payment/admin/all
const getAllPayments = async (req, res) => {
  try {
    const payments = await Payment.find()
      .populate('user', 'name nickname')
      .populate({
        path: 'booking',
        populate: { path: 'slot', select: 'slotNumber zone' },
        select: 'vehiclePlate fee duration slot',
      })
      .sort({ createdAt: -1 });
    const totalRevenue = payments.filter(p => p.status === 'paid').reduce((s, p) => s + p.amount, 0);
    res.json({ success: true, count: payments.length, totalRevenue, payments });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { createOrder, verifyPayment, getPaymentHistory, getAllPayments };