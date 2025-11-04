// API Service for Team 03 Tutoring Platform
class ApiService {
    constructor() {
        this.baseURL = 'http://localhost:8001/api';
        this.token = localStorage.getItem('authToken');
    }

    // Set authentication token
    setToken(token) {
        this.token = token;
        if (token) {
            localStorage.setItem('authToken', token);
        } else {
            localStorage.removeItem('authToken');
        }
    }

    // Clear authentication token
    clearToken() {
        this.token = null;
        localStorage.removeItem('authToken');
    }

    // Get headers with authentication
    getHeaders() {
        const headers = {
            'Content-Type': 'application/json'
        };
        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }
        return headers;
    }

    // Make API request
    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const config = {
            headers: this.getHeaders(),
            ...options
        };

        try {
            const response = await fetch(url, config);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || `HTTP error! status: ${response.status}`);
            }

            return data;
        } catch (error) {
            console.error('API request failed:', error);
            throw error;
        }
    }

    // Authentication endpoints
    async register(userData) {
        const response = await this.request('/register', {
            method: 'POST',
            body: JSON.stringify(userData)
        });
        
        if (response.token) {
            this.setToken(response.token);
        }
        
        return response;
    }

    async login(credentials) {
        const response = await this.request('/login', {
            method: 'POST',
            body: JSON.stringify(credentials)
        });
        
        if (response.token) {
            this.setToken(response.token);
        }
        
        return response;
    }

    logout() {
        this.setToken(null);
        localStorage.removeItem('currentUser');
    }

    // User management endpoints
    async getProfile() {
        return this.request('/profile');
    }

    async updateProfile(userData) {
        return this.request('/profile', {
            method: 'PUT',
            body: JSON.stringify(userData)
        });
    }

    async getUsers() {
        return this.request('/users');
    }

    // Health check
    async healthCheck() {
        return this.request('/health');
    }


    // Utility methods
    async isAuthenticated() {
        if (!this.token) return false;
        
        try {
            await this.getProfile();
            return true;
        } catch (error) {
            this.clearToken();
            return false;
        }
    }

    async getCurrentUser() {
        if (!this.token) return null;
        
        try {
            const response = await this.getProfile();
            return response.user;
        } catch (error) {
            this.clearToken();
            return null;
        }
    }

    // Tutors: browse/search
    async getTutors(query = '') {
        const qs = query ? `?q=${encodeURIComponent(query)}` : '';
        return this.request(`/tutors${qs}`);
    }

    // Tutor requests (student)
    async createTutorRequest({ tutorId, message }) {
        return this.request('/tutor-requests', {
            method: 'POST',
            body: JSON.stringify({ tutorId, message })
        });
    }

    // Tutor posts (tutor)
    async createTutorPost({ title, content }) {
        return this.request('/tutor-posts', {
            method: 'POST',
            body: JSON.stringify({ title, content })
        });
    }

    async getTutorPosts({ status } = {}) {
        const qs = status ? `?status=${encodeURIComponent(status)}` : '';
        return this.request(`/tutor-posts${qs}`);
    }

    // Admin approve/deny
    async reviewTutorPost(id, action) {
        return this.request(`/tutor-posts/${encodeURIComponent(id)}`, {
            method: 'PATCH',
            body: JSON.stringify({ action })
        });
    }
}

// Create global instance
const apiService = new ApiService();

// Export for use in modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ApiService;
} else {
    window.apiService = apiService;
}