<template>
  <div>
    <Nav />
    <div class="register-page">
    <h1>Create your account</h1>
    <p class="subtitle">Sign up with your SFSU email to get started.</p>
    <div class="register-content">
    <div class="avatar-section">
        <label class="avatar-label">Choose your avatar</label>
        <div class="avatar-grid">
          <div
            v-for="avatar in avatars"
            :key="avatar"
            class="avatar-option"
            :class="{ selected: selectedAvatar === avatar }"
            @click="selectedAvatar = avatar"
          >
            <img :src="`/${avatar}`" :alt="avatar" />
          </div>
        </div>
      </div>

    <form @submit.prevent="handleRegister" novalidate>
      <!-- Name -->
      <div class="form-group" :class="{ filled: isFilled(name) }">
        <input
          id="name"
          v-model.trim="name"
          type="text"
          required
          minlength="2"
          maxlength="100"
          placeholder=" "
        />
        <label class="floating" for="name">Full name</label>
      </div>

      <!-- Email -->
      <div class="form-group" :class="{ filled: isFilled(email), invalid: emailError }">
        <input
          id="email"
          v-model.trim="email"
          type="email"
          inputmode="email"
          autocomplete="email"
          required
          placeholder=" "
          @input="emailError=''"
        />
        <label class="floating" for="email">School Email</label>
        <p v-if="emailError" class="field-error">{{ emailError }}</p>
      </div>

      <!-- Password -->
      <div class="form-group" :class="{ filled: isFilled(password) }">
        <input
          :type="showPassword ? 'text' : 'password'"
          id="password"
          v-model.trim="password"
          required
          minlength="6"
          placeholder=" "
          autocomplete="new-password"
          @input="syncMatchError()"
        />
        <label class="floating" for="password">Password (min 6)</label>
        <button
          type="button"
          class="eye"
          :aria-pressed="showPassword.toString()"
          @click="showPassword = !showPassword"
          :title="showPassword ? 'Hide password' : 'Show password'"
        >{{ showPassword ? 'Showing' : 'Hidden' }}</button>
      </div>

      <!-- Confirm Password -->
      <div class="form-group" :class="{ filled: isFilled(confirmPassword), invalid: matchError }">
        <input
          :type="showPassword ? 'text' : 'password'"
          id="confirmPassword"
          v-model.trim="confirmPassword"
          required
          placeholder=" "
          autocomplete="new-password"
          @input="syncMatchError()"
        />
        <label class="floating" for="confirmPassword">Re-type password</label>
        <p v-if="matchError" class="field-error">{{ matchError }}</p>
      </div>

      <div v-if="error" class="error-banner" role="alert">{{ error }}</div>

      <button class="submit" type="submit" :disabled="loading">
        {{ loading ? 'Registering…' : 'Sign Up' }}
      </button>

      <p class="footnote">
        Already have an account?
        <router-link to="/login">Login</router-link>
      </p>
    </form>
    </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import Nav from '../../Nav.vue'
import { useAuth } from '../../../composables/useAuth.js'

const router = useRouter()
const { register, loading, error, clearError } = useAuth()

const name = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const showPassword = ref(false)
const emailError = ref('')
const matchError = ref('')
const selectedAvatar = ref('boy.png')

const avatars = [
  'boy.png',
  'boy2.png',
  'boy3.png',
  'female.png',
  'female2.png',
  'female3.png'
]

const isFilled = (v) => (v ?? '').toString().trim().length > 0

// Check if password and confirmPassword match
function syncMatchError() {
  matchError.value = password.value !== confirmPassword.value ? 'Passwords do not match' : ''
}

// Submit registration form
async function handleRegister() {
  clearError()
  syncMatchError()
  if (matchError.value) return

  const result = await register(
    name.value,
    email.value,
    password.value,
    confirmPassword.value,
    selectedAvatar.value
  )

  if (result.success) {
    router.push('/') 
  }
}


</script>

<style scoped>
.register-page {
  height: calc(90vh - 80px);
  min-height: screen;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 40px 16px;
  color: #253D2C;
  position: relative;
}


h1 {
  font-size: 42px;
  font-weight: 800;
  color: #253D2C;
  text-align: center;
  margin: 0;
}
.subtitle {
  text-align: center;
  font-size: 18px;
  color: #667770; 
  font-weight: 600;
}

form {
  width: 90%;              
  border-radius: 12px;
  padding:  36px;
  margin: 0;
}

/* Single column: no grid */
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
.form-group input::placeholder { color: transparent; }

label.floating {
  position: absolute;
  left: 12px;
  top: 12px;
  font-size: 14px;
  color: #7a8b83;
  background: #fff;
  padding: 0 4px;
  pointer-events: none;
  transition: transform 0.15s ease, color 0.15s ease, top 0.15s ease, font-weight 0.15s ease;
}

.register-content {
  width: 600px;
  max-width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}


.form-group input:focus + label.floating,
.form-group.filled label.floating {
  transform: translateY(-14px) scale(0.95);
  top: 4px;
  color: #253D2C;
  font-weight: 700;
}

.form-group input:focus,
.form-group.filled input {
  border-color: #253D2C;
}

/* Show/hide password button */
.eye {
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(calc(-50% - 2px));
  border: none;
  background: transparent;
  padding: 6px 8px;
  cursor: pointer;
  font-size: 16px;
  line-height: 1;
}

.field-error {
  margin: 6px 0 0;
  font-size: 13px;
  color: #a60000;
}
.form-group.invalid input { border-color: #d24b4b; }
.form-group.invalid label.floating { color: #b33f3f; }

.error-banner {
  color: #a60000;
  margin: 10px 0 16px;
  padding: 10px 12px;
  background-color: #ffe6e6;
  border: 1px solid #ffd0d0;
  border-radius: 8px;
}

/* Buttons */
.submit {
    padding: 15px 30px;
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

/* Footer link same color as heading */
.footnote {
  text-align: center;
  font-size: 16px;
  color: #253D2C;
  font-weight: 600;
}
.footnote a {
  color: #253D2C;
  font-weight: 700;
  text-decoration: underline;
}

/* Avatar Selection */
.avatar-section{
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 0 36px;
  width: 100%;
}

.avatar-label {
  font-size: 18px;
  font-weight: 700;
  color: #253D2C;
}

.avatar-grid {
  display: flex;
  gap: 10px;
  
}

.avatar-option {
  width: 70px;
  height: 70px;
  border: 2px solid #2E6F40;
  border-radius: 12px;
  padding: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
  background: #fff;
}

.avatar-option:hover {
  transform: scale(1.05);
}

.avatar-option.selected {
  border-color: #253D2C;
  box-shadow: 0 0 0 1px #253D2C;
}

.avatar-option img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

/* Responsive */
@media (max-width: 520px) {
  form { padding: 32px 20px; }
  .avatar-grid {
    gap: 10px;
  }
}
</style>