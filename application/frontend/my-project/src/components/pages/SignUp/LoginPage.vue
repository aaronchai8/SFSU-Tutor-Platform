<template>
  <Nav />
  <div class="login-page">
    <h1>Login</h1>
    <p class="subtitle">Use your SFSU email and password.</p>

    <form @submit.prevent="handleLogin" novalidate>
      <div class="form-group">
        <input
          id="email"
          v-model.trim="email"
          type="email"
          required
          placeholder="School Email"
          autocomplete="email"
          inputmode="email"
        />
      </div>

      <div class="form-group">
        <input
          :type="showPassword ? 'text' : 'password'"
          id="password"
          v-model.trim="password"
          required
          placeholder="Password"
          autocomplete="current-password"
        />
        <button
          type="button"
          class="eye"
          :aria-pressed="showPassword.toString()"
          @click="showPassword = !showPassword"
          :title="showPassword ? 'Hide password' : 'Show password'"
        >
          {{ showPassword ? 'Showing' : 'Hidden' }}
        </button>
      </div>

      <div v-if="error" class="error-message" role="alert">
        {{ error }}
      </div>

      <button class="submit" type="submit" :disabled="loading">
        {{ loading ? 'Logging In…' : 'Login' }}
      </button>

      <p class="footnote">
        Don't have an account?
        <router-link to="/register">Register</router-link>
      </p>
    </form>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import Nav from '../../Nav.vue'
import { useAuth } from '../../../composables/useAuth.js'

const router = useRouter()
const { login, loading, error, clearError } = useAuth()

const email = ref('')
const password = ref('')
const showPassword = ref(false)

async function handleLogin() {
  clearError()
  const result = await login(email.value, password.value)
  if (result?.success) {
    router.push('/')
  }
}
</script>

<style scoped>
.login-page {
  height: calc(100vh - 80px - 10vh);
  min-height: screen;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 40px 16px;
  color: #253D2C;
  position: relative;
}

.login-page::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: url('/crocodile.png');
  background-repeat: space;
  background-size: 80px;
  opacity: 0.08;
  pointer-events: none;
  z-index: 0;
}

.login-page > * {
  position: relative;
  z-index: 1;
}

h1 {
  font-size: 42px;
  font-weight: 800;
  margin: 0;
  color: #253D2C;
  text-align: center;
}
.subtitle {
  text-align: center;
  color: #667770; 
  font-size: 18px;
  font-weight: 600;
}

form {
  width: 100%;
  max-width: 600px;               
  border-radius: 12px;
  padding:  36px;
}

.form-group {
  position: relative;
  margin-bottom: 24px;
}

.form-group input {
  width: 100%;                
  padding: 16px  12px 12px;
  border: 2px solid #1d3326;
  border-radius: 10px;
  background: #fff;
  color: #253D2C;
  font-size: 16px;
  outline: none;
  transition: border-color 0.15s ease;
}
.form-group input:focus {
  border-color: #253D2C;
}

/* Show/hide password button */
.eye {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(calc(-50% - 2px));
  border: none;
  background: transparent;
  padding: 6px 8px;
  cursor: pointer;
  font-size: 16px;
  line-height: 1;
}

/* Error banner */
.error-message {
  color: #a60000;
  margin: 10px 0 16px;
  padding: 10px 12px;
  background-color: #ffe6e6;
  border: 1px solid #ffd0d0;
  border-radius: 8px;
}

/* Submit button */
.submit {
    padding: 15px 20px;
    background-color: #253D2C;
    color: white;
    border: none;
    width: auto;
    border-radius: 30px;
    text-decoration: none;
    display: inline-block;
    cursor: pointer;
    font-weight: 600;
    text-align: center;
    font-size: 17px;
    transition: all 0.2s ease;
}

.submit:hover {
    background-color: #2E6F40;
}

.submit:hover:not(:disabled) { 
  background-color: #1d3326; 
}

.submit:active:not(:disabled) { 
  transform: translateY(1px); 
}
.submit:disabled { 
  opacity: 0.6; cursor: not-allowed; }

.footnote {
  text-align: center;
  margin-top: 20px;
  font-size: 15px;
  color: #253D2C;     
  font-weight: 600;       
}

.footnote a {
  color: #253D2C;            
  font-weight: 700;
  text-decoration: underline;
}

/* Mobile spacing */
@media (max-width: 520px) {
  form { padding: 32px 20px; }
}
</style>
