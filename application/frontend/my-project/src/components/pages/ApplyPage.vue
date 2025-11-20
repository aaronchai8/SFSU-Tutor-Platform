<template>
  <Nav />

  <div class="apply-page">
    <h1>Apply to Become a Tutor</h1>

    <form @submit.prevent="handleApply">
      <div class="form-group">
        <input
          id="name"
          v-model="name"
          type="text"
          required
          minlength="2"
          maxlength="100"
          placeholder="Your full name"
        />
      </div>

      <div class="form-group">
        <input
          id="email"
          v-model="email"
          type="email"
          required
          placeholder="yourname@sfsu.edu"
        />
      </div>

      <div class="form-row">
        <div class="form-group">
          <input
            id="major"
            v-model="major"
            type="text"
            required
            placeholder="e.g., Computer Science"
          />
        </div>
      </div>

      <div class="form-group">
        <input
          id="subjects"
          v-model="subjects"
          type="text"
          required
          placeholder="e.g., CSC 210, Data Structures, Calculus"
        />
      </div>

      <div class="form-group">
        <select id="availability" v-model="availability" required>
          <option disabled value="">Select one</option>
          <option value="Weekdays (Daytime)">Weekdays (Daytime)</option>
          <option value="Weekdays (Evenings)">Weekdays (Evenings)</option>
          <option value="Weekends">Weekends</option>
          <option value="Flexible">Flexible</option>
        </select>
      </div>

      <div class="form-check">
        <input id="agree" type="checkbox" v-model="agree" required />
        <label for="agree">
          I confirm the information provided is accurate.
        </label>
      </div>

      <div v-if="error" class="error-message">{{ error }}</div>

      <div class="actions">
        <button type="button" class="secondary" @click="goHome">Cancel</button>
        <button type="submit" :disabled="loading">
          {{ loading ? 'Submitting…' : 'Submit Application' }}
        </button>
      </div>
    </form>

    <p>
      Already a tutor? <router-link to="/login">Log in</router-link>
    </p>
  </div>
</template>

<script setup>
import Nav from '../Nav.vue'
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const loading = ref(false)
const error = ref('')


function goHome() {
  router.push('/')
}
</script>

<style scoped>

.apply-page {
  min-height: calc(100vh - 80px); 
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 40px 16px;
  color: #253D2C;
}

h1 {
  margin: 8px 0 24px;
  font-size: 28px;
  font-weight: 800;
  color: #253D2C;
}

form {
  width: 100%;
  max-width: 640px;
  background: #ffffff;
  border-radius: 12px;
  padding: 28px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.form-group {
  margin-bottom: 16px;
  border-color: #253D2C;
}



.form-group input,
.form-group select,
.form-group textarea {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #ddd;
  border-radius: 8px;
  box-sizing: border-box;
  background: #fff;
  color: #253D2C;
  font-size: 15px;
  outline: none;
}

.form-group input::placeholder,
.form-group textarea::placeholder {
  color: #253D2C;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  border-color: #253D2C;
}

.form-check {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 10px 0 18px;
}

.form-check input {
  width: 18px;
  height: 18px;
}

.actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

button {
  padding: 12px 18px;
  background-color: #253D2C;
  color: #ecf8e0;
  border: none;
  border-radius: 30px;
  display: inline-block;
  cursor: pointer;
  font-size: 15px;
  font-weight: 700;
  text-align: center;
}

button:hover:not(:disabled) { background-color: #1d3326; }
button:active:not(:disabled) { transform: translateY(1px); }
button:disabled { background-color: #9fb3a8; cursor: not-allowed; }

button.secondary {
  background: transparent;
  color: #253D2C;
  border: 1px solid #253D2C;
}

button.secondary:hover { 
    background: #ecf8e0; 
}

error-message {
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
