<template>
  <div class="page-stud-find-tutor">
    <h1>Find a Tutor</h1>
    <TutorFilters
      :courses="courses"
      :professors="professors"
      @apply-filter="handleFilter"
    />
    <DashBoardTutor :tutors="filteredTutors" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import axios from 'axios';
import TutorFilters from '../FilterTutors/TutorFilters.vue';
import DashBoardTutor from '../cards/DashBoardTutor.vue';

const tutors = ref([]);
const filteredTutors = ref([]);
const courses = ref([]);
const professors = ref([]);

const fetchData = async () => {
  try {
    const [tutorRes, courseRes, profRes] = await Promise.all([
      axios.get('http://localhost:8001/api/tutors'),
      axios.get('http://localhost:8001/api/courses'),
      axios.get('http://localhost:8001/api/professors')
    ]);
    tutors.value = tutorRes.data;
    filteredTutors.value = [...tutors.value];
    courses.value = courseRes.data;
    professors.value = profRes.data;
  } catch (err) {
    console.error(err);
  }
};

onMounted(fetchData);

const handleFilter = (filters) => {
  filteredTutors.value = tutors.value.filter(tutor => {
    const matchCourse = !filters.course || tutor.subject === filters.course;
    const matchProfessor = !filters.professor || tutor.professor === filters.professor;
    const matchName = !filters.name || tutor.name.toLowerCase().includes(filters.name.toLowerCase());
    return matchCourse && matchProfessor && matchName;
  });
};
</script>
