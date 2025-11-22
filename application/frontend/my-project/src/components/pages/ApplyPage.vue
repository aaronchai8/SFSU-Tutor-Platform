<template>
  <Nav />

  <div class="apply-page">
    <h1>Apply to Become a Tutor</h1>

    <form @submit.prevent="handleApply">

      <div class="form-group" :class="{ filled: isFilled(studentReason) }">
        <textarea
          id="studentReason"
          v-model.trim="studentReason"
          required
          minlength="20"
          placeholder=" "
        ></textarea>
        <label class="floating" for="studentReason">Why should you be a tutor?</label>
        <p class="helper">Tip: mention courses mastered, grades, and past tutoring/TA experience.</p>
      </div>

      <div v-if="error" class="error-message">{{ error }}</div>

      <div class="actions">
        <button type="submit" :disabled="loading">
          {{ loading ? 'Submitting' : 'Submit Application' }}
        </button>
        <button type="button" class="secondary" @click="goHome">Cancel</button>

      </div>
    </form>

    <p class="footnote">
      Already a tutor? <router-link to="/login">Log in</router-link>
    </p>
  </div>
</template>

<script setup>
import Nav from '../Nav.vue'
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const loading = ref(false)
const error = ref('')

const name = ref('')
const email = ref('')
const major = ref('')
const subjects = ref('')
const studentReason = ref('')
const agree = ref(false)

const isFilled = (v) => (v ?? '').toString().trim().length > 0

function goHome() {
  router.push('/')
}
</script>

<style scoped>
.apply-page {
  height: calc(100vh - 80px - 10vh);
  min-height: screen;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 40px 16px;
  color: #253D2C;
  position: relative;
}

.apply-page::before {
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

.apply-page > * {
  position: relative;
  z-index: 1;
}

h1 {
  font-size: 42px;
  font-weight: 800;
  color: #253D2C;
  text-align: center;
}

form {
  width: 100%;
  max-width: 600px;               
  border-radius: 12px;
  padding: 32px;                  
  margin: 0 auto;          
  display: flex;
  flex-direction: column;
  align-items: stretch;
}

.form-group {
  position: relative;
  margin-bottom: 24px;
}

.form-group input,
.form-group select,
.form-group textarea {
  width: 100%;
  padding: 16px 12px 12px;
  border: 2px solid #1d3326;
  border-radius: 10px;
  box-sizing: border-box;
  background: #fff;
  color: #253D2C;
  font-size: 15px;
  outline: none;
  transition: border-color 0.15s ease;
}

/* Make the WHY box bigger */
.form-group textarea {
  min-height: 180px;             /* bigger writing area */
  resize: vertical;               /* allow user to make it taller if needed */
  line-height: 1.45;
}

/* Hide placeholder text so label sits inside */
.form-group input::placeholder,
.form-group textarea::placeholder { color: transparent; }

/* Label */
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

/* Lift when focused/filled */
.form-group input:focus + label.floating,
.form-group textarea:focus + label.floating,
.form-group.filled label.floating {
  transform: translateY(-14px) scale(0.95);
  top: 4px;
  color: #253D2C;
  font-weight: 700;
}

/* Accent border when filled */
.form-group input:focus,
.form-group textarea:focus,
.form-group.filled input,
.form-group.filled textarea {
  border-color: #253D2C;
}

/*text under text area */
.helper {
  font-size: 14px;
  font-weight: 600;
  color: #1d3326;
}

/* Checkbox */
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
  justify-content: flex-start; /* move buttons to the left */
  gap: 12px;
  margin-top: 30px; /* optional: add spacing above buttons */
}

/* Buttons remain the same size */
button {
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


button.secondary {
    padding: 8px 15px;
    background-color: #F5F9F1;
    color: #253D2C;
    border: 2px solid #253D2C;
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

button:hover {
    background-color: #5AA66F;
}

button.secondary:hover {
    background-color: #E8F5E9;
}

.error-message {
  color: #a60000;
  margin-bottom: 15px;
  padding: 10px;
  background-color: #ffe6e6;
  border-radius: 6px;
}
.footnote {
  text-align: center;
  margin-top: 20px;
  font-size: 15px;
  font-weight: 600;
  color: #253D2C;
}
.footnote a {
  color: #253D2C;
  font-weight: 700;
  text-decoration: underline;
}

/* Mobile spacing */
@media (max-width: 480px) {
  form { padding: 24px; }
}
</style>
