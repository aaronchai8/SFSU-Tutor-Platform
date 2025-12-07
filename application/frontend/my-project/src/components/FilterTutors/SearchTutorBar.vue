<script setup>
import { ref, watch } from 'vue'

const emit = defineEmits(['update:tutorName', 'update:subject'])

const tutorName = ref('')
const subject = ref('')
const DEBOUNCE_DELAY = 300
let debounceTimer = null

const emitUpdates = () => {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    emit('update:tutorName', tutorName.value)
    emit('update:subject', subject.value)
  }, DEBOUNCE_DELAY)
}

watch(tutorName, emitUpdates)
watch(subject, emitUpdates)
</script>

<template>
  <div class="search-container">
    <div class="search-box">
      <label for="tutor-name-input">Tutor Name</label>
      <input
        id="tutor-name-input"
        type="text"
        v-model="tutorName"
        placeholder="Enter tutor name"
        class="search-input"
      />
    </div>
    <div class="search-box">
      <label for="subject-input">Subject</label>
      <input
        id="subject-input"
        type="text"
        v-model="subject"
        placeholder="Enter subject (e.g., CSC 648)"
        class="search-input"
      />
    </div>
  </div>
</template>

<style scoped>
.search-container {
  display: flex;
  gap: 16px;
  align-items: flex-end;
}

.search-box {
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: 200px;
}

.search-box label {
  font-size: 12px;
  color: #666;
  font-weight: 500;
}

.search-input {
  padding: 8px;
  border-radius: 8px;
  border: 1px solid #ccc;
  font-size: 14px;
}

.search-input:focus {
  outline: none;
  border-color: #253D2C;
}

/* Responsive */
@media (max-width: 768px) {
  .search-container {
    flex-direction: column;
    align-items: stretch;
  }
  
  .search-box {
    width: 100%;
  }
}
</style>