import React from 'react';
import { Film, Heart, ShieldCheck, Clock, Award, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer style={{
      backgroundColor: '#090D14',
      borderTop: '1px solid #1E293B',
      padding: '4rem 0 2rem',
      marginTop: '6rem'
    }}>
      <div className="container">
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '3rem',
          marginBottom: '3rem'
        }}>
          {/* Brand Info */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #F59E0B, #E11D48)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                <Film size={20} color="#FFFFFF" />
              </div>
              <span style={{ fontSize: '1.3rem', fontWeight: 800, color: '#FFFFFF' }}>
                AF<span style={{ color: '#F59E0B' }}> CINEMAS</span>
              </span>
            </div>
            <p style={{ color: '#9CA3AF', fontSize: '0.9rem', lineHeight: '1.6' }}>
              Book seats, find showtimes, and keep all your tickets in one place.
            </p>
            <div style={{ display: 'flex', gap: '1rem', marginTop: '1.25rem', color: '#F59E0B', fontSize: '0.85rem' }}>
              <span>★ Dolby Atmos 7.1</span>
              <span>★ IMAX Laser</span>
              <span>★ 4DX</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 style={{ color: '#F3F4F6', fontSize: '1rem', fontWeight: 700, marginBottom: '1.2rem' }}>Quick Navigation</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.65rem', fontSize: '0.9rem', color: '#9CA3AF' }}>
              <li><Link to="/" style={{ transition: 'color 0.2s' }}>Now Showing Movies</Link></li>
              <li><Link to="/?status=upcoming" style={{ transition: 'color 0.2s' }}>Upcoming Releases</Link></li>
              <li><Link to="/theatres" style={{ transition: 'color 0.2s' }}>Cinema Locations</Link></li>
              <li><Link to="/my-bookings" style={{ transition: 'color 0.2s' }}>My Bookings & QR Passes</Link></li>
              <li><Link to="/admin" style={{ color: '#F59E0B' }}>Admin Management Portal</Link></li>
            </ul>
          </div>

          {/* Cinema Standards */}
          <div>
            <h4 style={{ color: '#F3F4F6', fontSize: '1rem', fontWeight: 700, marginBottom: '1.2rem' }}>Premium Amenities</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.88rem', color: '#9CA3AF' }}>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Award size={16} color="#F59E0B" /> Laser Crystal Sharp Projection
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Sparkles size={16} color="#8B5CF6" /> Platinum & Gold Recliner Tiers
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Clock size={16} color="#10B981" /> Seats held for 10 minutes while you pay
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <ShieldCheck size={16} color="#3B82F6" /> Secure QR Code Gate Verification
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 style={{ color: '#F3F4F6', fontSize: '1rem', fontWeight: 700, marginBottom: '1.2rem' }}>Guest Assistance</h4>
            <p style={{ color: '#9CA3AF', fontSize: '0.88rem', lineHeight: '1.6', marginBottom: '0.8rem' }}>
              Phone: <b>+91 87543 55134</b><br/>
              Support: <b>afsal8133@afcinemas.com</b>
            </p>
            <div style={{
              background: '#131B2A',
              padding: '0.8rem 1rem',
              borderRadius: '8px',
              border: '1px solid #23314B',
              fontSize: '0.8rem',
              color: '#94A3B8'
            }}>
              Cancellation permitted up to 2 hours prior to scheduled showtime.
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div style={{
          borderTop: '1px solid #1E293B',
          paddingTop: '2rem',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          color: '#6B7280',
          fontSize: '0.85rem'
        }}>
          <div>
            © 2026 AF Cinemas, Inc. Built with React.js, Django REST Framework & MySQL.
          </div>
          <div style={{ display: 'flex', gap: '1.5rem' }}>
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
            <span>Gate Scanner</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
