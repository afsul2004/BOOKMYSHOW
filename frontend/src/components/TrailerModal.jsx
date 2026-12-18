import React from 'react';
import { X } from 'lucide-react';

export default function TrailerModal({ movie, onClose }) {
  if (!movie) return null;

  // Convert watch URL to embed URL if standard YouTube link
  let embedUrl = movie.trailer_url;
  if (embedUrl && embedUrl.includes('youtube.com/watch?v=')) {
    const videoId = embedUrl.split('v=')[1]?.split('&')[0];
    embedUrl = `https://www.youtube.com/embed/${videoId}?autoplay=1`;
  } else if (embedUrl && embedUrl.includes('youtu.be/')) {
    const videoId = embedUrl.split('youtu.be/')[1]?.split('?')[0];
    embedUrl = `https://www.youtube.com/embed/${videoId}?autoplay=1`;
  }

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.88)',
      backdropFilter: 'blur(8px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 100,
      padding: '1rem',
    }}
    onClick={onClose}
    >
      <div style={{
        backgroundColor: '#111827',
        border: '1px solid #1F293D',
        borderRadius: '16px',
        overflow: 'hidden',
        width: '100%',
        maxWidth: '850px',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.9)',
      }}
      onClick={(e) => e.stopPropagation()}
      >
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '1rem 1.5rem',
          borderBottom: '1px solid #1F293D',
          backgroundColor: '#0F172A',
        }}>
          <h3 style={{ color: '#F3F4F6', fontSize: '1.1rem', fontWeight: 700 }}>
            Official Trailer: <span style={{ color: '#F59E0B' }}>{movie.title}</span>
          </h3>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              color: '#9CA3AF',
              cursor: 'pointer',
              padding: '4px',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <X size={20} />
          </button>
        </div>

        <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0, overflow: 'hidden' }}>
          <iframe
            src={embedUrl}
            title={`${movie.title} Trailer`}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              border: 'none'
            }}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      </div>
    </div>
  );
}
