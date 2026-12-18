import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Users, Film, Building, Ticket, DollarSign, Plus, Edit,
  Trash2, CheckCircle, XCircle, Search, RefreshCw, Scan,
  TrendingUp, Calendar, Clock, ShieldCheck, AlertCircle
} from 'lucide-react';

export default function AdminDashboardPage() {
  const { user, isAdmin, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview'); // overview, movies, theatres, shows, bookings, gate_scan
  const [statsData, setStatsData] = useState(null);
  const [loadingStats, setLoadingStats] = useState(true);

  // Movies list & form modal
  const [movies, setMovies] = useState([]);
  const [editingMovie, setEditingMovie] = useState(null);
  const [showMovieForm, setShowMovieForm] = useState(false);
  const [movieFormData, setMovieFormData] = useState({
    title: '',
    description: '',
    genre: 'Sci-Fi / Action',
    language: 'Tamil',
    duration: 120,
    release_date: new Date().toISOString().split('T')[0],
    poster_url: '',
    banner_url: '',
    trailer_url: '',
    status: 'now_showing'
  });

  // Theatres & Shows
  const [theatres, setTheatres] = useState([]);
  const [screens, setScreens] = useState([]);
  const [shows, setShows] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [newShowData, setNewShowData] = useState({
    movie: '',
    screen: '',
    show_date: new Date().toISOString().split('T')[0],
    start_time: '18:00',
    end_time: '20:30',
    price_silver: 180,
    price_gold: 280,
    price_premium: 450,
    status: 'scheduled'
  });

  // Bookings list
  const [allBookings, setAllBookings] = useState([]);
  const [bookingStatusFilter, setBookingStatusFilter] = useState('');

  // Gate Scanner state
  const [scanTicketInput, setScanTicketInput] = useState('');
  const [scanResult, setScanResult] = useState(null);
  const [scanError, setScanError] = useState('');

  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login?redirect=/admin');
      return;
    }
    if (!isAdmin) {
      navigate('/');
      return;
    }
    loadDashboardData();
  }, [isAuthenticated, isAdmin]);

  const loadDashboardData = async () => {
    setLoadingStats(true);
    try {
      const [stats, movieList, theatreList, showList, bookingsList] = await Promise.all([
        api.admin.getStats(),
        api.movies.list(),
        api.theatres.list(),
        api.shows.list(),
        api.admin.getAllBookings()
      ]);
      setStatsData(stats);
      setMovies(movieList);
      setTheatres(theatreList);
      setShows(showList);
      setAllBookings(bookingsList);

      // Extract screens from theatres
      const allSc = theatreList.flatMap(t => t.screens || []);
      setScreens(allSc);
      if (movieList[0]) setNewShowData(prev => ({ ...prev, movie: movieList[0].id }));
      if (allSc[0]) setNewShowData(prev => ({ ...prev, screen: allSc[0].id }));
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingStats(false);
    }
  };

  // Movie CRUD handlers
  const handleSaveMovie = async (e) => {
    e.preventDefault();
    try {
      if (editingMovie) {
        await api.movies.update(editingMovie.id, movieFormData);
        setStatusMessage("Movie updated successfully!");
      } else {
        await api.movies.create(movieFormData);
        setStatusMessage("New movie added successfully!");
      }
      setShowMovieForm(false);
      setEditingMovie(null);
      const updatedMovies = await api.movies.list();
      setMovies(updatedMovies);
    } catch (err) {
      setStatusMessage(err.message || "Failed to save movie.");
    }
  };

  const handleDeleteMovie = async (id) => {
    if (!window.confirm("Are you sure you want to delete this movie?")) return;
    try {
      await api.movies.delete(id);
      setStatusMessage("Movie deleted.");
      setMovies(movies.filter(m => m.id !== id));
    } catch (err) {
      setStatusMessage(err.message || "Failed to delete movie.");
    }
  };

  const handleOpenEditMovie = (m) => {
    setEditingMovie(m);
    setMovieFormData({
      title: m.title,
      description: m.description,
      genre: m.genre,
      language: m.language,
      duration: m.duration,
      release_date: m.release_date,
      poster_url: m.poster_url || '',
      banner_url: m.banner_url || '',
      trailer_url: m.trailer_url || '',
      status: m.status
    });
    setShowMovieForm(true);
  };

  // Show schedule handler
  const handleCreateShow = async (e) => {
    e.preventDefault();
    try {
      await api.shows.create(newShowData);
      setStatusMessage("New showtime scheduled successfully!");
      setShowModal(false);
      const updatedShows = await api.shows.list();
      setShows(updatedShows);
    } catch (err) {
      setStatusMessage(err.message || "Failed to schedule show.");
    }
  };

  // Ticket Gate Scan handler
  const handleVerifyTicket = async (e) => {
    e.preventDefault();
    setScanResult(null);
    setScanError('');
    try {
      const res = await api.tickets.verify(scanTicketInput);
      setScanResult(res);
    } catch (err) {
      setScanError(err.message || "Ticket not found or invalid.");
    }
  };

  const handleConfirmGateEntry = async () => {
    if (!scanResult) return;
    try {
      await api.tickets.scanGateEntry(scanResult.ticket_number);
      setStatusMessage(`Ticket ${scanResult.ticket_number} marked verified for entrance!`);
      setScanResult({ ...scanResult, is_verified: true, verified_at: new Date().toISOString() });
    } catch (err) {
      setScanError(err.message || "Failed to confirm entry.");
    }
  };

  if (loadingStats && !statsData) {
    return (
      <div className="container" style={{ padding: '6rem 0', textAlign: 'center', color: '#9CA3AF' }}>
        <h2>Loading your dashboard...</h2>
      </div>
    );
  }

  const stats = statsData?.stats || {
    total_users: 0,
    total_movies: 0,
    total_theatres: 0,
    total_bookings: 0,
    confirmed_bookings: 0,
    total_revenue: 0
  };

  return (
    <div className="container" style={{ padding: '2.5rem 1.5rem', maxWidth: '1240px' }}>
      
      {/* Top Header */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1rem',
        marginBottom: '2rem'
      }}>
        <div>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            backgroundColor: 'rgba(245, 158, 11, 0.15)',
            border: '1px solid rgba(245, 158, 11, 0.45)',
            borderRadius: '6px',
            padding: '2px 10px',
            fontSize: '0.75rem',
            fontWeight: 700,
            color: '#F59E0B',
            textTransform: 'none',
            marginBottom: '0.4rem'
          }}>
            <ShieldCheck size={14} /> AF Cinemas admin
          </div>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 800, color: '#FFFFFF' }}>
            Today's overview
          </h1>
        </div>

        <button
          onClick={loadDashboardData}
          style={{
            backgroundColor: '#1E293B',
            border: '1px solid #334366',
            color: '#CBD5E1',
            borderRadius: '8px',
            padding: '0.55rem 1.25rem',
            fontSize: '0.85rem',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            cursor: 'pointer'
          }}
        >
          <RefreshCw size={15} /> Refresh Data
        </button>
      </div>

      {statusMessage && (
        <div style={{
          backgroundColor: 'rgba(16, 185, 129, 0.15)',
          border: '1px solid #10B981',
          borderRadius: '10px',
          padding: '0.8rem 1.2rem',
          color: '#10B981',
          fontSize: '0.88rem',
          marginBottom: '1.5rem',
        }}>
          {statusMessage}
        </div>
      )}

      {/* Metrics Stat Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '1.25rem',
        marginBottom: '2.5rem'
      }}>
        {/* Total Revenue */}
        <div style={{
          backgroundColor: '#131B2A',
          border: '1px solid #1E293B',
          borderRadius: '14px',
          padding: '1.25rem'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
            <span style={{ fontSize: '0.8rem', color: '#9CA3AF', textTransform: 'uppercase', fontWeight: 600 }}>Total Revenue</span>
            <DollarSign size={20} color="#10B981" />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#10B981' }}>
            ₹{stats.total_revenue.toLocaleString()}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#64748B', marginTop: '4px' }}>
            Across all multiplex box offices
          </div>
        </div>

        {/* Total Bookings */}
        <div style={{
          backgroundColor: '#131B2A',
          border: '1px solid #1E293B',
          borderRadius: '14px',
          padding: '1.25rem'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
            <span style={{ fontSize: '0.8rem', color: '#9CA3AF', textTransform: 'uppercase', fontWeight: 600 }}>Total Bookings</span>
            <Ticket size={20} color="#F59E0B" />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#F3F4F6' }}>
            {stats.total_bookings}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#10B981', marginTop: '4px' }}>
            {stats.confirmed_bookings} confirmed ({stats.cancelled_bookings || 0} cancelled)
          </div>
        </div>

        {/* Movies */}
        <div style={{
          backgroundColor: '#131B2A',
          border: '1px solid #1E293B',
          borderRadius: '14px',
          padding: '1.25rem'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
            <span style={{ fontSize: '0.8rem', color: '#9CA3AF', textTransform: 'uppercase', fontWeight: 600 }}>Movies Catalog</span>
            <Film size={20} color="#8B5CF6" />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#F3F4F6' }}>
            {stats.total_movies}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#64748B', marginTop: '4px' }}>
            Now showing & upcoming
          </div>
        </div>

        {/* Theatres & Screens */}
        <div style={{
          backgroundColor: '#131B2A',
          border: '1px solid #1E293B',
          borderRadius: '14px',
          padding: '1.25rem'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
            <span style={{ fontSize: '0.8rem', color: '#9CA3AF', textTransform: 'uppercase', fontWeight: 600 }}>Theatres / Screens</span>
            <Building size={20} color="#3B82F6" />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#F3F4F6' }}>
            {stats.total_theatres} / {stats.total_screens}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#64748B', marginTop: '4px' }}>
            Across all operational cities
          </div>
        </div>

        {/* Customers */}
        <div style={{
          backgroundColor: '#131B2A',
          border: '1px solid #1E293B',
          borderRadius: '14px',
          padding: '1.25rem'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
            <span style={{ fontSize: '0.8rem', color: '#9CA3AF', textTransform: 'uppercase', fontWeight: 600 }}>Registered Users</span>
            <Users size={20} color="#EC4899" />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#F3F4F6' }}>
            {stats.total_users}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#64748B', marginTop: '4px' }}>
            Customer profiles registered
          </div>
        </div>
      </div>

      {/* Admin Navigation Tabs */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '0.75rem',
        borderBottom: '1px solid #1E293B',
        paddingBottom: '1.25rem',
        marginBottom: '2rem'
      }}>
        {[
          { key: 'overview', label: 'Overview' },
          { key: 'movies', label: 'Movies' },
          { key: 'shows', label: 'Shows & prices' },
          { key: 'bookings', label: 'Bookings' },
          { key: 'gate_scan', label: 'Ticket scan' }
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            style={{
              backgroundColor: activeTab === tab.key ? '#F59E0B' : '#162032',
              color: activeTab === tab.key ? '#0B0F17' : '#9CA3AF',
              border: activeTab === tab.key ? 'none' : '1px solid #243049',
              borderRadius: '8px',
              padding: '0.6rem 1.25rem',
              fontSize: '0.88rem',
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: OVERVIEW & REVENUE CHARTS */}
      {activeTab === 'overview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Revenue Trend Visualizer */}
          <div style={{
            backgroundColor: '#111827',
            border: '1px solid #1E293B',
            borderRadius: '16px',
            padding: '1.75rem'
          }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#F3F4F6', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <TrendingUp size={20} color="#10B981" />
              Revenue over the last 6 months
            </h3>

            {/* Responsive Visual Bar Chart */}
            <div style={{
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              gap: '1rem',
              height: '220px',
              paddingTop: '2rem',
              borderBottom: '1px solid #1E293B'
            }}>
              {(statsData?.monthly_trend || []).map((m, idx) => {
                const maxVal = Math.max(...(statsData?.monthly_trend || []).map(x => x.revenue), 100000);
                const barHeightPercent = Math.min(100, Math.max(15, (m.revenue / maxVal) * 100));

                return (
                  <div key={idx} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '0.72rem', color: '#10B981', fontWeight: 700 }}>
                      ₹{(m.revenue / 1000).toFixed(0)}k
                    </span>
                    <div style={{
                      width: '100%',
                      maxWidth: '56px',
                      height: `${barHeightPercent}%`,
                      background: 'linear-gradient(to top, #10B981, #34D399)',
                      borderRadius: '6px 6px 0 0',
                      boxShadow: '0 0 15px rgba(16, 185, 129, 0.3)'
                    }} />
                    <span style={{ fontSize: '0.75rem', color: '#9CA3AF', whiteSpace: 'nowrap' }}>
                      {m.month}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Top Grossing Movies Table */}
          <div style={{
            backgroundColor: '#111827',
            border: '1px solid #1E293B',
            borderRadius: '16px',
            padding: '1.75rem'
          }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#F3F4F6', marginBottom: '1.25rem' }}>
              Best-performing movies
            </h3>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #1E293B', color: '#9CA3AF', textAlign: 'left' }}>
                    <th style={{ padding: '0.75rem 1rem' }}>Movie Title</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Bookings Count</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Tickets Sold</th>
                    <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Total Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {(statsData?.top_movies || []).map((tm, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid #1E293B' }}>
                      <td style={{ padding: '0.75rem 1rem', fontWeight: 700, color: '#F3F4F6' }}>
                        {tm.title}
                      </td>
                      <td style={{ padding: '0.75rem 1rem', color: '#CBD5E1' }}>
                        {tm.bookings_count} bookings
                      </td>
                      <td style={{ padding: '0.75rem 1rem', color: '#CBD5E1' }}>
                        {tm.tickets_sold} seats
                      </td>
                      <td style={{ padding: '0.75rem 1rem', textAlign: 'right', fontWeight: 800, color: '#10B981' }}>
                        ₹{tm.revenue.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: MANAGE MOVIES */}
      {activeTab === 'movies' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#FFFFFF' }}>
              Movie list
            </h3>
            <button
              onClick={() => {
                setEditingMovie(null);
                setMovieFormData({
                  title: '',
                  description: '',
                  genre: 'Sci-Fi / Action',
                  language: 'Tamil',
                  duration: 120,
                  release_date: new Date().toISOString().split('T')[0],
                  poster_url: '',
                  banner_url: '',
                  trailer_url: '',
                  status: 'now_showing'
                });
                setShowMovieForm(true);
              }}
              style={{
                backgroundColor: '#F59E0B',
                color: '#0B0F17',
                border: 'none',
                borderRadius: '8px',
                padding: '0.65rem 1.25rem',
                fontSize: '0.88rem',
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                cursor: 'pointer'
              }}
            >
              <Plus size={16} /> Add New Movie
            </button>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 280px), 1fr))',
            gap: '1.5rem'
          }}>
            {movies.map((m) => (
              <div
                key={m.id}
                style={{
                  backgroundColor: '#131B2A',
                  border: '1px solid #1E293B',
                  borderRadius: '14px',
                  padding: '1.25rem',
                  display: 'flex',
                  gap: '1rem',
                  alignItems: 'center'
                }}
              >
                <img
                  src={m.poster_url || 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800&q=80'}
                  alt={m.title}
                  style={{ width: '64px', height: '90px', borderRadius: '8px', objectFit: 'cover' }}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800&q=80';
                  }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 800, color: '#FFFFFF', fontSize: '1rem', marginBottom: '2px' }}>
                    {m.title}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#9CA3AF', marginBottom: '4px' }}>
                    {m.genre} • {m.duration} mins • {m.language}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#F59E0B', fontWeight: 700, textTransform: 'uppercase' }}>
                    Status: {m.status.replace('_', ' ')}
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.6rem' }}>
                    <button
                      onClick={() => handleOpenEditMovie(m)}
                      style={{
                        backgroundColor: '#1E293D',
                        border: '1px solid #334366',
                        color: '#CBD5E1',
                        borderRadius: '6px',
                        padding: '4px 8px',
                        fontSize: '0.75rem',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '2px'
                      }}
                    >
                      <Edit size={12} /> Edit
                    </button>
                    <button
                      onClick={() => handleDeleteMovie(m.id)}
                      style={{
                        backgroundColor: 'rgba(239, 68, 68, 0.1)',
                        border: '1px solid rgba(239, 68, 68, 0.3)',
                        color: '#EF4444',
                        borderRadius: '6px',
                        padding: '4px 8px',
                        fontSize: '0.75rem',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '2px'
                      }}
                    >
                      <Trash2 size={12} /> Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Add / Edit Movie Modal */}
          {showMovieForm && (
            <div style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.85)',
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
                maxWidth: '600px',
                maxHeight: '90vh',
                overflowY: 'auto'
              }}>
                <h3 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#FFFFFF', marginBottom: '1.25rem' }}>
                  {editingMovie ? 'Edit movie' : 'Add a movie'}
                </h3>

                <form onSubmit={handleSaveMovie} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', color: '#9CA3AF', marginBottom: '0.3rem' }}>
                      Movie Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={movieFormData.title}
                      onChange={(e) => setMovieFormData({ ...movieFormData, title: e.target.value })}
                      style={{
                        width: '100%',
                        backgroundColor: '#162032',
                        border: '1px solid #243049',
                        borderRadius: '8px',
                        padding: '0.65rem',
                        color: '#FFFFFF'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', color: '#9CA3AF', marginBottom: '0.3rem' }}>
                      Description / Synopsis *
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={movieFormData.description}
                      onChange={(e) => setMovieFormData({ ...movieFormData, description: e.target.value })}
                      style={{
                        width: '100%',
                        backgroundColor: '#162032',
                        border: '1px solid #243049',
                        borderRadius: '8px',
                        padding: '0.65rem',
                        color: '#FFFFFF'
                      }}
                    />
                  </div>

                  <div className="two-col-inputs" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.82rem', color: '#9CA3AF', marginBottom: '0.3rem' }}>
                        Genre *
                      </label>
                      <input
                        type="text"
                        required
                        value={movieFormData.genre}
                        onChange={(e) => setMovieFormData({ ...movieFormData, genre: e.target.value })}
                        placeholder="e.g. Sci-Fi / Action"
                        style={{
                          width: '100%',
                          backgroundColor: '#162032',
                          border: '1px solid #243049',
                          borderRadius: '8px',
                          padding: '0.65rem',
                          color: '#FFFFFF'
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.82rem', color: '#9CA3AF', marginBottom: '0.3rem' }}>
                        Language *
                      </label>
                      <input
                        type="text"
                        required
                        value={movieFormData.language}
                        onChange={(e) => setMovieFormData({ ...movieFormData, language: e.target.value })}
                        placeholder="Tamil"
                        style={{
                          width: '100%',
                          backgroundColor: '#162032',
                          border: '1px solid #243049',
                          borderRadius: '8px',
                          padding: '0.65rem',
                          color: '#FFFFFF'
                        }}
                      />
                    </div>
                  </div>

                  <div className="three-col-inputs" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.82rem', color: '#9CA3AF', marginBottom: '0.3rem' }}>
                        Duration (mins) *
                      </label>
                      <input
                        type="number"
                        required
                        value={movieFormData.duration}
                        onChange={(e) => setMovieFormData({ ...movieFormData, duration: parseInt(e.target.value) || 0 })}
                        style={{
                          width: '100%',
                          backgroundColor: '#162032',
                          border: '1px solid #243049',
                          borderRadius: '8px',
                          padding: '0.65rem',
                          color: '#FFFFFF'
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.82rem', color: '#9CA3AF', marginBottom: '0.3rem' }}>
                        Release Date *
                      </label>
                      <input
                        type="date"
                        required
                        value={movieFormData.release_date}
                        onChange={(e) => setMovieFormData({ ...movieFormData, release_date: e.target.value })}
                        style={{
                          width: '100%',
                          backgroundColor: '#162032',
                          border: '1px solid #243049',
                          borderRadius: '8px',
                          padding: '0.65rem',
                          color: '#FFFFFF'
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.82rem', color: '#9CA3AF', marginBottom: '0.3rem' }}>
                        Status
                      </label>
                      <select
                        value={movieFormData.status}
                        onChange={(e) => setMovieFormData({ ...movieFormData, status: e.target.value })}
                        style={{
                          width: '100%',
                          backgroundColor: '#162032',
                          border: '1px solid #243049',
                          borderRadius: '8px',
                          padding: '0.65rem',
                          color: '#FFFFFF'
                        }}
                      >
                        <option value="now_showing">Now Showing</option>
                        <option value="upcoming">Upcoming</option>
                        <option value="archived">Archived</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', color: '#9CA3AF', marginBottom: '0.3rem' }}>
                      Poster Image URL
                    </label>
                    <input
                      type="url"
                      value={movieFormData.poster_url}
                      onChange={(e) => setMovieFormData({ ...movieFormData, poster_url: e.target.value })}
                      placeholder="https://images.unsplash.com/..."
                      style={{
                        width: '100%',
                        backgroundColor: '#162032',
                        border: '1px solid #243049',
                        borderRadius: '8px',
                        padding: '0.65rem',
                        color: '#FFFFFF'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', color: '#9CA3AF', marginBottom: '0.3rem' }}>
                      Trailer Video URL (YouTube)
                    </label>
                    <input
                      type="url"
                      value={movieFormData.trailer_url}
                      onChange={(e) => setMovieFormData({ ...movieFormData, trailer_url: e.target.value })}
                      placeholder="https://www.youtube.com/watch?v=..."
                      style={{
                        width: '100%',
                        backgroundColor: '#162032',
                        border: '1px solid #243049',
                        borderRadius: '8px',
                        padding: '0.65rem',
                        color: '#FFFFFF'
                      }}
                    />
                  </div>

                  <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
                    <button
                      type="button"
                      onClick={() => setShowMovieForm(false)}
                      style={{
                        backgroundColor: '#1F293D',
                        border: '1px solid #334366',
                        color: '#CBD5E1',
                        borderRadius: '8px',
                        padding: '0.65rem 1.25rem',
                        fontSize: '0.88rem',
                        cursor: 'pointer'
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      style={{
                        backgroundColor: '#F59E0B',
                        color: '#0B0F17',
                        border: 'none',
                        borderRadius: '8px',
                        padding: '0.65rem 1.5rem',
                        fontSize: '0.88rem',
                        fontWeight: 800,
                        cursor: 'pointer'
                      }}
                    >
                      Save Movie
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: SHOWTIMES & TIER PRICING */}
      {activeTab === 'shows' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#FFFFFF' }}>
              Showtime Schedules & Tier Pricing
            </h3>
            <button
              onClick={() => setShowModal(true)}
              style={{
                backgroundColor: '#F59E0B',
                color: '#0B0F17',
                border: 'none',
                borderRadius: '8px',
                padding: '0.65rem 1.25rem',
                fontSize: '0.88rem',
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                cursor: 'pointer'
              }}
            >
              <Plus size={16} /> Schedule New Show
            </button>
          </div>

          <div style={{ overflowX: 'auto', backgroundColor: '#111827', borderRadius: '16px', border: '1px solid #1E293B' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #1E293B', color: '#9CA3AF', textAlign: 'left' }}>
                  <th style={{ padding: '1rem' }}>Movie</th>
                  <th style={{ padding: '1rem' }}>Theatre & Screen</th>
                  <th style={{ padding: '1rem' }}>Date & Time</th>
                  <th style={{ padding: '1rem' }}>Silver</th>
                  <th style={{ padding: '1rem' }}>Gold</th>
                  <th style={{ padding: '1rem' }}>Premium</th>
                  <th style={{ padding: '1rem' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {shows.map((s) => (
                  <tr key={s.id} style={{ borderBottom: '1px solid #1E293B' }}>
                    <td style={{ padding: '1rem', fontWeight: 700, color: '#F3F4F6' }}>
                      {s.movie_title}
                    </td>
                    <td style={{ padding: '1rem', color: '#CBD5E1' }}>
                      {s.theatre_name} - {s.screen_name}
                    </td>
                    <td style={{ padding: '1rem', color: '#10B981', fontWeight: 600 }}>
                      {s.show_date} at {s.start_time}
                    </td>
                    <td style={{ padding: '1rem', color: '#9CA3AF' }}>₹{s.price_silver}</td>
                    <td style={{ padding: '1rem', color: '#FCD34D' }}>₹{s.price_gold}</td>
                    <td style={{ padding: '1rem', color: '#C084FC', fontWeight: 700 }}>₹{s.price_premium}</td>
                    <td style={{ padding: '1rem' }}>
                      <button
                        onClick={async () => {
                          if (!window.confirm("Delete this scheduled show?")) return;
                          await api.shows.delete(s.id);
                          setShows(shows.filter(x => x.id !== s.id));
                        }}
                        style={{
                          backgroundColor: 'transparent',
                          border: '1px solid rgba(239, 68, 68, 0.4)',
                          color: '#EF4444',
                          borderRadius: '6px',
                          padding: '4px 8px',
                          fontSize: '0.75rem',
                          cursor: 'pointer'
                        }}
                      >
                        Cancel Show
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Schedule Show Modal */}
          {showModal && (
            <div style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.85)',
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
                maxWidth: '520px'
              }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#FFFFFF', marginBottom: '1.25rem' }}>
                  Schedule Showtime & Set Pricing
                </h3>

                <form onSubmit={handleCreateShow} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', color: '#9CA3AF', marginBottom: '0.3rem' }}>
                      Select Movie *
                    </label>
                    <select
                      value={newShowData.movie}
                      onChange={(e) => setNewShowData({ ...newShowData, movie: e.target.value })}
                      required
                      style={{
                        width: '100%',
                        backgroundColor: '#162032',
                        border: '1px solid #243049',
                        borderRadius: '8px',
                        padding: '0.65rem',
                        color: '#FFFFFF'
                      }}
                    >
                      {movies.map((m) => (
                        <option key={m.id} value={m.id}>{m.title}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', color: '#9CA3AF', marginBottom: '0.3rem' }}>
                      Select Screen Auditorium *
                    </label>
                    <select
                      value={newShowData.screen}
                      onChange={(e) => setNewShowData({ ...newShowData, screen: e.target.value })}
                      required
                      style={{
                        width: '100%',
                        backgroundColor: '#162032',
                        border: '1px solid #243049',
                        borderRadius: '8px',
                        padding: '0.65rem',
                        color: '#FFFFFF'
                      }}
                    >
                      {theatres.flatMap(t => (t.screens || []).map(sc => (
                        <option key={sc.id} value={sc.id}>{t.name} - {sc.name} ({sc.screen_type})</option>
                      )))}
                    </select>
                  </div>

                  <div className="two-col-inputs" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.82rem', color: '#9CA3AF', marginBottom: '0.3rem' }}>
                        Show Date *
                      </label>
                      <input
                        type="date"
                        required
                        value={newShowData.show_date}
                        onChange={(e) => setNewShowData({ ...newShowData, show_date: e.target.value })}
                        style={{
                          width: '100%',
                          backgroundColor: '#162032',
                          border: '1px solid #243049',
                          borderRadius: '8px',
                          padding: '0.65rem',
                          color: '#FFFFFF'
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.82rem', color: '#9CA3AF', marginBottom: '0.3rem' }}>
                        Start Time *
                      </label>
                      <input
                        type="time"
                        required
                        value={newShowData.start_time}
                        onChange={(e) => setNewShowData({ ...newShowData, start_time: e.target.value })}
                        style={{
                          width: '100%',
                          backgroundColor: '#162032',
                          border: '1px solid #243049',
                          borderRadius: '8px',
                          padding: '0.65rem',
                          color: '#FFFFFF'
                        }}
                      />
                    </div>
                  </div>

                  {/* Tier Pricing */}
                  <div className="three-col-inputs" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.75rem', color: '#CBD5E1', marginBottom: '0.2rem' }}>
                        Silver Price (₹)
                      </label>
                      <input
                        type="number"
                        required
                        value={newShowData.price_silver}
                        onChange={(e) => setNewShowData({ ...newShowData, price_silver: parseFloat(e.target.value) || 0 })}
                        style={{
                          width: '100%',
                          backgroundColor: '#162032',
                          border: '1px solid #243049',
                          borderRadius: '8px',
                          padding: '0.6rem',
                          color: '#FFFFFF'
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.75rem', color: '#FCD34D', marginBottom: '0.2rem' }}>
                        Gold Price (₹)
                      </label>
                      <input
                        type="number"
                        required
                        value={newShowData.price_gold}
                        onChange={(e) => setNewShowData({ ...newShowData, price_gold: parseFloat(e.target.value) || 0 })}
                        style={{
                          width: '100%',
                          backgroundColor: '#162032',
                          border: '1px solid #243049',
                          borderRadius: '8px',
                          padding: '0.6rem',
                          color: '#FFFFFF'
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.75rem', color: '#C084FC', marginBottom: '0.2rem' }}>
                        Premium (₹)
                      </label>
                      <input
                        type="number"
                        required
                        value={newShowData.price_premium}
                        onChange={(e) => setNewShowData({ ...newShowData, price_premium: parseFloat(e.target.value) || 0 })}
                        style={{
                          width: '100%',
                          backgroundColor: '#162032',
                          border: '1px solid #243049',
                          borderRadius: '8px',
                          padding: '0.6rem',
                          color: '#FFFFFF'
                        }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
                    <button
                      type="button"
                      onClick={() => setShowModal(false)}
                      style={{
                        backgroundColor: '#1F293D',
                        border: '1px solid #334366',
                        color: '#CBD5E1',
                        borderRadius: '8px',
                        padding: '0.65rem 1.25rem',
                        cursor: 'pointer'
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      style={{
                        backgroundColor: '#F59E0B',
                        color: '#0B0F17',
                        border: 'none',
                        borderRadius: '8px',
                        padding: '0.65rem 1.4rem',
                        fontWeight: 800,
                        cursor: 'pointer'
                      }}
                    >
                      Save Showtime
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: CUSTOMER BOOKINGS & REFUNDS */}
      {activeTab === 'bookings' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#FFFFFF' }}>
              Customer Reservations & Ticket Status
            </h3>

            <select
              value={bookingStatusFilter}
              onChange={(e) => setBookingStatusFilter(e.target.value)}
              style={{
                backgroundColor: '#162032',
                border: '1px solid #243049',
                color: '#E2E8F0',
                borderRadius: '8px',
                padding: '0.5rem 1rem',
                fontSize: '0.85rem'
              }}
            >
              <option value="">All Statuses</option>
              <option value="confirmed">Confirmed</option>
              <option value="cancelled">Cancelled</option>
              <option value="pending">Pending Hold</option>
            </select>
          </div>

          <div style={{ overflowX: 'auto', backgroundColor: '#111827', borderRadius: '16px', border: '1px solid #1E293B' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #1E293B', color: '#9CA3AF', textAlign: 'left' }}>
                  <th style={{ padding: '1rem' }}>Ref #</th>
                  <th style={{ padding: '1rem' }}>Customer</th>
                  <th style={{ padding: '1rem' }}>Movie</th>
                  <th style={{ padding: '1rem' }}>Seats</th>
                  <th style={{ padding: '1rem' }}>Paid</th>
                  <th style={{ padding: '1rem' }}>Status</th>
                  <th style={{ padding: '1rem' }}>Date Booked</th>
                </tr>
              </thead>
              <tbody>
                {allBookings
                  .filter(b => !bookingStatusFilter || b.status === bookingStatusFilter)
                  .map((b) => (
                    <tr key={b.id} style={{ borderBottom: '1px solid #1E293B' }}>
                      <td style={{ padding: '1rem', fontFamily: 'monospace', fontWeight: 700, color: '#F59E0B' }}>
                        {b.booking_reference}
                      </td>
                      <td style={{ padding: '1rem', color: '#F3F4F6' }}>
                        {b.user_name || b.user_email}
                      </td>
                      <td style={{ padding: '1rem', color: '#CBD5E1' }}>
                        {b.movie_title}
                      </td>
                      <td style={{ padding: '1rem', color: '#CBD5E1' }}>
                        {(b.booked_seats || []).map(s => s.seat_number).join(', ')}
                      </td>
                      <td style={{ padding: '1rem', fontWeight: 800, color: '#10B981' }}>
                        ₹{b.total_amount}
                      </td>
                      <td style={{ padding: '1rem' }}>
                        <span style={{
                          padding: '2px 8px',
                          borderRadius: '6px',
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          backgroundColor: b.status === 'confirmed' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                          color: b.status === 'confirmed' ? '#10B981' : '#EF4444',
                          border: `1px solid ${b.status === 'confirmed' ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`
                        }}>
                          {b.status}
                        </span>
                      </td>
                      <td style={{ padding: '1rem', color: '#64748B', fontSize: '0.8rem' }}>
                        {b.booking_date?.split('T')[0]}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: GATE SCANNER TICKET VERIFICATION */}
      {activeTab === 'gate_scan' && (
        <div style={{ maxWidth: '650px', margin: '0 auto' }}>
          <div style={{
            backgroundColor: '#111827',
            border: '1px solid #1E293B',
            borderRadius: '16px',
            padding: '2rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
              <Scan size={28} color="#F59E0B" />
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#FFFFFF' }}>
                  Gate Turnstile Ticket Scanner
                </h3>
                <p style={{ color: '#9CA3AF', fontSize: '0.85rem' }}>
                  Enter or scan the customer's QR ticket number to check validity and grant entry.
                </p>
              </div>
            </div>

            <form onSubmit={handleVerifyTicket} style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem' }}>
              <input
                type="text"
                required
                placeholder="e.g. TCK-SAMPLE-8899"
                value={scanTicketInput}
                onChange={(e) => setScanTicketInput(e.target.value)}
                style={{
                  flex: 1,
                  backgroundColor: '#162032',
                  border: '1px solid #243049',
                  borderRadius: '8px',
                  padding: '0.75rem 1rem',
                  color: '#FFFFFF',
                  fontSize: '0.95rem',
                  outline: 'none',
                  fontFamily: 'monospace'
                }}
              />
              <button
                type="submit"
                style={{
                  backgroundColor: '#F59E0B',
                  color: '#0B0F17',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '0.75rem 1.5rem',
                  fontSize: '0.9rem',
                  fontWeight: 800,
                  cursor: 'pointer'
                }}
              >
                Verify Pass
              </button>
            </form>

            {scanError && (
              <div style={{
                backgroundColor: 'rgba(239, 68, 68, 0.15)',
                border: '1px solid #EF4444',
                borderRadius: '8px',
                padding: '0.75rem 1rem',
                color: '#FCA5A5',
                fontSize: '0.85rem',
                marginBottom: '1rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}>
                <XCircle size={18} color="#EF4444" />
                <span>{scanError}</span>
              </div>
            )}

            {scanResult && (
              <div style={{
                backgroundColor: '#162032',
                border: scanResult.valid ? '2px solid #10B981' : '2px solid #EF4444',
                borderRadius: '12px',
                padding: '1.5rem'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                  {scanResult.valid ? (
                    <CheckCircle size={24} color="#10B981" />
                  ) : (
                    <XCircle size={24} color="#EF4444" />
                  )}
                  <span style={{ fontSize: '1.15rem', fontWeight: 800, color: scanResult.valid ? '#10B981' : '#EF4444' }}>
                    {scanResult.valid ? 'VALID TICKET PASS' : 'INVALID OR CANCELLED PASS'}
                  </span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', fontSize: '0.85rem', color: '#CBD5E1', marginBottom: '1.25rem' }}>
                  <div><b>Ticket Number:</b> {scanResult.ticket_number}</div>
                  <div><b>Booking Ref:</b> {scanResult.booking_reference}</div>
                  <div><b>Movie:</b> {scanResult.movie}</div>
                  <div><b>Customer:</b> {scanResult.customer_name}</div>
                  <div><b>Theatre:</b> {scanResult.theatre}</div>
                  <div><b>Seats:</b> {(scanResult.seats || []).join(', ')}</div>
                  <div><b>Date:</b> {scanResult.show_date} at {scanResult.start_time}</div>
                  <div>
                    <b>Entry Status:</b>{' '}
                    <span style={{ color: scanResult.is_verified ? '#F59E0B' : '#10B981', fontWeight: 700 }}>
                      {scanResult.is_verified ? 'Already Admitted' : 'Ready For Entry'}
                    </span>
                  </div>
                </div>

                {!scanResult.is_verified && scanResult.valid && (
                  <button
                    onClick={handleConfirmGateEntry}
                    style={{
                      width: '100%',
                      backgroundColor: '#10B981',
                      color: '#0B0F17',
                      border: 'none',
                      borderRadius: '8px',
                      padding: '0.75rem',
                      fontWeight: 800,
                      fontSize: '0.95rem',
                      cursor: 'pointer'
                    }}
                  >
                    Grant Gate Entrance & Mark Verified
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
