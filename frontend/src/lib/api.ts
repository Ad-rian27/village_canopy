import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('vc_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auto-logout on 401
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('vc_token');
      localStorage.removeItem('vc_user');
      window.location.href = '/auth/login';
    }
    return Promise.reject(err);
  }
);

// ── AUTH ──────────────────────────────────────────────────
export const authApi = {
  register: (data: { email: string; password: string; full_name: string; phone?: string; country?: string }) =>
    api.post('/auth/register', data),
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  me: () => api.get('/auth/me'),
  updateProfile: (data: object) => api.put('/auth/profile', data),
};

// ── ROOMS ─────────────────────────────────────────────────
export const roomsApi = {
  getAll: () => api.get('/rooms'),
  getById: (id: string) => api.get(`/rooms/${id}`),
  checkAvailability: (roomId: string, checkIn: string, checkOut: string) =>
    api.get('/rooms/availability', { params: { room_id: roomId, check_in: checkIn, check_out: checkOut } }),
  getRecommendations: (params: { guests?: number; nights?: number; country?: string; check_in?: string }) =>
    api.get('/rooms/recommendations', { params }),
};

// ── BOOKINGS ──────────────────────────────────────────────
export const bookingsApi = {
  create: (data: object) => api.post('/bookings', data),
  getAll: () => api.get('/bookings'),
  getById: (id: string) => api.get(`/bookings/${id}`),
  cancel: (id: string) => api.patch(`/bookings/${id}/cancel`),
  getPriceEstimate: (roomId: string, checkIn: string, checkOut: string) =>
    api.get('/bookings/estimate', { params: { room_id: roomId, check_in: checkIn, check_out: checkOut } }),
};

// ── EXPERIENCES ───────────────────────────────────────────
export const experiencesApi = {
  getAll: (category?: string) => api.get('/experiences', { params: category ? { category } : {} }),
  getById: (id: string) => api.get(`/experiences/${id}`),
  getSlots: (experienceId: string, fromDate?: string, toDate?: string) =>
    api.get('/experiences/slots', { params: { experience_id: experienceId, from_date: fromDate, to_date: toDate } }),
};

// ── TRAVEL ────────────────────────────────────────────────
export const travelApi = {
  getOptions: (origin: string) => api.get('/travel/options', { params: { origin } }),
  getHubs: () => api.get('/travel/hubs'),
};

// ── CHAT ──────────────────────────────────────────────────
export const chatApi = {
  send: (message: string, sessionId?: string, history?: object[]) =>
    api.post('/chat', { message, session_id: sessionId, history }),
};

// ── CURRENCY ──────────────────────────────────────────────
export const currencyApi = {
  getAll: () => api.get('/currency'),
  getRates: () => api.get('/currency/rates'),
  convert: (amount: number, from: string, to: string) =>
    api.get('/currency/convert', { params: { amount, from, to } }),
};

// ── ADMIN ─────────────────────────────────────────────────
export const adminApi = {
  getStats: () => api.get('/admin/stats'),
  getBookings: (params?: object) => api.get('/admin/bookings', { params }),
  updateBooking: (id: string, data: object) => api.patch(`/admin/bookings/${id}`, data),
  createRoom: (data: object) => api.post('/admin/rooms', data),
  updateRoom: (id: string, data: object) => api.put(`/admin/rooms/${id}`, data),
  createExperience: (data: object) => api.post('/admin/experiences', data),
  createSlot: (data: object) => api.post('/admin/slots', data),
  assignGuide: (slotId: string, guideId: string) => api.patch(`/admin/slots/${slotId}/guide`, { guide_id: guideId }),
  getMeals: () => api.get('/admin/meals'),
};

export default api;
