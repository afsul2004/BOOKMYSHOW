import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Phone, Shield, Bell, Check, Save } from 'lucide-react';

export default function UserProfilePage() {
  const { user, refreshUser } = useAuth();
  const [firstName, setFirstName] = useState(user?.first_name || '');
  const [lastName, setLastName] = useState(user?.last_name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (user) {
      setFirstName(user.first_name || '');
      setLastName(user.last_name || '');
      setPhone(user.phone || '');
      fetchNotifications();
    }
  }, [user]);

  const fetchNotifications = async () => {
    try {
      const data = await api.notifications.list();
      setNotifications(data);
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      await api.auth.updateProfile({
        first_name: firstName,
        last_name: lastName,
        phone: phone,
      });
      await refreshUser();
      setMessage("Profile updated successfully!");
    } catch (err) {
      setMessage(err.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleMarkNotificationsRead = async () => {
    try {
      await api.notifications.markRead();
      setNotifications(notifications.map(n => ({ ...n, is_read: true })));
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="container" style={{ padding: '3.5rem 1.5rem', maxWidth: '850px' }}>
      <h1 style={{ fontSize: '2.2rem', fontWeight: 800, color: '#FFFFFF', marginBottom: '0.5rem' }}>
        My Account & Profile
      </h1>
      <p style={{ color: '#9CA3AF', fontSize: '0.95rem', marginBottom: '2.5rem' }}>
        Manage your contact details, security credentials, and ticket booking notifications.
      </p>

      {message && (
        <div style={{
          backgroundColor: 'rgba(16, 185, 129, 0.15)',
          border: '1px solid #10B981',
          borderRadius: '10px',
          padding: '0.8rem 1.2rem',
          color: '#10B981',
          fontSize: '0.9rem',
          marginBottom: '2rem'
        }}>
          {message}
        </div>
      )}

      <div className="profile-grid">
        
        {/* Profile Card */}
        <div style={{
          backgroundColor: '#111827',
          border: '1px solid #1E293B',
          borderRadius: '16px',
          padding: '2rem'
        }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#F3F4F6', marginBottom: '1.5rem' }}>
            Personal Details
          </h3>

          <form onSubmit={handleUpdateProfile} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', color: '#9CA3AF', marginBottom: '0.3rem' }}>
                Username
              </label>
              <input
                type="text"
                disabled
                value={user?.username || ''}
                style={{
                  width: '100%',
                  backgroundColor: '#0D121F',
                  border: '1px solid #1E293B',
                  borderRadius: '8px',
                  padding: '0.65rem',
                  color: '#64748B',
                  cursor: 'not-allowed'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', color: '#9CA3AF', marginBottom: '0.3rem' }}>
                Email Address
              </label>
              <input
                type="email"
                disabled
                value={user?.email || ''}
                style={{
                  width: '100%',
                  backgroundColor: '#0D121F',
                  border: '1px solid #1E293B',
                  borderRadius: '8px',
                  padding: '0.65rem',
                  color: '#64748B',
                  cursor: 'not-allowed'
                }}
              />
            </div>

            <div className="two-col-inputs" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', color: '#9CA3AF', marginBottom: '0.3rem' }}>
                  First Name
                </label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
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
                  Last Name
                </label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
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

            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', color: '#9CA3AF', marginBottom: '0.3rem' }}>
                Phone Number
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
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

            <button
              type="submit"
              disabled={saving}
              style={{
                marginTop: '0.5rem',
                backgroundColor: '#F59E0B',
                color: '#0B0F17',
                border: 'none',
                borderRadius: '8px',
                padding: '0.75rem',
                fontWeight: 800,
                fontSize: '0.9rem',
                cursor: saving ? 'wait' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.4rem'
              }}
            >
              <Save size={16} /> {saving ? 'Saving...' : 'Update Profile'}
            </button>
          </form>
        </div>

        {/* Notifications & Security */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <div style={{
            backgroundColor: '#111827',
            border: '1px solid #1E293B',
            borderRadius: '16px',
            padding: '1.75rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#F3F4F6', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Bell size={18} color="#F59E0B" /> Notifications
              </h3>
              {notifications.some(n => !n.is_read) && (
                <button
                  onClick={handleMarkNotificationsRead}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#10B981',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  Mark all as read
                </button>
              )}
            </div>

            {notifications.length === 0 ? (
              <div style={{ color: '#6B7280', fontSize: '0.85rem' }}>
                No notifications right now.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '300px', overflowY: 'auto' }}>
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    style={{
                      backgroundColor: n.is_read ? '#131B2A' : '#16233B',
                      border: '1px solid #1E293B',
                      borderRadius: '8px',
                      padding: '0.75rem 1rem'
                    }}
                  >
                    <div style={{ fontWeight: 700, color: n.is_read ? '#E2E8F0' : '#FCD34D', fontSize: '0.85rem' }}>
                      {n.title}
                    </div>
                    <div style={{ color: '#9CA3AF', fontSize: '0.78rem', marginTop: '2px' }}>
                      {n.message}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{
            backgroundColor: '#111827',
            border: '1px solid #1E293B',
            borderRadius: '16px',
            padding: '1.75rem'
          }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#F3F4F6', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Shield size={18} color="#10B981" /> Account Security & Role
            </h3>
            <p style={{ color: '#9CA3AF', fontSize: '0.85rem', lineHeight: '1.5', marginBottom: '0.75rem' }}>
              Current Permission Level: <b style={{ color: '#F59E0B', textTransform: 'uppercase' }}>{user?.role || 'Customer'}</b>
            </p>
            <div style={{ fontSize: '0.8rem', color: '#64748B' }}>
              Session protected with secure HTTP-only cookies and Django PBKDF2 password hashing.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
