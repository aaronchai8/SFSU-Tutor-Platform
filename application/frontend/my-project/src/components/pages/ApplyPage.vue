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
        <p class="helper">
          Tip: mention courses mastered, grades, and past tutoring/TA experience.
        </p>
      </div>

      <div v-if="error" class="error-message">{{ error }}</div>

      <div class="actions">
        <button type="submit" :disabled="loading">
          {{ loading ? 'Submitting...' : 'Submit Application' }}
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
import Nav from '../Nav.vue' // <-- adjust path if needed
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { submitRoleRequest } from '../../services/api.js'

const router = useRouter()
const loading = ref(false)
const error = ref('')
const studentReason = ref('')

const isFilled = (v) => (v ?? '').toString().trim().length > 0

function goHome() {
  router.push('/')
}

async function handleApply() {
  error.value = ''

  if (studentReason.value.length < 20) {
    error.value = 'Please provide at least 20 characters.'
    return
  }

  loading.value = true
  try {
    await submitRoleRequest(studentReason.value)
    alert('Application submitted! Admin will review it.')
    router.push('/')
  } catch (err) {
    error.value = err?.message || 'Failed to submit application.'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
/* Keep your existing CSS exactly as it is in your current ApplyPage.vue */
</style>
