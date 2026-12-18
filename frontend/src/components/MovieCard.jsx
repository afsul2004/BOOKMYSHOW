import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Clock, Play, Ticket } from 'lucide-react';

export default function MovieCard({ movie, onWatchTrailer }) {
  const formatDuration = (mins) => {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return `${h}h ${m > 0 ? `${m}m` : ''}`;
  };

  const isUpcoming = movie.status === 'upcoming';

  return (
    <div style={{
      backgroundColor: '#131B2A',
      borderRadius: '10px',
      overflow: 'hidden',
      border: '1px solid #1E293B',
      transition: 'transform 0.25s ease, box-shadow 0.25s ease',
      display: 'flex',
      flexDirection: 'column',
      position: 'relative',
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.transform = 'translateY(-6px)';
      e.currentTarget.style.boxShadow = '0 16px 32px -8px rgba(0, 0, 0, 0.6)';
      e.currentTarget.style.borderColor = '#F59E0B';
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.transform = 'translateY(0)';
      e.currentTarget.style.boxShadow = 'none';
      e.currentTarget.style.borderColor = '#1E293B';
    }}
    >
      {/* Poster Image Container */}
      <div className="movie-poster-container" style={{ position: 'relative', width: '100%', height: '360px', overflow: 'hidden', background: '#0D121F' }}>
        <img
          src={movie.poster_url || 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800&q=80'}
          alt={movie.title}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: 'transform 0.4s ease'
          }}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800&q=80';
          }}
        />

        {/* Gradient Overlay */}
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(to top, #131B2A 0%, rgba(19, 27, 42, 0.2) 60%, transparent 100%)'
        }} />

        {/* Rating Badge */}
        {!isUpcoming && (
          <div style={{
            position: 'absolute',
            top: '12px',
            right: '12px',
            backgroundColor: 'rgba(15, 23, 42, 0.85)',
            border: '1px solid rgba(245, 158, 11, 0.4)',
            backdropFilter: 'blur(8px)',
            borderRadius: '6px',
            padding: '4px 10px',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: '0.85rem',
            fontWeight: 700,
            color: '#F59E0B'
          }}>
            <Star size={14} fill="#F59E0B" color="#F59E0B" />
            <span>{Number(movie.rating).toFixed(1)}</span>
          </div>
        )}

        {/* Upcoming Status Badge */}
        {isUpcoming && (
          <div style={{
            position: 'absolute',
            top: '12px',
            right: '12px',
            backgroundColor: 'rgba(225, 29, 72, 0.9)',
            borderRadius: '20px',
            padding: '4px 12px',
            fontSize: '0.75rem',
            fontWeight: 800,
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            color: '#FFFFFF'
          }}>
            Coming Soon
          </div>
        )}

        {/* Play Trailer Floating Button */}
        {movie.trailer_url && onWatchTrailer && (
          <button
            onClick={() => onWatchTrailer(movie)}
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              backgroundColor: 'rgba(245, 158, 11, 0.9)',
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: '0 0 20px rgba(245, 158, 11, 0.6)',
              transition: 'transform 0.2s ease',
            }}
            onMouseEnter={(e) => e.currentTarget.style.transform = 'translate(-50%, -50%) scale(1.15)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'translate(-50%, -50%) scale(1)'}
            title="Watch Trailer"
          >
            <Play size={20} fill="#000000" color="#000000" style={{ marginLeft: '3px' }} />
          </button>
        )}
      </div>

      {/* Movie Details */}
      <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', flex: 1 }}>
        <h3 style={{
          fontSize: '1.15rem',
          fontWeight: 700,
          color: '#F3F4F6',
          marginBottom: '0.5rem',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis'
        }}>
          {movie.title}
        </h3>

        {/* Metadata info */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#9CA3AF', fontSize: '0.82rem', marginBottom: '0.75rem' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
            <Clock size={13} color="#9CA3AF" />
            {formatDuration(movie.duration)}
          </span>
          <span>•</span>
          <span>{movie.language}</span>
          <span>•</span>
          <span style={{ color: '#E2E8F0', fontWeight: 600 }}>{movie.genre.split('/')[0]}</span>
        </div>

        <p style={{
          fontSize: '0.85rem',
          color: '#94A3B8',
          lineHeight: '1.4',
          marginBottom: '1.25rem',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
          height: '2.4rem'
        }}>
          {movie.description}
        </p>

        {/* Bottom Actions */}
        <div style={{ marginTop: 'auto', display: 'flex', gap: '0.6rem' }}>
          <Link
            to={`/movie/${movie.id}`}
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.4rem',
              padding: '0.65rem',
              backgroundColor: isUpcoming ? '#1F293D' : '#F59E0B',
              color: isUpcoming ? '#9CA3AF' : '#0B0F17',
              borderRadius: '8px',
              fontWeight: 700,
              fontSize: '0.88rem',
              textAlign: 'center',
              transition: 'background-color 0.2s',
            }}
          >
            <Ticket size={16} />
            {isUpcoming ? 'View Details' : 'Book Tickets'}
          </Link>
        </div>
      </div>
    </div>
  );
}
