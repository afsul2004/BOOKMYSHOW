import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Film, User, Mail, Lock, Phone, AlertCircle, Shield } from 'lucide-react';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    first_name: '',
    last_name: '',
    phone: '',
    role: 'customer',
    password: '',
    confirm_password: '',
  });

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirm_password) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    setLoading(true);
    setErrorMessage('');
    try {
      await register(formData);
      navigate('/');
    } catch (err) {
      setErrorMessage(err.message || 'Registration failed. Please check your inputs.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '85vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2.5rem 1.5rem',
    }}>
      <div className="auth-card" style={{
        backgroundColor: '#111827',
        border: '1px solid #1E293B',
        borderRadius: '20px',
        padding: '2.5rem',
        width: '100%',
        maxWidth: '520px',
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
            Create AF Cinemas Account
          </h2>
          <p style={{ color: '#9CA3AF', fontSize: '0.88rem' }}>
            Create an account to book seats and keep track of your tickets
          </p>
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

        <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
          
          <div className="two-col-inputs" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', color: '#9CA3AF', marginBottom: '0.35rem' }}>
                First Name
              </label>
              <input
                type="text"
                name="first_name"
                value={formData.first_name}
                onChange={handleChange}
                placeholder="Afsal"
                style={{
                  width: '100%',
                  backgroundColor: '#162032',
                  border: '1px solid #243049',
                  borderRadius: '8px',
                  padding: '0.7rem',
                  color: '#FFFFFF',
                  fontSize: '0.9rem',
                  outline: 'none'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', color: '#9CA3AF', marginBottom: '0.35rem' }}>
                Last Name
              </label>
              <input
                type="text"
                name="deen"
                value={formData.last_name}
                onChange={handleChange}
                placeholder="Doe"
                style={{
                  width: '100%',
                  backgroundColor: '#162032',
                  border: '1px solid #243049',
                  borderRadius: '8px',
                  padding: '0.7rem',
                  color: '#FFFFFF',
                  fontSize: '0.9rem',
                  outline: 'none'
                }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', color: '#9CA3AF', marginBottom: '0.35rem' }}>
              Username *
            </label>
            <input
              type="text"
              name="username"
              required
              value={formData.username}
              onChange={handleChange}
              placeholder="e.g. jdoe26"
              style={{
                width: '100%',
                backgroundColor: '#162032',
                border: '1px solid #243049',
                borderRadius: '8px',
                padding: '0.7rem',
                color: '#FFFFFF',
                fontSize: '0.9rem',
                outline: 'none'
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', color: '#9CA3AF', marginBottom: '0.35rem' }}>
              Email Address *
            </label>
            <input
              type="email"
              name="email"
              required
              value={formData.email}
              onChange={handleChange}
              placeholder="name123@gmail.com"
              style={{
                width: '100%',
                backgroundColor: '#162032',
                border: '1px solid #243049',
                borderRadius: '8px',
                padding: '0.7rem',
                color: '#FFFFFF',
                fontSize: '0.9rem',
                outline: 'none'
              }}
            />
          </div>

          <div className="two-col-inputs" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', color: '#9CA3AF', marginBottom: '0.35rem' }}>
                Phone Number
              </label>
              <input
                type="text"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="+91 12345 78901"
                style={{
                  width: '100%',
                  backgroundColor: '#162032',
                  border: '1px solid #243049',
                  borderRadius: '8px',
                  padding: '0.7rem',
                  color: '#FFFFFF',
                  fontSize: '0.9rem',
                  outline: 'none'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', color: '#9CA3AF', marginBottom: '0.35rem' }}>
                Account Role
              </label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                style={{
                  width: '100%',
                  backgroundColor: '#162032',
                  border: '1px solid #243049',
                  borderRadius: '8px',
                  padding: '0.7rem',
                  color: '#FFFFFF',
                  fontSize: '0.9rem',
                  outline: 'none',
                  cursor: 'pointer'
                }}
              >
                <option value="customer">Customer / Guest</option>
                <option value="admin">Cinema Administrator</option>
              </select>
            </div>
          </div>

          <div className="two-col-inputs" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', color: '#9CA3AF', marginBottom: '0.35rem' }}>
                Password *
              </label>
              <input
                type="password"
                name="password"
                required
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                style={{
                  width: '100%',
                  backgroundColor: '#162032',
                  border: '1px solid #243049',
                  borderRadius: '8px',
                  padding: '0.7rem',
                  color: '#FFFFFF',
                  fontSize: '0.9rem',
                  outline: 'none'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', color: '#9CA3AF', marginBottom: '0.35rem' }}>
                Confirm Password *
              </label>
              <input
                type="password"
                name="confirm_password"
                required
                value={formData.confirm_password}
                onChange={handleChange}
                placeholder="••••••••"
                style={{
                  width: '100%',
                  backgroundColor: '#162032',
                  border: '1px solid #243049',
                  borderRadius: '8px',
                  padding: '0.7rem',
                  color: '#FFFFFF',
                  fontSize: '0.9rem',
                  outline: 'none'
                }}
              />
            </div>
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
            {loading ? 'Creating Account...' : 'Complete Registration'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.75rem', fontSize: '0.85rem', color: '#9CA3AF' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: '#F59E0B', fontWeight: 700 }}>
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
