<template>
     <Nav />
  <div class="register-page">
    <h1>Sign Up</h1>
    
    <form @submit.prevent="handleRegister">
      <div class="form-group">
        <label for="name">Name:</label>
        <input
          id="name"
          v-model="name"
          type="text"
          required
          minlength="2"
          maxlength="100"
          placeholder="Enter your Full name"
        />
      </div>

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
        <label for="password">Password:</label>
        <input
          id="password"
          v-model="password"
          type="password"
          required
          minlength="6"
          placeholder="At least 6 characters"
        />
      </div>

      <div class="form-group">
        <label for="confirmPassword">Confirm Password:</label>
        <input
          id="confirmPassword"
          v-model="confirmPassword"
          type="password"
          required
          placeholder="Enter your password again"
        />
      </div>

      <div class="form-group">
        <label for="role">Role:</label>
        <select id="role" v-model="role" required>
          <option disabled value="">Select a role</option>
          <option value="Student">Student</option>
          <option value="Tutor">Tutor</option>
        </select>
      </div>

      <div v-if="error" class="error-message">
        {{ error }}
      </div>

      <button type="submit" :disabled="loading">
        {{ loading ? 'Registering...' : 'SignUp' }}
      </button>
    </form>

    <p>
      Already have an account?
      <router-link to="/login">Login</router-link>
    </p>
  </div>
</template>

<script setup>
import Nav from '../Nav.vue';
import { ref } from 'vue';
import { useRouter } from 'vue-router';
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
  max-width: 400px;
  margin: 50px auto;
  padding: 20px;
  
}

h1 {
  margin: 8px 0 24px;
  font-size: 28px;
  font-weight: 800;
  color: #253D2C;
}

.form-group {
  margin-bottom: 15px;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
  font-weight: bold;
  color: #253D2C;

}

.form-group input {
  width: 120%;
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 8px;
  box-sizing: border-box;
  color: #253D2C;
  font-size: 15px;
  outline: none;

}

button {
  padding: 15px 25px;
  background-color: #253D2C;
  color: white;
  border: none;
  width: 100px;
  border-radius: 30px;
  text-decoration: none;
  cursor: pointer;
  text-align: inherit;
  font-weight: 600;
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
