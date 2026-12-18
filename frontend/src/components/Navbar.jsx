import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Film, Ticket, Shield, User, LogOut, Search, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ onSearch }) {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    if (onSearch) {
      onSearch(searchQuery);
    } else {
      navigate(`/?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  const handleLogout = async () => {
    setMobileMenuOpen(false);
    await logout();
    navigate('/');
  };

  const closeMobile = () => setMobileMenuOpen(false);

  return (
    <header style={{
      backgroundColor: '#0D121F',
      borderBottom: '1px solid #1E293B',
      position: 'sticky',
      top: 0,
      zIndex: 50,
      backdropFilter: 'blur(12px)',
    }}>
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '72px' }}>
        
        {/* Brand Logo */}
        <Link to="/" onClick={closeMobile} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #F59E0B, #E11D48)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 16px rgba(245, 158, 11, 0.4)'
          }}>
            <Film size={24} color="#FFFFFF" />
          </div>
          <div>
            <div style={{ fontSize: '1.35rem', fontWeight: 800, letterSpacing: '-0.02em', background: 'linear-gradient(90deg, #FFFFFF, #F3F4F6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              AF<span style={{ color: '#F59E0B', WebkitTextFillColor: '#F59E0B' }}> CINEMAS</span>
            </div>
            <div style={{ fontSize: '0.62rem', color: '#9CA3AF', letterSpacing: '0.15em', textTransform: 'uppercase', marginTop: '-4px' }}>
              AF CINEMAS
            </div>
          </div>
        </Link>

        {/* Search Bar (Desktop only) */}
        <form onSubmit={handleSearchSubmit} className="desktop-search" style={{
          display: 'flex',
          alignItems: 'center',
          backgroundColor: '#162032',
          border: '1px solid #243049',
          borderRadius: '9999px',
          padding: '0.4rem 1rem',
          width: '320px',
          gap: '0.5rem',
        }}>
          <Search size={16} color="#9CA3AF" />
          <input
            type="text"
            placeholder="Search movies, genre, languages..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: '#FFFFFF',
              fontSize: '0.875rem',
              width: '100%'
            }}
          />
        </form>

        {/* Navigation Links (Desktop only) */}
        <nav className="desktop-nav" style={{ display: 'flex', alignItems: 'center', gap: '1.75rem' }}>
          <Link to="/" style={{ fontSize: '0.92rem', fontWeight: 600, color: '#E2E8F0', transition: 'color 0.2s' }}>
            Movies
          </Link>
          <Link to="/theatres" style={{ fontSize: '0.92rem', fontWeight: 600, color: '#E2E8F0', transition: 'color 0.2s' }}>
            Theatres
          </Link>

          {isAuthenticated ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <Link to="/my-bookings" style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                fontSize: '0.88rem',
                fontWeight: 600,
                color: '#CBD5E1',
                padding: '0.4rem 0.8rem',
                borderRadius: '8px',
                background: '#1F293D'
              }}>
                <Ticket size={16} color="#F59E0B" />
                My Tickets
              </Link>

              {isAdmin && (
                <Link to="/admin" style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  fontSize: '0.88rem',
                  fontWeight: 600,
                  color: '#FCD34D',
                  padding: '0.4rem 0.8rem',
                  borderRadius: '8px',
                  background: 'rgba(245, 158, 11, 0.15)',
                  border: '1px solid rgba(245, 158, 11, 0.4)'
                }}>
                  <Shield size={16} color="#F59E0B" />
                  Admin Portal
                </Link>
              )}

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginLeft: '0.5rem' }}>
                <Link to="/profile" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    background: '#374151',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#F3F4F6',
                    fontWeight: 700,
                    fontSize: '0.9rem'
                  }}>
                    {user?.first_name ? user.first_name[0] : (user?.username ? user.username[0].toUpperCase() : 'U')}
                  </div>
                </Link>
                <button
                  onClick={handleLogout}
                  title="Log out"
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#9CA3AF',
                    cursor: 'pointer',
                    padding: '4px',
                    display: 'flex',
                    alignItems: 'center'
                  }}
                >
                  <LogOut size={18} />
                </button>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
              <Link to="/login" style={{
                padding: '0.5rem 1.1rem',
                fontSize: '0.88rem',
                fontWeight: 600,
                color: '#F3F4F6',
                borderRadius: '8px',
                border: '1px solid #334366'
              }}>
                Sign In
              </Link>
              <Link to="/register" style={{
                padding: '0.5rem 1.25rem',
                fontSize: '0.88rem',
                fontWeight: 700,
                color: '#0B0F17',
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #F59E0B, #FBBF24)',
                boxShadow: '0 2px 10px rgba(245, 158, 11, 0.3)'
              }}>
                Get Started
              </Link>
            </div>
          )}
        </nav>

        {/* Mobile Hamburger Toggle Button */}
        <button
          className="mobile-nav-toggle"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Drawer Dropdown Menu */}
      <div className={`mobile-menu-drawer ${mobileMenuOpen ? 'open' : ''}`}>
        <form onSubmit={handleSearchSubmit} className="mobile-search-form">
          <Search size={18} color="#9CA3AF" />
          <input
            type="text"
            placeholder="Search movies, genre, languages..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </form>

        <div className="mobile-nav-links">
          <Link to="/" onClick={closeMobile} className="mobile-nav-item">
            <Film size={18} color="#F59E0B" />
            <span>Movies & Showtimes</span>
          </Link>
          <Link to="/theatres" onClick={closeMobile} className="mobile-nav-item">
            <span>Theatres</span>
          </Link>

          {isAuthenticated ? (
            <>
              <Link to="/my-bookings" onClick={closeMobile} className="mobile-nav-item">
                <Ticket size={18} color="#10B981" />
                <span>My Bookings & Tickets</span>
              </Link>
              {isAdmin && (
                <Link to="/admin" onClick={closeMobile} className="mobile-nav-item">
                  <Shield size={18} color="#F59E0B" />
                  <span style={{ color: '#FCD34D' }}>Admin Control Center</span>
                </Link>
              )}
              <Link to="/profile" onClick={closeMobile} className="mobile-nav-item">
                <User size={18} color="#9CA3AF" />
                <span>My Profile ({user?.username})</span>
              </Link>
              <button
                onClick={handleLogout}
                className="mobile-nav-item"
                style={{ width: '100%', cursor: 'pointer', textAlign: 'left', color: '#EF4444' }}
              >
                <LogOut size={18} color="#EF4444" />
                <span>Sign Out</span>
              </button>
            </>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginTop: '0.5rem' }}>
              <Link
                to="/login"
                onClick={closeMobile}
                style={{
                  padding: '0.75rem',
                  textAlign: 'center',
                  fontSize: '0.9rem',
                  fontWeight: 700,
                  color: '#F3F4F6',
                  borderRadius: '8px',
                  border: '1px solid #334366',
                  backgroundColor: '#162032'
                }}
              >
                Sign In
              </Link>
              <Link
                to="/register"
                onClick={closeMobile}
                style={{
                  padding: '0.75rem',
                  textAlign: 'center',
                  fontSize: '0.9rem',
                  fontWeight: 800,
                  color: '#0B0F17',
                  borderRadius: '8px',
                  background: 'linear-gradient(135deg, #F59E0B, #FBBF24)'
                }}
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
