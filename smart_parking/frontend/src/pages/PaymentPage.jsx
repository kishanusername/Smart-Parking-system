import { useState } from 'react';
import { createPaymentOrder, verifyPayment } from '../services/api';

const RAZORPAY_KEY_ID = import.meta.env.VITE_RAZORPAY_KEY_ID;

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (document.getElementById('razorpay-script')) return resolve(true);
    const script = document.createElement('script');
    script.id = 'razorpay-script';
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function PaymentPage({ booking, user, onPaymentSuccess, onBack }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [paid, setPaid] = useState(booking?.paymentStatus === 'paid');

  const durationText = booking?.duration
    ? `${Math.floor(booking.duration / 60)}h ${booking.duration % 60}m`
    : '—';

  const handlePayNow = async () => {
    setError('');
    setLoading(true);
    try {
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        setError('Failed to load payment gateway. Check your internet connection.');
        setLoading(false);
        return;
      }

      const orderData = await createPaymentOrder(booking._id);

      const options = {
        key: orderData.keyId || RAZORPAY_KEY_ID,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'MyVehicle Smart Parking',
        description: `Parking fee for ${booking.vehiclePlate}`,
        order_id: orderData.orderId,
        prefill: {
          name: user?.name || '',
          email: user?.email || '',
          contact: user?.phone || '',
        },
        theme: { color: '#6366f1' },
        handler: async (response) => {
          try {
            await verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              bookingId: booking._id,
            });
            setPaid(true);
            onPaymentSuccess && onPaymentSuccess();
          } catch {
            setError('Verification failed. Contact support with payment ID: ' + response.razorpay_payment_id);
          }
        },
        modal: { ondismiss: () => setLoading(false) },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (r) => {
        setError(`Payment failed: ${r.error.description}`);
        setLoading(false);
      });
      rzp.open();
    } catch (err) {
      setError(err.message || 'Something went wrong.');
      setLoading(false);
    }
  };

  const s = {
    page: { minHeight: '100vh', background: 'linear-gradient(135deg, #0f0f1a 0%, #1a1a2e 50%, #16213e 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px', fontFamily: 'Inter, system-ui, sans-serif' },
    card: { background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '20px', padding: '40px', width: '100%', maxWidth: '480px', color: '#fff', backdropFilter: 'blur(12px)' },
    title: { fontSize: '24px', fontWeight: '700', marginBottom: '8px', textAlign: 'center' },
    subtitle: { color: '#a0a0c0', fontSize: '14px', textAlign: 'center', marginBottom: '32px' },
    row: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid rgba(255,255,255,0.07)' },
    label: { color: '#a0a0c0', fontSize: '14px' },
    value: { fontWeight: '600', fontSize: '14px' },
    feeRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 0 0', marginTop: '8px' },
    feeLabel: { fontSize: '18px', fontWeight: '600' },
    feeValue: { fontSize: '28px', fontWeight: '800', color: '#6366f1' },
    payBtn: { width: '100%', marginTop: '28px', padding: '16px', borderRadius: '12px', border: 'none', background: loading || paid ? '#4a4a6a' : 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: '#fff', fontSize: '16px', fontWeight: '700', cursor: loading || paid ? 'not-allowed' : 'pointer' },
    backBtn: { width: '100%', marginTop: '12px', padding: '12px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.15)', background: 'transparent', color: '#a0a0c0', fontSize: '14px', cursor: 'pointer' },
    error: { marginTop: '16px', padding: '12px 16px', borderRadius: '10px', background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', color: '#f87171', fontSize: '13px' },
    successBanner: { textAlign: 'center', padding: '20px', borderRadius: '12px', background: 'rgba(34,197,94,0.15)', border: '1px solid rgba(34,197,94,0.3)', marginBottom: '20px' },
  };

  return (
    <div style={s.page}>
      <div style={s.card}>
        <div style={s.title}>🏎️ Parking Payment</div>
        <div style={s.subtitle}>Review your session and complete payment</div>

        {paid && (
          <div style={s.successBanner}>
            <div style={{ fontSize: '40px', marginBottom: '8px' }}>✅</div>
            <div style={{ color: '#4ade80', fontWeight: '700', fontSize: '18px' }}>Payment Successful!</div>
            <div style={{ color: '#86efac', fontSize: '13px', marginTop: '4px' }}>Your receipt has been recorded.</div>
          </div>
        )}

        <div style={s.row}><span style={s.label}>Vehicle</span><span style={s.value}>{booking?.vehiclePlate || '—'}</span></div>
        <div style={s.row}><span style={s.label}>Vehicle Type</span><span style={{ ...s.value, textTransform: 'capitalize' }}>{booking?.vehicleType || '—'}</span></div>
        <div style={s.row}><span style={s.label}>Check-in</span><span style={s.value}>{booking?.checkIn ? new Date(booking.checkIn).toLocaleString('en-IN') : '—'}</span></div>
        <div style={s.row}><span style={s.label}>Check-out</span><span style={s.value}>{booking?.checkOut ? new Date(booking.checkOut).toLocaleString('en-IN') : '—'}</span></div>
        <div style={s.row}><span style={s.label}>Duration</span><span style={s.value}>{durationText}</span></div>
        <div style={s.row}><span style={s.label}>Rate</span><span style={s.value}>₹{booking?.ratePerHour || 30}/hr</span></div>
        <div style={s.feeRow}><span style={s.feeLabel}>Total Amount</span><span style={s.feeValue}>₹{booking?.fee || 0}</span></div>

        {error && <div style={s.error}>⚠️ {error}</div>}

        <button style={s.payBtn} onClick={handlePayNow} disabled={loading || paid}>
          {paid ? '✅ Paid' : loading ? 'Processing…' : `Pay ₹${booking?.fee || 0} with Razorpay`}
        </button>
        <button style={s.backBtn} onClick={onBack}>← Back to Dashboard</button>
      </div>
    </div>
  );
}