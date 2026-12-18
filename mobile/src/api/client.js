import { API_BASE_URL } from '../config';

let sessionCookie = '';

async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    ...(sessionCookie ? { Cookie: sessionCookie } : {}),
    ...options.headers,
  };

  const response = await fetch(url, {
    ...options,
    headers,
  });

  // Track session cookie on mobile
  const setCookie = response.headers.get('set-cookie');
  if (setCookie) {
    sessionCookie = setCookie.split(';')[0];
  }

  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const errorMsg = data.error || data.detail || (typeof data === 'object' ? Object.values(data).flat().join(', ') : 'Request failed');
    const err = new Error(errorMsg);
    err.status = response.status;
    throw err;
  }
  return data;
}

export const api = {
  auth: {
    login: (credentials) => request('/auth/login/', { method: 'POST', body: JSON.stringify(credentials) }),
    register: (userData) => request('/auth/register/', { method: 'POST', body: JSON.stringify(userData) }),
    logout: () => {
      sessionCookie = '';
      return request('/auth/logout/', { method: 'POST' });
    },
    getCurrentUser: () => request('/auth/me/'),
  },
  movies: {
    list: (params = {}) => {
      const qs = new URLSearchParams(params).toString();
      return request(`/movies/${qs ? `?${qs}` : ''}`);
    },
    get: (id) => request(`/movies/${id}/`),
  },
  theatres: {
    list: (params = {}) => {
      const qs = new URLSearchParams(params).toString();
      return request(`/theatres/${qs ? `?${qs}` : ''}`);
    },
  },
  shows: {
    list: (params = {}) => {
      const qs = new URLSearchParams(params).toString();
      return request(`/shows/${qs ? `?${qs}` : ''}`);
    },
    get: (id) => request(`/shows/${id}/`),
  },
  seats: {
    getShowSeats: (showId) => request(`/shows/${showId}/seats/`),
    holdSeats: (showId, seatIds) => request(`/shows/${showId}/hold-seats/`, {
      method: 'POST',
      body: JSON.stringify({ seat_ids: seatIds })
    }),
  },
  checkout: {
    processPayment: (bookingRef, paymentMethod, details = {}) => request('/checkout/payment/', {
      method: 'POST',
      body: JSON.stringify({
        booking_reference: bookingRef,
        payment_method: paymentMethod,
        ...details
      })
    }),
  },
  bookings: {
    getUserBookings: () => request('/bookings/user/'),
    cancelBooking: (bookingId, reason) => request(`/bookings/${bookingId}/cancel/`, {
      method: 'POST',
      body: JSON.stringify({ reason })
    }),
  },
  tickets: {
    verify: (ticketNumber) => request(`/tickets/verify/?ticket=${encodeURIComponent(ticketNumber)}`),
  }
};
