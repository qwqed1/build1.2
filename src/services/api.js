const API_URL = import.meta.env.VITE_API_URL || '/api';

// Helper function
async function request(endpoint, options = {}) {
  const token = localStorage.getItem('token');
  
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
    ...options,
  };

  const response = await fetch(`${API_URL}${endpoint}`, config);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Ошибка запроса');
  }

  return data;
}

// Auth API
export const authAPI = {
  async register(userData) {
    const data = await request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
    localStorage.setItem('token', data.token);
    return data;
  },

  async login(email, password) {
    const data = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    localStorage.setItem('token', data.token);
    return data;
  },

  logout() {
    localStorage.removeItem('token');
  },

  async getMe() {
    return request('/auth/me');
  },
};

// Users API
export const usersAPI = {
  async getProfile() {
    return request('/users/profile');
  },

  async updateProfile(data) {
    return request('/users/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async getResume() {
    return request('/users/resume');
  },

  async updateResume(data) {
    return request('/users/resume', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async changePassword(currentPassword, newPassword) {
    return request('/users/password', {
      method: 'PUT',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  },
};

// Jobs API
export const jobsAPI = {
  async getAll(params = {}) {
    const query = new URLSearchParams(params).toString();
    return request(`/jobs${query ? `?${query}` : ''}`);
  },

  async getById(id) {
    return request(`/jobs/${id}`);
  },

  async create(jobData) {
    return request('/jobs', {
      method: 'POST',
      body: JSON.stringify(jobData),
    });
  },

  async update(id, jobData) {
    return request(`/jobs/${id}`, {
      method: 'PUT',
      body: JSON.stringify(jobData),
    });
  },

  async delete(id) {
    return request(`/jobs/${id}`, { method: 'DELETE' });
  },

  async getMyJobs() {
    return request('/jobs/my/list');
  },
};

// Applications API
export const applicationsAPI = {
  async getAll() {
    return request('/applications');
  },

  async apply(jobId, coverLetter) {
    return request('/applications', {
      method: 'POST',
      body: JSON.stringify({ jobId, coverLetter }),
    });
  },

  async cancel(id) {
    return request(`/applications/${id}`, { method: 'DELETE' });
  },

  async getCandidates(params = {}) {
    const query = new URLSearchParams(params).toString();
    return request(`/applications/candidates${query ? `?${query}` : ''}`);
  },

  async updateStatus(id, status) {
    return request(`/applications/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  },
};

// Favorites API
export const favoritesAPI = {
  async getAll() {
    return request('/favorites');
  },

  async add(jobId) {
    return request(`/favorites/${jobId}`, { method: 'POST' });
  },

  async remove(jobId) {
    return request(`/favorites/${jobId}`, { method: 'DELETE' });
  },

  async check(jobId) {
    return request(`/favorites/check/${jobId}`);
  },
};

// AI Chat API (Groq on the backend)
export const aiAPI = {
  async chat(messages) {
    return request('/ai/chat', {
      method: 'POST',
      body: JSON.stringify({ messages }),
    });
  },
};

export default {
  auth: authAPI,
  users: usersAPI,
  jobs: jobsAPI,
  applications: applicationsAPI,
  favorites: favoritesAPI,
};
