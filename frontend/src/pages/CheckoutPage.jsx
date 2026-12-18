import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../services/api';
import {
  CreditCard, Smartphone, Building, ShieldCheck,
  Clock, AlertTriangle, CheckCircle, ArrowRight, Lock
} from 'lucide-react';

export default function CheckoutPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const bookingRef = searchParams.get('ref');

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Payment form state
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [cardNumber, setCardNumber] = useState('4532 •••• •••• 8892');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvv, setCardCvv] = useState('789');
  const [cardName, setCardName] = useState('Alex Mercer');
  const [upiId, setUpiId] = useState('alex@okaxis');

  // Countdown timer in seconds (starts at 600s = 10 mins)
  const [timeLeft, setTimeLeft] = useState(600);
  const [isExpired, setIsExpired] = useState(false);

  useEffect(() => {
    if (!bookingRef) {
      navigate('/');
      return;
    }
    fetchBookingDetails();
  }, [bookingRef]);

  // Timer countdown
  useEffect(() => {
    if (timeLeft <= 0) {
      setIsExpired(true);
      return;
    }
    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  const fetchBookingDetails = async () => {
    setLoading(true);
    try {
      const userBookings = await api.bookings.getUserBookings();
      const current = userBookings.find((b) => b.booking_reference === bookingRef);
      if (current) {
        setBooking(current);
        if (current.status === 'confirmed') {
          navigate(`/booking-confirmation?ref=${bookingRef}`);
          return;
        }
        if (current.status === 'cancelled' || current.status === 'expired') {
          setIsExpired(true);
          setTimeLeft(0);
          setErrorMessage("This seat reservation has expired. Please select your seats again.");
          return;
        }
        // Calculate remaining seconds from server hold expiry
        const heldSeat = (current.booked_seats || []).find((s) => s.held_until);
        if (heldSeat && heldSeat.held_until) {
          const expiryTime = new Date(heldSeat.held_until).getTime();
          const remainingSecs = Math.max(0, Math.floor((expiryTime - Date.now()) / 1000));
          setTimeLeft(remainingSecs);
          if (remainingSecs <= 0) {
            setIsExpired(true);
            setErrorMessage("Reservation expired. Please select your seats again.");
          }
        }
      } else {
        setErrorMessage("Booking reservation reference not found.");
      }
    } catch (err) {
      setErrorMessage(err.message || "Failed to load booking details.");
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    if (isExpired) {
      setErrorMessage("Reservation expired. Please select your seats again.");
      return;
    }

    setPaying(true);
    setErrorMessage('');

    try {
      const res = await api.checkout.processPayment(bookingRef, paymentMethod, {
        simulated_card_last4: '8892',
        upi_id: upiId
      });
      navigate(`/booking-confirmation?ref=${encodeURIComponent(bookingRef)}`, {
        state: { booking: res.booking }
      });
    } catch (err) {
      setErrorMessage(err.message || 'Payment processing failed. Please try again.');
    } finally {
      setPaying(false);
    }
  };

  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '6rem 0', textAlign: 'center', color: '#9CA3AF' }}>
        <h2>Loading Checkout Session...</h2>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '3rem 1.5rem', maxWidth: '1000px' }}>
      
      {/* Reservation Hold Countdown Banner */}
      <div style={{
        backgroundColor: isExpired ? 'rgba(239, 68, 68, 0.2)' : 'rgba(245, 158, 11, 0.15)',
        border: `1px solid ${isExpired ? '#EF4444' : '#F59E0B'}`,
        borderRadius: '14px',
        padding: '1rem 1.5rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1rem',
        marginBottom: '2.5rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Clock size={24} color={isExpired ? '#EF4444' : '#F59E0B'} />
          <div>
            <div style={{ fontWeight: 800, color: isExpired ? '#FCA5A5' : '#FCD34D', fontSize: '1.05rem' }}>
              {isExpired ? 'Reservation Hold Expired!' : 'Seats Temporarily Reserved'}
            </div>
            <div style={{ fontSize: '0.85rem', color: '#9CA3AF' }}>
              {isExpired
                ? 'Your 10-minute seat lock has lapsed. Please reselect your seats.'
                : 'Complete payment before the timer expires to secure your tickets.'}
            </div>
          </div>
        </div>

        <div style={{
          fontSize: '1.5rem',
          fontWeight: 900,
          fontFamily: 'monospace',
          color: isExpired ? '#EF4444' : '#F59E0B',
          backgroundColor: '#0D121F',
          padding: '4px 16px',
          borderRadius: '8px',
          border: '1px solid #243049'
        }}>
          {formatTimer(Math.max(0, timeLeft))}
        </div>
      </div>

      {errorMessage && (
        <div style={{
          backgroundColor: 'rgba(239, 68, 68, 0.15)',
          border: '1px solid #EF4444',
          borderRadius: '12px',
          padding: '1rem',
          color: '#FCA5A5',
          fontSize: '0.9rem',
          marginBottom: '2rem'
        }}>
          {errorMessage}
        </div>
      )}

      <div className="checkout-grid">
        
        {/* Left: Payment Gateway Sandbox */}
        <div style={{
          backgroundColor: '#111827',
          border: '1px solid #1E293B',
          borderRadius: '18px',
          padding: '2rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#F3F4F6' }}>
              Payment Method
            </h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.78rem', color: '#10B981', fontWeight: 600 }}>
              <ShieldCheck size={16} /> 256-Bit SSL Encrypted
            </div>
          </div>

          {/* Payment Method Tabs */}
          <div className="payment-methods-grid">
            <button
              type="button"
              onClick={() => setPaymentMethod('card')}
              style={{
                backgroundColor: paymentMethod === 'card' ? '#1F293D' : '#162032',
                border: paymentMethod === 'card' ? '2px solid #F59E0B' : '1px solid #243049',
                color: paymentMethod === 'card' ? '#F59E0B' : '#9CA3AF',
                borderRadius: '10px',
                padding: '0.75rem',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '0.4rem',
                cursor: 'pointer',
                fontWeight: 700,
                fontSize: '0.82rem'
              }}
            >
              <CreditCard size={20} />
              Card Payment
            </button>

            <button
              type="button"
              onClick={() => setPaymentMethod('upi')}
              style={{
                backgroundColor: paymentMethod === 'upi' ? '#1F293D' : '#162032',
                border: paymentMethod === 'upi' ? '2px solid #F59E0B' : '1px solid #243049',
                color: paymentMethod === 'upi' ? '#F59E0B' : '#9CA3AF',
                borderRadius: '10px',
                padding: '0.75rem',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '0.4rem',
                cursor: 'pointer',
                fontWeight: 700,
                fontSize: '0.82rem'
              }}
            >
              <Smartphone size={20} />
              UPI / QR
            </button>

            <button
              type="button"
              onClick={() => setPaymentMethod('netbanking')}
              style={{
                backgroundColor: paymentMethod === 'netbanking' ? '#1F293D' : '#162032',
                border: paymentMethod === 'netbanking' ? '2px solid #F59E0B' : '1px solid #243049',
                color: paymentMethod === 'netbanking' ? '#F59E0B' : '#9CA3AF',
                borderRadius: '10px',
                padding: '0.75rem',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '0.4rem',
                cursor: 'pointer',
                fontWeight: 700,
                fontSize: '0.82rem'
              }}
            >
              <Building size={20} />
              Net Banking
            </button>
          </div>

          {/* Payment Form */}
          <form onSubmit={handlePayment}>
            {paymentMethod === 'card' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', color: '#9CA3AF', marginBottom: '0.4rem' }}>
                    Cardholder Name
                  </label>
                  <input
                    type="text"
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                    required
                    style={{
                      width: '100%',
                      backgroundColor: '#162032',
                      border: '1px solid #243049',
                      borderRadius: '8px',
                      padding: '0.75rem',
                      color: '#FFFFFF',
                      fontSize: '0.9rem',
                      outline: 'none'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', color: '#9CA3AF', marginBottom: '0.4rem' }}>
                    Card Number (Sandbox Simulation)
                  </label>
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    required
                    style={{
                      width: '100%',
                      backgroundColor: '#162032',
                      border: '1px solid #243049',
                      borderRadius: '8px',
                      padding: '0.75rem',
                      color: '#FFFFFF',
                      fontSize: '0.9rem',
                      outline: 'none'
                    }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', color: '#9CA3AF', marginBottom: '0.4rem' }}>
                      Expiry Date
                    </label>
                    <input
                      type="text"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      required
                      style={{
                        width: '100%',
                        backgroundColor: '#162032',
                        border: '1px solid #243049',
                        borderRadius: '8px',
                        padding: '0.75rem',
                        color: '#FFFFFF',
                        fontSize: '0.9rem',
                        outline: 'none'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', color: '#9CA3AF', marginBottom: '0.4rem' }}>
                      CVV / CVC
                    </label>
                    <input
                      type="password"
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value)}
                      required
                      maxLength={4}
                      style={{
                        width: '100%',
                        backgroundColor: '#162032',
                        border: '1px solid #243049',
                        borderRadius: '8px',
                        padding: '0.75rem',
                        color: '#FFFFFF',
                        fontSize: '0.9rem',
                        outline: 'none'
                      }}
                    />
                  </div>
                </div>
              </div>
            )}

            {paymentMethod === 'upi' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', color: '#9CA3AF', marginBottom: '0.4rem' }}>
                    Virtual Payment Address (VPA / UPI ID)
                  </label>
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="e.g. yourname@okhdfcbank"
                    required
                    style={{
                      width: '100%',
                      backgroundColor: '#162032',
                      border: '1px solid #243049',
                      borderRadius: '8px',
                      padding: '0.75rem',
                      color: '#FFFFFF',
                      fontSize: '0.9rem',
                      outline: 'none'
                    }}
                  />
                </div>
                <div style={{
                  backgroundColor: '#162032',
                  border: '1px dashed #334366',
                  borderRadius: '10px',
                  padding: '1.5rem',
                  textAlign: 'center',
                  color: '#9CA3AF',
                  fontSize: '0.85rem'
                }}>
                  Instant UPI approval will simulate authorization on Google Pay, PhonePe, or BHIM.
                </div>
              </div>
            )}

            {paymentMethod === 'netbanking' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <label style={{ fontSize: '0.82rem', color: '#9CA3AF' }}>Choose Popular Bank</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  {['HDFC Bank', 'ICICI Bank', 'State Bank of India', 'Axis Bank'].map((b) => (
                    <div
                      key={b}
                      style={{
                        backgroundColor: '#162032',
                        border: '1px solid #243049',
                        borderRadius: '8px',
                        padding: '0.75rem',
                        textAlign: 'center',
                        fontSize: '0.85rem',
                        fontWeight: 600,
                        color: '#E2E8F0',
                        cursor: 'pointer'
                      }}
                    >
                      {b}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Sandbox Notice */}
            <div style={{
              marginTop: '1.75rem',
              backgroundColor: '#0D121F',
              border: '1px solid #1E293B',
              borderRadius: '8px',
              padding: '0.75rem 1rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontSize: '0.78rem',
              color: '#9CA3AF'
            }}>
              <Lock size={14} color="#10B981" />
              <span>
                <b>Test Gateway Environment:</b> No real funds will be charged. Clicking below verifies seat lock and issues official PDF pass.
              </span>
            </div>

            <button
              type="submit"
              disabled={paying || isExpired}
              style={{
                marginTop: '1.5rem',
                width: '100%',
                backgroundColor: isExpired ? '#4B5563' : '#F59E0B',
                color: '#0B0F17',
                border: 'none',
                borderRadius: '10px',
                padding: '0.95rem',
                fontSize: '1rem',
                fontWeight: 800,
                cursor: paying || isExpired ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                boxShadow: isExpired ? 'none' : '0 0 25px rgba(245, 158, 11, 0.4)'
              }}
            >
              {paying ? 'Authorizing Sandbox Payment...' : `Pay & Confirm ₹${booking ? booking.total_amount : '0.00'}`}
              {!paying && !isExpired && <ArrowRight size={18} />}
            </button>
          </form>
        </div>

        {/* Right: Booking Order Summary */}
        <div style={{
          backgroundColor: '#131B2A',
          border: '1px solid #1E293B',
          borderRadius: '18px',
          padding: '1.75rem'
        }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#F3F4F6', marginBottom: '1.25rem' }}>
            Order Summary
          </h3>

          {booking && (
            <div>
              <div style={{ borderBottom: '1px solid #1E293B', paddingBottom: '1rem', marginBottom: '1rem' }}>
                <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#FFFFFF' }}>
                  {booking.movie_title}
                </div>
                <div style={{ fontSize: '0.85rem', color: '#9CA3AF', marginTop: '3px' }}>
                  {booking.theatre_name} • {booking.screen_name}
                </div>
                <div style={{ fontSize: '0.82rem', color: '#10B981', marginTop: '2px', fontWeight: 600 }}>
                  {booking.show_date} at {booking.start_time}
                </div>
              </div>

              {/* Reserved Seats List */}
              <div style={{ marginBottom: '1.25rem' }}>
                <div style={{ fontSize: '0.8rem', color: '#9CA3AF', marginBottom: '0.4rem', textTransform: 'uppercase' }}>
                  Seats Reserved ({booking.total_seats})
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                  {(booking.booked_seats || []).map((bs) => (
                    <span
                      key={bs.id}
                      style={{
                        backgroundColor: '#1F293D',
                        border: '1px solid #334366',
                        borderRadius: '6px',
                        padding: '2px 8px',
                        fontSize: '0.82rem',
                        fontWeight: 700,
                        color: '#F59E0B'
                      }}
                    >
                      {bs.seat_number} ({bs.tier})
                    </span>
                  ))}
                </div>
              </div>

              {/* Cost Breakdown */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', fontSize: '0.88rem', color: '#9CA3AF', borderBottom: '1px solid #1E293B', paddingBottom: '1rem', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Ticket Subtotal</span>
                  <span style={{ color: '#F3F4F6', fontWeight: 600 }}>₹{booking.subtotal}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>GST / Taxes (18%)</span>
                  <span style={{ color: '#F3F4F6', fontWeight: 600 }}>₹{booking.tax_amount}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Convenience Fee</span>
                  <span style={{ color: '#F3F4F6', fontWeight: 600 }}>₹{booking.convenience_fee}</span>
                </div>
              </div>

              {/* Grand Total */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '1rem', fontWeight: 700, color: '#F3F4F6' }}>Grand Total</span>
                <span style={{ fontSize: '1.5rem', fontWeight: 900, color: '#10B981' }}>
                  ₹{booking.total_amount}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
