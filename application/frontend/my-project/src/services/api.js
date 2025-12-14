// API URL

// In production, set VITE_API_BASE_URL=/api
// In local dev, set VITE_API_BASE_URL=http://localhost:8001
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8001';

// Safely parse JSON (handles HTML error pages without crashing)
async function safeJson(response) {
  const text = await response.text();
  try {
    return JSON.parse(text);
  } catch (e) {
    // Helpful debug info when backend returns HTML (nginx/404/etc.)
    throw new Error(
      `Non-JSON response (${response.status} ${response.statusText}). ` +
      `First 200 chars: ${text.slice(0, 200)}`
    );
  }
}

// Send API request
async function apiRequest(endpoint, options = {}) {
  // Ensure endpoint starts with a single slash
  const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const url = `${API_BASE_URL}${path}`;

  const token = localStorage.getItem('token');

  const config = {
    method: options.method || 'GET',
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
    ...options,
  };

  if (config.body && typeof config.body === 'object') {
    config.body = JSON.stringify(config.body);
  }

  const response = await fetch(url, config);
  const data = await safeJson(response);

  if (!response.ok) {
    throw new Error(data?.error || `HTTP error! status: ${response.status}`);
  }

  return data;
}

// =====================
// Auth
// =====================

// User registration
export async function register(name, email, password, confirmPassword, avatar) {
  return apiRequest('/auth/register', {
    method: 'POST',
    body: { name, email, password, confirmPassword, avatar },
  });
}

// User login
export async function login(email, password) {
  return apiRequest('/auth/login', {
    method: 'POST',
    body: { email, password },
  });
}

// Get current user data
export async function getProfile() {
  return apiRequest('/auth/me', { method: 'GET' });
}

// Get all users (protected route)
export async function getUsers() {
  return apiRequest('/users', { method: 'GET' });
}

// ==========================
// Role-Request
// ==========================

export async function submitRoleRequest(reason) {
  return apiRequest('/role-requests', {
    method: 'POST',
    body: { reason },
  });
}

// ==========================
// Sessions
// ==========================
export async function getActiveSessions(params = {}) {
  const query = new URLSearchParams(params).toString();
  return apiRequest(`/sessions/active?${query}`, { method: 'GET' });
}

export async function getCompletedSessions(params = {}) {
  const query = new URLSearchParams(params).toString();
  return apiRequest(`/sessions/completed?${query}`, { method: 'GET' });
}

// ==========================
// Requests (student)
// ==========================
export async function getStudentRequests(status = null) {
  const query = status ? `?status=${status}` : '';
  return apiRequest(`/post-requests/student${query}`, { method: 'GET' });
}

export async function getPendingRequests() {
  return apiRequest('/requests/pending', { method: 'GET' });
}

export async function getDeniedRequests() {
  return apiRequest('/requests/denied', { method: 'GET' });
}

// ==========================
// Requests (tutor)
// ==========================
export async function getTutorRequests(status = null) {
  const query = status ? `?status=${status}` : '';
  return apiRequest(`/post-requests/tutor${query}`, { method: 'GET' });
}

export async function decidePostRequest(requestId, decision) {
  return apiRequest(`/post-requests/${requestId}/decision`, {
    method: 'PATCH',
    body: { decision },
  });
}

// ==========================
// Tutor Posts
// ==========================
export async function getPendingPosts() {
  return apiRequest('/posts/pending', { method: 'GET' });
}

export async function getDeniedPosts() {
  return apiRequest('/posts/denied', { method: 'GET' });
}

export async function getAcceptedUnfilledPosts() {
  return apiRequest('/posts/accepted-unfilled', { method: 'GET' });
}

// ==========================
// Tutor Posts (Create)
// ==========================
export async function createTutorPost(payload) {
  return apiRequest('/tutor/posts', {
    method: 'POST',
    body: payload,
  });
}

// ==========================
// Messaging
// ==========================
export async function getSessionMessages(requestId) {
  return apiRequest(`/messages/${requestId}`, { method: 'GET' });
}

export async function sendMessage(requestId, content) {
  return apiRequest('/messages', {
    method: 'POST',
    body: { request_id: requestId, content },
  });
}

// ==========================
// Post Requests
// ==========================
export async function submitPostRequest(postId, message = "") {
  return apiRequest('/post-requests', {
    method: 'POST',
    body: {
      post_id: postId,
      message,
    },
  });
}

export async function updateRequestDecision(requestId, decision) {
  return apiRequest(`/post-requests/${requestId}/decision`, {
    method: 'PATCH',
    body: { decision },
  });
}

