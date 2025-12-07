<script setup>
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import SearchTutorBar from '../FilterTutors/SearchTutorBar.vue';
import TutorCard from './TutorCard.vue';

// State
const tutors = ref([]);
const loading = ref(true);

// Filters
const tutorName = ref('');
const subject = ref('');
const selectedSessionType = ref('');
const selectedWeekday = ref('');

// Dropdown values (frontend, hardcoded)
const sessionTypes = ['In-Person', 'Zoom'];
const weekdays = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];

// Fetch tutors with optional filters
const fetchTutors = async () => {
  loading.value = true;
  try {
    const res = await axios.get('/api/tutors/search', {
      params: {
        tutor_name: tutorName.value,
        subject: subject.value,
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

// Refetch when filters change
watch([tutorName, subject, selectedSessionType, selectedWeekday], fetchTutors);
</script>

<template>
  <div class="tutor-dashboard">
    <h1>Tutors</h1>
    <div class="filters">
      <SearchTutorBar 
        @update:tutorName="tutorName = $event"
        @update:subject="subject = $event"
      />

      <select v-model="selectedSessionType">
        <option value="">All Session Types</option>
        <option v-for="type in sessionTypes" :key="type" :value="type">{{ type }}</option>
      </select>

      <select v-model="selectedWeekday">
        <option value="">All Days</option>
        <option v-for="day in weekdays" :key="day" :value="day">{{ day }}</option>
      </select>
    </div>

    <div v-if="loading">Loading tutors...</div>
    <div v-else>
      <div v-if="tutors.length === 0">No tutors found.</div>
      <div v-else class="tutor-list">
        <TutorCard v-for="tutor in tutors" :key="tutor.id" :tutor="tutor" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.filters {
  display: flex;
  gap: 16px;
  margin-bottom: 16px;
  align-items: center;
}
.tutor-list {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}

/* Tablet */
@media (max-width: 768px) {
  .tutor-list {
    grid-template-columns: repeat(2, 1fr);
  }
}

/* Phone */
@media (max-width: 480px) {
  .tutor-list {
    grid-template-columns: 1fr;
  }
}
</style>
