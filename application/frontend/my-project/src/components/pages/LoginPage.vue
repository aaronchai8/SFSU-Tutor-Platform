<template>
  <div class="login-page">
    <h1>Login</h1>
    
    <form @submit.prevent="handleLogin">
      <div class="form-group">
        <label for="email">Email (@sfsu.edu):</label>
        <input
          id="email"
          v-model="email"
          type="email"
          required
          placeholder="yourname@sfsu.edu"
        />
      </div>

      <div class="form-group">
        <label for="role">Role:</label>
        <select
          id="role"
          v-model="role"
          required
          class="role-select"
        >
          <option value="">Select a role</option>
          <option value="student">Student</option>
          <option value="tutor">Tutor</option>
          <option value="admin">Admin</option>
        </select>
      </div>

      <div class="form-group">
        <label for="password">Password:</label>
        <input
          id="password"
          v-model="password"
          type="password"
          required
          placeholder="Enter your password"
        />
      </div>

      <div v-if="error" class="error-message">
        {{ error }}
      </div>

      <button type="submit" :disabled="loading">
        {{ loading ? 'Logging in...' : 'Login' }}
      </button>
    </form>

    <p>
      Don't have an account?
      <router-link to="/register">Register</router-link>
    </p>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useAuth } from '../../composables/useAuth.js';

const router = useRouter();
const { login, loading, error: authError, clearError } = useAuth();

const email = ref('');
const role = ref('');
const password = ref('');
const localError = ref('');

const error = computed(() => localError.value || authError.value);

async function handleLogin() {
  clearError();
  localError.value = '';
  
  // Validate role selection
  if (!role.value) {
    localError.value = 'Please select a role';
    return;
  }
  
  const result = await login(email.value, password.value, role.value);
  
  if (result.success) {
    router.push('/');
  }
}
</script>

<style scoped>
.login-page {
  max-width: 400px;
  margin: 50px auto;
  padding: 20px;
}

.form-group {
  margin-bottom: 15px;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
  font-weight: bold;
}

.form-group input,
.form-group select {
  width: 100%;
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  box-sizing: border-box;
}

.role-select {
  font-size: 16px;
  cursor: pointer;
}

button {
  width: 100%;
  padding: 10px;
  background-color: #007bff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
}

button:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}

button:hover:not(:disabled) {
  background-color: #0056b3;
}

.error-message {
  color: red;
  margin-bottom: 15px;
  padding: 10px;
  background-color: #ffe6e6;
  border-radius: 4px;
}

p {
  margin-top: 20px;
  text-align: center;
}
</style>

