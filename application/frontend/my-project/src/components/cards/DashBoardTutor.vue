<script setup>
import { ref, onMounted, computed } from 'vue'
import FilterTutorProfessor from '../FilterTutors/FilterTutorProfessor.vue'
import FilterTutorClass from '../FilterTutors/FilterTutorClass.vue'
import TutorCard from './TutorCard.vue'
import SearchTutorBar from '../FilterTutors/SearchTutorBar.vue'
import axios from 'axios';

const tutors = ref([])
const selectedProfessor = ref('') 
const selectedClass = ref('')
const courses = ref([]);
const professors = ref([]);
const loading = ref(true);

const fetchData = async () => {
  loading.value = true;
  try {
    const [tutorRes, courseRes, profRes] = await Promise.all([
      axios.get('http://localhost:8001/api/tutors'),
      axios.get('http://localhost:8001/api/courses'),
      axios.get('http://localhost:8001/api/professors')
    ]);

    tutors.value = Array.isArray(tutorRes.data) ? tutorRes.data : tutorRes.data.tutors || [];
    courses.value = Array.isArray(courseRes.data) ? courseRes.data : [];
    professors.value = Array.isArray(profRes.data) ? profRes.data : [];

  } catch (err) {
    console.error("Error fetching data:", err);
    tutors.value = [];
  } finally {
    loading.value = false;
  }
};

onMounted(fetchData);

const filteredTutors = computed(() => {
  if (!Array.isArray(tutors.value)) return [];

  return tutors.value.filter(tutor => {
    const matchProfessor = selectedProfessor.value 
      ? tutor.professor.includes(selectedProfessor.value) 
      : true
    const matchClass = selectedClass.value 
      ? tutor.subject.includes(selectedClass.value) 
      : true
    return matchProfessor && matchClass
  })
})
</script>

<template>
  <div class="tutorFindDashboard">
    <h1>Tutors</h1>
    <div class="filters">
      <div class="filters-left">
        <FilterTutorProfessor :tutors="tutors" @update:selected="selectedProfessor = $event" />
        <FilterTutorClass :tutors="tutors" @update:selected="selectedClass = $event" />
        <p>{{ filteredTutors.length }} results</p>
      </div>
      <SearchTutorBar />
    </div>

    <div v-if="loading">Loading tutors</div>
    <div v-else>
      <div v-for="tutor in filteredTutors" :key="tutor.id">
        <TutorCard :tutor="tutor" />
      </div>
      <div v-if="filteredTutors.length === 0">No tutors found.</div>
    </div>
  </div>
</template>


<style scoped>
h1 {
  font-size: 36px;
  color: #253D2C;
  font-weight: 800;
}

p {
  font-size: 18px;
  color: #253D2C;
  font-weight: 600;
}

.filters {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.filters-left {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-grow: 1; 
}

.tutorFindDashboard {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 0 20px;
}
</style>