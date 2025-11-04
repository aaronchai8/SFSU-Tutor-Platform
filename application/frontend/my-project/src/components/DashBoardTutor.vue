<script setup>
import { ref, onMounted, computed } from 'vue'
import FilterTutorProfessor from './Student/FilterTutorProfessor.vue'
import FilterTutorClass from './Student/FilterTutorClass.vue'
import TutorCard from './TutorCard.vue'
import SearchTutorBar from './Student/SearchTutorBar.vue'

const tutors = ref([])
const selectedProfessor = ref('')
const selectedClass = ref('')

const API_URL = 'https://your-backend.com/api/tutors'

const getTutorsData = async () => {
  try {
    const res = await fetch(API_URL)
    tutors.value = await res.json()
  } catch (err) {
    console.error('Error fetching tutors data:', err)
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

    <div v-for="tutor in filteredTutors" :key="tutor.id">
      <TutorCard :tutor="tutor" />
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
}

.tutorFindDashboard {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
</style>
