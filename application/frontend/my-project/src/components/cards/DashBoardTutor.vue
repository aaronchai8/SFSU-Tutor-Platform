<script setup>
import { ref, onMounted, computed } from 'vue';
import axios from 'axios';

import FilterTutorClass from '../FilterTutors/FilterTutorClass.vue';
import FilterTutorProfessor from '../FilterTutors/FilterTutorProfessor.vue';
import SearchTutorBar from '../FilterTutors/SearchTutorBar.vue';
import TutorCard from './TutorCard.vue';

// State
const tutors = ref([]);
const loading = ref(true);

// Filters
const selectedClass = ref('');
const selectedProfessor = ref('');
const searchQuery = ref('');

// Fetch all tutors initially
const fetchTutors = async () => {
  loading.value = true;
  try {
    const res = await axios.get(`/api/tutors`);
    tutors.value = Array.isArray(res.data) ? res.data : [];
  } catch (err) {
    console.error('Error fetching tutors:', err);
    tutors.value = [];
  } finally {
    loading.value = false;
  }
};

onMounted(fetchTutors);

// Computed filtered tutors (updated to search across name, subject, and professor)
const filteredTutors = computed(() => {
  return tutors.value.filter(tutor => {
    const matchesClass = selectedClass.value
      ? tutor.subject.toLowerCase().includes(selectedClass.value.toLowerCase())
      : true;

    const matchesProfessor = selectedProfessor.value
      ? tutor.professor.toLowerCase().includes(selectedProfessor.value.toLowerCase())
      : true;

    const matchesSearch = searchQuery.value
      ? (
          tutor.name.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
          tutor.subject.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
          tutor.professor.toLowerCase().includes(searchQuery.value.toLowerCase())
        )
      : true;

    return matchesClass && matchesProfessor && matchesSearch;
  });
});


</script>

<template>
  <div class="tutor-dashboard">
    <h1>Tutors</h1>
    <div class="filters">
      <FilterTutorClass @update:selected="selectedClass = $event" />
      <FilterTutorProfessor @update:selected="selectedProfessor = $event" />
      <SearchTutorBar @update:searchQuery="searchQuery = $event" />
    </div>

    <div v-if="loading">Loading tutors</div>
    <div v-else>
      <div v-if="filteredTutors.length === 0">No tutors found.</div>
      <div v-else class="tutor-list">
        <TutorCard v-for="tutor in filteredTutors" :key="tutor.id" :tutor="tutor" />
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
