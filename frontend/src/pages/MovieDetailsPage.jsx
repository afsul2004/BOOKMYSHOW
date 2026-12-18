import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import TrailerModal from '../components/TrailerModal';
import {
  Star, Clock, Calendar, MapPin, Play, Ticket, ArrowLeft,
  MessageSquare, ShieldCheck, CheckCircle, Film, Info
} from 'lucide-react';

const formatLocalDate = (d) => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export default function MovieDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [movie, setMovie] = useState(null);
  const [shows, setShows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(() => formatLocalDate(new Date()));
  const [showTrailer, setShowTrailer] = useState(false);

  // Review state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewMessage, setReviewMessage] = useState('');

  useEffect(() => {
    fetchMovieAndShows();
  }, [id, selectedDate]);

  const fetchMovieAndShows = async () => {
    setLoading(true);
    try {
      const [movieData, showsData] = await Promise.all([
        api.movies.get(id),
        api.shows.list({ movie_id: id, date: selectedDate })
      ]);
      setMovie(movieData);
      setShows(showsData);
    } catch (err) {
      console.error("Error loading movie details:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setSubmittingReview(true);
    try {
      await api.movies.addReview(id, { rating, comment });
      setReviewMessage("Thank you! Your review has been published.");
      setComment('');
      // Refresh movie
      const updatedMovie = await api.movies.get(id);
      setMovie(updatedMovie);
    } catch (err) {
      setReviewMessage(err.message || "Failed to submit review.");
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading && !movie) {
    return (
      <div className="container" style={{ padding: '6rem 0', textAlign: 'center', color: '#9CA3AF' }}>
        <h2>Loading Movie Details...</h2>
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="container" style={{ padding: '6rem 0', textAlign: 'center' }}>
        <h2>Movie not found.</h2>
        <Link to="/" style={{ color: '#F59E0B', marginTop: '1rem', display: 'inline-block' }}>
          Back to Movies
        </Link>
      </div>
    );
  }

  // Generate 7 consecutive dates starting from today
  const dateOptions = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const dateStr = formatLocalDate(d);
    const dayLabel = i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : d.toLocaleDateString('en-US', { weekday: 'short' });
    const dateLabel = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    dateOptions.push({ dateStr, dayLabel, dateLabel });
  }

  // Group shows by Theatre
  const showsByTheatre = {};
  shows.forEach((sh) => {
    const tName = sh.theatre_name;
    if (!showsByTheatre[tName]) {
      showsByTheatre[tName] = {
        theatre_name: tName,
        city: sh.theatre_city,
        screen_type: sh.screen_type,
        shows: []
      };
    }
    showsByTheatre[tName].shows.push(sh);
  });

  return (
    <div>
      {/* Movie Hero Banner */}
      <div className="movie-details-hero" style={{
        backgroundImage: `url(${movie.banner_url || movie.poster_url})`,
      }}>
        <div className="movie-hero-overlay" />

        <div className="container" style={{ position: 'relative', zIndex: 10, width: '100%' }}>
          <button
            onClick={() => navigate(-1)}
            className="movie-back-btn"
          >
            <ArrowLeft size={16} color="#F59E0B" /> Back to Movies
          </button>
        </div>
      </div>

      {/* Main Details & Showtimes Area */}
      <div className="container movie-details-container">

        <div className="movie-details-grid">
          
          {/* Main Movie Header: Title, Rating, Badges & Synopsis */}
          <div className="movie-main-header">
            <div className="movie-header-badges">
              <div className="badge-rating">
                <Star size={14} fill="#F59E0B" color="#F59E0B" />
                <span>{Number(movie.rating).toFixed(1)} / 5.0</span>
                {movie.total_votes > 0 && (
                  <span className="rating-votes">({movie.total_votes} Ratings)</span>
                )}
              </div>
              <span className="header-dot">•</span>
              <span className="badge-genre">{movie.genre}</span>
              <span className="header-dot">•</span>
              <span className="badge-duration">{movie.duration} Mins</span>
              <span className="header-dot">•</span>
              <span className="badge-lang">{movie.language}</span>
            </div>

            <h1 className="movie-main-title">
              {movie.title}
            </h1>

            <p className="movie-synopsis-lead">
              {movie.description}
            </p>
          </div>

          {/* Left Column: Movie Poster Card */}
          <div className="movie-poster-column">
            <div className="movie-poster-card">
              <img
                src={movie.poster_url}
                alt={movie.title}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800&q=80';
                }}
              />
              <div className="movie-poster-body">
                {movie.trailer_url && (
                  <button
                    onClick={() => setShowTrailer(true)}
                    className="movie-trailer-btn"
                  >
                    <Play size={16} fill="#F59E0B" color="#F59E0B" />
                    Watch Official Trailer
                  </button>
                )}

                <div className="movie-stats-grid">
                  <div className="movie-stat-tile">
                    <div className="stat-label">Release</div>
                    <div className="stat-value">{movie.release_date}</div>
                  </div>
                  <div className="movie-stat-tile">
                    <div className="stat-label">Language</div>
                    <div className="stat-value">{movie.language}</div>
                  </div>
                  <div className="movie-stat-tile">
                    <div className="stat-label">Duration</div>
                    <div className="stat-value">{movie.duration} Mins</div>
                  </div>
                  <div className="movie-stat-tile">
                    <div className="stat-label">Genre</div>
                    <div className="stat-value">{movie.genre}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Showtime Date Selector, Available Theatres & Reviews */}
          <div className="movie-booking-column">
            {/* Showtime Date Selector Tabs Card */}
            <div className="cinema-section-card">
              <div className="cinema-section-title">
                <Calendar size={18} color="#F59E0B" />
                <span>Select Booking Date</span>
              </div>

              <div className="date-picker-scroll">
                {dateOptions.map(({ dateStr, dayLabel, dateLabel }) => {
                  const isSelected = selectedDate === dateStr;
                  return (
                    <button
                      key={dateStr}
                      onClick={() => setSelectedDate(dateStr)}
                      className={`date-tab-btn ${isSelected ? 'active' : ''}`}
                    >
                      <span style={{ fontSize: '0.72rem', opacity: isSelected ? 0.95 : 0.7, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                        {dayLabel}
                      </span>
                      <span style={{ fontSize: '0.92rem', fontWeight: 800 }}>
                        {dateLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Theatres & Showtimes List Card */}
            <div className="cinema-section-card">
              <div className="cinema-section-title" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Film size={18} color="#F59E0B" />
                  <span>Available Theatres & Showtimes</span>
                </div>
                <span style={{ fontSize: '0.82rem', color: '#64748B', fontWeight: 600 }}>{selectedDate}</span>
              </div>

              {Object.keys(showsByTheatre).length === 0 ? (
                <div style={{
                  backgroundColor: '#0D131F',
                  border: '1px dashed #243049',
                  borderRadius: '12px',
                  padding: '2.5rem 1.5rem',
                  textAlign: 'center',
                  color: '#9CA3AF'
                }}>
                  <Ticket size={36} color="#6B7280" style={{ marginBottom: '0.75rem' }} />
                  <div style={{ fontWeight: 600, color: '#E2E8F0', fontSize: '0.98rem' }}>
                    No showtimes currently scheduled for {selectedDate}.
                  </div>
                  <div style={{ fontSize: '0.85rem', color: '#94A3B8', marginTop: '0.35rem' }}>
                    Please select another date above or check back soon for updated schedules.
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  {Object.values(showsByTheatre).map((theatreGroup) => (
                    <div
                      key={theatreGroup.theatre_name}
                      className="theatre-group-card"
                      style={{
                        backgroundColor: '#162032',
                        border: '1px solid #243049',
                        borderRadius: '12px',
                        padding: '1.25rem',
                      }}
                    >
                      {/* Theatre Header */}
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.2rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <MapPin size={18} color="#F59E0B" />
                          <span style={{ fontSize: '1.05rem', fontWeight: 700, color: '#F3F4F6' }}>
                            {theatreGroup.theatre_name}
                          </span>
                          <span style={{ color: '#64748B', fontSize: '0.85rem' }}>({theatreGroup.city})</span>
                        </div>
                        <div style={{
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          color: '#10B981',
                          backgroundColor: 'rgba(16, 185, 129, 0.1)',
                          border: '1px solid rgba(16, 185, 129, 0.3)',
                          borderRadius: '6px',
                          padding: '3px 8px'
                        }}>
                          Dolby Atmos • Laser 4K
                        </div>
                      </div>

                      {/* Showtimes Buttons */}
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                        {theatreGroup.shows.map((show) => {
                          const timeParts = show.start_time.split(':');
                          const h = parseInt(timeParts[0], 10);
                          const m = timeParts[1];
                          const ampm = h >= 12 ? 'PM' : 'AM';
                          const displayHour = h % 12 || 12;
                          const formattedTime = `${displayHour}:${m} ${ampm}`;

                          return (
                            <Link
                              key={show.id}
                              to={`/book-seats/${show.id}`}
                              className="showtime-pill-btn"
                              style={{
                                backgroundColor: '#1F293D',
                                border: '1px solid #334366',
                                borderRadius: '10px',
                                padding: '0.65rem 1.1rem',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                gap: '2px',
                                cursor: 'pointer',
                              }}
                            >
                              <span style={{ fontSize: '0.98rem', fontWeight: 800, color: '#10B981' }}>
                                {formattedTime}
                              </span>
                              <span style={{ fontSize: '0.72rem', color: '#9CA3AF' }}>
                                {show.screen_name} ({show.screen_type})
                              </span>
                              <span style={{ fontSize: '0.68rem', color: '#F59E0B', fontWeight: 600, marginTop: '2px' }}>
                                From ₹{show.price_silver}
                              </span>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Ratings & Reviews Section Card */}
            <div className="cinema-section-card">
              <div className="cinema-section-title">
                <MessageSquare size={18} color="#F59E0B" />
                <span>Customer Reviews & Ratings</span>
              </div>

              {/* Review Submission Form */}
              <div style={{
                backgroundColor: '#162032',
                border: '1px solid #243049',
                borderRadius: '12px',
                padding: '1.25rem',
                marginBottom: '1.5rem'
              }}>
                <h4 style={{ color: '#F3F4F6', fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.8rem' }}>
                  Write a Review
                </h4>

                {reviewMessage && (
                  <div style={{
                    padding: '0.75rem',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(16, 185, 129, 0.15)',
                    color: '#10B981',
                    fontSize: '0.88rem',
                    marginBottom: '1rem'
                  }}>
                    {reviewMessage}
                  </div>
                )}

                <form onSubmit={handleReviewSubmit}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                    <span style={{ fontSize: '0.85rem', color: '#9CA3AF' }}>Your Rating:</span>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px' }}
                      >
                        <Star
                          size={22}
                          fill={star <= rating ? '#F59E0B' : 'none'}
                          color={star <= rating ? '#F59E0B' : '#4B5563'}
                        />
                      </button>
                    ))}
                  </div>

                  <textarea
                    rows={3}
                    placeholder="Share your cinema and movie experience with other moviegoers..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    required
                    style={{
                      width: '100%',
                      backgroundColor: '#1F293D',
                      border: '1px solid #334366',
                      borderRadius: '8px',
                      padding: '0.75rem',
                      color: '#FFFFFF',
                      fontSize: '0.9rem',
                      outline: 'none',
                      marginBottom: '1rem',
                      resize: 'vertical',
                      boxSizing: 'border-box'
                    }}
                  />

                  <button
                    type="submit"
                    disabled={submittingReview}
                    style={{
                      backgroundColor: '#F59E0B',
                      color: '#0B0F17',
                      border: 'none',
                      borderRadius: '8px',
                      padding: '0.65rem 1.4rem',
                      fontWeight: 700,
                      fontSize: '0.88rem',
                      cursor: submittingReview ? 'wait' : 'pointer'
                    }}
                  >
                    {submittingReview ? 'Submitting...' : 'Post Review'}
                  </button>
                </form>
              </div>

              {/* Existing Reviews List */}
              {movie.reviews && movie.reviews.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {movie.reviews.map((rev) => (
                    <div
                      key={rev.id}
                      style={{
                        backgroundColor: '#162032',
                        border: '1px solid #243049',
                        borderRadius: '12px',
                        padding: '1.25rem'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                        <span style={{ fontWeight: 700, color: '#F3F4F6', fontSize: '0.95rem' }}>
                          {rev.user_name || rev.username}
                        </span>
                        <div style={{ display: 'flex', gap: '2px' }}>
                          {[...Array(rev.rating)].map((_, i) => (
                            <Star key={i} size={14} fill="#F59E0B" color="#F59E0B" />
                          ))}
                        </div>
                      </div>
                      <p style={{ color: '#9CA3AF', fontSize: '0.88rem', lineHeight: '1.5', margin: 0 }}>
                        {rev.comment}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ color: '#6B7280', fontSize: '0.9rem', textAlign: 'center', padding: '1.5rem 0' }}>
                  No customer reviews posted yet. Be the first to share your thoughts!
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Trailer Modal */}
      {showTrailer && (
        <TrailerModal
          movie={movie}
          onClose={() => setShowTrailer(false)}
        />
      )}
    </div>
  );
}
