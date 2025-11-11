import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { login as apiLogin, register as apiRegister, getProfile } from '../services/api.js';

// Global state
const user = ref(null);
const token = ref(localStorage.getItem('token') || null);
const loading = ref(false);
const error = ref(null);

// Initialize user data from localStorage
if (token.value) {
  try {
    const userData = localStorage.getItem('user');
    if (userData) {
      user.value = JSON.parse(userData);
    }
  } catch (e) {
    console.error('Failed to parse user data from localStorage:', e);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    token.value = null;
  }
}

export function useAuth() {
  const router = useRouter();

  // Computed properties
  const isAuthenticated = computed(() => !!token.value && !!user.value);

  // Login
  async function login(email, password, role) {
    loading.value = true;
    error.value = null;

    try {
      const response = await apiLogin(email, password, role);
      
      // Save token and user data
      token.value = response.token;
      user.value = response.user;
      
      localStorage.setItem('token', response.token);
      localStorage.setItem('user', JSON.stringify(response.user));

      return { success: true, data: response };
    } catch (err) {
      error.value = err.message || 'Login failed';
      return { success: false, error: err.message || 'Login failed' };
    } finally {
      loading.value = false;
    }
  }

  // Register
  async function register(name, email, password, role) {
    loading.value = true;
    error.value = null;

    try {
      const response = await apiRegister(name, email, password, role);
      
      // Save token and user data
      token.value = response.token;
      user.value = response.user;
      
      localStorage.setItem('token', response.token);
      localStorage.setItem('user', JSON.stringify(response.user));

      return { success: true, data: response };
    } catch (err) {
      error.value = err.message || 'Registration failed';
      return { success: false, error: err.message || 'Registration failed' };
    } finally {
      loading.value = false;
    }
  }

  // Logout
  function logout() {
    user.value = null;
    token.value = null;
    error.value = null;
    
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    
    router.push('/login');
  }

  // Get user data
  async function fetchProfile() {
    if (!token.value) {
      return { success: false, error: 'Not logged in' };
    }

    loading.value = true;
    error.value = null;

    try {
      const response = await getProfile();
      user.value = response.user;
      localStorage.setItem('user', JSON.stringify(response.user));
      return { success: true, data: response };
    } catch (err) {
      error.value = err.message || 'Failed to get user data';
      // If token is invalid, clear login status
      if (err.message.includes('token') || err.message.includes('401') || err.message.includes('403')) {
        logout();
      }
      return { success: false, error: err.message || 'Failed to get user data' };
    } finally {
      loading.value = false;
    }
  }

  // Clear error message
  function clearError() {
    error.value = null;
  }

  return {
    // State
    user: computed(() => user.value),
    token: computed(() => token.value),
    isAuthenticated,
    loading: computed(() => loading.value),
    error: computed(() => error.value),
    
    // Methods
    login,
    register,
    logout,
    fetchProfile,
    clearError,
  };
}

