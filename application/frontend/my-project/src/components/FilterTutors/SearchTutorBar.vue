<script setup>
import { ref, watch, computed } from 'vue'

const emit = defineEmits(['update:searchQuery'])

const searchQuery = ref('')
const DEBOUNCE_DELAY = 300
let debounceTimer = null

const wordCount = computed(() => {
  return searchQuery.value.trim().split(/\s+/).filter(Boolean).length
})

const charCount = computed(() => {
  return searchQuery.value.length
})

watch(searchQuery, (newQuery) => {
  clearTimeout(debounceTimer)

  debounceTimer = setTimeout(() => {
    emit('update:searchQuery', newQuery)
  }, DEBOUNCE_DELAY)
})
</script>

<template>
  <div class="search-box">
    <input
      type="text"
      v-model="searchQuery"
      placeholder="Search Department, Course, or Tutor Assistant"
      class="search-input"
    />
  </div>
</template>

<style scoped>
.search-box {
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: 400px;
  max-width: 100%;
}

.search-input {
  padding: 8px 12px;
  border-radius: 8px;
  border: 1px solid #ccc;
  font-size: 14px;
  width: 100%;
  box-sizing: border-box;
  transition: border-color 0.2s ease;
}

.search-input:focus {
  outline: none;
  border-color: #253D2C;
}

.metrics {
  font-size: 12px;
  color: #666;
  margin: 0;
}

/* Tablet styles */
@media (max-width: 1024px) {
  .search-box {
    width: 300px;
  }
}

/* Mobile styles */
@media (max-width: 768px) {
  .search-box {
    width: 100%;
  }

  .search-input {
    padding: 10px 12px;
    font-size: 16px; /* Prevents zoom on iOS */
  }
}

@media (max-width: 480px) {
  .search-input {
    padding: 12px;
  }
}
</style>