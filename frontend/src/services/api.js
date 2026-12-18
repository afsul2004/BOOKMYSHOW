const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8000/api').replace(/\/+$/, '');
const TOKEN_STORAGE_KEY = 'cineverse_token';

export function getAuthToken() {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors in restricted environments
  }
}

/**
 * Helper to handle fetch requests with JSON parsing and standardized errors.
 */
async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const token = getAuthToken();
  const defaultHeaders = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const config = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
    credentials: 'include', // sends Django session cookies
  };

  try {
    const response = await fetch(url, config);

    if (response.status === 204) {
      return null;
    }

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const errorMsg = data.error || data.detail || (typeof data === 'object' ? Object.values(data).flat().join(', ') : 'Request failed');
      const error = new Error(errorMsg);
      error.status = response.status;
      error.data = data;
      throw error;
    }

    return data;
  } catch (err) {
    if (err.status) throw err;
    throw new Error(err.message || 'Network error occurred');
  }
}

export const api = {
  // Base URL & Auth Token helpers
  getBaseUrl: () => API_BASE_URL.replace(/\/api\/?$/, ''),
  setToken: (token) => setAuthToken(token),
  clearToken: () => setAuthToken(null),

  // Authentication
  auth: {
    login: (credentials) => request('/auth/login/', { method: 'POST', body: JSON.stringify(credentials) }),
    register: (userData) => request('/auth/register/', { method: 'POST', body: JSON.stringify(userData) }),
    logout: () => request('/auth/logout/', { method: 'POST' }),
    getCurrentUser: () => request('/auth/me/'),
    updateProfile: (profileData) => request('/auth/me/', { method: 'PUT', body: JSON.stringify(profileData) }),
  },

  // Movies
  movies: {
    list: (params = {}) => {
      const searchParams = new URLSearchParams();
      if (params.status) searchParams.append('status', params.status);
      if (params.search) searchParams.append('search', params.search);
      if (params.genre) searchParams.append('genre', params.genre);
      if (params.language) searchParams.append('language', params.language);
      if (params.min_rating) searchParams.append('min_rating', params.min_rating);
      const query = searchParams.toString();
      return request(`/movies/${query ? `?${query}` : ''}`);
    },
    get: (id) => request(`/movies/${id}/`),
    create: (movieData) => request('/movies/', { method: 'POST', body: JSON.stringify(movieData) }),
    update: (id, movieData) => request(`/movies/${id}/`, { method: 'PUT', body: JSON.stringify(movieData) }),
    delete: (id) => request(`/movies/${id}/`, { method: 'DELETE' }),
    addReview: (movieId, reviewData) => request(`/movies/${movieId}/reviews/`, { method: 'POST', body: JSON.stringify(reviewData) }),
  },

  // Theatres & Screens
  theatres: {
    list: (params = {}) => {
      const searchParams = new URLSearchParams(params);
      const query = searchParams.toString();
      return request(`/theatres/${query ? `?${query}` : ''}`);
    },
    get: (id) => request(`/theatres/${id}/`),
    create: (data) => request('/theatres/', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => request(`/theatres/${id}/`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id) => request(`/theatres/${id}/`, { method: 'DELETE' }),
  },

  screens: {
    list: (params = {}) => {
      const searchParams = new URLSearchParams(params);
      const query = searchParams.toString();
      return request(`/screens/${query ? `?${query}` : ''}`);
    },
    create: (data) => request('/screens/', { method: 'POST', body: JSON.stringify(data) }),
  },

  // Shows
  shows: {
    list: (params = {}) => {
      const searchParams = new URLSearchParams();
      if (params.movie_id) searchParams.append('movie_id', params.movie_id);
      if (params.theatre_id) searchParams.append('theatre_id', params.theatre_id);
      if (params.date) searchParams.append('date', params.date);
      if (params.city) searchParams.append('city', params.city);
      const query = searchParams.toString();
      return request(`/shows/${query ? `?${query}` : ''}`);
    },
    get: (id) => request(`/shows/${id}/`),
    create: (data) => request('/shows/', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => request(`/shows/${id}/`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id) => request(`/shows/${id}/`, { method: 'DELETE' }),
  },

  // Interactive Seats & Holds
  seats: {
    getShowSeats: (showId) => request(`/shows/${showId}/seats/`),
    holdSeats: (showId, seatIds) => request(`/shows/${showId}/hold-seats/`, {
      method: 'POST',
      body: JSON.stringify({ seat_ids: seatIds })
    }),
  },

  // Checkout & Payment
  checkout: {
    processPayment: (bookingReference, paymentMethod, paymentDetails = {}) => request('/checkout/payment/', {
      method: 'POST',
      body: JSON.stringify({
        booking_reference: bookingReference,
        payment_method: paymentMethod,
        ...paymentDetails
      })
    }),
  },

  // Bookings
  bookings: {
    getUserBookings: () => request('/bookings/user/'),
    cancelBooking: (bookingId, reason) => request(`/bookings/${bookingId}/cancel/`, {
      method: 'POST',
      body: JSON.stringify({ reason })
    }),
  },

  // Ticket Gate Scanning
  tickets: {
    verify: (ticketNumber) => request(`/tickets/verify/?ticket=${encodeURIComponent(ticketNumber)}`),
    scanGateEntry: (ticketNumber) => request('/tickets/verify/', {
      method: 'POST',
      body: JSON.stringify({ ticket: ticketNumber })
    }),
  },

  // Notifications
  notifications: {
    list: () => request('/notifications/'),
    markRead: () => request('/notifications/', { method: 'PUT' }),
  },

  // Admin Dashboard
  admin: {
    getStats: () => request('/admin/dashboard-stats/'),
    getAllBookings: (status) => request(`/admin/bookings/${status ? `?status=${status}` : ''}`),
  }
};
