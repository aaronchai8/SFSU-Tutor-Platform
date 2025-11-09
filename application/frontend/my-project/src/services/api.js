// API URL
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8001';

// Send API request
async function apiRequest(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const token = localStorage.getItem('token');

  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
    ...options,
  };

  if (config.body && typeof config.body === 'object') {
    config.body = JSON.stringify(config.body);
  }

  try {
    const response = await fetch(url, config);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || `HTTP error! status: ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error('API request error:', error);
    throw error;
  }
}

// User registration
export async function register(name, email, password) {
  return apiRequest('/api/register', {
    method: 'POST',
    body: { name, email, password },
  });
}

// User login
export async function login(email, password) {
  return apiRequest('/api/login', {
    method: 'POST',
    body: { email, password },
  });
}

// Get current user data
export async function getProfile() {
  return apiRequest('/api/profile', {
    method: 'GET',
  });
}

// Get all users (protected route)
export async function getUsers() {
  return apiRequest('/api/users', {
    method: 'GET',
  });
}

