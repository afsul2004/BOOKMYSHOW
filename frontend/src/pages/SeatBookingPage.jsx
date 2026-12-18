import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import SeatLayout from '../components/SeatLayout';
import { ArrowLeft, Clock, Film, MapPin, AlertCircle, ShieldAlert } from 'lucide-react';

export default function SeatBookingPage() {
  const { showId } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [showData, setShowData] = useState(null);
  const [selectedSeatIds, setSelectedSeatIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingHold, setLoadingHold] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    fetchSeats();
  }, [showId]);

  const fetchSeats = async () => {
    setLoading(true);
    setErrorMessage('');
    try {
      const data = await api.seats.getShowSeats(showId);
      setShowData(data);
    } catch (err) {
      setErrorMessage(err.message || 'Failed to load theatre seating layout.');
    } finally {
      setLoading(false);
    }
  };

  const handleSeatToggle = (seat) => {
    setErrorMessage('');
    if (selectedSeatIds.includes(seat.id)) {
      setSelectedSeatIds(selectedSeatIds.filter((id) => id !== seat.id));
    } else {
      // Max 10 seats per booking
      if (selectedSeatIds.length >= 10) {
        setErrorMessage("You can select up to 10 seats per booking.");
        return;
      }
      setSelectedSeatIds([...selectedSeatIds, seat.id]);
    }
  };

  const handleProceedToHold = async () => {
    if (!isAuthenticated) {
      navigate(`/login?redirect=/book-seats/${showId}`);
      return;
    }

    if (selectedSeatIds.length === 0) {
      setErrorMessage("Please select at least one seat to proceed.");
      return;
    }

    setLoadingHold(true);
    setErrorMessage('');
    try {
      const res = await api.seats.holdSeats(showId, selectedSeatIds);
      // Navigate to checkout with held booking reference
      navigate(`/checkout?ref=${encodeURIComponent(res.booking_reference)}`);
    } catch (err) {
      setErrorMessage(err.message || 'Unable to hold selected seats. Another customer may have selected them.');
      // Refresh seating availability
      fetchSeats();
    } finally {
      setLoadingHold(false);
    }
  };

  if (loading && !showData) {
    return (
      <div className="container" style={{ padding: '6rem 0', textAlign: 'center', color: '#9CA3AF' }}>
        <h2>Loading Theatre Screen Layout...</h2>
      </div>
    );
  }

  if (!showData) {
    return (
      <div className="container" style={{ padding: '6rem 0', textAlign: 'center' }}>
        <h2>Show details not found.</h2>
        <Link to="/" style={{ color: '#F59E0B', marginTop: '1rem', display: 'inline-block' }}>
          Back to Movies
        </Link>
      </div>
    );
  }

  // Format start time
  const timeParts = (showData.start_time || '10:00:00').split(':');
  const h = parseInt(timeParts[0], 10);
  const m = timeParts[1];
  const ampm = h >= 12 ? 'PM' : 'AM';
  const displayHour = h % 12 || 12;
  const formattedTime = `${displayHour}:${m} ${ampm}`;

  return (
    <div className="container seat-booking-container">
      
      {/* Top Navigation & Show Header */}
      <div className="seat-booking-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <button
            onClick={() => navigate(-1)}
            style={{
              background: '#1F293D',
              border: '1px solid #334366',
              borderRadius: '8px',
              padding: '8px',
              color: '#CBD5E1',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center'
            }}
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#FFFFFF' }}>
              {showData.movie_title}
            </h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.85rem', color: '#9CA3AF', marginTop: '2px', flexWrap: 'wrap' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <MapPin size={14} color="#F59E0B" /> {showData.theatre_name} ({showData.screen_name})
              </span>
              <span>•</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Clock size={14} color="#10B981" /> {showData.show_date} at {formattedTime}
              </span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button
            onClick={fetchSeats}
            style={{
              backgroundColor: '#1F293D',
              border: '1px solid #334366',
              color: '#CBD5E1',
              borderRadius: '8px',
              padding: '0.5rem 1rem',
              fontSize: '0.82rem',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            Refresh Availability
          </button>
        </div>
      </div>

      {/* Error message alert */}
      {errorMessage && (
        <div style={{
          backgroundColor: 'rgba(239, 68, 68, 0.15)',
          border: '1px solid #EF4444',
          borderRadius: '12px',
          padding: '1rem 1.25rem',
          color: '#FCA5A5',
          fontSize: '0.9rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          marginBottom: '1.5rem',
        }}>
          <AlertCircle size={20} color="#EF4444" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Interactive Seat Layout Canvas */}
      <SeatLayout
        seatsData={showData.seats}
        pricing={showData.pricing}
        movieTitle={showData.movie_title}
        moviePoster={showData.movie_poster}
        movieBanner={showData.movie_banner}
        movieTrailer={showData.movie_trailer}
        selectedSeatIds={selectedSeatIds}
        onSeatToggle={handleSeatToggle}
        onProceedToHold={handleProceedToHold}
        loadingHold={loadingHold}
      />
    </div>
  );
}
