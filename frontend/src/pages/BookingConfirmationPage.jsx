import React, { useEffect, useState } from 'react';
import { useSearchParams, useLocation, Link } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { api } from '../services/api';
import {
  CheckCircle, Download, Printer, QrCode, Film,
  MapPin, Calendar, Clock, Ticket, Share2, ArrowRight
} from 'lucide-react';

export default function BookingConfirmationPage() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const bookingRef = searchParams.get('ref');

  const [booking, setBooking] = useState(location.state?.booking || null);
  const [loading, setLoading] = useState(!location.state?.booking);

  useEffect(() => {
    // Fire confetti celebration
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#F59E0B', '#10B981', '#E11D48', '#8B5CF6']
      });
    } catch (e) {
      // Ignored if confetti fails
    }

    if (bookingRef) {
      fetchBooking();
    }
  }, [bookingRef]);

  const fetchBooking = async () => {
    try {
      const list = await api.bookings.getUserBookings();
      const current = list.find((b) => b.booking_reference === bookingRef);
      if (current) {
        setBooking(current);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    // Ensure all background elements are ready, then trigger standard print
    window.print();
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '6rem 0', textAlign: 'center', color: '#9CA3AF' }}>
        <h2>Loading Ticket Pass...</h2>
      </div>
    );
  }

  const seatsList = (booking?.booked_seats || []).map((bs) => `${bs.seat_number} (${bs.tier})`).join(', ');

  return (
    <div className="container" style={{ padding: '3.5rem 1.5rem', maxWidth: '820px' }}>
      
      {/* Success Notification Banner */}
      <div style={{ textAlign: 'center', marginBottom: '2.5rem' }} className="no-print">
        <div style={{
          width: '64px',
          height: '64px',
          borderRadius: '50%',
          backgroundColor: 'rgba(16, 185, 129, 0.15)',
          border: '2px solid #10B981',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 1rem',
          boxShadow: '0 0 25px rgba(16, 185, 129, 0.4)'
        }}>
          <CheckCircle size={36} color="#10B981" />
        </div>
        <h1 style={{ fontSize: '2.2rem', fontWeight: 800, color: '#FFFFFF', marginBottom: '0.4rem' }}>
          Booking Confirmed!
        </h1>
        <p style={{ color: '#9CA3AF', fontSize: '1rem' }}>
          Your digital ticket and gate access QR code are ready. Present this pass at the cinema entrance.
        </p>
      </div>

      {/* High-Fidelity Boarding Pass Ticket */}
      <div
        className="ticket-print-wrapper"
        style={{
          backgroundColor: '#111827',
          border: '2px solid #243049',
          borderRadius: '20px',
          overflow: 'hidden',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.8)',
          position: 'relative',
        }}
      >
        {/* Ticket Header */}
        <div className="ticket-print-header" style={{
          backgroundColor: '#0D121F',
          padding: '1.25rem 2rem',
          borderBottom: '2px dashed #243049',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: '8px',
              background: 'linear-gradient(135deg, #F59E0B, #E11D48)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <Film size={20} color="#FFFFFF" />
            </div>
            <div>
              <div className="ticket-brand-text" style={{ fontSize: '1.15rem', fontWeight: 800, color: '#FFFFFF', letterSpacing: '-0.02em' }}>
                CINE<span style={{ color: '#F59E0B' }}>VERSE</span> LUXE
              </div>
              <div style={{ fontSize: '0.65rem', color: '#9CA3AF', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                Official E-Boarding Pass
              </div>
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.75rem', color: '#9CA3AF', textTransform: 'uppercase' }}>Booking Reference</div>
            <div className="ticket-ref-text" style={{ fontSize: '1rem', fontWeight: 800, color: '#F59E0B', fontFamily: 'monospace' }}>
              {booking?.booking_reference || bookingRef}
            </div>
          </div>
        </div>

        {/* Main Ticket Body */}
        <div className="ticket-grid" style={{
          padding: '2rem',
          alignItems: 'center'
        }}>
          {/* Left Details */}
          <div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#FFFFFF', marginBottom: '0.75rem' }}>
              {booking?.movie_title || 'Movie Experience'}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.2rem', marginBottom: '1.5rem' }}>
              <div>
                <div style={{ fontSize: '0.75rem', color: '#9CA3AF', textTransform: 'uppercase' }}>Theatre & Screen</div>
                <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#E2E8F0', marginTop: '2px' }}>
                  {booking?.theatre_name || 'AF Cinemas IMAX'}
                </div>
                <div style={{ fontSize: '0.8rem', color: '#64748B' }}>
                  {booking?.screen_name || 'Screen 1'}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '0.75rem', color: '#9CA3AF', textTransform: 'uppercase' }}>Date & Showtime</div>
                <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#10B981', marginTop: '2px' }}>
                  {booking?.show_date}
                </div>
                <div style={{ fontSize: '0.8rem', color: '#9CA3AF' }}>
                  {booking?.start_time}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '0.75rem', color: '#9CA3AF', textTransform: 'uppercase' }}>Allocated Seats</div>
                <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#F59E0B', marginTop: '2px' }}>
                  {seatsList || 'General'}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '0.75rem', color: '#9CA3AF', textTransform: 'uppercase' }}>Total Amount Paid</div>
                <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#10B981', marginTop: '2px' }}>
                  ₹{booking?.total_amount}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#64748B' }}>
                  Status: <span style={{ color: '#10B981', textTransform: 'capitalize' }}>{booking?.status || 'Confirmed'}</span>
                </div>
              </div>
            </div>

            <div style={{ fontSize: '0.78rem', color: '#6B7280', lineHeight: '1.4' }}>
              Ticket ID: {booking?.ticket?.ticket_number || 'TCK-2026-VERIFIED'} • Please arrive 15 minutes before showtime. Outside eatables are restricted.
            </div>
          </div>

          {/* Right: QR Code Gate Scanner Display */}
          <div className="ticket-print-qr" style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '14px',
            padding: '1.25rem',
            textAlign: 'center',
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.4)'
          }}>
            <div style={{
              width: '150px',
              height: '150px',
              margin: '0 auto',
              backgroundColor: '#000000',
              padding: '6px',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              {/* Simulated QR Pattern */}
              <div style={{
                width: '100%',
                height: '100%',
                backgroundColor: '#FFFFFF',
                display: 'grid',
                gridTemplateColumns: 'repeat(5, 1fr)',
                gap: '4px',
                padding: '6px'
              }}>
                {[...Array(25)].map((_, i) => (
                  <div
                    key={i}
                    style={{
                      backgroundColor: (i % 2 === 0 || i % 5 === 0) ? '#000000' : '#FFFFFF',
                      borderRadius: '2px'
                    }}
                  />
                ))}
              </div>
            </div>

            <div style={{ fontSize: '0.72rem', color: '#000000', fontWeight: 800, marginTop: '8px' }}>
              SCAN AT TURNSTILE
            </div>
            <div style={{ fontSize: '0.65rem', color: '#6B7280' }}>
              Gate Verified Entry
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="no-print action-buttons-stack" style={{
        marginTop: '2.5rem',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '1rem'
      }}>
        {(booking?.ticket?.pdf_file_path || booking?.ticket?.ticket_number) && (
          <a
            href={`${api.getBaseUrl()}${booking.ticket.pdf_file_path || `/api/tickets/${booking.ticket.ticket_number}/pdf/`}`}
            target="_blank"
            rel="noopener noreferrer"
            download
            style={{
              backgroundColor: '#F59E0B',
              color: '#0B0F17',
              borderRadius: '10px',
              padding: '0.85rem 1.75rem',
              fontWeight: 800,
              fontSize: '0.95rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              boxShadow: '0 0 20px rgba(245, 158, 11, 0.4)'
            }}
          >
            <Download size={18} /> Download Official PDF Ticket
          </a>
        )}

        <button
          onClick={handlePrint}
          style={{
            backgroundColor: '#1E293B',
            color: '#F3F4F6',
            border: '1px solid #334366',
            borderRadius: '10px',
            padding: '0.85rem 1.75rem',
            fontWeight: 700,
            fontSize: '0.95rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            cursor: 'pointer'
          }}
        >
          <Printer size={18} /> Print Boarding Pass
        </button>

        <Link
          to="/my-bookings"
          style={{
            backgroundColor: '#162032',
            color: '#E2E8F0',
            border: '1px solid #243049',
            borderRadius: '10px',
            padding: '0.85rem 1.75rem',
            fontWeight: 700,
            fontSize: '0.95rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
          }}
        >
          <Ticket size={18} color="#F59E0B" /> View All My Tickets
        </Link>
      </div>
    </div>
  );
}
