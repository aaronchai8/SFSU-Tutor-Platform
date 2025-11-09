<script setup>
import { ref, onMounted } from 'vue'

const courses = ref([])

onMounted(async () => {
  try {
    const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/courses`)
    if (!res.ok) throw new Error('Failed to fetch courses')
    courses.value = await res.json()
    console.log('Fetched courses in Vue:', courses.value)
  } catch (err) {
    console.error('Error fetching courses:', err)
  }
})

const emit = defineEmits(['update:selected'])

const onSelect = (event) => {
  const selectedCourse = event.target.value
  emit('update:selected', selectedCourse)
  console.log('Selected course:', selectedCourse)
}
</script>

<template>
  <div class="dropdown">
    <select @change="onSelect">
      <option value="">All Courses</option> <!-- make visible -->
      <option v-for="course in courses" :key="course.course_id" :value="course.name">
        {{ course.name }}
      </option>
    </select>
  </div>
</template>

<style scoped>
.dropdown {
  width: 200px;
}

select {
  width: 100%;
  padding: 8px;
  border-radius: 4px;
  border: 1px solid #ccc;
  font-size: 16px;
}

select:hover {
  cursor: pointer;
}
</style>
