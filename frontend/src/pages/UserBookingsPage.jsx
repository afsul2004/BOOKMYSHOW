import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Ticket, Calendar, Clock, MapPin, Download, AlertTriangle,
  CheckCircle, XCircle, ArrowLeft, RefreshCw
} from 'lucide-react';

export default function UserBookingsPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  // Cancel modal state
  const [cancellingBooking, setCancellingBooking] = useState(null);
  const [cancelReason, setCancelReason] = useState('Change of schedule');
  const [cancelling, setCancelling] = useState(false);
  const [actionMessage, setActionMessage] = useState('');

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login?redirect=/my-bookings');
      return;
    }
    fetchBookings();
  }, [isAuthenticated]);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const data = await api.bookings.getUserBookings();
      setBookings(data);
    } catch (err) {
      console.error("Failed to load user bookings:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async () => {
    if (!cancellingBooking) return;
    setCancelling(true);
    setActionMessage('');
    try {
      const res = await api.bookings.cancelBooking(cancellingBooking.id, cancelReason);
      setActionMessage(`Booking cancelled successfully. Refund of ₹${res.refund_amount} processed.`);
      setCancellingBooking(null);
      fetchBookings();
    } catch (err) {
      setActionMessage(err.message || "Unable to cancel booking.");
    } finally {
      setCancelling(false);
    }
  };

  const filteredBookings = bookings.filter((b) => {
    if (filter === 'all') return true;
    return b.status === filter;
  });

  return (
    <div className="container" style={{ padding: '3rem 1.5rem', maxWidth: '960px' }}>
      
      {/* Page Header */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1rem',
        marginBottom: '2rem'
      }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#FFFFFF', marginBottom: '0.25rem' }}>
            My Cinema Tickets & Bookings
          </h1>
          <p style={{ color: '#9CA3AF', fontSize: '0.9rem' }}>
            View your active e-tickets, past movies, and gate verification passes.
          </p>
        </div>

        <button
          onClick={fetchBookings}
          style={{
            backgroundColor: '#1E293B',
            border: '1px solid #334366',
            color: '#CBD5E1',
            borderRadius: '8px',
            padding: '0.5rem 1rem',
            fontSize: '0.85rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            cursor: 'pointer'
          }}
        >
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      {actionMessage && (
        <div style={{
          backgroundColor: 'rgba(16, 185, 129, 0.15)',
          border: '1px solid #10B981',
          borderRadius: '10px',
          padding: '0.9rem 1.25rem',
          color: '#10B981',
          fontSize: '0.9rem',
          marginBottom: '1.75rem',
        }}>
          {actionMessage}
        </div>
      )}

      {/* Status Filters */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '2rem' }}>
        {['all', 'confirmed', 'cancelled'].map((st) => (
          <button
            key={st}
            onClick={() => setFilter(st)}
            style={{
              backgroundColor: filter === st ? '#F59E0B' : '#162032',
              color: filter === st ? '#0B0F17' : '#9CA3AF',
              border: filter === st ? 'none' : '1px solid #243049',
              borderRadius: '8px',
              padding: '0.5rem 1.2rem',
              fontSize: '0.85rem',
              fontWeight: 700,
              cursor: 'pointer',
              textTransform: 'capitalize'
            }}
          >
            {st} ({st === 'all' ? bookings.length : bookings.filter(b => b.status === st).length})
          </button>
        ))}
      </div>

      {/* Bookings List */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '5rem 0', color: '#9CA3AF' }}>
          Loading your reservations...
        </div>
      ) : filteredBookings.length === 0 ? (
        <div style={{
          backgroundColor: '#111827',
          border: '1px solid #1E293B',
          borderRadius: '16px',
          padding: '4rem 2rem',
          textAlign: 'center',
          color: '#9CA3AF'
        }}>
          <Ticket size={44} color="#6B7280" style={{ marginBottom: '1rem' }} />
          <h3 style={{ color: '#F3F4F6', fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.4rem' }}>
            No Bookings Found
          </h3>
          <p style={{ fontSize: '0.9rem', marginBottom: '1.5rem' }}>
            You haven't made any bookings under the "{filter}" category yet.
          </p>
          <Link
            to="/"
            style={{
              backgroundColor: '#F59E0B',
              color: '#0B0F17',
              borderRadius: '8px',
              padding: '0.65rem 1.5rem',
              fontWeight: 700,
              fontSize: '0.9rem',
              display: 'inline-block'
            }}
          >
            Explore Now Showing Movies
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {filteredBookings.map((b) => {
            const seatsStr = (b.booked_seats || []).map((bs) => `${bs.seat_number} (${bs.tier})`).join(', ');
            const isConfirmed = b.status === 'confirmed';
            const isCancelled = b.status === 'cancelled';

            return (
              <div
                key={b.id}
                style={{
                  backgroundColor: '#131B2A',
                  border: '1px solid #1E293B',
                  borderRadius: '16px',
                  padding: '1.5rem',
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '1.5rem',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  transition: 'border-color 0.2s',
                }}
              >
                {/* Movie & Details */}
                <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center', flexWrap: 'wrap' }}>
                  {b.movie_poster && (
                    <img
                      src={b.movie_poster}
                      alt={b.movie_title}
                      style={{
                        width: '72px',
                        height: '100px',
                        borderRadius: '8px',
                        objectFit: 'cover'
                      }}
                    />
                  )}
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '4px' }}>
                      <span style={{ fontSize: '1.2rem', fontWeight: 800, color: '#FFFFFF' }}>
                        {b.movie_title}
                      </span>
                      <span style={{
                        fontSize: '0.72rem',
                        fontWeight: 800,
                        textTransform: 'uppercase',
                        padding: '2px 8px',
                        borderRadius: '6px',
                        backgroundColor: isConfirmed ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                        color: isConfirmed ? '#10B981' : '#EF4444',
                        border: `1px solid ${isConfirmed ? 'rgba(16, 185, 129, 0.4)' : 'rgba(239, 68, 68, 0.4)'}`
                      }}>
                        {b.status}
                      </span>
                    </div>

                    <div style={{ fontSize: '0.85rem', color: '#9CA3AF', marginBottom: '4px' }}>
                      {b.theatre_name} • {b.screen_name}
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', fontSize: '0.82rem', color: '#CBD5E1' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Calendar size={13} color="#F59E0B" /> {b.show_date}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Clock size={13} color="#10B981" /> {b.start_time}
                      </span>
                      <span>
                        Seats: <b style={{ color: '#F59E0B' }}>{seatsStr}</b>
                      </span>
                    </div>

                    <div style={{ fontSize: '0.78rem', color: '#64748B', marginTop: '6px', fontFamily: 'monospace' }}>
                      Ref: {b.booking_reference} • Paid: ₹{b.total_amount}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                  {isConfirmed && (b.ticket?.pdf_file_path || b.ticket?.ticket_number) && (
                    <a
                      href={`${api.getBaseUrl()}${b.ticket.pdf_file_path || `/api/tickets/${b.ticket.ticket_number}/pdf/`}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      download
                      style={{
                        backgroundColor: '#1E293D',
                        border: '1px solid #334366',
                        color: '#F3F4F6',
                        borderRadius: '8px',
                        padding: '0.55rem 1rem',
                        fontSize: '0.85rem',
                        fontWeight: 600,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.4rem'
                      }}
                    >
                      <Download size={15} color="#F59E0B" /> PDF Pass
                    </a>
                  )}

                  {isConfirmed && (
                    <Link
                      to={`/booking-confirmation?ref=${b.booking_reference}`}
                      style={{
                        backgroundColor: '#162032',
                        border: '1px solid #243049',
                        color: '#F59E0B',
                        borderRadius: '8px',
                        padding: '0.55rem 1rem',
                        fontSize: '0.85rem',
                        fontWeight: 700,
                      }}
                    >
                      View QR Ticket
                    </Link>
                  )}

                  {isConfirmed && (
                    <button
                      onClick={() => setCancellingBooking(b)}
                      style={{
                        backgroundColor: 'transparent',
                        border: '1px solid rgba(239, 68, 68, 0.4)',
                        color: '#EF4444',
                        borderRadius: '8px',
                        padding: '0.55rem 0.9rem',
                        fontSize: '0.82rem',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      Cancel Booking
                    </button>
                  )}

                  {isCancelled && b.refund_amount > 0 && (
                    <div style={{ fontSize: '0.82rem', color: '#10B981', fontWeight: 600 }}>
                      Refunded: ₹{b.refund_amount}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Cancellation Confirmation Modal */}
      {cancellingBooking && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          backdropFilter: 'blur(6px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100,
          padding: '1rem'
        }}>
          <div style={{
            backgroundColor: '#111827',
            border: '1px solid #1E293B',
            borderRadius: '16px',
            padding: '2rem',
            width: '100%',
            maxWidth: '500px',
            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.8)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem', color: '#EF4444' }}>
              <AlertTriangle size={24} />
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#FFFFFF' }}>
                Cancel Ticket Reservation?
              </h3>
            </div>

            <p style={{ color: '#9CA3AF', fontSize: '0.9rem', lineHeight: '1.5', marginBottom: '1.25rem' }}>
              Are you sure you want to cancel your tickets for <b>{cancellingBooking.movie_title}</b>?
            </p>

            {/* Refund Rules breakdown */}
            <div style={{
              backgroundColor: '#162032',
              border: '1px solid #243049',
              borderRadius: '10px',
              padding: '1rem',
              marginBottom: '1.5rem',
              fontSize: '0.85rem',
              color: '#CBD5E1'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span>Paid Amount:</span>
                <span>₹{cancellingBooking.total_amount}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', color: '#EF4444' }}>
                <span>Cancellation Fee (15%):</span>
                <span>-₹{(cancellingBooking.total_amount * 0.15).toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, color: '#10B981', borderTop: '1px solid #243049', paddingTop: '6px', marginTop: '6px' }}>
                <span>Estimated Refund (85%):</span>
                <span>₹{(cancellingBooking.total_amount * 0.85).toFixed(2)}</span>
              </div>
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontSize: '0.82rem', color: '#9CA3AF', marginBottom: '0.4rem' }}>
                Reason for Cancellation
              </label>
              <select
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                style={{
                  width: '100%',
                  backgroundColor: '#0D121F',
                  border: '1px solid #243049',
                  borderRadius: '8px',
                  padding: '0.65rem',
                  color: '#FFFFFF',
                  fontSize: '0.88rem',
                  outline: 'none'
                }}
              >
                <option value="Change of schedule">Change of schedule</option>
                <option value="Booked wrong date/time">Booked wrong date/time</option>
                <option value="Health emergency">Health emergency</option>
                <option value="Found better seats">Found better seats</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setCancellingBooking(null)}
                style={{
                  backgroundColor: '#1F293D',
                  border: '1px solid #334366',
                  color: '#CBD5E1',
                  borderRadius: '8px',
                  padding: '0.65rem 1.25rem',
                  fontSize: '0.88rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Keep Tickets
              </button>
              <button
                type="button"
                onClick={handleCancelBooking}
                disabled={cancelling}
                style={{
                  backgroundColor: '#EF4444',
                  border: 'none',
                  color: '#FFFFFF',
                  borderRadius: '8px',
                  padding: '0.65rem 1.4rem',
                  fontSize: '0.88rem',
                  fontWeight: 700,
                  cursor: cancelling ? 'wait' : 'pointer'
                }}
              >
                {cancelling ? 'Cancelling...' : 'Confirm Cancellation'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
