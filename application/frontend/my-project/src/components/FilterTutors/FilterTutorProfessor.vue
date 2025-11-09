<script setup>
import { ref, onMounted } from 'vue'

const professors = ref([])

onMounted(async () => {
  try {
    const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/professors`)
    if (!res.ok) throw new Error('Failed to fetch professors')
    professors.value = await res.json()
  } catch (err) {
    console.error('Error fetching professors:', err)
  }
})

const emit = defineEmits(['update:selected'])

const onSelect = (event) => {
  emit('update:selected', event.target.value)
}
</script>

<template>
  <div class="dropdown">
    <select @change="onSelect">
      <option value="">All Professors</option> <!-- make visible -->
      <option v-for="prof in professors" :key="prof" :value="prof">
        {{ prof }}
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

.dropdown :hover {
  cursor: pointer;
}
</style>
