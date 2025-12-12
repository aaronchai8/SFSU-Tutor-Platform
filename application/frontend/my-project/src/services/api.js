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
export async function register(name, email, password, confirmPassword, avatar) {
  return apiRequest('/api/auth/register', {
    method: 'POST',
    body: { name, email, password, confirmPassword, avatar },
  })
}

// User login
export async function login(email, password) {
  return apiRequest('/api/auth/login', {
    method: 'POST',
    body: { email, password },
  });
}

// Get current user data
export async function getProfile() {
  return apiRequest('/api/auth/me', {
    method: 'GET',
  });
}

// Get all users (protected route)
export async function getUsers() {
  return apiRequest('/api/users', {
    method: 'GET',
  });
}

// ==========================
// Role-Request
// ==========================

// Submit a role request
export async function submitRoleRequest(reason) {
  return apiRequest('/api/role-requests', {
    method: 'POST',
    body: { reason },
  });
}

// ==========================
// Sessions
// ==========================
export async function getActiveSessions(params = {}) {
  const query = new URLSearchParams(params).toString();
  return apiRequest(`/api/sessions/active?${query}`, { method: 'GET' });
}

export async function getCompletedSessions(params = {}) {
  const query = new URLSearchParams(params).toString();
  return apiRequest(`/api/sessions/completed?${query}`, { method: 'GET' });
}

// ==========================
// Requests (student)
// ==========================

export async function getStudentRequests(status = null) {
  const query = status ? `?status=${status}` : '';
  return apiRequest(`/api/post-requests/student${query}`, { method: 'GET' });
}

export async function getPendingRequests() {
  return apiRequest('/api/requests/pending', { method: 'GET' });
}

export async function getDeniedRequests() {
  return apiRequest('/api/requests/denied', { method: 'GET' });
}

// ==========================
// Requests (tutor)
// ==========================
export async function getTutorRequests(status = null) {
  const query = status ? `?status=${status}` : '';
  return apiRequest(`/api/post-requests/tutor${query}`, { method: 'GET' });
}

export async function decidePostRequest(requestId, decision) {
  return apiRequest(`/api/post-requests/${requestId}/decision`, {
    method: 'PATCH',
    body: { decision },
  });
}

// ==========================
// Tutor Posts
// ==========================
export async function getPendingPosts() {
  return apiRequest('/api/posts/pending', { method: 'GET' });
}

export async function getDeniedPosts() {
  return apiRequest('/api/posts/denied', { method: 'GET' });
}

export async function getAcceptedUnfilledPosts() {
  return apiRequest('/api/posts/accepted-unfilled', { method: 'GET' });
}

// ==========================
// Messaging
// ==========================

// GET /api/messages/:requestId
export async function getSessionMessages(requestId) {
  return apiRequest(`/api/messages/${requestId}`, { method: 'GET' });
}

// POST /api/messages
export async function sendMessage(requestId, content) {
  return apiRequest('/api/messages', {
    method: 'POST',
    body: { request_id: requestId, content },
  });
}

// ==========================
// Post Requests (Student/Tutor actions)
// ==========================

// POST /api/post-requests (from the original file)
export async function submitPostRequest(postId) {
  return apiRequest('/api/post-requests', {
    method: 'POST',
    body: { post_id: postId },
  });
}

// PATCH /api/post-requests/:id/decision
export async function updateRequestDecision(requestId, decision) {
  return apiRequest(`/api/post-requests/${requestId}/decision`, {
    method: 'PATCH',
    body: { decision },
  });
}
