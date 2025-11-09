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
      placeholder="Search Tutor Assistant"
      class="search-input"
    />
  </div>
</template>

<style scoped>
.search-box {
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: 300px;
}

.search-input {
  padding: 8px;
  border-radius: 8px;
  border: 1px solid #ccc;
  font-size: 14px;
}

.metrics {
  font-size: 12px;
  color: #666;
  margin: 0;
}

</style>