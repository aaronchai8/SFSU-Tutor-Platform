<script setup>
import { ref, onMounted, computed } from 'vue'
import FilterTutorProfessor from '../FilterTutors/FilterTutorProfessor.vue'
import FilterTutorClass from '../FilterTutors/FilterTutorClass.vue'
import TutorCard from './TutorCard.vue'
import SearchTutorBar from '../FilterTutors/SearchTutorBar.vue'

const tutors = ref([])
const selectedProfessor = ref('')
const selectedClass = ref('')

const API_URL = 'https://your-backend.com/api/tutors'

const loading = ref(true)
const getTutorsData = async () => {
  loading.value = true
  try {
    const res = await fetch(API_URL)
    tutors.value = await res.json()
  } catch (err) {
    console.error(err)
  } finally {
    loading.value = false
  }
}

onMounted(getTutorsData)

const filteredTutors = computed(() => {
  return tutors.value.filter(tutor => {
    const matchProfessor = selectedProfessor.value ? tutor.professor === selectedProfessor.value : true
    const matchClass = selectedClass.value ? tutor.subject === selectedClass.value : true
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

    <div v-if="loading">Loading tutors...</div>
    <div v-else  class="tutor-cards">
      <div v-for="tutor in filteredTutors" :key="tutor.id">
        <TutorCard :tutor="tutor" />
      </div>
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

.tutor-cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr); /* exactly 4 per row */
  gap: 20px; /* spacing between cards */
}
</style>
