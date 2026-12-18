import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('cineverse_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkCurrentUser();
  }, []);

  const checkCurrentUser = async () => {
    try {
      const data = await api.auth.getCurrentUser();
      if (data && data.authenticated && data.user) {
        setUser(data.user);
        localStorage.setItem('cineverse_user', JSON.stringify(data.user));
      } else {
        setUser(null);
        localStorage.removeItem('cineverse_user');
        api.clearToken();
      }
    } catch {
      // Offline or network error: keep cached user if any
    } finally {
      setLoading(false);
    }
  };

  const login = async (username, password) => {
    const res = await api.auth.login({ username, password });
    if (res?.token) {
      api.setToken(res.token);
    }
    if (res && res.user) {
      setUser(res.user);
      localStorage.setItem('cineverse_user', JSON.stringify(res.user));
    }
    return res;
  };

  const register = async (userData) => {
    const res = await api.auth.register(userData);
    if (res?.token) {
      api.setToken(res.token);
    }
    if (res && res.user) {
      setUser(res.user);
      localStorage.setItem('cineverse_user', JSON.stringify(res.user));
    }
    return res;
  };

  const logout = async () => {
    try {
      await api.auth.logout();
    } catch (err) {
      console.warn("Logout error:", err);
    } finally {
      setUser(null);
      localStorage.removeItem('cineverse_user');
      api.clearToken();
    }
  };

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    isAdmin: !!(user && (user.role === 'admin' || user.is_staff)),
    login,
    register,
    logout,
    refreshUser: checkCurrentUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
