<template>
  <Nav />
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
import Nav from '../Nav.vue';
import UserSideDashboard from '../UserSideDashboard.vue';
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuth } from '../../composables/useAuth.js';

const router = useRouter();
const { login, loading, error, clearError } = useAuth();

const email = ref('');
const password = ref('');

async function handleLogin() {
  clearError();
  
  const result = await login(email.value, password.value);
  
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

h1 {
  margin: 8px 0 24px;
  font-size: 28px;
  font-weight: 800;
  color: #253D2C;
}

.form-group {
  margin-bottom: 16px;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
  font-weight: bold;
  color: #253D2C;
}

.form-group input {
  width: 120%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 8px;
  box-sizing: border-box;
  background: #fff;
  color: #253D2C;
  font-size: 15px;
  outline: none;


}

.form-group input::placeholder {
  color: #6a7a72;
}

button { 
  padding: 15px 25px;
  background-color: #253D2C;
  color: white;
  border: none;
  width: 100px;
  border-radius: 30px;
  text-decoration: none;
  display: inline-block;
  cursor: pointer;
  font-weight: 600;
  text-align: center;
  font-size: 17px;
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
