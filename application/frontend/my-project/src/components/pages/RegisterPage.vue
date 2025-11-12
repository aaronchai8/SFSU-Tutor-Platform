<template>
  <Nav/>
  <div class="register-page">
    <h1>Sign Up</h1>
    
    <form @submit.prevent="handleRegister">
      <div class="form-group">
        <input
          id="name"
          v-model="name"
          type="text"
          required
          minlength="2"
          maxlength="100"
          placeholder="Full Name"
        />
      </div>

      <div class="form-group">
        <input
          id="email"
          v-model="email"
          type="email"
          required
          placeholder="School Email"
        />
      </div>

      <div class="form-group">
        <input
          id="password"
          v-model="password"
          type="password"
          required
          minlength="6"
          placeholder="Password"
        />
      </div>

      <div class="form-group">
        <input
          id="confirmPassword"
          v-model="confirmPassword"
          type="password"
          required
          placeholder="Re-Type Password"
        />
      </div>

      <div class="form-group">
        <input
          id="confirmPassword"
          v-model="confirmPassword"
          type="password"
          required
          placeholder="Role"
        />
      </div>

      <div v-if="error" class="error-message">
        {{ error }}
      </div>

      <button type="submit" :disabled="loading">
        {{ loading ? 'Registering...' : 'Register' }}
      </button>
    </form>

    <p>
      Already have an account?
      <router-link to="/login">Login</router-link>
    </p>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import Nav from '../Nav.vue';
import { useAuth } from '../../composables/useAuth.js';

const router = useRouter();
const { register, loading, error, clearError } = useAuth();

const name = ref('');
const email = ref('');
const password = ref('');
const confirmPassword = ref('');

async function handleRegister() {
  clearError();

  // Validate if passwords match
  if (password.value !== confirmPassword.value) {
    error.value = 'Passwords do not match';
    return;
  }

  // Validate email format
  if (!email.value.endsWith('@sfsu.edu')) {
    error.value = 'Please use @sfsu.edu email';
    return;
  }

  const result = await register(name.value, email.value, password.value);
  
  if (result.success) {
    // Registration successful, redirect to home page
    router.push('/');
  }
}
</script>

<style scoped>
.register-page {
  padding: 20px;
  height: calc(100vh - 80px);
  background-color: #F5F9F1;
}

.form-group {
  margin-bottom: 15px;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
  font-weight: bold;
}

.form-group input {
  width: 100%;
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  box-sizing: border-box;
}

button {
  width: 100%;
  padding: 10px;
  background-color: #28a745;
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
  background-color: #218838;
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

