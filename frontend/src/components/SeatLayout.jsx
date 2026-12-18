import React, { useState } from 'react';
import { Armchair, Check, Lock, Sparkles, Clock, Play, X } from 'lucide-react';

export default function SeatLayout({
  seatsData,
  pricing,
  selectedSeatIds,
  onSeatToggle,
  onProceedToHold,
  loadingHold,
  movieTitle,
  moviePoster,
  movieBanner,
  movieTrailer,
}) {
  const [activeTierFilter, setActiveTierFilter] = useState('all');
  const [viewMode, setViewMode] = useState('3d');
  const [isTrailerPlaying, setIsTrailerPlaying] = useState(false);

  const getTrailerEmbedUrl = () => {
    if (!movieTrailer) return '';
    let videoId = '';
    if (movieTrailer.includes('youtube.com/watch?v=')) {
      videoId = movieTrailer.split('v=')[1]?.split('&')[0];
    } else if (movieTrailer.includes('youtu.be/')) {
      videoId = movieTrailer.split('youtu.be/')[1]?.split('?')[0];
    }
    return videoId ? `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&controls=1&rel=0` : movieTrailer;
  };

  // Group seats by row_letter
  const rows = {};
  if (seatsData && Array.isArray(seatsData)) {
    seatsData.forEach((seat) => {
      if (!rows[seat.row_letter]) {
        rows[seat.row_letter] = [];
      }
      rows[seat.row_letter].push(seat);
    });
  }

  // Calculate pricing breakdown
  const selectedSeats = (seatsData || []).filter((s) => selectedSeatIds.includes(s.id));
  const subtotal = selectedSeats.reduce((sum, s) => sum + s.price, 0);
  const tax = Math.round(subtotal * 0.18 * 100) / 100;
  const convenienceFee = selectedSeats.length > 0 ? 30.0 : 0.0;
  const grandTotal = Math.round((subtotal + tax + convenienceFee) * 100) / 100;

  const getSeatClassName = (seat) => {
    if (selectedSeatIds.includes(seat.id)) {
      return 'seat-btn seat-selected';
    }
    if (seat.status === 'booked') {
      return 'seat-btn seat-booked';
    }
    if (seat.status === 'held') {
      return 'seat-btn seat-held';
    }
    if (seat.tier === 'silver') {
      return 'seat-btn seat-silver';
    }
    if (seat.tier === 'gold') {
      return 'seat-btn seat-gold';
    }
    if (seat.tier === 'premium') {
      return 'seat-btn seat-premium';
    }
    return 'seat-btn seat-silver';
  };

  return (
    <div className="seat-layout-card">
      {/* Seating Legend Bar */}
      <div className="seat-legend-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div className="seat-btn seat-silver" style={{ width: '22px', height: '22px' }} />
          <span>Silver (₹{pricing?.silver || 180})</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div className="seat-btn seat-gold" style={{ width: '22px', height: '22px' }} />
          <span>Gold (₹{pricing?.gold || 280})</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div className="seat-btn seat-premium" style={{ width: '22px', height: '22px' }} />
          <span>Premium Recliner (₹{pricing?.premium || 450})</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div className="seat-btn seat-selected" style={{ width: '22px', height: '22px' }} />
          <span style={{ color: '#10B981', fontWeight: 600 }}>Selected</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div className="seat-btn seat-held" style={{ width: '22px', height: '22px' }} />
          <span style={{ color: '#F97316' }}>Held (Checkout)</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div className="seat-btn seat-booked" style={{ width: '22px', height: '22px' }} />
          <span>Sold Out</span>
        </div>
      </div>

      <div className="seat-view-toggle" role="group" aria-label="Seat view">
        <button
          type="button"
          className={viewMode === '3d' ? 'active' : ''}
          onClick={() => setViewMode('3d')}
        >
          Theatre experience
        </button>
        <button
          type="button"
          className={viewMode === '2d' ? 'active' : ''}
          onClick={() => setViewMode('2d')}
        >
          Seat map
        </button>
      </div>

      {viewMode === '3d' ? (
        <div className="theatre-3d-shell">
          <div
            className="theatre-3d-screen"
            style={{
              backgroundImage: !isTrailerPlaying && (movieBanner || moviePoster)
                ? `linear-gradient(rgba(5, 8, 14, 0.12), rgba(5, 8, 14, 0.72)), url(${movieBanner || moviePoster})`
                : undefined,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            {isTrailerPlaying && movieTrailer ? (
              <>
                <iframe
                  className="theatre-screen-video"
                  src={getTrailerEmbedUrl()}
                  title={`${movieTitle} trailer`}
                  allow="autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                />
                <button
                  type="button"
                  className="theatre-screen-stop"
                  onClick={() => setIsTrailerPlaying(false)}
                  aria-label="Stop trailer preview"
                  title="Stop trailer"
                >
                  <X size={16} />
                </button>
              </>
            ) : (
              <button
                type="button"
                className="theatre-screen-preview"
                onClick={() => setIsTrailerPlaying(true)}
                disabled={!movieTrailer}
                title={movieTrailer ? `Play ${movieTitle} trailer on the theatre screen` : 'Trailer unavailable'}
              >
                {movieTrailer ? <Play size={19} fill="currentColor" /> : <span aria-hidden="true">AF</span>}
                <span>{movieTrailer ? 'Play trailer on screen' : movieTitle}</span>
              </button>
            )}
          </div>
          <div className="theatre-3d-room">
            <div className="theatre-3d-seats">
              {Object.keys(rows).sort().map((rowLetter) => {
                const rowSeats = rows[rowLetter].sort((a, b) => a.col_number - b.col_number);
                return (
                  <div className="theatre-3d-row" key={rowLetter}>
                    <span className="theatre-3d-row-label">{rowLetter}</span>
                    <div className="theatre-3d-row-seats">
                      {rowSeats.map((seat) => {
                        const unavailable = seat.status === 'booked' || seat.status === 'held';
                        const selected = selectedSeatIds.includes(seat.id);
                        const tierClass = seat.tier === 'premium'
                          ? 'premium'
                          : seat.tier === 'gold'
                            ? 'gold'
                            : 'silver';
                        return (
                          <button
                            type="button"
                            key={seat.id}
                            className={`theatre-3d-seat ${tierClass} ${selected ? 'selected' : ''} ${unavailable ? 'unavailable' : ''}`}
                            disabled={unavailable}
                            onClick={() => onSeatToggle(seat)}
                            title={`${seat.seat_number} - ${seat.tier.toUpperCase()} (₹${seat.price})`}
                            aria-label={`${seat.seat_number}, ${seat.tier}, ₹${seat.price}${selected ? ', selected' : ''}`}
                          >
                            <Armchair size={15} strokeWidth={1.8} />
                          </button>
                        );
                      })}
                    </div>
                    <span className="theatre-3d-row-label">{rowLetter}</span>
                  </div>
                );
              })}
            </div>
            <div className="theatre-3d-aisle theatre-3d-aisle-left" />
            <div className="theatre-3d-aisle theatre-3d-aisle-right" />
          </div>
          <div className="theatre-3d-caption">
            {selectedSeats.length
              ? `Viewing from the auditorium · ${selectedSeats.map((seat) => seat.seat_number).join(', ')} selected`
              : 'Choose seats and preview the movie on the cinema screen'}
          </div>
        </div>
      ) : (
        <div>

      {/* Mobile Swipe Guidance */}
      <div className="mobile-swipe-hint">
        👈 Swipe left or right to view all rows and seats 👉
      </div>

      {/* Grid of Seats with Perfectly Aligned Cinema Screen */}
      <div className="seat-scroll-container">
        <div className="seat-grid-inner">
          {/* Curved Cinema Screen aligned directly over seat columns */}
          <div className="screen-wrapper">
            <div className="cinema-screen" />
            <div className="screen-text">All Eyes This Way • Cinema Screen</div>
          </div>
          {Object.keys(rows).sort().map((rowLetter) => {
            const rowSeats = rows[rowLetter].sort((a, b) => a.col_number - b.col_number);
            const rowTier = rowSeats[0]?.tier?.toUpperCase();

            return (
              <div key={rowLetter} className="seat-row">
                <span className="row-label">{rowLetter}</span>

                <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                  {rowSeats.map((seat, index) => {
                    const isAisleGap = index === 3 || index === 7; // standard symmetric cinema middle aisle gaps (3 - 4 - 3)
                    const isUnavailable = seat.status === 'booked' || seat.status === 'held';
                    const isSelected = selectedSeatIds.includes(seat.id);

                    return (
                      <React.Fragment key={seat.id}>
                        {isAisleGap && <div style={{ width: '20px' }} />}
                        <button
                          type="button"
                          className={getSeatClassName(seat)}
                          disabled={isUnavailable}
                          onClick={() => onSeatToggle(seat)}
                          title={`${seat.seat_number} - ${seat.tier.toUpperCase()} (₹${seat.price}) [${seat.status}]`}
                        >
                          {isSelected ? (
                            <Check size={14} strokeWidth={3} />
                          ) : isUnavailable ? (
                            <Lock size={11} color="#6B7280" />
                          ) : (
                            seat.col_number
                          )}
                        </button>
                      </React.Fragment>
                    );
                  })}
                </div>

                <span className="row-label">{rowLetter}</span>
              </div>
            );
          })}
        </div>
      </div>
        </div>
      )}

      {/* Selected Seats Summary & Checkout Bar */}
      {selectedSeats.length > 0 && (
        <div className="seat-checkout-bar">
          {/* Seats Info */}
          <div>
            <div style={{ fontSize: '0.8rem', color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Selected Seats ({selectedSeats.length})
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.4rem' }}>
              {selectedSeats.map((s) => (
                <span
                  key={s.id}
                  style={{
                    backgroundColor: '#1E293B',
                    border: '1px solid #3B4E75',
                    borderRadius: '6px',
                    padding: '2px 8px',
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    color: '#F59E0B'
                  }}
                >
                  {s.seat_number} ({s.tier})
                </span>
              ))}
            </div>
          </div>

          {/* Pricing Details */}
          <div className="seat-checkout-action">
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.78rem', color: '#9CA3AF' }}>
                Subtotal: ₹{subtotal.toFixed(2)} + Tax (18%): ₹{tax.toFixed(2)} + Fee: ₹{convenienceFee.toFixed(2)}
              </div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#10B981' }}>
                Total: ₹{grandTotal.toFixed(2)}
              </div>
            </div>

            <button
              onClick={onProceedToHold}
              disabled={loadingHold}
              style={{
                backgroundColor: '#F59E0B',
                color: '#0B0F17',
                border: 'none',
                borderRadius: '10px',
                padding: '0.85rem 1.8rem',
                fontSize: '0.95rem',
                fontWeight: 800,
                cursor: loadingHold ? 'wait' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                boxShadow: '0 0 20px rgba(245, 158, 11, 0.4)',
                transition: 'transform 0.15s ease'
              }}
              onMouseEnter={(e) => !loadingHold && (e.currentTarget.style.transform = 'scale(1.03)')}
              onMouseLeave={(e) => !loadingHold && (e.currentTarget.style.transform = 'scale(1)')}
            >
              <Sparkles size={18} />
              {loadingHold ? 'Reserving Seats...' : 'Lock Seats & Pay'}
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
