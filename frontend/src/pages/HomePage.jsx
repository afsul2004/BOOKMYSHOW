import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { api } from '../services/api';
import MovieCard from '../components/MovieCard';
import TrailerModal from '../components/TrailerModal';
import { Search, Filter, Sparkles, Film, Star, ShieldCheck, Award } from 'lucide-react';

export default function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMovieForTrailer, setSelectedMovieForTrailer] = useState(null);

  // Filters state
  const [activeTab, setActiveTab] = useState(searchParams.get('status') || 'now_showing');
  const [genreFilter, setGenreFilter] = useState('');
  const [languageFilter, setLanguageFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');

  useEffect(() => {
    fetchMovies();
  }, [activeTab, genreFilter, languageFilter, searchQuery]);

  const fetchMovies = async () => {
    setLoading(true);
    try {
      const data = await api.movies.list({
        status: activeTab,
        genre: genreFilter,
        language: languageFilter,
        search: searchQuery
      });
      setMovies(data);
    } catch (err) {
      console.error("Failed to load movies:", err);
    } finally {
      setLoading(false);
    }
  };

  // Hero feature movie (first now-showing movie)
  const heroMovie = movies.find(m => m.banner_url || m.poster_url) || movies[0];

  return (
    <div>
      {/* Hero Banner Section */}
      {heroMovie && (
        <section className="hero-banner" style={{
          position: 'relative',
          height: '520px',
          width: '100%',
          backgroundImage: `url(${heroMovie.banner_url || heroMovie.poster_url})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          display: 'flex',
          alignItems: 'flex-end',
          paddingBottom: '4rem',
        }}>
          {/* Gradients */}
          <div style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(to top, #0B0F17 10%, rgba(11, 15, 23, 0.7) 60%, rgba(11, 15, 23, 0.4) 100%)'
          }} />
          <div style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(to right, #0B0F17 25%, transparent 75%)'
          }} />

          <div className="container" style={{ position: 'relative', zIndex: 10, maxWidth: '850px', marginLeft: 'auto', marginRight: 'auto' }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              backgroundColor: 'rgba(245, 158, 11, 0.2)',
              border: '1px solid #F59E0B',
              borderRadius: '20px',
              padding: '4px 12px',
              color: '#F59E0B',
              fontSize: '0.8rem',
              fontWeight: 700,
              marginBottom: '1rem',
              textTransform: 'uppercase',
              letterSpacing: '0.05em'
            }}>
              <Sparkles size={14} /> Featured today
            </div>

            <h1 className="hero-title" style={{
              fontSize: '3rem',
              fontWeight: 800,
              lineHeight: 1.15,
              color: '#FFFFFF',
              marginBottom: '0.8rem',
              textShadow: '0 4px 20px rgba(0, 0, 0, 0.8)'
            }}>
              {heroMovie.title}
            </h1>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: '#CBD5E1', fontSize: '0.92rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#F59E0B', fontWeight: 700 }}>
                <Star size={16} fill="#F59E0B" /> {Number(heroMovie.rating).toFixed(1)} / 5.0
              </span>
              <span>•</span>
              <span>{heroMovie.genre}</span>
              <span>•</span>
              <span>{heroMovie.duration} Mins</span>
              <span>•</span>
              <span style={{ backgroundColor: '#1E293B', padding: '2px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 600 }}>
                {heroMovie.language}
              </span>
            </div>

            <p style={{
              color: '#94A3B8',
              fontSize: '1rem',
              lineHeight: '1.6',
              marginBottom: '2rem',
              maxWidth: '650px',
              display: '-webkit-box',
              WebkitLineClamp: 3,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden'
            }}>
              {heroMovie.description}
            </p>

            <div className="action-buttons-stack" style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <Link
                to={`/movie/${heroMovie.id}`}
                style={{
                  backgroundColor: '#F59E0B',
                  color: '#0B0F17',
                  padding: '0.85rem 2rem',
                  borderRadius: '10px',
                  fontWeight: 800,
                  fontSize: '0.95rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  boxShadow: '0 0 25px rgba(245, 158, 11, 0.5)',
                  transition: 'transform 0.15s ease'
                }}
              >
                Book Tickets Now
              </Link>

              {heroMovie.trailer_url && (
                <button
                  onClick={() => setSelectedMovieForTrailer(heroMovie)}
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    backdropFilter: 'blur(8px)',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    color: '#FFFFFF',
                    padding: '0.85rem 1.75rem',
                    borderRadius: '10px',
                    fontWeight: 600,
                    fontSize: '0.95rem',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                  }}
                >
                  Watch Official Trailer
                </button>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Main Movie Catalog Section */}
      <div className="container" style={{ marginTop: '3.5rem' }}>
        
        {/* Navigation Tabs (Now Showing vs Upcoming) */}
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1.5rem',
          borderBottom: '1px solid #1E293B',
          paddingBottom: '1.5rem',
          marginBottom: '2rem'
        }}>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button
              onClick={() => setActiveTab('now_showing')}
              style={{
                backgroundColor: activeTab === 'now_showing' ? '#F59E0B' : 'transparent',
                color: activeTab === 'now_showing' ? '#0B0F17' : '#9CA3AF',
                border: activeTab === 'now_showing' ? 'none' : '1px solid #243049',
                borderRadius: '8px',
                padding: '0.6rem 1.5rem',
                fontSize: '0.95rem',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              Now showing ({movies.filter(m => m.status === 'now_showing').length || movies.length})
            </button>
            <button
              onClick={() => setActiveTab('upcoming')}
              style={{
                backgroundColor: activeTab === 'upcoming' ? '#F59E0B' : 'transparent',
                color: activeTab === 'upcoming' ? '#0B0F17' : '#9CA3AF',
                border: activeTab === 'upcoming' ? 'none' : '1px solid #243049',
                borderRadius: '8px',
                padding: '0.6rem 1.5rem',
                fontSize: '0.95rem',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              Coming soon
            </button>
          </div>

          {/* Filter Bar */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', flexWrap: 'wrap' }}>
            {/* Genre Filter */}
            <select
              value={genreFilter}
              onChange={(e) => setGenreFilter(e.target.value)}
              style={{
                backgroundColor: '#162032',
                border: '1px solid #243049',
                color: '#E2E8F0',
                borderRadius: '8px',
                padding: '0.55rem 1rem',
                fontSize: '0.85rem',
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              <option value="">All Genres</option>
              <option value="Action">Action</option>
              <option value="Sci-Fi">Sci-Fi</option>
              <option value="Adventure">Adventure</option>
              <option value="Fantasy">Fantasy</option>
              <option value="Thriller">Thriller</option>
              <option value="Drama">Drama</option>
              <option value="Comedy">Comedy</option>
            </select>

            {/* Language Filter */}
            <select
              value={languageFilter}
              onChange={(e) => setLanguageFilter(e.target.value)}
              style={{
                backgroundColor: '#162032',
                border: '1px solid #243049',
                color: '#E2E8F0',
                borderRadius: '8px',
                padding: '0.55rem 1rem',
                fontSize: '0.85rem',
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              <option value="">All Languages</option>
              <option value="English">English</option>
              <option value="Hindi">Hindi</option>
              <option value="Tamil">Tamil</option>
            </select>

            {/* Reset Filters */}
            {(genreFilter || languageFilter || searchQuery) && (
              <button
                onClick={() => {
                  setGenreFilter('');
                  setLanguageFilter('');
                  setSearchQuery('');
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#EF4444',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  padding: '0.4rem',
                }}
              >
                Clear Filters
              </button>
            )}
          </div>
        </div>

        {/* Movie Cards Grid */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '5rem 0', color: '#9CA3AF' }}>
            <div style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>Loading Cinematic Experiences...</div>
            <p style={{ fontSize: '0.85rem' }}>Connecting to AF Cinemas database</p>
          </div>
        ) : movies.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '4rem 2rem',
            backgroundColor: '#131B2A',
            borderRadius: '16px',
            border: '1px solid #1E293B'
          }}>
            <Film size={48} color="#6B7280" style={{ marginBottom: '1rem' }} />
            <h3 style={{ color: '#F3F4F6', fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem' }}>
              No Movies Found
            </h3>
            <p style={{ color: '#9CA3AF', fontSize: '0.9rem' }}>
              We couldn't find any movies matching your current filter criteria.
            </p>
          </div>
        ) : (
          <div className="movie-catalog-grid">
            {movies.map((movie) => (
              <MovieCard
                key={movie.id}
                movie={movie}
                onWatchTrailer={(m) => setSelectedMovieForTrailer(m)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Trailer Modal */}
      {selectedMovieForTrailer && (
        <TrailerModal
          movie={selectedMovieForTrailer}
          onClose={() => setSelectedMovieForTrailer(null)}
        />
      )}
    </div>
  );
}
