import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { MapPin, Phone, Mail, Award, Film, Monitor } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function TheatresPage() {
  const [theatres, setTheatres] = useState([]);
  const [cityFilter, setCityFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTheatres();
  }, [cityFilter]);

  const fetchTheatres = async () => {
    setLoading(true);
    try {
      const data = await api.theatres.list(cityFilter ? { city: cityFilter } : {});
      setTheatres(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ padding: '3.5rem 1.5rem', maxWidth: '1080px' }}>
      
      {/* Header */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1rem',
        marginBottom: '2.5rem'
      }}>
        <div>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 800, color: '#FFFFFF', marginBottom: '0.25rem' }}>
            Theatres
          </h1>
          <p style={{ color: '#9CA3AF', fontSize: '0.95rem' }}>
            Find a nearby AF Cinemas location and check the screens, formats, and showtimes.
          </p>
        </div>

        <select
          value={cityFilter}
          onChange={(e) => setCityFilter(e.target.value)}
          style={{
            backgroundColor: '#162032',
            border: '1px solid #243049',
            color: '#E2E8F0',
            borderRadius: '8px',
            padding: '0.6rem 1.25rem',
            fontSize: '0.9rem',
            outline: 'none',
            cursor: 'pointer'
          }}
        >
          <option value="">All Cities</option>
          <option value="Metropolis City">Metropolis City</option>
          <option value="Silver Coast">Silver Coast</option>
        </select>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '5rem 0', color: '#9CA3AF' }}>
          Loading theatre locations...
        </div>
      ) : theatres.length === 0 ? (
        <div style={{
          backgroundColor: '#111827',
          border: '1px solid #1E293B',
          borderRadius: '16px',
          padding: '4rem 2rem',
          textAlign: 'center',
          color: '#9CA3AF'
        }}>
          <h3>No Theatres Found</h3>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: '2rem' }}>
          {theatres.map((t) => (
            <div
              key={t.id}
              style={{
                backgroundColor: '#131B2A',
                border: '1px solid #1E293B',
                borderRadius: '16px',
                padding: '1.75rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '1.5rem',
                transition: 'border-color 0.2s',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#F59E0B')}
              onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#1E293B')}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#F59E0B', fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.4rem' }}>
                  <MapPin size={16} />
                  <span>{t.city}</span>
                </div>

                <h3 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#FFFFFF', marginBottom: '0.75rem' }}>
                  {t.name}
                </h3>

                <p style={{ color: '#94A3B8', fontSize: '0.88rem', lineHeight: '1.5', marginBottom: '1.25rem' }}>
                  {t.address}
                </p>

                {/* Facilities */}
                {t.facilities && (
                  <div style={{
                    backgroundColor: '#162032',
                    border: '1px solid #243049',
                    borderRadius: '8px',
                    padding: '0.75rem',
                    fontSize: '0.78rem',
                    color: '#CBD5E1',
                    marginBottom: '1rem'
                  }}>
                    <b>Amenities:</b> {t.facilities}
                  </div>
                )}

                {/* Screens */}
                {t.screens && t.screens.length > 0 && (
                  <div>
                    <div style={{ fontSize: '0.8rem', color: '#9CA3AF', textTransform: 'uppercase', marginBottom: '0.4rem' }}>
                      Auditoriums ({t.screens.length})
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                      {t.screens.map((sc) => (
                        <span
                          key={sc.id}
                          style={{
                            backgroundColor: '#1E293D',
                            border: '1px solid #334366',
                            borderRadius: '6px',
                            padding: '2px 8px',
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            color: '#E2E8F0'
                          }}
                        >
                          {sc.name} ({sc.screen_type})
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <Link
                to="/"
                style={{
                  backgroundColor: '#F59E0B',
                  color: '#0B0F17',
                  borderRadius: '8px',
                  padding: '0.65rem 1rem',
                  fontWeight: 700,
                  fontSize: '0.88rem',
                  textAlign: 'center',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.4rem'
                }}
              >
                <Film size={16} /> View Running Movies
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
