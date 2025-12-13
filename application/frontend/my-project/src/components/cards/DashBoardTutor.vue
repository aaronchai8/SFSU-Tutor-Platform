<script setup>
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';
import { useAuth } from '../../composables/useAuth.js';
import { useRequest } from '../../composables/useRequests.js';
import SearchTutorBar from '../FilterTutors/SearchTutorBar.vue';
import TutorCard from './TutorMainProfile.vue';

const router = useRouter();
const { isAuthenticated, user } = useAuth();
const { submitRequest: postSubmitRequest, submitError } = useRequest();

const tutors = ref([]);
const loading = ref(true);
const showAuthPrompt = ref(false);
const showErrorBanner = ref(false);
const localErrorMessage = ref('');
const authMessage = ref('')

// Filters
const searchQuery = ref('');
const selectedSessionType = ref('');
const selectedWeekday = ref('');

const sessionTypes = ['In-Person', 'Zoom'];
const weekdays = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];

const fetchTutors = async () => {
  loading.value = true;
  try {
    const res = await axios.get('/api/tutors/search', {
      params: {
        q: searchQuery.value,
        session_type: selectedSessionType.value,
        weekday: selectedWeekday.value
      }
    });
    tutors.value = Array.isArray(res.data) ? res.data : [];
  } catch (err) {
    console.error('Error fetching tutors:', err);
    tutors.value = [];
  } finally {
    loading.value = false;
  }
};

// Initial fetch
onMounted(fetchTutors);

watch(submitError, (newVal) => {
  if (!newVal) return;

  localErrorMessage.value = newVal;
  showErrorBanner.value = true;

  // auto-hide after 3 seconds
  setTimeout(() => {
    showErrorBanner.value = false;
  }, 3000);
});

// Refetch when filters change
watch([searchQuery, selectedSessionType, selectedWeekday], fetchTutors);

// =======================================================
// Request Submission Handler (Called by TutorProfile)
// =======================================================
const handleRequestSubmit = async (tutor) => { // Expects the full tutor object
    const post_id = tutor.id;
    
    if (!isAuthenticated.value) { return; } // Should be caught by the unauth handler

    // Error state management is handled by the useRequest composable
    
    try {
        await postSubmitRequest(post_id); // Call the composable function
        console.log(`Request submitted for Post ID ${post_id}`);
        
    } catch (error) {
      console.error("API call failed, re-throwing:", error);

      const apiMessage =
          error?.response?.data?.error ||
          error?.response?.data?.message ||
          error?.message ||
          "Unknown error submitting request";

      throw new Error(apiMessage); 
    }
};

// =======================================================
// Auth Prompt Handlers
// =======================================================
// Opens the modal when TutorProfile emits 'unauthenticated-click'
const handleUnauthenticatedClick = (message) => {
    authMessage.value = message || 'You must log in or register.'
    showAuthPrompt.value = true;
};

// Closes the modal
const closeAuthPrompt = () => {
    showAuthPrompt.value = false;
};

// Routes user to Login or Register page
const routeToAuth = (path) => {
    closeAuthPrompt();
    router.push(path); 
};

</script>

<template>
  <div class="tutor-dashboard">
    <h1>Tutors</h1>

    <!-- Filters -->
    <div class="filters">
      <SearchTutorBar @update:searchQuery="searchQuery = $event" />

      <select v-model="selectedSessionType">
        <option value="">All Session Types</option>
        <option
          v-for="type in sessionTypes"
          :key="type"
          :value="type"
        >
          {{ type }}
        </option>
      </select>

      <select v-model="selectedWeekday">
        <option value="">All Days</option>
        <option
          v-for="day in weekdays"
          :key="day"
          :value="day"
        >
          {{ day }}
        </option>
      </select>
    </div>

    <div v-if="loading">
      Loading tutors
    </div>
    <div v-else>
      <div v-if="tutors.length === 0">
        No tutors found.
      </div>

      <div v-else class="tutor-list">
        <TutorCard
          v-for="tutor in tutors"
          :key="tutor.id"
          :tutor="tutor"
          :is-authenticated="isAuthenticated"
          :current-user-id="user ? Number(user.id) : null"
          :submitRequest="handleRequestSubmit"
          @unauthenticated-click="handleUnauthenticatedClick"
        />
      </div>
    </div>

    <!-- Auth Prompt Modal -->
    <div
      v-if="showAuthPrompt"
      class="auth-overlay"
      @click.self="closeAuthPrompt"
    >
      <div class="auth-popup">
        <button class="btn-close" @click="closeAuthPrompt">x</button>
        <h2>Start Connecting with Tutors</h2>
        <p>{{ authMessage }}</p>

        <div class="auth-buttons">
          <button class="btn-login" @click="routeToAuth('/login')">Login</button>
          <button class="btn-register" @click="routeToAuth('/register')">Register</button>
        </div>

      </div>
    </div>
  </div>
</template>


<style scoped>
.tutor-dashboard {
  padding: 20px;
  max-height: 150vh;
  max-width: 100vw;
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.filters {
  display: flex;
  gap: 16px;
  align-items: center;
}
.tutor-list {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: 20px;
}

select {
  background: white;
  padding: 8px 12px;
  border-radius: 6px;
  border: 1px solid #ccc;
  font-size: 14px;
}

.auth-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.6);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 2000;
}

.auth-popup {
    background: white;
    padding: 30px;
    border-radius: 10px;
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
    text-align: center;
    position: relative;
    max-width: 400px;
}

.auth-popup h2 {
    color: #253D2C;
}

.auth-popup p {
    font-weight: 600;
    color: #253D2C;
}

.auth-buttons {
    display: flex;
    justify-content: center;
    gap: 5px;
}

.btn-login {
    background-color: #68BA7F;
    color: white;
    padding: 15px 25px;
    border: none;
    border-radius: 16px;
    font-weight: bold;
    font-size: 15px;
    cursor: pointer;
}

.btn-login:hover {
    background-color: #5AA66F;
}

.btn-register {
    background-color: #253D2C;
    color: white;
    padding: 15px 25px;
    border: none;
    border-radius: 16px;
    font-weight: bold;
    font-size: 15px;
    cursor: pointer;
}

.btn-register:hover {
    background-color: #1d3326;
}

.btn-close {
    background: none;
    border: 2px solid #ccc;
    color: #555;
    padding: 5px 8px;
    border-radius: 5px;
    position: absolute; 
    top: 10px;
    right: 10px;
    cursor: pointer;
    z-index: 1
}

</style>
