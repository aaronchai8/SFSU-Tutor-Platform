<template>
  <div class="tutor-filters">
    <input v-model="name" placeholder="Search by tutor name" @input="applyFilter" />

    <select v-model="course" @change="applyFilter">
      <option value="">All Courses</option>
      <option v-for="c in courses" :key="c.course_id" :value="c.name">{{ c.name }}</option>
    </select>

    <select v-model="professor" @change="applyFilter">
      <option value="">All Professors</option>
      <option v-for="p in professors" :key="p.professor_id" :value="p.name">{{ p.name }}</option>
    </select>
  </div>
</template>

<script setup>
import { ref, watch, defineEmits } from 'vue';

const props = defineProps({
  courses: Array,
  professors: Array
});

const emit = defineEmits(['apply-filter']);

const course = ref('');
const professor = ref('');
const name = ref('');

const applyFilter = () => {
  emit('apply-filter', {
    course: course.value,
    professor: professor.value,
    name: name.value
  });
};
</script>