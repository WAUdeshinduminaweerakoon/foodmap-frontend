import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  withCredentials: true
});

// Attach JWT token to every request
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ─── Auth ───────────────────────────────────────────────────────
export const authAPI = {
  googleLogin:    (token, role) => api.post('/auth/google', { token, role }),
  register:       (data)        => api.post('/auth/register', data),
  login:          (data)        => api.post('/auth/login', data),
  getMe:          ()            => api.get('/auth/me'),
  updateProfile:  (data)        => api.put('/auth/profile', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
};

// ─── Restaurants ────────────────────────────────────────────────
export const restaurantAPI = {
  getAll:           (params) => api.get('/restaurants', { params }),
  getMap:           ()       => api.get('/restaurants/map'),
  getBySlug:        (slug)   => api.get(`/restaurants/${slug}`),
  getMine:          ()       => api.get('/restaurants/owner/mine'),
  create:           (data)   => api.post('/restaurants', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update:           (id, d)  => api.put(`/restaurants/${id}`, d, { headers: { 'Content-Type': 'multipart/form-data' } }),
  deleteBannerImg:  (id, imgId) => api.delete(`/restaurants/${id}/images/${imgId}`),
};

// ─── Menu ───────────────────────────────────────────────────────
export const menuAPI = {
  getByRestaurant: (rId, params) => api.get(`/menu/restaurant/${rId}`, { params }),
  getById:         (id)          => api.get(`/menu/${id}`),
  create:          (data)        => api.post('/menu', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update:          (id, d)       => api.put(`/menu/${id}`, d, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete:          (id)          => api.delete(`/menu/${id}`),
};

// ─── Reviews ────────────────────────────────────────────────────
export const reviewAPI = {
  getByRestaurant: (rId, params) => api.get(`/reviews/restaurant/${rId}`, { params }),
  getByMenuItem:   (mId, params) => api.get(`/reviews/menu/${mId}`, { params }),
  create:          (data)        => api.post('/reviews', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update:          (id, d)       => api.put(`/reviews/${id}`, d),
  delete:          (id)          => api.delete(`/reviews/${id}`),
  like:            (id)          => api.post(`/reviews/${id}/like`),
  respond:         (id, text)    => api.post(`/reviews/${id}/respond`, { text }),
};

// ─── Blogs ──────────────────────────────────────────────────────
export const blogAPI = {
  getAll:        (params) => api.get('/blogs', { params }),
  getAllAdmin:    (params) => api.get('/blogs/admin/all', { params }),
  getBySlug:     (slug)   => api.get(`/blogs/${slug}`),
  create:        (data)   => api.post('/blogs', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update:        (id, d)  => api.put(`/blogs/${id}`, d, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete:        (id)     => api.delete(`/blogs/${id}`),
  togglePublish: (id)     => api.patch(`/blogs/${id}/publish`),
};

// ─── Admin ──────────────────────────────────────────────────────
export const adminAPI = {
  getStats:              ()           => api.get('/admin/stats'),
  getRestaurants:        (params)     => api.get('/admin/restaurants', { params }),
  updateRestaurantStatus:(id, data)   => api.patch(`/admin/restaurants/${id}/status`, data),
  toggleFeatured:        (id)         => api.patch(`/admin/restaurants/${id}/featured`),
  getUsers:              (params)     => api.get('/admin/users', { params }),
  toggleUserStatus:      (id)         => api.patch(`/admin/users/${id}/status`),
  updateUserRole:        (id, role)   => api.patch(`/admin/users/${id}/role`, { role }),
  deleteReview:          (id)         => api.delete(`/admin/reviews/${id}`),
};

export default api;