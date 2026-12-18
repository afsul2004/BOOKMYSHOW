import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Film, Lock, User, AlertCircle, Shield, Sparkles } from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectUrl = searchParams.get('redirect') || '/';

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage('');
    try {
      await login(username, password);
      navigate(redirectUrl);
    } catch (err) {
      setErrorMessage(err.message || 'Login failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickFill = (u, p) => {
    setUsername(u);
    setPassword(p);
  };

  return (
    <div style={{
      minHeight: '80vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem 1.5rem',
    }}>
      <div className="auth-card" style={{
        backgroundColor: '#111827',
        border: '1px solid #1E293B',
        borderRadius: '20px',
        padding: '2.5rem',
        width: '100%',
        maxWidth: '460px',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.8)',
      }}>
        {/* Brand Icon & Heading */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            width: '52px',
            height: '52px',
            borderRadius: '14px',
            background: 'linear-gradient(135deg, #F59E0B, #E11D48)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1rem',
            boxShadow: '0 0 20px rgba(245, 158, 11, 0.4)'
          }}>
            <Film size={26} color="#FFFFFF" />
          </div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#FFFFFF', marginBottom: '0.25rem' }}>
            Welcome Back
          </h2>
          <p style={{ color: '#9CA3AF', fontSize: '0.88rem' }}>
            Sign in to see your bookings and manage your tickets
          </p>
        </div>

        {/* Demo Fast Login Buttons */}
        <div style={{
          backgroundColor: '#162032',
          border: '1px dashed #2E3E5B',
          borderRadius: '12px',
          padding: '1rem',
          marginBottom: '1.75rem'
        }}>
          <div style={{ fontSize: '0.75rem', color: '#9CA3AF', textTransform: 'none', marginBottom: '0.6rem', fontWeight: 700 }}>
            Use demo account
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
            <button
              type="button"
              onClick={() => handleQuickFill('customer', 'customer123')}
              style={{
                backgroundColor: '#1F293D',
                border: '1px solid #334366',
                borderRadius: '8px',
                padding: '0.5rem',
                color: '#CBD5E1',
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px'
              }}
            >
              <User size={13} color="#10B981" /> Customer
            </button>
            <button
              type="button"
              onClick={() => handleQuickFill('admin', 'admin123')}
              style={{
                backgroundColor: '#1F293D',
                border: '1px solid #334366',
                borderRadius: '8px',
                padding: '0.5rem',
                color: '#FCD34D',
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px'
              }}
            >
              <Shield size={13} color="#F59E0B" /> Admin
            </button>
          </div>
        </div>

        {errorMessage && (
          <div style={{
            backgroundColor: 'rgba(239, 68, 68, 0.15)',
            border: '1px solid #EF4444',
            borderRadius: '10px',
            padding: '0.75rem 1rem',
            color: '#FCA5A5',
            fontSize: '0.85rem',
            marginBottom: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            <AlertCircle size={16} color="#EF4444" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', color: '#9CA3AF', marginBottom: '0.4rem' }}>
              Username or Email
            </label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. customer or admin"
              style={{
                width: '100%',
                backgroundColor: '#162032',
                border: '1px solid #243049',
                borderRadius: '8px',
                padding: '0.75rem',
                color: '#FFFFFF',
                fontSize: '0.9rem',
                outline: 'none'
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', color: '#9CA3AF', marginBottom: '0.4rem' }}>
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              style={{
                width: '100%',
                backgroundColor: '#162032',
                border: '1px solid #243049',
                borderRadius: '8px',
                padding: '0.75rem',
                color: '#FFFFFF',
                fontSize: '0.9rem',
                outline: 'none'
              }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              backgroundColor: '#F59E0B',
              color: '#0B0F17',
              border: 'none',
              borderRadius: '8px',
              padding: '0.85rem',
              fontWeight: 800,
              fontSize: '0.95rem',
              cursor: loading ? 'wait' : 'pointer',
              boxShadow: '0 0 20px rgba(245, 158, 11, 0.4)',
              marginTop: '0.5rem'
            }}
          >
            {loading ? 'Authenticating...' : 'Sign In to Account'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.75rem', fontSize: '0.85rem', color: '#9CA3AF' }}>
          Don't have an account?{' '}
          <Link to="/register" style={{ color: '#F59E0B', fontWeight: 700 }}>
            Create Account
          </Link>
        </div>
      </div>
    </div>
  );
}
